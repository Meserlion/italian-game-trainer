import { Chess } from 'chess.js'
import { parseMoves } from './tree.js'

/** Turns a reviewed game into plies with positions, and its `better` notes into moves. */
export function buildGame(game) {
  const chess = new Chess()
  const plies = parseMoves(game.moves).map((p, i) => {
    const fenBefore = chess.fen()
    const note = game.better?.[i + 1]
    let better = null
    if (note) {
      const mv = new Chess(fenBefore).move(note.san)
      better = { san: mv.san, from: mv.from, to: mv.to, why: note.why }
    }
    const mv = chess.move(p.san)
    return { ...p, san: mv.san, from: mv.from, to: mv.to, color: mv.color, fenBefore, fenAfter: chess.fen(), better }
  })
  return { ...game, plies }
}
