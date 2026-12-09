import { esc, moveListHtml, figurine, sideName, $$ } from '../ui/dom.js'
import { ARROW } from '../ui/board.js'
import { openingName, START_FEN } from '../lib/tree.js'
import { GAMES } from '../data/games.js'
import { buildGame } from '../lib/games.js'
import { moveSound } from '../ui/sound.js'

/** A move worth stopping at: one with a better move, or marked as a mistake. */
const keyMoment = (p) => !!p.better || p.annotation?.includes('?')

/** Replay reviewed games move by move, with the coach's notes and the better moves. */
export class GamesMode {
  constructor(app, opts) {
    this.app = app
    this.game = null
    this.ply = 0
    this.showBetter = false
    this.games = GAMES.map(buildGame)
    this.startId = opts.gameId || null
  }

  mount() {
    if (this.startId && this.games.some((g) => g.id === this.startId)) this.open(this.startId)
    else this.renderList()
  }

  renderList() {
    const { app } = this
    this.game = null
    app.board.setOrientation(app.side)
    app.board.show(START_FEN, { animated: true })
    app.controls.innerHTML = ''
    app.panel.innerHTML = `
      <div class="panel-head">
        <p class="eyebrow">Games</p>
        <h2>Your reviewed games</h2>
        <p class="muted">Replay real games with the coach's notes. Each mistake shows the better move on the board.</p>
      </div>
      <ul class="line-list">
        ${this.games
          .map((g) => {
            const misses = g.plies.filter((p) => p.better && p.color === g.side).length
            return `<li><button class="line-item" data-game="${g.id}">
              <span class="line-name">${esc(g.title)}</span>
              <span class="line-meta">${esc(g.date)} · as ${sideName(g.side)} · ${esc(g.result)} · ${misses} better move${misses === 1 ? '' : 's'}</span>
            </button></li>`
          })
          .join('')}
      </ul>`
    $$('[data-game]', app.panel).forEach((b) => b.addEventListener('click', () => this.open(b.dataset.game)))
  }

  open(id) {
    this.openGame(this.games.find((g) => g.id === id))
  }

  /** Shows a built game. `back` is the label of the button that returns to the list. */
  openGame(game, { back = '← All games' } = {}) {
    const { app } = this
    this.game = game
    this.ply = 0
    this.showBetter = false
    const g = this.game
    app.board.setOrientation(g.side)
    app.panel.innerHTML = `
      <div class="panel-head">
        <button class="link back" data-act="back">${esc(back)}</button>
        <p class="eyebrow">${esc(g.date)} · as ${sideName(g.side)} · ${esc(g.result)}</p>
        <h2>${esc(g.title)}</h2>
        <p class="muted">${esc(g.white)} vs ${esc(g.black)} · <a href="${esc(g.url)}" target="_blank" rel="noopener">open on chess.com</a></p>
      </div>
      ${g.summary ? `<p class="summary">${esc(g.summary)}</p>` : ''}
      ${g.extraHtml || ''}
      <div class="opening-name" data-ref="name"></div>
      <div class="comment-card" data-ref="comment"></div>
      <div data-ref="moves"></div>
      <div class="coach-card tip"><p><b>What to practise</b></p><ul class="takeaways">${g.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`
    app.controls.innerHTML = `
      <div class="nav-buttons">
        <button class="btn icon" data-nav="start" title="Start (Home)" aria-label="Go to start">⏮</button>
        <button class="btn icon" data-nav="prev" title="Back (←)" aria-label="Previous move">◀</button>
        <button class="btn icon primary" data-nav="next" title="Next (→)" aria-label="Next move">▶</button>
        <button class="btn icon" data-nav="end" title="End (End)" aria-label="Go to end">⏭</button>
        <button class="btn auto" data-nav="miss" title="Jump to the next key moment (N)">Next mistake</button>
      </div>`
    app.panel.querySelector('[data-act=back]').addEventListener('click', () => this.renderList())
    $$('[data-nav]', app.controls).forEach((b) => b.addEventListener('click', () => this.nav(b.dataset.nav)))
    this.update(false)
    app.panel.scrollTop = 0
  }

  nav(where) {
    const n = this.game.plies.length
    if (where === 'miss') {
      const i = this.game.plies.findIndex((p, j) => j + 1 > this.ply && keyMoment(p))
      return this.goto(i < 0 ? n : i + 1, true)
    }
    this.goto({ start: 0, prev: this.ply - 1, next: this.ply + 1, end: n }[where])
  }

  goto(ply, showBetter = false) {
    const n = this.game.plies.length
    ply = Math.max(0, Math.min(n, ply))
    showBetter = showBetter && !!this.game.plies[ply - 1]?.better
    if (ply === this.ply && showBetter === this.showBetter) return
    if (ply === this.ply + 1) moveSound(this.game.plies[ply - 1].san)
    this.ply = ply
    this.showBetter = showBetter
    this.update(true)
  }

  update(animated) {
    const { app, game, ply } = this
    const last = game.plies[ply - 1]
    const q = (r) => app.panel.querySelector(`[data-ref=${r}]`)
    if (this.showBetter) {
      // Back to the position before the move: red is what was played, gold is the better move.
      app.board.show(last.fenBefore, { animated }).then(() => {
        if (this.ply !== ply || this.game !== game || !this.showBetter) return
        app.board.arrow(last.from, last.to, ARROW.answer)
        app.board.arrow(last.better.from, last.better.to, ARROW.hint)
      })
    } else {
      app.board.show(last ? last.fenAfter : START_FEN, { lastMove: last, animated })
    }
    q('name').textContent = openingName(game.plies.slice(0, ply).map((p) => p.san))
    const yours = last && last.color === game.side
    const b = last?.better
    q('comment').innerHTML = last
      ? `<div class="comment-move ${yours ? 'yours' : 'theirs'}">
           <span class="who">${yours ? 'Your move' : 'Opponent'}</span>
           <strong>${Math.ceil(ply / 2)}${last.color === 'w' ? '.' : '...'}${figurine(last.san)}${esc(last.annotation)}</strong>
         </div>
         ${last.comment ? `<p>${esc(last.comment)}</p>` : ''}
         ${
           b
             ? `<div class="better-move ${yours ? 'mine' : 'theirs'}">
                  <p><b>${yours ? 'Better' : 'They missed'}: ${figurine(b.san)}</b> ${esc(b.why)}</p>
                  <button class="btn" data-act="better">${this.showBetter ? 'Back to the game' : 'Show on the board'}</button>
                </div>`
             : ''
         }
         ${!last.comment && !b ? '<p class="muted">No note on this move.</p>' : ''}`
      : `<p class="muted">Press ▶ to replay the game, or <b>Next mistake</b> to jump to the key moments. On a mistake, <b>Show on the board</b> goes back one move: the red arrow is the move played, the gold arrow the better one.</p>`
    q('comment').querySelector('[data-act=better]')?.addEventListener('click', () => this.goto(ply, !this.showBetter))
    q('moves').innerHTML = moveListHtml(game.plies, ply)
    $$('.mv.click', q('moves')).forEach((el) => {
      const p = game.plies[Number(el.dataset.ply) - 1]
      if (p.better) el.classList.add(p.color === game.side ? 'miss' : 'their-miss')
      el.addEventListener('click', () => this.goto(Number(el.dataset.ply)))
    })
    const cur = q('moves').querySelector('.mv.current')
    const box = q('moves').querySelector('.movelist')
    if (cur && box) box.scrollTop = cur.offsetTop - box.offsetTop - box.clientHeight / 2
    const ctl = app.controls
    ctl.querySelector('[data-nav=prev]').disabled = ply === 0
    ctl.querySelector('[data-nav=start]').disabled = ply === 0
    ctl.querySelector('[data-nav=next]').disabled = ply === game.plies.length
    ctl.querySelector('[data-nav=end]').disabled = ply === game.plies.length
    ctl.querySelector('[data-nav=miss]').disabled = !game.plies.some((p, j) => j + 1 > ply && keyMoment(p))
  }

  onKey(e) {
    if (!this.game) return
    const map = { ArrowLeft: 'prev', ArrowRight: 'next', Home: 'start', End: 'end', n: 'miss', N: 'miss' }
    if (map[e.key]) {
      e.preventDefault()
      this.nav(map[e.key])
    } else if ((e.key === 'b' || e.key === 'B') && this.game.plies[this.ply - 1]?.better) this.goto(this.ply, !this.showBetter)
    else if (e.key === 'Escape') this.renderList()
  }
}
