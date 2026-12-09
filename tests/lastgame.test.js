import { describe, it, expect } from 'vitest'
import { pgnSans, chesscomOpening, analyseGame, fetchLastGame } from '../src/lib/lastgame.js'

const PGN = `[Event "Live Chess"]
[White "Meserkion"]
[Black "LucasGroda"]
[Result "1-0"]
[ECOUrl "https://www.chess.com/openings/Giuoco-Piano-Game-Main-Line-4...d6-5.d4"]

1. e4 {[%clk 0:09:58.9]} 1... e5 {[%clk 0:09:59.2]} 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 d6 5. d4 exd4 6. cxd4 d5 7. dxc5 dxc4 8. Qxd8+ Nxd8 1-0
`
const apiGame = (pgn = PGN, white = 'Meserkion') => ({
  pgn,
  url: 'https://www.chess.com/game/live/1',
  uuid: 'x',
  end_time: 1796000000,
  white: { username: white, rating: 371, result: white === 'Meserkion' ? 'win' : 'resigned' },
  black: { username: white === 'Meserkion' ? 'Other' : 'Meserkion', rating: 354, result: white === 'Meserkion' ? 'resigned' : 'win' },
})

describe('last game', () => {
  it('reads moves out of a chess.com PGN', () => {
    expect(pgnSans(PGN).slice(0, 4)).toEqual(['e4', 'e5', 'Nf3', 'Nc6'])
    expect(pgnSans(PGN).at(-1)).toBe('Nxd8')
    expect(chesscomOpening(PGN)).toBe('Giuoco Piano Game Main Line 4...d6 5.d4')
  })

  it('finds where the game left the repertoire and checks the moves', async () => {
    const g = await analyseGame(apiGame(), 'meserkion')
    expect(g.side).toBe('w')
    expect(g.result).toBe('Won by resignation')
    expect(g.deviation).toMatchObject({ ply: 8, mine: false, san: 'd6' })
    expect(g.deviation.expected.san).toBe('Nf6')
    expect(g.plies).toHaveLength(16)
    expect(g.takeaways.length).toBeGreaterThan(0)
  })

  it('flags your own deviation with the repertoire move as the better move', async () => {
    const pgn = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bb4 4. c3 Ba5 1-0'
    const g = await analyseGame(apiGame(pgn, 'Other'), 'Meserkion')
    expect(g.side).toBe('b')
    expect(g.deviation).toMatchObject({ ply: 6, mine: true, san: 'Bb4' })
    expect(g.plies[5].better.san).toBe('Bc5')
    expect(g.deviation.lineId).toBeTruthy()
  })

  it('finds the newest standard game, skipping variants', async () => {
    const responses = {
      'https://api.chess.com/pub/player/meserkion/games/archives': { archives: ['A1', 'A2'] },
      A2: { games: [{ rules: 'chess', pgn: '1. e4', id: 1 }, { rules: 'chess960', pgn: '1. e4', id: 2 }] },
    }
    const fake = async (url) => ({ ok: true, status: 200, json: async () => responses[url] })
    expect((await fetchLastGame('Meserkion', fake)).id).toBe(1)
  })
})
