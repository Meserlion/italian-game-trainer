// Builds src/data/puzzles.json: easy, popular tactics puzzles from the Lichess puzzle
// database (public domain, CC0: https://database.lichess.org/#puzzles), queried through
// the Hugging Face copy of it (dataset Lichess/chess-puzzles), so there is no 900 MB download.
//
// Usage: npm run fetch-puzzles
import { writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'

const OUT = 'src/data/puzzles.json'
const BANDS = [[400, 650], [650, 900], [900, 1150], [1150, 1400]]
const PAGES_PER_BAND = 12 // 100 rows a page
const PER_THEME_PER_BAND = 14
const THEMES = ['mateIn1', 'mateIn2', 'hangingPiece', 'fork', 'pin', 'skewer', 'discoveredAttack', 'doubleCheck', 'backRankMate', 'trappedPiece', 'capturingDefender', 'attackingF2F7']
const KEEP_THEMES = new Set([...THEMES, 'mate', 'sacrifice', 'deflection', 'attraction', 'interference', 'xRayAttack', 'promotion', 'advancedPawn', 'exposedKing', 'kingsideAttack', 'defensiveMove'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function rows(lo, hi, offset) {
  const where = `"Rating">=${lo} AND "Rating"<${hi} AND "Popularity">=85 AND "NbPlays">=1500 AND "RatingDeviation"<=80`
  const url = `https://datasets-server.huggingface.co/filter?dataset=Lichess/chess-puzzles&config=default&split=train&where=${encodeURIComponent(where)}&offset=${offset}&length=100`
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url)
    if (res.ok) return (await res.json()).rows.map((r) => r.row)
    await sleep(3000 * (attempt + 1))
  }
  throw new Error(`Failed to fetch ${lo}-${hi} at ${offset}`)
}

// The database stores the position before the opponent's last move; the app wants the
// position the solver sees, with that last move highlighted.
function convert(r) {
  const [last, ...moves] = r.Moves.split(' ')
  const chess = new Chess(r.FEN)
  chess.move({ from: last.slice(0, 2), to: last.slice(2, 4), promotion: last[4] })
  return { id: r.PuzzleId, fen: chess.fen(), last, moves, rating: r.Rating, themes: r.Themes.filter((t) => KEEP_THEMES.has(t)), plays: r.NbPlays }
}

const chosen = new Map()
for (const [lo, hi] of BANDS) {
  const band = []
  for (let page = 0; page < PAGES_PER_BAND; page++) {
    band.push(...(await rows(lo, hi, page * 100)))
    await sleep(400)
  }
  // Balanced by theme: the most played puzzles of each theme in this rating band.
  band.sort((a, b) => b.NbPlays - a.NbPlays)
  for (const theme of THEMES) {
    let n = 0
    for (const r of band) {
      if (n >= PER_THEME_PER_BAND) break
      if (!r.Themes.includes(theme) || chosen.has(r.PuzzleId)) continue
      chosen.set(r.PuzzleId, convert(r))
      n++
    }
  }
  console.log(`${lo}-${hi}: ${band.length} rows, ${chosen.size} chosen so far`)
}
const all = [...chosen.values()].sort((a, b) => a.rating - b.rating)
writeFileSync(OUT, JSON.stringify(all))
const count = Object.fromEntries(THEMES.map((t) => [t, all.filter((p) => p.themes.includes(t)).length]))
console.log(`${all.length} puzzles, ratings ${all[0].rating}-${all.at(-1).rating}`, count)
