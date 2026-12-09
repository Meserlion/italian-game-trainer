import { esc, moveListHtml, levelPips, sideName, figurine, toast } from '../ui/dom.js'
import { ARROW, tryMove } from '../ui/board.js'
import { linesForSide, bookMoves, openingName, START_FEN } from '../lib/tree.js'
import { introPlies } from '../data/repertoire.js'
import { LEVEL_NAMES, describeDue } from '../lib/progress.js'
import { sounds, moveSound } from '../ui/sound.js'

const OPPONENT_DELAY = 550
const SKIP_KEY = 'italian-trainer.skipIntro'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** The app plays the opponent; you find your repertoire moves. */
export class DrillMode {
  constructor(app, opts) {
    this.app = app
    this.fixedId = opts.lineId || null
    this.run = 0
    this.session = { done: 0, clean: 0 }
    this.skipIntro = localStorage.getItem(SKIP_KEY) !== 'off'
  }

  mount() {
    this.app.board.setOrientation(this.app.side)
    this.startNext()
  }

  unmount() {
    this.recordAbandoned()
    this.run++
  }

  onSideChange() {
    // The run belonged to the other side.
    if (!this.finished && this.mistakes) {
      this.app.progress.record(this.app.side === 'w' ? 'b' : 'w', this.line.id, this.mistakes)
      this.finished = true
    }
    this.app.board.setOrientation(this.app.side, true)
    const fixed = this.fixedId && this.app.rep.byId.get(this.fixedId)
    if (fixed && !fixed.sides.includes(this.app.side)) this.fixedId = null
    this.startNext()
  }

  get lines() {
    return linesForSide(this.app.side)
  }

  startNext(excludeId = null) {
    const line = this.fixedId ? this.app.rep.byId.get(this.fixedId) : this.app.progress.pickNext(this.app.side, this.lines, excludeId)
    this.start(line)
  }

  start(line) {
    const run = ++this.run
    this.line = line
    this.startPly = this.skipIntro ? introPlies(line.group) : 0 // stops just before the moves the group is about
    this.ply = this.startPly
    this.mistakes = 0
    this.moveErrors = 0 // wrong tries on the current move
    this.hint = 0
    this.flagged = new Set() // ply indices where the user needed help
    this.finished = false
    this.early = !this.app.progress.isDue(this.app.side, line.id)
    // Reviews from the smart queue are "blind": the name stays hidden until the end
    // (it would give the moves away) and any repertoire move is accepted.
    this.blind = !this.fixedId && this.app.progress.get(this.app.side, line.id).runs > 0
    this.message = { kind: 'info', text: 'Get ready…' }
    this.app.board.disableInput()
    const intro = line.plies[this.ply - 1]
    this.app.board.show(intro ? intro.fenAfter : START_FEN, { lastMove: intro, animated: true })
    this.render()
    wait(350).then(() => run === this.run && this.advance(run))
  }

  get fen() {
    return this.ply ? this.line.plies[this.ply - 1].fenAfter : START_FEN
  }

  async advance(run) {
    const { app, line } = this
    while (this.ply < line.plies.length && line.plies[this.ply].color !== app.side) {
      app.board.disableInput()
      this.message = { kind: 'info', text: `${sideName(line.plies[this.ply].color)} is thinking…` }
      this.updateStatus()
      await wait(OPPONENT_DELAY)
      if (run !== this.run) return
      const mv = line.plies[this.ply]
      this.ply++
      moveSound(mv.san)
      await app.board.show(mv.fenAfter, { lastMove: mv })
      if (run !== this.run) return
      this.update()
    }
    if (this.ply >= line.plies.length) return this.finish()
    this.moveErrors = 0
    this.hint = 0
    this.message = { kind: 'turn', text: 'Your move. Find the repertoire move.' }
    this.update()
    app.board.enableInput(app.side, (from, to) => this.onMove(from, to, run))
  }

  onMove(from, to, run) {
    if (run !== this.run || this.finished) return false
    const { app } = this
    let { line } = this
    let expected = line.plies[this.ply]
    const mv = tryMove(this.fen, from, to)
    if (!mv) return false
    let switched = false
    if (mv.san !== expected.san && this.blind) {
      // Another branch of the repertoire: follow the player's choice.
      const alt = this.alternative(mv.san)
      if (alt) {
        this.line = line = alt
        expected = alt.plies[this.ply]
        this.early = !app.progress.isDue(app.side, alt.id)
        switched = true
      }
    }
    if (mv.san === expected.san) {
      this.ply++
      app.board.disableInput()
      moveSound(mv.san)
      const helped = this.moveErrors > 0 || this.hint > 0
      if (!helped) sounds.correct()
      this.message = helped
        ? { kind: 'ok', text: `${mv.san} — that's it. Try to remember it next time.` }
        : switched
        ? { kind: 'good', text: `${mv.san} — also in your repertoire. Following that line.` }
        : { kind: 'good', text: `${mv.san} — correct!` }
      if (switched) this.render()
      // Let the board finish the user's drag, then sync (castling moves the rook too).
      setTimeout(() => {
        if (run !== this.run) return
        app.board.show(expected.fenAfter, { lastMove: expected, animated: false })
        this.update()
        wait(250).then(() => run === this.run && this.advance(run))
      }, 30)
      return true
    }
    // A move from another line in the repertoire: fine, but not this drill.
    const known = bookMoves(this.fen).find((b) => b.san === mv.san && [...b.lineIds].some((id) => app.rep.byId.get(id).sides.includes(app.side)))
    if (known) {
      const other = app.rep.byId.get([...known.lineIds][0])
      this.message = { kind: 'warn', text: `${mv.san} is good too (${other.name}), but this drill is about ${line.name}. Try another move.` }
      app.board.shake()
      this.updateStatus()
      return false
    }
    this.moveErrors++
    if (!this.flagged.has(this.ply)) {
      this.flagged.add(this.ply)
      this.mistakes++
    }
    sounds.wrong()
    app.board.shake()
    app.board.markWrong(to)
    if (this.moveErrors >= 2) {
      app.board.clearArrows()
      app.board.arrow(expected.from, expected.to, ARROW.answer)
      this.message = { kind: 'bad', text: `${mv.san} is not the move. Play the arrow: ${expected.san}.` }
    } else {
      this.message = { kind: 'bad', text: `${mv.san} is not in the repertoire here. Try again, or press H for a hint.` }
    }
    this.updateStatus()
    return false
  }

  /**
   * The line to follow after the player picks another repertoire move: one that matches
   * the moves so far. Prefers lines due for review, then started lines, weakest first.
   */
  alternative(san) {
    const path = [...this.line.plies.slice(0, this.ply).map((p) => p.san), san]
    const now = Date.now()
    const rank = (l) => {
      const p = this.app.progress.get(this.app.side, l.id)
      return (p.runs ? (p.due <= now ? 0 : 1) : 2) * 10 + p.level
    }
    return this.lines
      .filter((l) => l.plies.length > this.ply + 1 && path.every((s, i) => l.plies[i].san === s))
      .sort((a, b) => rank(a) - rank(b))[0] || null
  }

  showHint() {
    if (this.finished || this.ply >= this.line.plies.length || this.line.plies[this.ply].color !== this.app.side) return
    const exp = this.line.plies[this.ply]
    this.hint++
    if (!this.flagged.has(this.ply)) {
      this.flagged.add(this.ply)
      this.mistakes++
    }
    if (this.hint === 1) {
      this.app.board.markHint(exp.from)
      this.message = { kind: 'warn', text: 'Hint: move the circled piece.' }
    } else {
      this.app.board.arrow(exp.from, exp.to, ARROW.hint)
      this.message = { kind: 'warn', text: `The move is ${exp.san}.` }
    }
    this.updateStatus()
  }

  finish() {
    const { app, line } = this
    this.finished = true
    app.board.disableInput()
    const { before, after, early } = app.progress.record(app.side, line.id, this.mistakes)
    this.session.done++
    if (!this.mistakes) this.session.clean++
    this.result = { before, after, early }
    if (!this.mistakes) sounds.done()
    this.render()
  }

  // ── Rendering ──
  render() {
    const { app, line } = this
    const lines = this.lines
    const group = app.rep.groups.find((g) => g.id === line.group)
    const p = app.progress.get(app.side, line.id)
    const options = app.rep.groups
      .map((g) => {
        const ls = lines.filter((l) => l.group === g.id)
        if (!ls.length) return ''
        return `<optgroup label="${esc(g.name)}">${ls
          .map((l) => `<option value="${l.id}" ${this.fixedId === l.id ? 'selected' : ''}>${esc(l.name)}</option>`)
          .join('')}</optgroup>`
      })
      .join('')
    app.panel.innerHTML = `
      <div class="panel-head">
        <div class="drill-picker">
          <label for="drill-select" class="eyebrow">Drill · as ${sideName(app.side)}</label>
          <select id="drill-select">
            <option value="" ${this.fixedId ? '' : 'selected'}>Smart queue: reviews, then new lines</option>
            ${options}
          </select>
          <label class="check"><input type="checkbox" data-ref="skip" ${this.skipIntro ? 'checked' : ''}> Skip the first three moves</label>
        </div>
        ${this.blind && !this.finished
          ? `<p class="eyebrow group-tag">Review</p>
             <h2>Hidden line ${levelPips(p.level)}</h2>
             <p class="muted small">Play your repertoire: any of your lines counts. The name is revealed at the end.</p>`
          : `<p class="eyebrow group-tag">${esc(group.name)}</p>
             <h2>${esc(line.name)} ${levelPips(p.level)}</h2>`}
      </div>
      ${this.early && !this.finished ? `<p class="early-note">Extra practice: the next review is ${describeDue(p.due)}. Mistakes still count, but mastery only goes up once it is due.</p>` : ''}
      <div class="dots" data-ref="dots"></div>
      <div class="status" data-ref="status"></div>
      ${this.finished ? this.resultHtml() : ''}
      <div class="opening-name" data-ref="name"></div>
      <div class="comment-card" data-ref="comment"></div>
      <div data-ref="moves"></div>
      <p class="session muted" data-ref="session"></p>`
    app.panel.querySelector('#drill-select').addEventListener('change', (e) => {
      this.recordAbandoned()
      this.fixedId = e.target.value || null
      this.startNext()
    })
    app.panel.querySelector('[data-ref=skip]').addEventListener('change', (e) => {
      this.skipIntro = e.target.checked
      localStorage.setItem(SKIP_KEY, this.skipIntro ? 'on' : 'off')
      this.start(this.line)
    })
    app.panel.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => this.act(b.dataset.act)))
    app.controls.innerHTML = this.finished
      ? `<p class="muted kbd-tip">Press <kbd>Enter</kbd> for the next line</p>`
      : `<div class="status mobile-status" data-ref="status-m"></div>
         <div class="nav-buttons">
           <button class="btn" data-act="hint" title="Hint (H)">💡 Hint</button>
           <button class="btn" data-act="restart" title="Restart line (R)">↻ Restart</button>
           <button class="btn" data-act="skip" title="Skip to another line (N)">Skip →</button>
         </div>`
    app.controls.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => this.act(b.dataset.act)))
    this.update()
  }

  resultHtml() {
    const { before, after, early } = this.result
    const clean = this.mistakes === 0
    const up = after.level > before.level, down = after.level < before.level
    return `<div class="result ${clean ? 'clean' : 'mixed'}">
      <div class="result-icon">${clean ? '★' : '✓'}</div>
      <div>
        <h3>${clean ? 'Perfect run!' : 'Line complete'}</h3>
        <p>${clean ? 'No mistakes.' : `${this.mistakes} move${this.mistakes > 1 ? 's' : ''} needed help.`}
           Mastery: <strong>${LEVEL_NAMES[after.level]}</strong> ${up ? '▲' : down ? '▼' : ''}
           · next review ${describeDue(after.due)}.</p>
        ${early && clean ? '<p class="muted">Practised early, so mastery only goes up when the line is due. That keeps the spacing honest.</p>' : ''}
        ${this.reviewHtml()}
        <div class="result-actions">
          <button class="btn" data-act="study">Study in Learn</button>
          <button class="btn" data-act="retry">↻ Retry</button>
          <button class="btn primary" data-act="next">Next line →</button>
        </div>
      </div>
    </div>`
  }

  /** The moves that needed help, with their explanations, to read before moving on. */
  reviewHtml() {
    if (!this.flagged.size) return ''
    const items = [...this.flagged]
      .sort((a, b) => a - b)
      .map((i) => {
        const p = this.line.plies[i]
        const num = `${Math.floor(i / 2) + 1}${p.color === 'w' ? '.' : '...'}`
        return `<li><strong>${num}${figurine(p.san)}</strong> ${esc(p.comment)}</li>`
      })
      .join('')
    return `<div class="review"><p class="eyebrow">Remember</p><ul>${items}</ul></div>`
  }

  /** An abandoned run with mistakes still counts, so restarting cannot hide them. */
  recordAbandoned() {
    if (this.finished || !this.mistakes) return
    this.app.progress.record(this.app.side, this.line.id, this.mistakes)
    this.finished = true
    toast(`${this.mistakes} mistake${this.mistakes > 1 ? 's' : ''} recorded for ${this.line.name.split(':')[0]}`)
  }

  act(a) {
    if (a !== 'hint') this.recordAbandoned()
    if (a === 'hint') this.showHint()
    else if (a === 'restart' || a === 'retry') this.start(this.line)
    else if (a === 'skip' || a === 'next') {
      // Leaving a hand-picked line returns to the smart queue.
      this.fixedId = null
      this.startNext(this.line.id)
    } else if (a === 'study') this.app.go('learn', { lineId: this.line.id })
  }

  update() {
    const { app, line, ply } = this
    const q = (r) => app.panel.querySelector(`[data-ref=${r}]`)
    if (!q('dots')) return
    const mine = line.plies.map((p, i) => ({ p, i })).filter((x) => x.p.color === app.side && x.i >= this.startPly)
    q('dots').innerHTML = mine
      .map(({ i }) => {
        const cls = i < ply ? (this.flagged.has(i) ? 'done helped' : 'done') : i === ply && !this.finished ? 'now' : ''
        return `<i class="${cls}"></i>`
      })
      .join('')
    q('dots').setAttribute('aria-label', `${mine.filter((x) => x.i < ply).length} of ${mine.length} moves found`)
    this.updateStatus()
    q('name').textContent = openingName(line.plies.slice(0, ply).map((p) => p.san))
    const last = line.plies[ply - 1]
    if (last) {
      const yours = last.color === app.side
      q('comment').innerHTML = `<div class="comment-move ${yours ? 'yours' : 'theirs'}">
          <span class="who">${yours ? 'Your move' : 'Opponent'}</span>
          <strong>${Math.ceil(ply / 2)}${last.color === 'w' ? '.' : '...'}${figurine(last.san)}${esc(last.annotation)}</strong>
        </div><p>${esc(last.comment) || '<span class="muted">A natural developing move.</span>'}</p>`
      q('comment').hidden = false
    } else q('comment').hidden = true
    q('moves').innerHTML = moveListHtml(line.plies.slice(0, ply), ply, { clickable: false })
    const s = this.session
    q('session').textContent = s.done ? `This session: ${s.done} line${s.done > 1 ? 's' : ''}, ${s.clean} perfect.` : ''
  }

  updateStatus() {
    const els = [this.app.panel.querySelector('[data-ref=status]'), this.app.controls.querySelector('[data-ref=status-m]')]
    for (const el of els) {
      if (!el) continue
      el.hidden = this.finished
      if (this.finished) continue
      el.className = `status ${this.message.kind}${el.dataset.ref === 'status-m' ? ' mobile-status' : ''}`
      el.textContent = this.message.text
    }
  }

  onKey(e) {
    const k = e.key.toLowerCase()
    if (k === 'h') this.showHint()
    else if (k === 'r') this.act('restart')
    else if (k === 'n' || (this.finished && (e.key === 'Enter' || e.key === ' '))) {
      e.preventDefault()
      this.act(this.finished ? 'next' : 'skip')
    }
  }
}
