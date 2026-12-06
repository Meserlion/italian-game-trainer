import { Chess } from 'chess.js'
import { LINES, GROUPS, POSITION_NAMES, NOTES } from '../data/repertoire.js'

/** Splits light PGN into [{san, comment}]. Move numbers and NAGs like ! ? are handled. */
export function parseMoves(text) {
  const out = []
  const re = /\{([^}]*)\}|([^\s{}]+)/g
  let m
  while ((m = re.exec(text))) {
    if (m[1] !== undefined) {
      if (!out.length) throw new Error(`Comment before first move: ${m[1]}`)
      const last = out[out.length - 1]
      last.comment = (last.comment ? last.comment + ' ' : '') + m[1].replace(/\s+/g, ' ').trim()
      continue
    }
    let tok = m[2].replace(/^\d+\.(\.\.)?/, '')
    if (!tok) continue
    const ann = tok.match(/[!?]+$/)
    tok = tok.replace(/[!?]+$/, '')
    out.push({ san: tok, annotation: ann ? ann[0] : '', comment: '' })
  }
  return out
}

/** Position key: piece placement, side to move, castling, en passant. */
export const fenKey = (fen) => fen.split(' ').slice(0, 4).join(' ')

export const START_FEN = new Chess().fen()

/**
 * Builds lines with full move data (SAN, from/to, FEN after) and a position map:
 * fenKey -> { moves: Map(san -> {san, from, to, fenAfter, lineIds:Set, comment, annotation}) }
 */
export function buildRepertoire(lines = LINES, notes = NOTES) {
  const positions = new Map()
  const getPos = (key) => {
    if (!positions.has(key)) positions.set(key, { moves: new Map() })
    return positions.get(key)
  }
  const built = lines.map((line) => {
    const chess = new Chess()
    const plies = parseMoves(line.moves).map((p, i) => {
      if (!p.comment && notes[line.id]?.[i + 1]) p.comment = notes[line.id][i + 1]
      const before = chess.fen()
      let mv
      try {
        mv = chess.move(p.san)
      } catch {
        throw new Error(`Illegal move ${p.san} at ply ${i + 1} in line ${line.id}`)
      }
      const node = getPos(fenKey(before))
      let entry = node.moves.get(mv.san)
      if (!entry) {
        entry = { san: mv.san, from: mv.from, to: mv.to, fenAfter: chess.fen(), lineIds: new Set(), comment: '', annotation: '' }
        node.moves.set(mv.san, entry)
      }
      entry.lineIds.add(line.id)
      if (p.comment && !entry.comment) entry.comment = p.comment
      if (p.annotation && !entry.annotation) entry.annotation = p.annotation
      return { san: mv.san, from: mv.from, to: mv.to, color: mv.color, fenBefore: before, fenAfter: chess.fen(), comment: p.comment, annotation: p.annotation }
    })
    return { ...line, plies }
  })
  // Fill comments that were written once on a shared move.
  for (const line of built) {
    for (const ply of line.plies) {
      const entry = positions.get(fenKey(ply.fenBefore)).moves.get(ply.san)
      if (!ply.comment) ply.comment = entry.comment
      if (!ply.annotation) ply.annotation = entry.annotation
    }
  }
  const byId = new Map(built.map((l) => [l.id, l]))
  return { lines: built, byId, positions, groups: GROUPS }
}

export const repertoire = buildRepertoire()

/** Known moves from a position, most common first. */
export function bookMoves(fen, rep = repertoire) {
  const node = rep.positions.get(fenKey(fen))
  if (!node) return []
  return [...node.moves.values()].sort((a, b) => b.lineIds.size - a.lineIds.size)
}

/** The deepest named position along a SAN path. */
export function openingName(sans) {
  let name = POSITION_NAMES['']
  for (let i = 1; i <= sans.length; i++) {
    const key = sans.slice(0, i).join(' ')
    if (POSITION_NAMES[key]) name = POSITION_NAMES[key]
  }
  return name
}

export const linesForSide = (side, rep = repertoire) => rep.lines.filter((l) => l.sides.includes(side))

/** Format plies as "1.e4 e5 2.Nf3" text. */
export function formatSans(sans, startPly = 0) {
  return sans
    .map((s, i) => {
      const ply = startPly + i
      if (ply % 2 === 0) return `${ply / 2 + 1}.${s}`
      return i === 0 ? `${(ply + 1) / 2}...${s}` : s
    })
    .join(' ')
}
