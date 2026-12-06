// Runs the engine off the main thread, so the board never freezes while it thinks.
import { chooseMove, coachMove } from './engine.js'

self.onmessage = ({ data }) => {
  const { id, type, fen, level, move } = data
  try {
    const result = type === 'move' ? chooseMove(fen, level) : coachMove(fen, move)
    self.postMessage({ id, result })
  } catch (err) {
    self.postMessage({ id, error: String(err?.message || err) })
  }
}
