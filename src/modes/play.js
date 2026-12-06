import { Chess } from 'chess.js'
import { esc, moveListHtml, sideName, $$ } from '../ui/dom.js'
import { ARROW } from '../ui/board.js'
import { bookMoves, openingName } from '../lib/tree.js'
import { LEVELS } from '../lib/engine.js'
import { engineMove, coach } from '../lib/engine-client.js'
import { sounds, moveSound } from '../ui/sound.js'

const LEVEL_KEY = 'italian-trainer.level'
const COACH_KEY = 'italian-trainer.coach'
const STATS_KEY = 'italian-trainer.games'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * A practice game against the engine. The engine opens with moves from the repertoire,
 * then thinks for itself. The coach checks each of your moves and stops you before a
 * blunder (a hung piece or an allowed mate), with the option to take it back.
 */
export class PlayMode {
  constructor(app) {
    this.app = app
    this.run = 0
    this.level = Number(localStorage.getItem(LEVEL_KEY)) || 2
    this.coachOn = localStorage.getItem(COACH_KEY) !== 'off'
  }

  mount() {
    this.newGame()
  }

  unmount() {
    this.run++
  }

  onSideChange() {
    this.newGame()
  }

  get userColor() {
    return this.app.side
  }

  newGame() {
    this.run++
    this.chess = new Chess()
    this.moves = [] // [{san, from, to, color}]
    this.result = null
    this.pending = null // a blunder waiting for "take back" or "play on"
    this.tip = null
    this.stats = { blunders: 0, missed: 0 }
    this.thinking = false
    this.app.board.setOrientation(this.userColor)
    this.app.board.show(this.chess.fen(), { animated: true })
    this.render()
    this.next()
  }

  /** Whose turn: engine moves, or input is enabled for the player. */
  next() {
    if (this.checkEnd()) return
    if (this.chess.turn() === this.userColor) {
      this.app.board.enableInput(this.userColor, (f, t) => this.onMove(f, t))
      this.status(this.moves.length ? 'Your move.' : `You play ${sideName(this.userColor)}. Your move.`, 'turn')
    } else this.engineTurn()
  }

  async engineTurn() {
    const run = this.run
    this.app.board.disableInput()
    this.thinking = true
    this.status(`${sideName(this.chess.turn())} is thinking…`, 'info')
    const fen = this.chess.fen()
    // Opening: play a repertoire move while there is one, picked at random.
    const book = bookMoves(fen)
    let mv
    if (book.length) {
      await wait(450)
      const b = book[Math.floor(Math.random() * book.length)]
      mv = { from: b.from, to: b.to }
    } else {
      const [m] = await Promise.all([engineMove(fen, this.level), wait(350)])
      mv = m
    }
    if (run !== this.run || !mv) return
    this.thinking = false
    this.play(mv)
    this.next()
  }

  play({ from, to, promotion }) {
    const m = this.chess.move({ from, to, promotion: promotion || 'q' })
    this.moves.push({ san: m.san, from: m.from, to: m.to, color: m.color })
    moveSound(m.san)
    this.app.board.show(this.chess.fen(), { lastMove: m, animated: true })
    this.renderMoves()
    return m
  }

  onMove(from, to) {
    if (this.result || this.pending || this.thinking || this.chess.turn() !== this.userColor) return false
    const fenBefore = this.chess.fen()
    let m
    try {
      m = new Chess(fenBefore).move({ from, to, promotion: 'q' })
    } catch {
      return false
    }
    const run = this.run
    this.thinking = true // locks input until this move is processed
    this.app.board.disableInput()
    this.tip = null
    // Let the board finish the drag, then sync it (castling and promotion change more squares).
    setTimeout(async () => {
      if (run !== this.run) return
      this.play(m)
      this.renderCoach()
      if (this.coachOn && !this.checkEnd(true)) {
        this.status('Coach is checking your move…', 'info')
        const verdict = await coach(fenBefore, { from, to, promotion: 'q' }).catch(() => ({ kind: 'ok' }))
        this.thinking = false
        if (run !== this.run) return
        if (verdict.kind === 'blunder') {
          this.stats.blunders++
          this.pending = verdict
          sounds.wrong()
          this.showThreat(verdict.threatSan)
          this.renderCoach()
          this.status('Wait! The coach spotted a problem.', 'bad')
          return
        }
        if (verdict.kind === 'missed') {
          this.stats.missed++
          this.tip = verdict
          this.renderCoach()
        }
      }
      this.thinking = false
      this.next()
    }, 30)
    return true
  }

  /** Draws the opponent's threat (from the blunder) as a red arrow. */
  showThreat(san) {
    if (!san) return
    try {
      const t = new Chess(this.chess.fen()).move(san)
      this.app.board.arrow(t.from, t.to, ARROW.answer)
    } catch {
      /* not a legal move here: no arrow */
    }
  }

  takeBack() {
    if (this.thinking) return
    this.run++
    const undoOne = () => {
      this.chess.undo()
      this.moves.pop()
    }
    if (this.pending) undoOne()
    else {
      // Back to the player's last turn: undo the engine's reply and the player's move.
      if (this.moves.length && this.moves.at(-1).color !== this.userColor) undoOne()
      if (this.moves.length && this.moves.at(-1).color === this.userColor) undoOne()
    }
    this.pending = null
    this.tip = null
    this.result = null
    const last = this.moves.at(-1)
    this.app.board.show(this.chess.fen(), { lastMove: last, animated: true })
    this.render()
    this.next()
  }

  playOn() {
    this.pending = null
    this.app.board.clearArrows()
    this.renderCoach()
    this.next()
  }

  resign() {
    if (this.result || !this.moves.length) return
    this.finish(this.userColor === 'w' ? '0-1' : '1-0', 'You resigned.')
  }

  /** Ends the game if it is over. `dryRun` only reports. */
  checkEnd(dryRun = false) {
    const c = this.chess
    if (!c.isGameOver()) return false
    if (dryRun) return true
    if (c.isCheckmate()) {
      const winner = c.turn() === 'w' ? 'b' : 'w'
      this.finish(winner === 'w' ? '1-0' : '0-1', winner === this.userColor ? 'Checkmate. You win!' : 'Checkmate. You lost this one.')
    } else {
      const why = c.isStalemate() ? 'Stalemate' : c.isThreefoldRepetition() ? 'Draw by repetition' : c.isInsufficientMaterial() ? 'Draw: not enough material to mate' : 'Draw'
      this.finish('1/2-1/2', `${why}.`)
    }
    return true
  }

  finish(score, text) {
    this.app.board.disableInput()
    const won = (score === '1-0' && this.userColor === 'w') || (score === '0-1' && this.userColor === 'b')
    const lost = score !== '1/2-1/2' && !won
    this.result = { score, text, won, lost }
    const stats = this.loadStats()
    const key = `L${this.level}`
    stats[key] ||= { w: 0, d: 0, l: 0 }
    stats[key][won ? 'w' : lost ? 'l' : 'd']++
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
    if (won) sounds.done()
    this.render()
  }

  loadStats() {
    try {
      return JSON.parse(localStorage.getItem(STATS_KEY) || '{}')
    } catch {
      return {}
    }
  }

  // ── Rendering ──
  render() {
    const { app } = this
    const lvl = LEVELS.find((l) => l.id === this.level)
    const rec = this.loadStats()[`L${this.level}`]
    app.panel.innerHTML = `
      <div class="panel-head">
        <p class="eyebrow">Play · as ${sideName(this.userColor)}</p>
        <h2>Practice game</h2>
        <div class="play-settings">
          <label>Opponent
            <select data-ref="level">${LEVELS.map((l) => `<option value="${l.id}" ${l.id === this.level ? 'selected' : ''}>${l.name} (${l.rating})</option>`).join('')}</select>
          </label>
          <label class="check"><input type="checkbox" data-ref="coach" ${this.coachOn ? 'checked' : ''}> Coach: stop me before I blunder</label>
        </div>
      </div>
      <div class="status" data-ref="status"></div>
      ${this.result ? this.resultHtml() : ''}
      <div data-ref="coach-card"></div>
      <div class="opening-name" data-ref="name"></div>
      <div data-ref="moves"></div>
      <p class="muted small">${rec ? `Against ${lvl.name}: ${rec.w} won, ${rec.d} drawn, ${rec.l} lost.` : `The opponent opens with your repertoire, then thinks for itself.`}
        Before every move, ask: what did my opponent's last move attack, and is anything of mine undefended?</p>`
    app.panel.querySelector('[data-ref=level]').addEventListener('change', (e) => {
      this.level = Number(e.target.value)
      localStorage.setItem(LEVEL_KEY, String(this.level))
      this.newGame()
    })
    app.panel.querySelector('[data-ref=coach]').addEventListener('change', (e) => {
      this.coachOn = e.target.checked
      localStorage.setItem(COACH_KEY, this.coachOn ? 'on' : 'off')
    })
    $$('[data-act]', app.panel).forEach((b) => b.addEventListener('click', () => this.act(b.dataset.act)))
    app.controls.innerHTML = `
      <div class="status mobile-status" data-ref="status-m"></div>
      <div class="nav-buttons">
        <button class="btn" data-act="new" title="New game (N)">New game</button>
        <button class="btn" data-act="back" title="Take back (B)">↶ Take back</button>
        <button class="btn" data-act="resign">Resign</button>
        <button class="btn icon" data-act="flip" title="Flip board (F)" aria-label="Flip board">⇅</button>
      </div>`
    $$('[data-act]', app.controls).forEach((b) => b.addEventListener('click', () => this.act(b.dataset.act)))
    this.renderMoves()
    this.renderCoach()
    if (this.lastStatus) this.status(...this.lastStatus)
  }

  resultHtml() {
    const r = this.result
    const { blunders, missed } = this.stats
    const coachLine = this.coachOn
      ? blunders || missed
        ? `The coach stopped ${blunders} blunder${blunders === 1 ? '' : 's'}${missed ? ` and spotted ${missed} missed win${missed === 1 ? '' : 's'}` : ''}. In a real game there is no coach: check every move for hanging pieces.`
        : 'No blunders this game. Well played.'
      : ''
    return `<div class="result ${r.won ? 'clean' : 'mixed'}">
      <div class="result-icon">${r.won ? '★' : r.lost ? '✕' : '½'}</div>
      <div>
        <h3>${esc(r.text)}</h3>
        <p>${coachLine}</p>
        <div class="result-actions">
          <button class="btn primary" data-act="new">New game</button>
        </div>
      </div>
    </div>`
  }

  renderCoach() {
    const el = this.app.panel.querySelector('[data-ref=coach-card]')
    if (!el) return
    if (this.pending) {
      el.innerHTML = `<div class="coach-card bad">
          <p class="eyebrow">Coach</p>
          <p>${esc(this.pending.message)}${this.pending.betterSan ? ` A safer move was <strong>${esc(this.pending.betterSan)}</strong>.` : ''}</p>
          <div class="result-actions">
            <button class="btn primary" data-act="back">↶ Take back</button>
            <button class="btn" data-act="playon">Play on</button>
          </div>
        </div>`
    } else if (this.tip) {
      el.innerHTML = `<div class="coach-card tip"><p class="eyebrow">Coach</p><p>${esc(this.tip.message)}</p></div>`
    } else el.innerHTML = ''
    $$('[data-act]', el).forEach((b) => b.addEventListener('click', () => this.act(b.dataset.act)))
  }

  renderMoves() {
    const q = (r) => this.app.panel.querySelector(`[data-ref=${r}]`)
    if (!q('moves')) return
    const sans = this.moves.map((m) => m.san)
    const book = bookMoves(this.chess.fen()).length || sans.length < 2
    q('name').textContent = openingName(sans) + (book ? '' : ' · out of book')
    q('moves').innerHTML = moveListHtml(this.moves, this.moves.length, { clickable: false })
    const box = q('moves').querySelector('.movelist')
    if (box) box.scrollTop = box.scrollHeight
  }

  status(text, kind) {
    this.lastStatus = [text, kind]
    for (const el of [this.app.panel.querySelector('[data-ref=status]'), this.app.controls.querySelector('[data-ref=status-m]')]) {
      if (!el) continue
      el.hidden = !!this.result
      el.className = `status ${kind}${el.dataset.ref === 'status-m' ? ' mobile-status' : ''}`
      el.textContent = text
    }
  }

  act(a) {
    if (a === 'new') this.newGame()
    else if (a === 'back') this.takeBack()
    else if (a === 'playon') this.playOn()
    else if (a === 'resign') this.resign()
    else if (a === 'flip') this.app.board.flip()
  }

  onKey(e) {
    const k = e.key.toLowerCase()
    if (k === 'n' || (this.result && e.key === 'Enter')) this.newGame()
    else if (k === 'b') this.takeBack()
  }
}
