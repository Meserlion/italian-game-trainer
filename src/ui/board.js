import { Chessboard, COLOR, INPUT_EVENT_TYPE, BORDER_TYPE } from 'cm-chessboard/src/Chessboard.js'
import { Markers, MARKER_TYPE } from 'cm-chessboard/src/extensions/markers/Markers.js'
import { Arrows, ARROW_TYPE } from 'cm-chessboard/src/extensions/arrows/Arrows.js'
import { Chess } from 'chess.js'

const ASSETS = './cm-assets/'
const LAST_MOVE = { class: 'marker-lastmove', slice: 'markerSquare' }
const WRONG = { class: 'marker-wrong', slice: 'markerSquare' }
const HINT = { class: 'marker-hint', slice: 'markerCircle' }

export { ARROW_TYPE }
export const ARROW = {
  next: { class: 'arrow-next' },
  hint: { class: 'arrow-hint' },
  answer: { class: 'arrow-answer' },
  book: { class: 'arrow-book' },
}

/**
 * Thin wrapper around cm-chessboard that knows about chess.js positions.
 * Move input calls `onMove(from, to)`, which returns true to accept the move.
 */
export class Board {
  constructor(el) {
    this.el = el
    this.fen = new Chess().fen()
    this.cb = new Chessboard(el, {
      position: this.fen,
      assetsUrl: ASSETS,
      style: {
        cssClass: 'italian',
        borderType: BORDER_TYPE.none,
        showCoordinates: true,
        animationDuration: 260,
        pieces: { file: 'pieces/standard.svg' },
      },
      extensions: [{ class: Markers, props: { autoMarkers: MARKER_TYPE.frame } }, { class: Arrows }],
    })
  }

  get orientation() {
    return this.cb.getOrientation()
  }

  setOrientation(side, animated = false) {
    const c = side === 'b' ? COLOR.black : COLOR.white
    if (this.cb.getOrientation() !== c) return this.cb.setOrientation(c, animated)
  }

  flip() {
    return this.cb.setOrientation(this.cb.getOrientation() === COLOR.white ? COLOR.black : COLOR.white, true)
  }

  /** Shows a position. `lastMove` is {from, to} or null. */
  async show(fen, { lastMove = null, animated = true } = {}) {
    this.fen = fen
    this.clearAnnotations()
    if (lastMove) this.markLastMove(lastMove.from, lastMove.to)
    await this.cb.setPosition(fen, animated)
  }

  markLastMove(from, to) {
    this.cb.removeMarkers(LAST_MOVE)
    this.cb.addMarker(LAST_MOVE, from)
    this.cb.addMarker(LAST_MOVE, to)
  }

  clearAnnotations() {
    this.cb.removeArrows()
    this.cb.removeMarkers(WRONG)
    this.cb.removeMarkers(HINT)
    this.cb.removeMarkers(LAST_MOVE)
  }

  clearArrows() {
    this.cb.removeArrows()
  }

  arrow(from, to, type = ARROW.next) {
    this.cb.addArrow(type, from, to)
  }

  markWrong(square) {
    this.cb.removeMarkers(WRONG)
    this.cb.addMarker(WRONG, square)
    setTimeout(() => this.cb.removeMarkers(WRONG), 900)
  }

  markHint(square) {
    this.cb.removeMarkers(HINT)
    this.cb.addMarker(HINT, square)
  }

  shake() {
    this.el.classList.remove('shake')
    void this.el.offsetWidth
    this.el.classList.add('shake')
  }

  /** Enables input for `side` ('w', 'b' or 'both'). */
  enableInput(side, onMove) {
    this.disableInput()
    const color = side === 'w' ? COLOR.white : side === 'b' ? COLOR.black : undefined
    this.cb.enableMoveInput((event) => {
      const chess = new Chess(this.fen)
      switch (event.type) {
        case INPUT_EVENT_TYPE.moveInputStarted: {
          const moves = chess.moves({ square: event.squareFrom, verbose: true })
          this.cb.removeLegalMovesMarkers()
          if (!moves.length) return false
          this.cb.addLegalMovesMarkers(moves)
          return true
        }
        case INPUT_EVENT_TYPE.validateMoveInput: {
          this.cb.removeLegalMovesMarkers()
          const legal = chess.moves({ square: event.squareFrom, verbose: true }).find((m) => m.to === event.squareTo)
          if (!legal) return false
          return onMove(event.squareFrom, event.squareTo) === true
        }
        case INPUT_EVENT_TYPE.moveInputCanceled:
        case INPUT_EVENT_TYPE.moveInputFinished:
          this.cb.removeLegalMovesMarkers()
          break
      }
    }, color)
  }

  disableInput() {
    if (this.cb.isMoveInputEnabled()) this.cb.disableMoveInput()
  }
}

/** Plays from-to on a fen with chess.js; returns the move or null. */
export function tryMove(fen, from, to) {
  const chess = new Chess(fen)
  try {
    const mv = chess.move({ from, to, promotion: 'q' })
    return { ...mv, fenAfter: chess.fen() }
  } catch {
    return null
  }
}
