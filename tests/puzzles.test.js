import { describe, it, expect } from 'vitest'
import { PuzzleProgress, START_RATING } from '../src/lib/puzzles.js'

function memoryStorage() {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}
const P = (id, rating, themes = ['fork']) => ({ id, rating, themes })

describe('PuzzleProgress', () => {
  it('rises on solves and falls on misses, more for surprises', () => {
    const p = new PuzzleProgress(memoryStorage())
    const up = p.record(P('a', 1200), true) // beating a hard puzzle: big gain
    expect(up).toBeGreaterThan(30)
    const down = p.record(P('b', 500), false) // failing an easy one: big loss
    expect(down).toBeLessThan(-30)
    expect(p.data.streak).toBe(0)
  })

  it('picks puzzles near the rating, matching the theme, unseen first', () => {
    const store = memoryStorage()
    const p = new PuzzleProgress(store)
    const list = [P('easy', 400), P('near', START_RATING + 20), P('hard', 1500), P('mate', START_RATING, ['mateIn1'])]
    const first = () => 0
    expect(p.pick(list, 'fork', null, first).id).toBe('near')
    expect(p.pick(list, 'mateIn1', null, first).id).toBe('mate')
    p.record(list[1], true)
    expect(p.pick(list, 'fork', null, first).id).not.toBe('near')
  })

  it('persists between sessions', () => {
    const store = memoryStorage()
    new PuzzleProgress(store).record(P('a', 800), true)
    expect(new PuzzleProgress(store).data.solved).toBe(1)
  })
})

describe('puzzle data', async () => {
  const { Chess } = await import('chess.js')
  const { default: PUZZLES } = await import('../src/data/puzzles.json')
  const { THEMES } = await import('../src/lib/puzzles.js')

  it('has enough puzzles for every theme in the menu', () => {
    for (const t of THEMES.filter((t) => t.id)) expect(PUZZLES.filter((p) => p.themes.includes(t.id)).length, t.id).toBeGreaterThanOrEqual(15)
  })

  it('every solution is legal, and mates really mate', () => {
    for (const p of PUZZLES) {
      const c = new Chess(p.fen)
      for (const u of p.moves) expect(() => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }), p.id).not.toThrow()
      if (p.themes.includes('mateIn1') || p.themes.includes('mateIn2')) expect(c.isCheckmate(), p.id).toBe(true)
      expect(p.moves.length % 2, p.id).toBe(1) // the solver plays first and last
    }
  })
})
