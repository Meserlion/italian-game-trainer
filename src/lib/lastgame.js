// Fetches a player's newest chess.com game and turns it into a reviewed game for the
// Games viewer: where it left the trainer's repertoire, and what the coach engine
// would have played instead at every mistake.
import { Chess } from 'chess.js'
import { bookMoves, repertoire, openingName } from './tree.js'
import { coachMove } from './engine.js'

const API = 'https://api.chess.com/pub/player'
const STANDARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** The newest standard-chess game of `username`, from the public chess.com API. */
export async function fetchLastGame(username, fetchImpl = fetch) {
  const user = encodeURIComponent(username.trim().toLowerCase())
  const res = await fetchImpl(`${API}/${user}/games/archives`, { cache: 'no-store' })
  if (res.status === 404) throw new Error(`No chess.com player called "${username}".`)
  if (!res.ok) throw new Error(`chess.com did not answer (error ${res.status}). Try again in a minute.`)
  const { archives = [] } = await res.json()
  // Look back a few months in case the newest month only has variant games.
  for (const url of archives.slice(-3).reverse()) {
    const r = await fetchImpl(url, { cache: 'no-store' })
    if (!r.ok) continue
    const { games = [] } = await r.json()
    const game = games.filter((g) => g.rules === 'chess' && (!g.initial_setup || g.initial_setup === STANDARD) && g.pgn).at(-1)
    if (game) return game
  }
  throw new Error(`No standard games found for "${username}".`)
}

/** SAN moves from a PGN: headers, {comments}, move numbers and the result are dropped. */
export function pgnSans(pgn) {
  const body = pgn.replace(/^\s*\[[^\]]*\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ').replace(/\([^)]*\)/g, ' ')
  return body
    .split(/\s+/)
    .map((t) => t.replace(/^\d+\.(\.\.)?/, ''))
    .filter((t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t) && !/^\$\d+$/.test(t))
}

const header = (pgn, name) => (pgn.match(new RegExp(`\\[${name} "([^"]*)"\\]`)) || [])[1] || ''

/** "Giuoco-Piano-Game-Main-Line-4...d6-5.d4" from chess.com's opening link, made readable. */
export function chesscomOpening(pgn) {
  const url = header(pgn, 'ECOUrl')
  if (!url) return ''
  return decodeURIComponent(url.split('/').pop()).replace(/-/g, ' ').replace(/(\d+)\.\s/g, '$1.')
}

const DRAWS = ['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient']
function resultText(mine, theirs, pgn) {
  if (mine === 'win') {
    const how = { checkmated: 'by checkmate', resigned: 'by resignation', timeout: 'on time', abandoned: '(opponent abandoned)' }[theirs]
    return `Won ${how || ''}`.trim()
  }
  if (DRAWS.includes(mine)) return 'Draw'
  const how = { checkmated: 'by checkmate', resigned: 'by resignation', timeout: 'on time', abandoned: '(abandoned)' }[mine]
  return how ? `Lost ${how}` : header(pgn, 'Termination') || 'Lost'
}

const moveLabel = (i, san) => `${Math.floor(i / 2) + 1}${i % 2 ? '...' : '.'}${san}`

/**
 * Builds a reviewed game. `onProgress(done, total)` is called while the coach checks moves;
 * the function yields to the browser between moves so the page stays responsive.
 */
export async function analyseGame(apiGame, username, { rep = repertoire, onProgress = () => {} } = {}) {
  const pgn = apiGame.pgn
  const name = username.trim().toLowerCase()
  const side = apiGame.white.username.toLowerCase() === name ? 'w' : 'b'
  const me = side === 'w' ? apiGame.white : apiGame.black
  const them = side === 'w' ? apiGame.black : apiGame.white
  const sans = pgnSans(pgn)

  const chess = new Chess()
  const plies = []
  let deviation = null // first move that left the repertoire
  for (const [i, san] of sans.entries()) {
    const fenBefore = chess.fen()
    const mv = chess.move(san)
    const ply = { san: mv.san, from: mv.from, to: mv.to, color: mv.color, fenBefore, fenAfter: chess.fen(), comment: '', annotation: '', better: null }
    if (!deviation) {
      const book = bookMoves(fenBefore, rep)
      if (!book.some((b) => b.san === mv.san)) {
        const mine = mv.color === side
        // For your own moves, only suggest moves from lines you train with this colour.
        const yours = book.filter((b) => [...b.lineIds].some((id) => rep.byId.get(id)?.sides.includes(side)))
        const expected = (mine ? yours : book)[0] || null
        deviation = { ply: i + 1, mine, san: mv.san, expected, label: moveLabel(i, mv.san) }
        if (expected) {
          const line = rep.byId.get([...expected.lineIds].find((id) => rep.byId.get(id)?.sides.includes(side)) || [...expected.lineIds][0])
          deviation.lineId = line?.sides.includes(side) ? line.id : null
          deviation.lineName = line?.name || ''
          ply.comment = mine
            ? `You left the trainer's line here. The repertoire move is ${expected.san}.`
            : `Your opponent left the trainer's lines here. The book move was ${expected.san}.`
          if (mine) ply.better = { san: expected.san, from: expected.from, to: expected.to, why: expected.comment || 'The move from your repertoire.' }
        } else {
          ply.comment = mine ? 'The trainer has no line for this position yet.' : `${mv.san} is not covered by the trainer yet.`
        }
        if (!mine) ply.comment += ' From here on, you are on your own: think about development, the centre and king safety.'
      }
    }
    plies.push(ply)
  }

  // The coach: material and mate checks on every move, yours and your opponent's.
  let blunders = 0, misses = 0, punished = 0, theirBlunders = 0
  for (const [i, p] of plies.entries()) {
    onProgress(i, plies.length)
    if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0))
    const verdict = coachMove(p.fenBefore, { from: p.from, to: p.to, promotion: p.san.match(/=([QRBN])/)?.[1]?.toLowerCase() })
    if (verdict.kind === 'ok') continue
    const mine = p.color === side
    if (mine) {
      if (verdict.kind === 'blunder') blunders++
      else misses++
      p.annotation = verdict.kind === 'blunder' ? '??' : '?'
      if (verdict.betterSan && verdict.betterSan !== p.san) {
        const b = new Chess(p.fenBefore).move(verdict.betterSan)
        p.better = { san: b.san, from: b.from, to: b.to, why: verdict.message }
      } else p.comment = [p.comment, verdict.message].filter(Boolean).join(' ')
    } else if (verdict.kind === 'blunder') {
      theirBlunders++
      p.annotation = '?'
      const next = plies[i + 1]
      const took = next && verdict.threatSan && next.san === verdict.threatSan
      if (took) punished++
      p.comment = [p.comment, `Your opponent's mistake: ${verdict.threatSan || 'it'} wins material${took ? ', and you found it.' : '.'}`].filter(Boolean).join(' ')
    }
  }
  onProgress(plies.length, plies.length)

  const opening = chesscomOpening(pgn) || openingName(plies.map((p) => p.san))
  const result = resultText(me.result, them.result, pgn)
  const takeaways = []
  if (deviation?.mine && deviation.expected) takeaways.push(`Drill the trainer line at move ${Math.ceil(deviation.ply / 2)}: ${deviation.expected.san} instead of ${deviation.san}.`)
  else if (deviation && !deviation.expected) takeaways.push(`This opening (${deviation.label}) is not in the trainer yet. Ask for it to be added if it keeps coming up.`)
  if (misses) takeaways.push(`Before every move, check every capture and every check: you missed ${misses} chance${misses > 1 ? 's' : ''} to win material or mate.`)
  if (blunders) takeaways.push(`Before every move, ask what your opponent can take next: ${blunders} of your moves gave away material or allowed mate.`)
  if (theirBlunders && punished < theirBlunders) takeaways.push(`Your opponent made ${theirBlunders} big mistake${theirBlunders > 1 ? 's' : ''} and you punished ${punished}. Look for what their last move left undefended.`)
  if (!takeaways.length) takeaways.push('A clean game: no big mistakes found. Keep drilling your lines and play the next one.')

  const book = deviation
    ? deviation.mine
      ? `You left the trainer's lines at ${deviation.label}${deviation.expected ? `; the repertoire move is ${deviation.expected.san}` : ''}.`
      : `Your opponent left the trainer's lines at ${deviation.label}.`
    : 'The whole game stayed inside the trainer lines.'
  return {
    id: `chesscom-${apiGame.uuid || apiGame.url}`,
    date: new Date(apiGame.end_time * 1000).toISOString().slice(0, 10),
    side,
    white: `${apiGame.white.username} (${apiGame.white.rating})`,
    black: `${apiGame.black.username} (${apiGame.black.rating})`,
    result,
    url: apiGame.url,
    title: opening || 'Your last game',
    summary: `${book} The coach found ${blunders} blunder${blunders === 1 ? '' : 's'} and ${misses} missed chance${misses === 1 ? '' : 's'} on your side.`,
    takeaways,
    deviation,
    stats: { blunders, misses, theirBlunders, punished },
    plies,
  }
}
