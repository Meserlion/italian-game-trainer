import { esc, attr, moveListHtml, figurine, $$ } from '../ui/dom.js'
import { ARROW, tryMove } from '../ui/board.js'
import { bookMoves, openingName, START_FEN } from '../lib/tree.js'
import { moveSound } from '../ui/sound.js'

/** Free browsing of the whole repertoire tree. Both colours can move. */
export class ExploreMode {
  constructor(app) {
    this.app = app
    this.history = [] // [{san, from, to, fenAfter, color, annotation}]
    this.cursor = 0
  }

  mount() {
    this.app.board.setOrientation(this.app.side)
    this.app.panel.innerHTML = `
      <div class="panel-head">
        <p class="eyebrow">Explore</p>
        <h2 data-ref="name"></h2>
        <p class="muted">Play moves on the board for either side, or pick a book move below. Every line from both repertoires is here.</p>
      </div>
      <div class="comment-card" data-ref="comment"></div>
      <h3 class="sub">Book moves</h3>
      <div class="book" data-ref="book"></div>
      <h3 class="sub">Lines through this position</h3>
      <div class="through" data-ref="through"></div>
      <h3 class="sub">Moves</h3>
      <div data-ref="moves"></div>`
    this.app.controls.innerHTML = `
      <div class="nav-buttons">
        <button class="btn icon" data-nav="start" title="Start (Home)" aria-label="Go to start">⏮</button>
        <button class="btn icon" data-nav="prev" title="Back (←)" aria-label="Previous move">◀</button>
        <button class="btn icon" data-nav="next" title="Forward (→)" aria-label="Next move">▶</button>
        <button class="btn icon" data-nav="flip" title="Flip board (F)" aria-label="Flip board">⇅</button>
      </div>`
    $$('[data-nav]', this.app.controls).forEach((b) => b.addEventListener('click', () => this.nav(b.dataset.nav)))
    this.update(false)
  }

  onSideChange() {
    this.app.board.setOrientation(this.app.side, true)
  }

  get fen() {
    return this.cursor ? this.history[this.cursor - 1].fenAfter : START_FEN
  }

  play(mv) {
    this.history = this.history.slice(0, this.cursor)
    this.history.push(mv)
    this.cursor++
    moveSound(mv.san)
  }

  onMove(from, to) {
    const mv = tryMove(this.fen, from, to)
    if (!mv) return false
    const book = bookMoves(this.fen).find((b) => b.san === mv.san)
    this.play({ san: mv.san, from, to, color: mv.color, fenAfter: mv.fenAfter, annotation: book?.annotation || '', comment: book?.comment || '', inBook: !!book })
    setTimeout(() => this.update(false), 30)
    return true
  }

  nav(where) {
    if (where === 'flip') return this.app.board.flip()
    const target = { start: 0, prev: this.cursor - 1, next: this.cursor + 1 }[where]
    if (target < 0 || target > this.history.length) return
    this.cursor = target
    if (where === 'next') moveSound(this.history[target - 1].san)
    this.update(true)
  }

  update(animated) {
    const { app } = this
    const fen = this.fen
    const last = this.history[this.cursor - 1]
    const book = bookMoves(fen)
    app.board.show(fen, { lastMove: last, animated }).then(() => {
      if (this.fen !== fen) return
      book.forEach((b, i) => app.board.arrow(b.from, b.to, i === 0 ? ARROW.next : ARROW.book))
    })
    app.board.enableInput('both', (f, t) => this.onMove(f, t))

    const sans = this.history.slice(0, this.cursor).map((h) => h.san)
    const q = (r) => app.panel.querySelector(`[data-ref=${r}]`)
    const outOfBook = this.history.slice(0, this.cursor).some((h) => !h.inBook)
    q('name').textContent = outOfBook ? 'Out of book' : openingName(sans)
    q('comment').innerHTML = last
      ? `<div class="comment-move"><strong>${Math.ceil(this.cursor / 2)}${last.color === 'w' ? '.' : '...'}${figurine(last.san)}${esc(last.annotation)}</strong>
         ${last.inBook ? '' : '<span class="tag warn">not in repertoire</span>'}</div>
         <p>${esc(last.comment) || (last.inBook ? '' : '<span class="muted">This move is not covered by the trainer. Go back to return to the book.</span>')}</p>`
      : '<p class="muted">The Italian Game starts 1.e4 e5 2.Nf3 Nc6 3.Bc4. Against 1...e6, White plays the French Advance: 2.d4 d5 3.e5, and against 1...d5 takes with 2.exd5. The repertoire also covers the other second moves you meet online. Click a book move or drag a piece.</p>'
    q('book').innerHTML = book.length
      ? book
          .map((b) => {
            const names = [...b.lineIds].map((id) => app.rep.byId.get(id))
            const groups = [...new Set(names.map((l) => app.rep.groups.find((g) => g.id === l.group).name))]
            // Say where the move leads: a new opening name, the only line, or the families.
            const dest = openingName([...sans, b.san])
            const info = dest !== openingName(sans) ? dest : names.length === 1 ? names[0].name : groups.join(' · ')
            return `<button class="book-move" data-san="${attr(b.san)}">
              <span class="book-san">${figurine(b.san)}${esc(b.annotation)}</span>
              <span class="book-info">${esc(info)}</span>
              <span class="book-count" title="Lines through this move">${names.length}</span>
            </button>`
          })
          .join('')
      : `<p class="muted">${this.cursor && !outOfBook ? 'End of the repertoire here. ' : ''}No book moves from this position.</p>`
    $$('.book-move', q('book')).forEach((el) =>
      el.addEventListener('click', () => {
        const b = book.find((x) => x.san === el.dataset.san)
        this.play({ san: b.san, from: b.from, to: b.to, color: fen.split(' ')[1], fenAfter: b.fenAfter, annotation: b.annotation, comment: b.comment, inBook: true })
        this.update(true)
      }),
    )
    // Lines whose move sequence starts with the current path.
    const through = outOfBook ? [] : app.rep.lines.filter((l) => sans.every((san, i) => l.plies[i]?.san === san))
    q('through').innerHTML = through.length > 8
      ? `<p class="muted">All ${through.length} lines pass through here. Play a few more moves to narrow it down.</p>`
      : through.length
      ? through
          .map((l) => {
            const sides = l.sides.map((s) => `<i class="pawn ${s}" title="Trainable as ${s === 'w' ? 'White' : 'Black'}"></i>`).join('')
            return `<button class="through-line" data-line="${l.id}"><span>${esc(l.name)}</span><span class="through-sides">${sides}</span></button>`
          })
          .join('')
      : '<p class="muted">None.</p>'
    $$('.through-line', q('through')).forEach((el) =>
      el.addEventListener('click', () => {
        const line = app.rep.byId.get(el.dataset.line)
        if (!line.sides.includes(app.side)) app.setSide(line.sides[0])
        app.go('learn', { lineId: line.id })
      }),
    )
    q('moves').innerHTML = moveListHtml(this.history, this.cursor)
    $$('.mv.click', q('moves')).forEach((el) =>
      el.addEventListener('click', () => {
        this.cursor = Number(el.dataset.ply)
        this.update(true)
      }),
    )
    const ctl = app.controls
    ctl.querySelector('[data-nav=prev]').disabled = this.cursor === 0
    ctl.querySelector('[data-nav=start]').disabled = this.cursor === 0
    ctl.querySelector('[data-nav=next]').disabled = this.cursor >= this.history.length
  }

  onKey(e) {
    const map = { ArrowLeft: 'prev', ArrowRight: 'next', Home: 'start' }
    if (map[e.key]) {
      e.preventDefault()
      this.nav(map[e.key])
    }
  }
}
