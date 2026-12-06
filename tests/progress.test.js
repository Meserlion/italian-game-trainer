import { describe, it, expect } from 'vitest'
import { Progress, MAX_LEVEL, describeDue } from '../src/lib/progress.js'

function memoryStorage() {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}
const DAY = 86400000
const lines = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]

describe('Progress', () => {
  it('starts every line new and due', () => {
    const p = new Progress(memoryStorage(), () => 1000)
    expect(p.get('w', 'a').level).toBe(0)
    expect(p.isDue('w', 'a')).toBe(true)
  })

  it('clean runs climb levels and push reviews out', () => {
    let now = 0
    const p = new Progress(memoryStorage(), () => now)
    p.record('w', 'a', 0)
    expect(p.get('w', 'a').level).toBe(1)
    expect(p.get('w', 'a').due).toBe(DAY)
    for (let i = 0; i < 10; i++) {
      now = p.get('w', 'a').due
      p.record('w', 'a', 0)
    }
    expect(p.get('w', 'a').level).toBe(MAX_LEVEL)
  })

  it('practising early keeps the level and the review date', () => {
    let now = 0
    const p = new Progress(memoryStorage(), () => now)
    p.record('w', 'a', 0)
    now = DAY / 2
    const r = p.record('w', 'a', 0)
    expect(r.early).toBe(true)
    expect(p.get('w', 'a')).toMatchObject({ level: 1, due: DAY, runs: 2, clean: 2 })
    p.record('w', 'a', 1) // mistakes still count, and make it due now
    expect(p.get('w', 'a')).toMatchObject({ level: 0, due: DAY / 2 })
  })

  it('mistakes drop levels, more mistakes drop more', () => {
    let now = 0
    const p = new Progress(memoryStorage(), () => now)
    for (let i = 0; i < 4; i++) {
      now = p.get('w', 'a').due
      p.record('w', 'a', 0)
    }
    now = p.get('w', 'a').due
    p.record('w', 'a', 1)
    expect(p.get('w', 'a').level).toBe(3)
    p.record('w', 'a', 3)
    expect(p.get('w', 'a').level).toBe(1)
    p.record('w', 'a', 3)
    expect(p.get('w', 'a').level).toBe(0)
  })

  it('keeps sides separate and persists', () => {
    const store = memoryStorage()
    new Progress(store, () => 0).record('b', 'a', 0)
    const p = new Progress(store, () => 0)
    expect(p.get('b', 'a').level).toBe(1)
    expect(p.get('w', 'a').level).toBe(0)
  })

  it('picks due lines, weakest first, skipping the excluded one', () => {
    let now = 0
    const p = new Progress(memoryStorage(), () => now)
    p.record('w', 'a', 0) // a is level 1, due tomorrow
    expect(p.pickNext('w', lines).id).toBe('b')
    expect(p.pickNext('w', lines, 'b').id).toBe('c')
    p.record('w', 'b', 0)
    p.record('w', 'c', 0)
    p.record('w', 'c', 1) // c back to level 0 and due now
    expect(p.pickNext('w', lines).id).toBe('c')
    now = DAY / 2
    p.record('w', 'c', 0) // nothing due: a, b and c all due tomorrow, a first by date order
    expect(p.pickNext('w', lines).id).toBe('a')
    now = 10 * DAY
    expect(p.pickNext('w', lines).id).toBe('a')
  })

  it('exports and imports a backup, rejecting junk', () => {
    const p = new Progress(memoryStorage(), () => 0)
    p.record('w', 'a', 0)
    p.record('b', 'c', 1)
    const backup = p.export()
    const q = new Progress(memoryStorage(), () => 0)
    expect(q.import(backup)).toBe(2)
    expect(q.get('w', 'a')).toEqual(p.get('w', 'a'))
    expect(q.activity().today).toBe(2)
    expect(() => q.import('{"hello":1}')).toThrow()
    expect(() => q.import('not json')).toThrow()
    expect(q.get('w', 'a').level).toBe(1) // a failed import changes nothing
    const tampered = JSON.parse(backup)
    tampered.data['w:a'].level = 99
    tampered.data['<script>'] = { level: 1 }
    expect(q.import(JSON.stringify(tampered))).toBe(2)
    expect(q.get('w', 'a').level).toBe(MAX_LEVEL)
  })

  it('next line branches off early from the one just played', () => {
    const mk = (id, moves) => ({ id, plies: moves.split(' ').map((san) => ({ san })) })
    const ls = [mk('a', 'e4 e5 Nf3 Nc6 Bc4 Bc5'), mk('a2', 'e4 e5 Nf3 Nc6 Bc4 Nf6'), mk('f', 'e4 e6 d4 d5')]
    const p = new Progress(memoryStorage(), () => 0)
    p.record('w', 'a', 0)
    expect(p.pickNext('w', ls, 'a').id).toBe('f') // not a2, which repeats five moves
    p.record('w', 'a', 1) // reviews too: both due at level 0, the less similar one first
    p.record('w', 'a2', 1)
    p.record('w', 'f', 1)
    expect(p.pickNext('w', ls, 'a').id).toBe('f')
  })

  it('survives broken storage', () => {
    const p = new Progress({ getItem: () => '{nope', setItem: () => { throw new Error('full') } }, () => 0)
    expect(() => p.record('w', 'a', 0)).not.toThrow()
  })

  it('describes due dates', () => {
    expect(describeDue(0, 5)).toBe('due now')
    expect(describeDue(DAY, 0)).toBe('tomorrow')
    expect(describeDue(3 * DAY, 0)).toBe('in 3 days')
  })
})

describe('activity', () => {
  it('counts a streak of consecutive days', () => {
    const noon = new Date(2026, 11, 1, 12).getTime()
    let now = noon
    const p = new Progress(memoryStorage(), () => now)
    expect(p.activity()).toEqual({ streak: 0, today: 0 })
    p.record('w', 'a', 0)
    p.record('w', 'b', 0)
    expect(p.activity()).toEqual({ streak: 1, today: 2 })
    now += DAY
    expect(p.activity().streak).toBe(1) // yesterday still counts until today ends
    p.record('w', 'a', 0)
    expect(p.activity()).toEqual({ streak: 2, today: 1 })
    now += 2 * DAY
    expect(p.activity().streak).toBe(0)
  })

  it('does not lose a day of the streak across a DST change', () => {
    // Late in the day after the spring change (Europe and US both change in March).
    for (const [y, m, d] of [[2026, 2, 8], [2026, 2, 29]]) {
      let now = new Date(y, m, d - 1, 12).getTime()
      const p = new Progress(memoryStorage(), () => now)
      p.record('w', 'a', 0)
      now = new Date(y, m, d, 12).getTime()
      p.record('w', 'a', 0)
      now = new Date(y, m, d + 1, 0, 30).getTime()
      p.record('w', 'a', 0)
      expect(p.activity().streak).toBe(3)
    }
  })

  it('daily log does not show up as a line', () => {
    const p = new Progress(memoryStorage(), () => 0)
    p.record('w', 'a', 0)
    expect(p.summary('w', lines)).toMatchObject({ started: 1, fresh: 2, due: 0 })
  })

  it('serves due reviews before new lines', () => {
    let now = 0
    const p = new Progress(memoryStorage(), () => now)
    p.record('w', 'c', 0)
    now = 2 * DAY
    expect(p.pickNext('w', lines).id).toBe('c')
    expect(p.summary('w', lines).due).toBe(1)
  })
})
