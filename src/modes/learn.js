import { esc, moveListHtml, levelPips, sideName, figurine, $$ } from '../ui/dom.js'
import { ARROW } from '../ui/board.js'
import { linesForSide, openingName, START_FEN } from '../lib/tree.js'
import { moveSound } from '../ui/sound.js'

/** Step through a line move by move, with explanations. */
export class LearnMode {
  constructor(app, opts) {
    this.app = app
    this.lineId = opts.lineId || null
    this.ply = 0
  }

  mount() {
    this.app.board.setOrientation(this.app.side)
    if (this.lineId && this.app.rep.byId.get(this.lineId)?.sides.includes(this.app.side)) this.openLine(this.lineId)
    else this.renderList()
  }

  onSideChange() {
    this.app.board.setOrientation(this.app.side, true)
    const line = this.lineId && this.app.rep.byId.get(this.lineId)
    if (line && line.sides.includes(this.app.side)) this.render()
    else this.renderList()
  }

  // ── Line list ──
  renderList() {
    this.stopAuto()
    this.lineId = null
    const { app } = this
    app.board.show(START_FEN, { animated: true })
    app.controls.innerHTML = ''
    const lines = linesForSide(app.side)
    const groups = app.rep.groups
      .map((g) => ({ g, lines: lines.filter((l) => l.group === g.id) }))
      .filter((x) => x.lines.length)
    const sum = app.progress.summary(app.side, lines)
    const { streak } = app.progress.activity()
    const first = lines[0]
    const banner = sum.started
      ? `<div class="banner">
          <div><b>${sum.due ? `${sum.due} line${sum.due > 1 ? 's' : ''} due for review` : sum.fresh ? `${sum.fresh} new line${sum.fresh > 1 ? 's' : ''} to learn` : 'All caught up'}</b>
          <span>${streak ? `🔥 ${streak}-day streak · ` : ''}${sum.mastered}/${sum.total} lines strong${sum.due && sum.fresh ? ` · ${sum.fresh} new` : ''}</span></div>
          <button class="btn primary" data-act="drill">${sum.due ? 'Review now' : sum.fresh ? 'Drill a new line' : 'Practise anyway'}</button>
        </div>`
      : `<div class="banner">
          <div><b>New here?</b><span>Start with the ${esc(first.name.split(':')[0])} of the ${esc(app.rep.groups.find((g) => g.id === first.group).name)}.</span></div>
          <button class="btn primary" data-act="first">Start learning</button>
        </div>`
    app.panel.innerHTML = `
      <div class="panel-head">
        <p class="eyebrow">Learn · as ${sideName(app.side)}</p>
        <h2>Choose a line to study</h2>
        <p class="muted">${
          app.side === 'w'
            ? 'You play White: learn how to answer each of Black\'s defences.'
            : 'You play Black: learn how to meet each of White\'s tries.'
        }</p>
      </div>
      ${banner}
      <ol class="how">
        <li><b>Learn</b><span>Step through a line and read why each move is played.</span></li>
        <li><b>Drill</b><span>The trainer plays the other side. You find your moves.</span></li>
        <li><b>Review</b><span>Lines come back for review just before you forget them.</span></li>
      </ol>
      ${groups
        .map(
          ({ g, lines }) => `
        <section class="group">
          <h3>${esc(g.name)}</h3>
          <p class="group-blurb">${esc(g.blurb)}</p>
          <ul class="line-list">
            ${lines
              .map((l) => {
                const p = app.progress.get(app.side, l.id)
                return `<li><button class="line-item" data-line="${l.id}">
                  <span class="line-name">${esc(l.name)}</span>
                  <span class="line-meta">${p.runs && app.progress.isDue(app.side, l.id) ? '<span class="tag due">due</span>' : ''}${Math.ceil(l.plies.length / 2)} moves ${levelPips(p.level)}</span>
                </button></li>`
              })
              .join('')}
          </ul>
        </section>`,
        )
        .join('')}`
    app.panel.querySelector('[data-act=drill]')?.addEventListener('click', () => app.go('drill'))
    app.panel.querySelector('[data-act=first]')?.addEventListener('click', () => this.openLine(first.id))
    $$('.line-item', app.panel).forEach((b) => b.addEventListener('click', () => this.openLine(b.dataset.line)))
  }

  // ── Single line ──
  openLine(id) {
    this.lineId = id
    this.ply = 0
    this.render()
    this.app.panel.scrollTop = 0
  }

  get line() {
    return this.app.rep.byId.get(this.lineId)
  }

  render() {
    const { app, line } = this
    const group = app.rep.groups.find((g) => g.id === line.group)
    app.panel.innerHTML = `
      <div class="panel-head">
        <button class="link back" data-act="back">← All lines</button>
        <p class="eyebrow">${esc(group.name)} · as ${sideName(app.side)}</p>
        <h2>${esc(line.name)}</h2>
      </div>
      <p class="summary">${esc(line.summary)}</p>
      <div class="opening-name" data-ref="name"></div>
      <div class="comment-card" data-ref="comment"></div>
      <div data-ref="moves"></div>
      <div class="panel-actions">
        <button class="btn primary" data-act="drill">Drill this line</button>
      </div>`
    app.controls.innerHTML = `
      <div class="nav-buttons">
        <button class="btn icon" data-nav="start" title="Start (Home)" aria-label="Go to start">⏮</button>
        <button class="btn icon" data-nav="prev" title="Back (←)" aria-label="Previous move">◀</button>
        <button class="btn icon primary" data-nav="next" title="Next (→)" aria-label="Next move">▶</button>
        <button class="btn icon" data-nav="end" title="End (End)" aria-label="Go to end">⏭</button>
        <button class="btn auto" data-act="auto" title="Play through automatically (Space)">Autoplay</button>
      </div>`
    app.controls.querySelector('[data-act=auto]').addEventListener('click', () => this.toggleAuto())
    app.panel.querySelector('[data-act=back]').addEventListener('click', () => this.renderList())
    app.panel.querySelector('[data-act=drill]').addEventListener('click', () => app.go('drill', { lineId: line.id }))
    $$('[data-nav]', app.controls).forEach((b) =>
      b.addEventListener('click', () => this.nav(b.dataset.nav)),
    )
    this.update(false)
  }

  unmount() {
    this.stopAuto()
  }

  toggleAuto() {
    if (this.auto) return this.stopAuto()
    if (this.ply >= this.line.plies.length) this.goto(0)
    const step = () => {
      if (this.ply >= this.line.plies.length) return this.stopAuto()
      this.goto(this.ply + 1)
      // Give longer comments more reading time.
      const words = (this.line.plies[this.ply - 1]?.comment || '').split(' ').length
      this.auto = setTimeout(step, 900 + words * 160)
    }
    this.auto = setTimeout(step, 300)
    this.syncAuto()
  }

  stopAuto() {
    clearTimeout(this.auto)
    this.auto = null
    this.syncAuto()
  }

  syncAuto() {
    const b = this.app.controls.querySelector('[data-act=auto]')
    if (!b) return
    b.textContent = this.auto ? 'Pause' : 'Autoplay'
    b.classList.toggle('primary', !!this.auto)
  }

  nav(where) {
    this.stopAuto()
    const n = this.line.plies.length
    const target = { start: 0, prev: this.ply - 1, next: this.ply + 1, end: n }[where]
    this.goto(target)
  }

  goto(ply) {
    const n = this.line.plies.length
    ply = Math.max(0, Math.min(n, ply))
    if (ply === this.ply) return
    const forward = ply === this.ply + 1
    this.ply = ply
    if (forward) moveSound(this.line.plies[ply - 1].san)
    this.update(true)
  }

  update(animated) {
    const { app, line, ply } = this
    const last = line.plies[ply - 1]
    const next = line.plies[ply]
    app.board.show(last ? last.fenAfter : START_FEN, { lastMove: last, animated }).then(() => {
      if (next && this.ply === ply && this.lineId === line.id) app.board.arrow(next.from, next.to, next.color === app.side ? ARROW.next : ARROW.book)
    })
    const q = (r) => app.panel.querySelector(`[data-ref=${r}]`)
    q('name').textContent = openingName(line.plies.slice(0, ply).map((p) => p.san))
    const yours = last && last.color === app.side
    q('comment').innerHTML = last
      ? `<div class="comment-move ${yours ? 'yours' : 'theirs'}">
           <span class="who">${yours ? 'Your move' : 'Opponent'}</span>
           <strong>${Math.ceil(ply / 2)}${last.color === 'w' ? '.' : '...'}${figurine(last.san)}${esc(last.annotation)}</strong>
         </div>
         <p>${esc(last.comment) || '<span class="muted">A natural developing move.</span>'}</p>`
      : `<p class="muted">Press <kbd>→</kbd> or ▶ to play through the line. The arrow shows the next move; ${
          app.side === 'w' ? 'green arrows are your moves.' : 'green arrows are your moves as Black.'
        }</p>`
    q('moves').innerHTML = moveListHtml(line.plies, ply)
    $$('.mv.click', q('moves')).forEach((el) => el.addEventListener('click', () => this.goto(Number(el.dataset.ply))))
    const cur = q('moves').querySelector('.mv.current')
    const box = q('moves').querySelector('.movelist')
    if (cur && box) box.scrollTop = cur.offsetTop - box.offsetTop - box.clientHeight / 2
    const ctl = app.controls
    ctl.querySelector('[data-nav=prev]').disabled = ply === 0
    ctl.querySelector('[data-nav=start]').disabled = ply === 0
    ctl.querySelector('[data-nav=next]').disabled = ply === line.plies.length
    ctl.querySelector('[data-nav=end]').disabled = ply === line.plies.length
  }

  onKey(e) {
    if (!this.lineId) return
    const map = { ArrowLeft: 'prev', ArrowRight: 'next', Home: 'start', End: 'end' }
    if (map[e.key]) {
      e.preventDefault()
      this.nav(map[e.key])
    } else if (e.key === ' ') {
      e.preventDefault()
      this.toggleAuto()
    } else if (e.key === 'Escape') this.renderList()
  }
}
