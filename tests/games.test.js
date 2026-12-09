import { describe, it, expect } from 'vitest'
import { GAMES } from '../src/data/games.js'
import { buildGame } from '../src/lib/games.js'

describe('reviewed games', () => {
  it('every game is legal, has unique ids and better moves that are legal', () => {
    const ids = GAMES.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const g of GAMES) {
      const built = buildGame(g) // throws on an illegal move or better move
      expect(['w', 'b']).toContain(g.side)
      expect(g.takeaways.length, g.id).toBeGreaterThan(0)
      for (const ply of Object.keys(g.better)) expect(Number(ply), `${g.id} ${ply}`).toBeLessThanOrEqual(built.plies.length)
      for (const p of built.plies.filter((x) => x.better)) expect(p.better.san, g.id).not.toBe(p.san)
    }
  })

  it('the ivanccioo game ends in mate', () => {
    const g = buildGame(GAMES.find((x) => x.id === '2026-12-09-ivanccioo'))
    expect(g.plies.at(-1).san).toBe('Qxf1#')
  })
})
