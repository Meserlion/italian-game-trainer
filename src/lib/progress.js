// Spaced-repetition progress per (side, line), stored in localStorage.
// Levels 0-5. A clean run moves a line up a level; mistakes move it down.

const KEY = 'italian-trainer.progress.v1'
const DAY = 24 * 60 * 60 * 1000
export const INTERVALS_DAYS = [0, 1, 3, 7, 16, 35]
export const MAX_LEVEL = INTERVALS_DAYS.length - 1
export const LEVEL_NAMES = ['New', 'Learning', 'Familiar', 'Good', 'Strong', 'Mastered']

export class Progress {
  constructor(storage = globalThis.localStorage, now = () => Date.now()) {
    this.storage = storage
    this.now = now
    this.data = {}
    try {
      this.data = JSON.parse(storage?.getItem(KEY) || '{}')
    } catch {
      this.data = {}
    }
  }

  save() {
    try {
      this.storage?.setItem(KEY, JSON.stringify(this.data))
    } catch {
      /* storage full or blocked: progress just won't persist */
    }
  }

  get(side, lineId) {
    return this.data[`${side}:${lineId}`] || { level: 0, due: 0, runs: 0, clean: 0, last: 0 }
  }

  isDue(side, lineId) {
    return this.get(side, lineId).due <= this.now()
  }

  /**
   * Records a finished run; returns {before, after, early}.
   * A clean run before the line is due ("early") keeps the level and the review date,
   * so practising ahead cannot skip the spacing. Mistakes always count.
   */
  record(side, lineId, mistakes) {
    const before = this.get(side, lineId)
    const now = this.now()
    const early = before.runs > 0 && before.due > now
    let level, due
    if (mistakes === 0) {
      level = early ? before.level : Math.min(MAX_LEVEL, before.level + 1)
      due = early ? before.due : now + INTERVALS_DAYS[level] * DAY
    } else {
      level = Math.max(0, before.level - (mistakes > 1 ? 2 : 1))
      due = Math.min(early ? before.due : Infinity, now + INTERVALS_DAYS[level] * DAY)
    }
    const after = {
      level,
      due,
      runs: before.runs + 1,
      clean: before.clean + (mistakes === 0 ? 1 : 0),
      last: now,
    }
    this.data[`${side}:${lineId}`] = after
    const days = (this.data._days ||= {})
    const today = dayKey(this.now())
    days[today] = (days[today] || 0) + 1
    this.save()
    return { before, after, early }
  }

  /** Practice streak in days (today counts once you have finished a line) and lines done today. */
  activity() {
    const days = this.data._days || {}
    const today = this.now()
    const d = new Date(today)
    d.setHours(12, 0, 0, 0) // step by calendar days at noon, so DST changes never skip a day
    // A streak survives until the end of the day after the last practice.
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1)
    let streak = 0
    while (days[dayKey(d)]) {
      streak++
      d.setDate(d.getDate() - 1)
    }
    return { streak, today: days[dayKey(today)] || 0 }
  }

  /**
   * The line to drill next: reviews that are due (weakest first), then new lines in
   * repertoire order, then, when everything is done, the line due soonest.
   */
  pickNext(side, lines, excludeId = null) {
    const pool = lines.filter((l) => l.id !== excludeId)
    if (!pool.length) return lines[0]
    const now = this.now()
    const scored = pool.map((l, i) => ({ l, i, p: this.get(side, l.id) }))
    const reviews = scored.filter((s) => s.p.runs > 0 && s.p.due <= now).sort((a, b) => a.p.level - b.p.level || a.p.due - b.p.due || a.i - b.i)
    if (reviews.length) return reviews[0].l
    const fresh = scored.find((s) => s.p.runs === 0)
    if (fresh) return fresh.l
    return scored.sort((a, b) => a.p.due - b.p.due || a.i - b.i)[0].l
  }

  /** due counts started lines whose review is due; fresh counts lines never played. */
  summary(side, lines) {
    const now = this.now()
    let mastered = 0, due = 0, started = 0
    for (const l of lines) {
      const p = this.get(side, l.id)
      if (p.level >= 4) mastered++
      if (p.runs > 0) {
        started++
        if (p.due <= now) due++
      }
    }
    return { total: lines.length, mastered, due, started, fresh: lines.length - started }
  }

  /** Progress as a JSON backup file. */
  export() {
    return JSON.stringify({ app: 'italian-game-trainer', version: 1, exported: new Date(this.now()).toISOString(), data: this.data }, null, 1)
  }

  /** Replaces progress with a backup made by export(). Throws on anything else; returns the number of lines restored. */
  import(text) {
    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new Error('That file is not a progress backup.')
    }
    const data = parsed?.app === 'italian-game-trainer' && parsed.data
    if (!data || typeof data !== 'object') throw new Error('That file is not a progress backup.')
    const clean = {}
    let lines = 0
    for (const [k, v] of Object.entries(data)) {
      if (k === '_days' && v && typeof v === 'object') {
        clean._days = Object.fromEntries(Object.entries(v).filter(([d, n]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(n)))
      } else if (/^[wb]:[a-z0-9-]+$/.test(k) && v && ['level', 'due', 'runs', 'clean', 'last'].every((f) => Number.isFinite(v[f]))) {
        clean[k] = { level: Math.max(0, Math.min(MAX_LEVEL, Math.round(v.level))), due: v.due, runs: v.runs, clean: v.clean, last: v.last }
        lines++
      }
    }
    this.data = clean
    this.save()
    return lines
  }

  reset() {
    this.data = {}
    this.save()
  }
}

export function describeDue(due, now = Date.now()) {
  if (due <= now) return 'due now'
  const days = Math.round((due - now) / DAY)
  if (days <= 0) return 'later today'
  if (days === 1) return 'tomorrow'
  return `in ${days} days`
}

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(t) {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
