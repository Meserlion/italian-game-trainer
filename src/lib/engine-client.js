// Promise wrapper around the engine worker.
let worker = null
let nextId = 0
const pending = new Map()

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./engine.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      const p = pending.get(data.id)
      if (!p) return
      pending.delete(data.id)
      data.error ? p.reject(new Error(data.error)) : p.resolve(data.result)
    }
  }
  return worker
}

function call(msg) {
  const id = ++nextId
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    getWorker().postMessage({ id, ...msg })
  })
}

/** The engine's move for `level` (1-4): {from, to, promotion, san}. */
export const engineMove = (fen, level) => call({ type: 'move', fen, level })

/** The coach's verdict on `move` ({from, to, promotion}) played from `fen`. */
export const coach = (fen, move) => call({ type: 'coach', fen, move })
