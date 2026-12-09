import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'
import { LINES, GROUPS, POSITION_NAMES, NOTES, introPlies } from '../src/data/repertoire.js'
import { buildRepertoire, parseMoves, fenKey, openingName, formatSans } from '../src/lib/tree.js'

describe('parseMoves', () => {
  it('reads moves, numbers, annotations and comments', () => {
    const p = parseMoves('1.e4 {centre} e5 2.Nf3! Nc6?! {hmm}')
    expect(p.map((x) => x.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6'])
    expect(p[0].comment).toBe('centre')
    expect(p[2].annotation).toBe('!')
    expect(p[3].annotation).toBe('?!')
    expect(p[3].comment).toBe('hmm')
  })
})

describe('repertoire', () => {
  const rep = buildRepertoire()

  it('has unique line ids in known groups', () => {
    const ids = LINES.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
    const groups = new Set(GROUPS.map((g) => g.id))
    for (const l of LINES) expect(groups.has(l.group), l.id).toBe(true)
  })

  it('every line is legal and starts with its opening', () => {
    const START = { french: 'e4 e6 d4 d5 e5', scandi: 'e4 d5 exd5', black2: 'e4 e5 Nf3', white2: 'e4 e5', knights: 'e4 e5 Nf3 Nc6' }
    for (const line of rep.lines) {
      const start = START[line.group] || 'e4 e5 Nf3 Nc6 Bc4'
      expect(line.plies.map((p) => p.san).join(' ').startsWith(start + ' '), line.id).toBe(true)
      expect(line.plies.length, line.id).toBeGreaterThanOrEqual(8)
    }
  })

  it('every line has a side, a summary and ends on a move by its side or the opponent', () => {
    for (const line of rep.lines) {
      expect(line.sides.length, line.id).toBeGreaterThan(0)
      for (const s of line.sides) expect(['w', 'b']).toContain(s)
      expect(line.summary.length, line.id).toBeGreaterThan(40)
    }
  })

  it('no line is a prefix of another line (each must teach something new)', () => {
    const texts = rep.lines.map((l) => l.plies.map((p) => p.san).join(' '))
    texts.forEach((a, i) =>
      texts.forEach((b, j) => {
        if (i !== j) expect(b.startsWith(a + ' ') || a === b, `${rep.lines[i].id} is inside ${rep.lines[j].id}`).toBe(false)
      }),
    )
  })

  it('every move by the training side has an explanation', () => {
    for (const line of rep.lines) {
      for (const side of line.sides) {
        line.plies.forEach((p, i) => {
          if (p.color === side && i >= 4) expect(p.comment, `${line.id} ply ${i + 1} ${p.san}`).not.toBe('')
        })
      }
    }
  })

  it('notes refer to real lines and plies', () => {
    for (const [id, notes] of Object.entries(NOTES)) {
      const line = rep.byId.get(id)
      expect(line, id).toBeTruthy()
      for (const ply of Object.keys(notes)) expect(Number(ply), `${id} ${ply}`).toBeLessThanOrEqual(line.plies.length)
    }
  })

  it('position names point at real positions', () => {
    for (const key of Object.keys(POSITION_NAMES)) {
      if (!key) continue
      const chess = new Chess()
      for (const san of key.split(' ')) expect(() => chess.move(san), key).not.toThrow()
    }
  })

  it('names the main openings', () => {
    expect(openingName('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4'.split(' '))).toBe('Evans Gambit Accepted')
    expect(openingName('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7'.split(' '))).toBe('Fried Liver Attack')
    expect(openingName('e4 e6 d4 d5 e5 c5'.split(' '))).toBe('French: Advance Variation')
  })

  it('the Shilling trap ends in mate', () => {
    const line = rep.byId.get('side-shilling-trap')
    const c = new Chess(line.plies.at(-1).fenAfter)
    expect(c.isCheckmate()).toBe(true)
  })

  it('positions map links fens to moves', () => {
    const start = rep.positions.get(fenKey(new Chess().fen()))
    expect([...start.moves.keys()]).toEqual(['e4'])
  })

  it('each group stops the intro before its first branching move', () => {
    for (const g of GROUPS) {
      const ls = rep.lines.filter((l) => l.group === g.id)
      const n = introPlies(g.id)
      const intros = new Set(ls.map((l) => l.plies.slice(0, n).map((p) => p.san).join(' ')))
      expect(intros.size, g.id).toBe(1)
    }
  })

  it('formats move text', () => {
    expect(formatSans(['e4', 'e5', 'Nf3'])).toBe('1.e4 e5 2.Nf3')
    expect(formatSans(['Nc6', 'Bc4'], 3)).toBe('2...Nc6 3.Bc4')
  })
})
