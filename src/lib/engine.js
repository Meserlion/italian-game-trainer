// A small chess engine for practice games, plus the coach that spots blunders.
// It is deliberately simple: alpha-beta search with a quiescence search on captures,
// material and piece-square tables. Weaker levels pick among good moves with some
// randomness and the occasional mistake, so games feel like playing a person at that level.
import { Chess } from 'chess.js'

export const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }
export const MATE = 100000

// ── Fast access to chess.js internals ──
// The public API computes SAN (with check and mate detection) for every generated move,
// which makes searching ~10x slower. The search uses chess.js's internal generator instead:
// moves with 0x88 squares, made and unmade in place. tests/engine.test.js checks these exist.
const gen = (c) => c._moves({ legal: true })
const make = (c, m) => c._makeMove(m)
const undo = (c) => c._undoMove()
const inCheck = (c) => c._isKingAttacked(c._turn)
const square = (sq) => 'abcdefgh'[sq & 7] + (8 - (sq >> 4))
const sanOf = (c, m) => c._moveToSan(m, gen(c))
export const internalsAvailable = () => {
  const c = new Chess()
  return ['_moves', '_makeMove', '_undoMove', '_isKingAttacked', '_moveToSan'].every((k) => typeof c[k] === 'function') && Array.isArray(c._board)
}

// Piece-square tables from White's side, rank 8 first (the "simplified evaluation function").
const PST = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
}

/** Static evaluation in centipawns from the side to move's point of view. */
export function evaluate(chess, materialOnly = false) {
  let score = 0
  const board = chess._board
  for (let sq = 0; sq < 128; sq++) {
    if (sq & 0x88) {
      sq += 7
      continue
    }
    const p = board[sq]
    if (!p) continue
    let v = VALUE[p.type]
    if (!materialOnly) {
      const r = sq >> 4, f = sq & 7
      v += PST[p.type][p.color === 'w' ? r * 8 + f : (7 - r) * 8 + f]
    }
    score += p.color === 'w' ? v : -v
  }
  return chess._turn === 'w' ? score : -score
}

// Captures first, most valuable victim by least valuable attacker; promotions too.
const orderScore = (m) => (m.captured ? 10 * VALUE[m.captured] - VALUE[m.piece] + 10000 : 0) + (m.promotion ? 8000 : 0)
const ordered = (moves) => moves.sort((a, b) => orderScore(b) - orderScore(a))

class Search {
  // qLimit caps each quiescence search, so one wild capture sequence cannot stall the game.
  constructor(materialOnly = false, qLimit = 4000) {
    this.materialOnly = materialOnly
    this.qLimit = qLimit
    this.nodes = 0
  }

  quiesce(chess, alpha, beta, depth = 0) {
    if (depth === 0) this.qnodes = 0
    this.nodes++
    this.qnodes++
    const stand = evaluate(chess, this.materialOnly)
    if (stand >= beta) return beta
    if (stand > alpha) alpha = stand
    if (depth > 8 || this.qnodes > this.qLimit) return alpha
    for (const m of ordered(gen(chess).filter((m) => m.captured || m.promotion))) {
      make(chess, m)
      const s = -this.quiesce(chess, -beta, -alpha, depth + 1)
      undo(chess)
      if (s >= beta) return beta
      if (s > alpha) alpha = s
    }
    return alpha
  }

  negamax(chess, depth, alpha, beta, ply) {
    this.nodes++
    const moves = gen(chess)
    if (!moves.length) return inCheck(chess) ? -MATE + ply : 0
    if (chess._halfMoves >= 100) return 0
    if (depth <= 0) return this.quiesce(chess, alpha, beta)
    for (const m of ordered(moves)) {
      make(chess, m)
      const s = -this.negamax(chess, depth - 1, -beta, -alpha, ply + 1)
      undo(chess)
      if (s >= beta) return beta
      if (s > alpha) alpha = s
    }
    return alpha
  }

  /**
   * Scores every root move. With a `margin`, moves more than `margin` worse than the best
   * found so far are only bounded (their score is "at most this"), which is much faster
   * and is all a level needs when it never plays clearly worse moves.
   */
  scoreMoves(chess, depth, margin = Infinity) {
    let moves = gen(chess)
    if (margin !== Infinity && depth > 1) {
      // Search the most promising moves first so the window tightens early.
      const quick = new Map(this.scoreMoves(chess, 1).map((s) => [s.move, s.score]))
      moves = moves.sort((a, b) => quick.get(b) - quick.get(a))
    }
    let best = -MATE - 1
    return moves.map((m) => {
      const san = sanOf(chess, m)
      make(chess, m)
      const alpha = margin === Infinity ? -MATE - 1 : Math.max(-MATE - 1, best - margin)
      const score = -this.negamax(chess, depth - 1, -MATE - 1, -alpha, 1)
      undo(chess)
      if (score > best) best = score
      return { move: m, san, score }
    })
  }
}

export const LEVELS = [
  { id: 1, name: 'Beginner', rating: '~400', depth: 1, mistake: 0.3, maxLoss: Infinity, temp: 120 },
  { id: 2, name: 'Novice', rating: '~600', depth: 2, mistake: 0.15, maxLoss: 350, temp: 70 },
  { id: 3, name: 'Casual', rating: '~800', depth: 2, mistake: 0.06, maxLoss: 350, temp: 35 },
  { id: 4, name: 'Club', rating: '~1000', depth: 3, mistake: 0, maxLoss: 0, temp: 12, margin: 80 },
]

const pick = (s) => ({ from: square(s.move.from), to: square(s.move.to), promotion: s.move.promotion, san: s.san })

/**
 * Picks a move for the given level. `random` is injectable for tests.
 * Returns {from, to, promotion, san}, or null when there are no legal moves.
 */
export function chooseMove(fen, levelId = 2, random = Math.random) {
  const level = LEVELS.find((l) => l.id === levelId) || LEVELS[1]
  const chess = new Chess(fen)
  const scored = new Search().scoreMoves(chess, level.depth, level.margin).sort((a, b) => b.score - a.score)
  if (!scored.length) return null
  const best = scored[0].score
  // Never miss a mate in one, at any level: even beginners see those.
  if (best >= MATE - 1) return pick(scored[0])
  if (random() < level.mistake) {
    const pool = scored.filter((s) => best - s.score <= level.maxLoss)
    return pick(pool[Math.floor(random() * pool.length)])
  }
  // Softmax over the moves: near-best moves are likely, clearly worse ones rare.
  const weights = scored.map((s) => Math.exp((s.score - best) / level.temp))
  let r = random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < scored.length; i++) {
    r -= weights[i]
    if (r <= 0) return pick(scored[i])
  }
  return pick(scored[0])
}

const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
function lossWords(cp) {
  if (cp >= 800) return 'your queen'
  if (cp >= 450) return 'a rook'
  if (cp >= 250) return 'a piece'
  return 'two pawns'
}
function gainWords(cp) {
  if (cp >= 800) return 'the queen'
  if (cp >= 450) return 'a rook'
  if (cp >= 250) return 'a piece'
  return 'material'
}

/** Mate in one for the side to move (internal move), or null. */
function mateInOne(chess) {
  for (const m of gen(chess)) {
    make(chess, m)
    const mate = inCheck(chess) && gen(chess).length === 0
    undo(chess)
    if (mate) return m
  }
  return null
}

/**
 * The coach. Looks at the move the player made from `fen` and compares it with every
 * other legal move, counting material only, after all captures are played out.
 * Returns {kind: 'ok' | 'blunder' | 'missed', message, betterSan, threatSan}.
 *  - blunder: the move hangs material (2 pawns or more) or allows mate in one.
 *  - missed:  the move was fine, but a mate or a capture that wins material was available.
 */
export function coachMove(fen, played) {
  const chess = new Chess(fen)
  const search = new Search(true)
  const before = evaluate(chess, true)
  const results = gen(chess).map((m) => {
    const san = sanOf(chess, m)
    make(chess, m)
    let score, threat = null
    const placement = -evaluate(chess) // full evaluation, to suggest a sensible safe move
    if (inCheck(chess) && gen(chess).length === 0) score = MATE
    else {
      const mate = mateInOne(chess)
      if (mate) {
        score = -MATE
        threat = { san: sanOf(chess, mate) }
      } else {
        score = -search.quiesce(chess, -MATE, MATE)
        // The opponent's best capture, to name it in the message.
        const stand = evaluate(chess, true)
        let bestGain = 0
        for (const c of gen(chess).filter((x) => x.captured)) {
          make(chess, c)
          const g = -search.quiesce(chess, -MATE, MATE) - stand
          undo(chess)
          if (g > bestGain) {
            bestGain = g
            threat = c
          }
        }
        if (threat) threat = { san: sanOf(chess, threat), captured: threat.captured, to: square(threat.to) }
      }
    }
    undo(chess)
    return { from: square(m.from), to: square(m.to), promotion: m.promotion, san, score, threat, placement }
  })
  const mine = results.find((r) => r.from === played.from && r.to === played.to && (!r.promotion || r.promotion === (played.promotion || 'q')))
  if (!mine) return { kind: 'ok' }
  const best = results.reduce((a, b) => (b.score > a.score ? b : a))
  // The move to suggest: keeps the material, and among those the best placed (not a3 when Nf3 will do).
  const safe = results.filter((r) => r.score >= best.score - 30).reduce((a, b) => (b.placement > a.placement ? b : a))
  if (best.score >= MATE && mine.score < MATE) {
    return { kind: mine.score <= -MATE ? 'blunder' : 'missed', message: `You had mate in one: ${best.san}.`, betterSan: best.san }
  }
  if (mine.score <= -MATE) {
    return { kind: 'blunder', message: `This allows checkmate: ${mine.threat.san}.`, threatSan: mine.threat.san, betterSan: best.score > -MATE ? safe.san : null }
  }
  if (best.score - mine.score >= 200) {
    const t = mine.threat
    const lost = before - mine.score // material this move gives away
    if (lost >= 200 && t) {
      const what = t.captured ? `takes your ${NAMES[t.captured]} on ${t.to}` : 'wins material'
      return { kind: 'blunder', message: `Careful: ${t.san} ${what}. This move loses ${lossWords(lost)}.`, threatSan: t.san, betterSan: safe.san }
    }
    return { kind: 'missed', message: `${best.san} wins ${gainWords(best.score - before)}. Look for captures that win material.`, betterSan: best.san }
  }
  return { kind: 'ok' }
}
