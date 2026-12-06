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

  /** Records a finished run; returns {before, after}. */
  record(side, lineId, mistakes) {
    const before = this.get(side, lineId)
    const level = mistakes === 0 ? Math.min(MAX_LEVEL, before.level + 1) : Math.max(0, before.level - (mistakes > 1 ? 2 : 1))
    const after = {
      level,
      due: this.now() + INTERVALS_DAYS[level] * DAY,
      runs: before.runs + 1,
      clean: before.clean + (mistakes === 0 ? 1 : 0),
      last: this.now(),
    }
    this.data[`${side}:${lineId}`] = after
    const days = (this.data._days ||= {})
    const today = dayKey(this.now())
    days[today] = (days[today] || 0) + 1
    this.save()
    return { before, after }
  }

  /** Practice streak in days (today counts once you have finished a line) and lines done today. */
  activity() {
    const days = this.data._days || {}
    const today = this.now()
    let streak = 0
    // A streak survives until the end of the day after the last practice.
    let t = days[dayKey(today)] ? today : today - DAY
    while (days[dayKey(t)]) {
      streak++
      t -= DAY
    }
    return { streak, today: days[dayKey(today)] || 0 }
  }

  /** The line to drill next: due lines first, weakest first, then the soonest due. */
  pickNext(side, lines, excludeId = null) {
    const pool = lines.filter((l) => l.id !== excludeId)
    if (!pool.length) return lines[0]
    const now = this.now()
    const scored = pool.map((l, i) => ({ l, i, p: this.get(side, l.id) }))
    const due = scored.filter((s) => s.p.due <= now)
    const list = due.length ? due : scored
    list.sort((a, b) => (due.length ? a.p.level - b.p.level || a.i - b.i : a.p.due - b.p.due))
    return list[0].l
  }

  summary(side, lines) {
    const now = this.now()
    let mastered = 0, due = 0, started = 0
    for (const l of lines) {
      const p = this.get(side, l.id)
      if (p.level >= 4) mastered++
      if (p.due <= now) due++
      if (p.runs > 0) started++
    }
    return { total: lines.length, mastered, due, started }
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
