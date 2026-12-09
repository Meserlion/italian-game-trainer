import { esc, attr, sideName } from '../ui/dom.js'
import { START_FEN } from '../lib/tree.js'
import { fetchLastGame, analyseGame } from '../lib/lastgame.js'
import { GamesMode } from './games.js'

const USER_KEY = 'italian-trainer.chesscom'
const DEFAULT_USER = 'Meserkion'

/**
 * Loads your newest chess.com game, checks it against the repertoire and the coach engine,
 * and shows it in the same viewer as the Games tab.
 */
export class LastGameMode extends GamesMode {
  constructor(app, opts) {
    super(app, opts)
    this.user = localStorage.getItem(USER_KEY) || DEFAULT_USER
    this.run = 0
  }

  mount() {
    this.load()
  }

  unmount() {
    this.run++ // stops an analysis that is still running
  }

  // The "back" button of the viewer reloads instead of going to a list.
  renderList() {
    this.load()
  }

  shell(body) {
    const { app } = this
    app.board.setOrientation(app.side)
    app.board.show(START_FEN, { animated: true })
    app.controls.innerHTML = ''
    app.panel.innerHTML = `
      <div class="panel-head">
        <p class="eyebrow">Last game</p>
        <h2>Your newest chess.com game</h2>
        <form class="user-form" data-ref="form">
          <label>chess.com username <input name="user" value="${attr(this.user)}" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
          <button class="btn" type="submit">Load</button>
        </form>
      </div>
      <div data-ref="body">${body}</div>`
    app.panel.querySelector('[data-ref=form]').addEventListener('submit', (e) => {
      e.preventDefault()
      const v = new FormData(e.target).get('user').trim()
      if (!v) return
      this.user = v
      localStorage.setItem(USER_KEY, v)
      this.load()
    })
  }

  async load() {
    const run = ++this.run
    this.game = null
    this.shell('<p class="muted" data-ref="status">Fetching your newest game from chess.com…</p>')
    const status = (t) => {
      const el = this.app.panel.querySelector('[data-ref=status]')
      if (el && run === this.run) el.textContent = t
    }
    try {
      const raw = await fetchLastGame(this.user)
      if (run !== this.run) return
      const game = await analyseGame(raw, this.user, {
        onProgress: (done, total) => status(`The coach is checking every move… ${done}/${total}`),
      })
      if (run !== this.run) return
      game.extraHtml = this.adviceHtml(game)
      game.summary = '' // the advice card says it all
      this.openGame(game, { back: '↻ Check for a newer game' })
      this.app.panel.querySelector('[data-act=drill-line]')?.addEventListener('click', (e) => {
        this.app.setSide(game.side)
        this.app.go('drill', { lineId: e.currentTarget.dataset.line })
      })
    } catch (err) {
      if (run !== this.run) return
      const offline = err instanceof TypeError
      this.shell(`<div class="coach-card bad"><p>${esc(offline ? 'Could not reach chess.com. Check your connection and try again.' : err.message)}</p></div>`)
    }
  }

  adviceHtml(g) {
    const d = g.deviation
    const plyText = (p) => `${Math.ceil(p / 2)}${p % 2 ? '.' : '...'}`
    let book
    if (!d) book = '<p>The whole game stayed inside the trainer lines.</p>'
    else if (d.mine && d.expected)
      book = `<p><b>You left the book at ${esc(plyText(d.ply) + d.san)}.</b> The trainer plays ${esc(plyText(d.ply) + d.expected.san)}${d.lineName ? ` (${esc(d.lineName)})` : ''}.</p>
        ${d.lineId ? `<button class="btn primary" data-act="drill-line" data-line="${attr(d.lineId)}">Drill this line as ${sideName(g.side)}</button>` : ''}`
    else if (d.mine) book = `<p><b>At ${esc(plyText(d.ply) + d.san)} you were in a position the trainer does not cover yet.</b></p>`
    else
      book = `<p><b>Your opponent left the book at ${esc(plyText(d.ply) + d.san)}.</b> ${
        d.expected ? `The trainer expected ${esc(d.expected.san)}.` : 'The trainer does not cover this move yet.'
      } Up to there you played the trainer moves.</p>`
    const s = g.stats
    return `<div class="coach-card tip last-advice">
        ${book}
        <p class="stat-row"><span><b>${s.blunders}</b> blunder${s.blunders === 1 ? '' : 's'}</span><span><b>${s.misses}</b> missed chance${s.misses === 1 ? '' : 's'}</span><span><b>${s.punished}/${s.theirBlunders}</b> opponent mistakes punished</span></p>
        <p class="muted">Use <b>Next mistake</b> to jump through them. The coach counts material and mates only, so quiet positional moves are not judged.</p>
      </div>`
  }
}
