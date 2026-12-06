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
    for (let i = 0; i < 10; i++) p.record('w', 'a', 0)
    expect(p.get('w', 'a').level).toBe(MAX_LEVEL)
  })

  it('mistakes drop levels, more mistakes drop more', () => {
    const p = new Progress(memoryStorage(), () => 0)
    for (let i = 0; i < 4; i++) p.record('w', 'a', 0)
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
    p.record('w', 'c', 0) // nothing due: c due in 3 days, a and b tomorrow
    expect(p.pickNext('w', lines).id).toBe('a')
    now = 10 * DAY
    expect(p.pickNext('w', lines).id).toBe('a')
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

  it('daily log does not show up as a line', () => {
    const p = new Progress(memoryStorage(), () => 0)
    p.record('w', 'a', 0)
    expect(p.summary('w', lines).started).toBe(1)
  })
})
