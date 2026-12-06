import { Chess } from 'chess.js'
import { esc, sideName, $$ } from '../ui/dom.js'
import { ARROW } from '../ui/board.js'
import { PuzzleProgress, THEMES, LESSONS } from '../lib/puzzles.js'
import { sounds, moveSound } from '../ui/sound.js'

const THEME_KEY = 'italian-trainer.puzzleTheme'
// Loaded on first use, so the rest of the app does not wait for 450 puzzles.
let PUZZLES = null
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const uciOf = (m) => m.from + m.to + (m.promotion || '')
const sameUci = (a, b) => a.slice(0, 4) === b.slice(0, 4) && (a[4] || 'q') === (b[4] || 'q')

/** Tactics puzzles from the Lichess database, chosen near the player's puzzle rating. */
export class PuzzleMode {
  constructor(app) {
    this.app = app
    this.progress = new PuzzleProgress()
    this.theme = localStorage.getItem(THEME_KEY) || ''
    this.run = 0
    this.session = { solved: 0, tried: 0 }
  }

  async mount() {
    const run = this.run
    PUZZLES ||= (await import('../data/puzzles.json')).default
    if (run === this.run) this.nextPuzzle()
  }

  unmount() {
    this.run++
  }

  onSideChange() {
    /* puzzles are played from the side to move; nothing to change */
  }

  nextPuzzle() {
    this.load(this.progress.pick(PUZZLES, this.theme, this.puzzle?.id))
  }

  load(puzzle) {
    const run = ++this.run
    this.puzzle = puzzle
    this.chess = new Chess(puzzle.fen)
    this.step = 0 // index into puzzle.moves of the next move to play
    this.color = this.chess.turn()
    this.failed = false
    this.recorded = false
    this.done = false
    this.hint = 0
    this.delta = null
    this.app.board.setOrientation(this.color)
    const last = puzzle.last ? { from: puzzle.last.slice(0, 2), to: puzzle.last.slice(2, 4) } : null
    this.app.board.show(puzzle.fen, { lastMove: last, animated: false })
    this.message = { kind: 'turn', text: `Find the best move for ${sideName(this.color)}.` }
    this.render()
    this.app.board.enableInput(this.color, (f, t) => this.onMove(f, t, run))
  }

  onMove(from, to, run) {
    if (run !== this.run || this.done) return false
    const expected = this.puzzle.moves[this.step]
    let m
    try {
      m = new Chess(this.chess.fen()).move({ from, to, promotion: 'q' })
    } catch {
      return false
    }
    const isLast = this.step === this.puzzle.moves.length - 1
    // Any checkmate counts on the final move, even if it is not the stored one.
    const correct = sameUci(uciOf(m), expected) || (isLast && (() => {
      const c = new Chess(this.chess.fen())
      c.move(m)
      return c.isCheckmate()
    })())
    if (!correct) {
      sounds.wrong()
      this.app.board.shake()
      this.app.board.markWrong(to)
      this.fail()
      this.message = { kind: 'bad', text: `${m.san} is not it. Try again, or show the solution.` }
      this.render()
      return false
    }
    this.app.board.disableInput()
    setTimeout(() => this.advance(m, run), 30)
    return true
  }

  async advance(m, run) {
    if (run !== this.run) return
    this.playMove(m, false)
    this.step++
    if (this.step >= this.puzzle.moves.length) return this.solved()
    sounds.correct()
    this.message = { kind: 'good', text: `${m.san}: good. Keep going.` }
    this.render()
    // The opponent's reply from the solution.
    await wait(500)
    if (run !== this.run) return
    const reply = this.puzzle.moves[this.step]
    this.playMove({ from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: reply[4] }, true)
    this.step++
    this.hint = 0
    this.message = { kind: 'turn', text: `Your move again: ${sideName(this.color)} to play.` }
    this.render()
    this.app.board.enableInput(this.color, (f, t) => this.onMove(f, t, run))
  }

  playMove({ from, to, promotion }, animated) {
    const m = this.chess.move({ from, to, promotion: promotion || 'q' })
    moveSound(m.san)
    this.app.board.show(this.chess.fen(), { lastMove: m, animated })
    return m
  }

  /** The first mistake or hint counts as a failed attempt for the rating. */
  fail() {
    this.failed = true
    if (!this.recorded) {
      this.recorded = true
      this.delta = this.progress.record(this.puzzle, false)
      this.session.tried++
    }
  }

  solved() {
    this.done = true
    this.app.board.disableInput()
    if (!this.recorded) {
      this.recorded = true
      this.delta = this.progress.record(this.puzzle, true)
      this.session.tried++
      this.session.solved++
      sounds.done()
    }
    this.message = this.failed
      ? { kind: 'ok', text: 'Solved, with help. It will come back later.' }
      : { kind: 'good', text: 'Solved!' }
    this.render()
  }

  async showSolution() {
    if (this.done) return
    const run = this.run
    this.fail()
    this.done = true
    this.app.board.disableInput()
    this.message = { kind: 'warn', text: 'Here is the solution.' }
    this.render()
    while (this.step < this.puzzle.moves.length) {
      await wait(700)
      if (run !== this.run) return
      const u = this.puzzle.moves[this.step]
      this.playMove({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }, true)
      this.step++
    }
    this.render()
  }

  showHint() {
    if (this.done) return
    const u = this.puzzle.moves[this.step]
    this.hint++
    this.fail()
    if (this.hint === 1) {
      this.app.board.markHint(u.slice(0, 2))
      this.message = { kind: 'warn', text: 'Hint: move the circled piece.' }
    } else {
      this.app.board.arrow(u.slice(0, 2), u.slice(2, 4), ARROW.hint)
      this.message = { kind: 'warn', text: 'Hint: play the arrow.' }
    }
    this.render()
  }

  // ── Rendering ──
  render() {
    const { app, puzzle } = this
    const d = this.progress.data
    const themes = puzzle.themes.filter((t) => LESSONS[t])
    const name = (t) => THEMES.find((x) => x.id === t)?.name || t
    const delta = this.delta === null ? '' : ` <span class="${this.delta >= 0 ? 'up' : 'down'}">${this.delta >= 0 ? '+' : ''}${this.delta}</span>`
    app.panel.innerHTML = `
      <div class="panel-head">
        <p class="eyebrow">Puzzles</p>
        <h2>Puzzle rating ${d.rating}${delta}</h2>
        <label class="puzzle-theme">Theme
          <select data-ref="theme">${THEMES.map((t) => `<option value="${t.id}" ${t.id === this.theme ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
        </label>
      </div>
      <div class="status ${this.message.kind}">${esc(this.message.text)}</div>
      ${this.done
        ? `<div class="lesson">
             <p class="eyebrow">${themes.map(name).join(' · ') || 'Tactic'}</p>
             ${themes.slice(0, 2).map((t) => `<p>${esc(LESSONS[t])}</p>`).join('')}
             <div class="result-actions"><button class="btn primary" data-act="next">Next puzzle →</button></div>
           </div>`
        : `<p class="muted small">Puzzle rated ${puzzle.rating}. ${this.failed ? '' : 'The theme is revealed when you finish.'}</p>`}
      <div class="stats small-stats">
        <div class="stat"><b>${d.solved}</b><span>solved</span></div>
        <div class="stat"><b>${d.streak}</b><span>streak</span></div>
        <div class="stat"><b>${d.best}</b><span>best streak</span></div>
      </div>
      <p class="muted small">Puzzle <a href="https://lichess.org/training/${encodeURIComponent(puzzle.id)}" target="_blank" rel="noopener">${esc(puzzle.id)}</a> from the Lichess puzzle database (public domain).
        ${this.session.tried ? `This session: ${this.session.solved} of ${this.session.tried} solved first try.` : ''}</p>`
    app.panel.querySelector('[data-ref=theme]').addEventListener('change', (e) => {
      this.theme = e.target.value
      localStorage.setItem(THEME_KEY, this.theme)
      this.nextPuzzle()
    })
    app.controls.innerHTML = this.done
      ? `<div class="nav-buttons"><button class="btn primary" data-act="next">Next puzzle →</button></div>`
      : `<div class="status mobile-status ${this.message.kind}">${esc(this.message.text)}</div>
         <div class="nav-buttons">
           <button class="btn" data-act="hint" title="Hint (H)">💡 Hint</button>
           <button class="btn" data-act="solution">Show solution</button>
           <button class="btn" data-act="skip" title="Skip (N)">Skip →</button>
         </div>`
    $$('[data-act]', app.panel).concat($$('[data-act]', app.controls)).forEach((b) => b.addEventListener('click', () => this.act(b.dataset.act)))
  }

  act(a) {
    if (a === 'hint') this.showHint()
    else if (a === 'solution') this.showSolution()
    else if (a === 'next' || a === 'skip') this.nextPuzzle()
  }

  onKey(e) {
    const k = e.key.toLowerCase()
    if (k === 'h') this.showHint()
    else if (k === 'n' || (this.done && e.key === 'Enter')) {
      e.preventDefault()
      this.nextPuzzle()
    }
  }
}
