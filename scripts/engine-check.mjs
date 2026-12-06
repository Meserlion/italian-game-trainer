// Checks every move the trainee plays against Lichess cloud evaluations
// (https://lichess.org/api#tag/Analysis). Only board positions are sent.
//
// Usage: npm run engine-check [-- line-id,line-id]
// Prints moves that lose 0.4 pawns or more against the engine's best move.
// Some are deliberate (the Evans Gambit, trap lines); the rest are worth a look.
import { Chess } from 'chess.js'
import { repertoire } from '../src/lib/tree.js'

const THRESHOLD = 40 // centipawns
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const cache = new Map()

async function cloudEval(fen) {
  if (cache.has(fen)) return cache.get(fen)
  for (;;) {
    const res = await fetch(`https://lichess.org/api/cloud-eval?multiPv=5&fen=${encodeURIComponent(fen)}`)
    await sleep(1100) // stay well inside the rate limit
    if (res.status === 429) {
      await sleep(61000)
      continue
    }
    const out = res.status === 200 ? await res.json() : null
    cache.set(fen, out)
    return out
  }
}

// Lichess scores are from White's point of view; mate counts as ±100 pawns.
const score = (pv) => (pv.mate !== undefined ? Math.sign(pv.mate) * 10000 : pv.cp)
// Lichess writes castling as king takes rook.
const CASTLE = { e1h1: 'e1g1', e1a1: 'e1c1', e8h8: 'e8g8', e8a8: 'e8c8' }
const firstMove = (fen, pv) => {
  const m = pv.moves.split(' ')[0]
  return CASTLE[m] && new Chess(fen).get(m.slice(0, 2))?.type === 'k' ? CASTLE[m] : m
}
const toSan = (fen, uci) => new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san

const only = process.argv[2]?.split(',')
const seen = new Set()
let checked = 0, flagged = 0, missing = 0
for (const line of repertoire.lines.filter((l) => !only || only.includes(l.id))) {
  for (const [i, p] of line.plies.entries()) {
    if (i < 5 || !line.sides.includes(p.color) || seen.has(p.fenBefore + p.san)) continue
    seen.add(p.fenBefore + p.san)
    const ev = await cloudEval(p.fenBefore)
    if (!ev) {
      missing++
      console.log(`?  ${line.id} ply ${i + 1} ${p.san}: no cloud evaluation`)
      continue
    }
    checked++
    const uci = p.from + p.to
    const hit = ev.pvs.find((pv) => firstMove(p.fenBefore, pv) === uci)
    let mine = hit ? score(hit) : null
    if (mine === null) {
      const after = await cloudEval(p.fenAfter)
      if (after) mine = score(after.pvs[0])
    }
    if (mine === null) continue
    const best = ev.pvs[0]
    const loss = (score(best) - mine) * (p.color === 'w' ? 1 : -1)
    if (loss >= THRESHOLD) {
      flagged++
      const bestSan = toSan(p.fenBefore, firstMove(p.fenBefore, best))
      console.log(`!  ${line.id} ply ${i + 1} ${p.san}: loses ${(loss / 100).toFixed(2)} (best ${bestSan}, eval ${(score(best) / 100).toFixed(2)})`)
    }
  }
}
console.log(`\n${checked} moves checked, ${flagged} flagged, ${missing} without an evaluation.`)
