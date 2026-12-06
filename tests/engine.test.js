import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'
import { chooseMove, coachMove, evaluate, LEVELS, internalsAvailable } from '../src/lib/engine.js'

const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

describe('engine', () => {
  it('can use the chess.js internals it relies on (fails if a chess.js update renames them)', () => {
    expect(internalsAvailable()).toBe(true)
  })

  it('evaluates the start as roughly equal', () => {
    expect(Math.abs(evaluate(new Chess()))).toBeLessThan(50)
  })

  it('always plays a mate in one, even at the weakest level', () => {
    // Scholar's mate pattern: Qxf7#.
    const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4'
    for (const level of LEVELS) expect(chooseMove(fen, level.id, seeded(level.id)).san).toBe('Qxf7#')
  })

  it('takes a free queen at club level', () => {
    const fen = 'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 1 3'
    expect(chooseMove(fen, 4, seeded()).san).toBe('Bxg5')
  })

  it('returns legal moves at every level', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'
    for (const level of LEVELS) {
      const m = chooseMove(fen, level.id, seeded(7))
      expect(() => new Chess(fen).move(m)).not.toThrow()
    }
  })
})

describe('coach', () => {
  it('flags a move that hangs a piece and names the capture', () => {
    // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6: 4.Bxf7+? loses the bishop for a pawn after Kxf7.
    const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'
    const r = coachMove(fen, { from: 'c4', to: 'f7' })
    expect(r.kind).toBe('blunder')
    expect(r.threatSan).toBe('Kxf7')
  })

  it('flags a move that allows mate in one', () => {
    // 1.f3 e5 2.g4?? allows Qh4#.
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2'
    const r = coachMove(fen, { from: 'g2', to: 'g4' })
    expect(r.kind).toBe('blunder')
    expect(r.threatSan).toBe('Qh4#')
  })

  it('points out a missed free piece', () => {
    // Black's queen is loose on g5: 3.Bxg5 wins it; 3.Nc3 misses it.
    const fen = 'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 1 3'
    const r = coachMove(fen, { from: 'b1', to: 'c3' })
    expect(r.kind).toBe('missed')
    expect(r.betterSan).toBe('Bxg5')
  })

  it('stays quiet on a normal developing move', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'
    expect(coachMove(fen, { from: 'f1', to: 'c4' }).kind).toBe('ok')
  })
})
