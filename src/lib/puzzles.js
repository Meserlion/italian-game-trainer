// Tactics puzzle progress: a personal puzzle rating (Elo-style, against each puzzle's
// Lichess rating) and puzzle selection near that rating, unseen puzzles first.

const KEY = 'italian-trainer.puzzles.v1'
export const START_RATING = 800

export const THEMES = [
  { id: '', name: 'Mixed' },
  { id: 'mateIn1', name: 'Mate in 1' },
  { id: 'mateIn2', name: 'Mate in 2' },
  { id: 'hangingPiece', name: 'Hanging pieces' },
  { id: 'fork', name: 'Forks' },
  { id: 'pin', name: 'Pins' },
  { id: 'skewer', name: 'Skewers' },
  { id: 'discoveredAttack', name: 'Discovered attacks' },
  { id: 'doubleCheck', name: 'Double check' },
  { id: 'backRankMate', name: 'Back-rank mate' },
  { id: 'trappedPiece', name: 'Trapped pieces' },
  { id: 'capturingDefender', name: 'Remove the defender' },
  { id: 'attackingF2F7', name: 'Attacking f2 / f7' },
]

/** What each pattern is and how to spot it, shown after a puzzle. */
export const LESSONS = {
  mateIn1: 'Mate in one: always look at every check first. Checks are forcing, and one of them may end the game.',
  mateIn2: 'Mate in two: a forcing first move (usually a check or a capture) leaves the opponent only one reply, then the mate follows.',
  hangingPiece: 'Hanging piece: something was left undefended. After every opponent move, ask what is attacked and what is no longer protected.',
  fork: 'Fork: one piece attacks two targets at once, and only one can be saved. Knights are the best forkers; look for squares that hit the king and the queen.',
  pin: 'Pin: a piece cannot move without exposing something more valuable behind it. Attack the pinned piece again: it cannot run away.',
  skewer: 'Skewer: like a pin in reverse. The valuable piece in front must move, and the piece behind it is lost.',
  discoveredAttack: 'Discovered attack: moving one piece opens a line for another. If the moving piece also attacks something, the opponent cannot answer both.',
  doubleCheck: 'Double check: two pieces give check at once. The only answer is a king move, so it is often deadly.',
  backRankMate: 'Back-rank mate: a king trapped behind its own pawns is mated by a rook or queen on the back rank. Give your king an escape square (luft) in time.',
  trappedPiece: 'Trapped piece: a piece with no safe squares can be won. Attack it and it has nowhere to go.',
  capturingDefender: 'Remove the defender: capture or chase away the piece that protects something, then take what it was guarding.',
  attackingF2F7: 'f2 and f7 are defended only by the king at the start. Bishops on c4 and knights on g5 aim straight at them, as in the Italian.',
}

export class PuzzleProgress {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage
    try {
      this.data = JSON.parse(storage?.getItem(KEY) || 'null')
    } catch {
      this.data = null
    }
    this.data ||= { rating: START_RATING, solved: 0, failed: 0, streak: 0, best: 0, seen: {} }
  }

  save() {
    try {
      this.storage?.setItem(KEY, JSON.stringify(this.data))
    } catch {
      /* storage blocked: stats just won't persist */
    }
  }

  /** Records a result once per puzzle attempt; returns the rating change. */
  record(puzzle, solved) {
    const d = this.data
    const games = d.solved + d.failed
    const k = games < 20 ? 40 : 24
    const expected = 1 / (1 + 10 ** ((puzzle.rating - d.rating) / 400))
    const delta = Math.round(k * ((solved ? 1 : 0) - expected))
    d.rating = Math.max(100, d.rating + delta)
    d[solved ? 'solved' : 'failed']++
    d.streak = solved ? d.streak + 1 : 0
    d.best = Math.max(d.best, d.streak)
    d.seen[puzzle.id] = solved ? 1 : 0
    this.save()
    return delta
  }

  /**
   * The next puzzle: matching the theme, not the one just shown, unseen (or failed) first,
   * and close to the player's rating. Picks at random among the closest few for variety.
   */
  pick(puzzles, theme = '', excludeId = null, random = Math.random) {
    let pool = puzzles.filter((p) => (!theme || p.themes.includes(theme)) && p.id !== excludeId)
    if (!pool.length) pool = puzzles.filter((p) => p.id !== excludeId)
    const fresh = pool.filter((p) => this.data.seen[p.id] !== 1)
    if (fresh.length) pool = fresh
    const near = [...pool].sort((a, b) => Math.abs(a.rating - this.data.rating) - Math.abs(b.rating - this.data.rating)).slice(0, 6)
    return near[Math.floor(random() * near.length)]
  }

  reset() {
    this.data = { rating: START_RATING, solved: 0, failed: 0, streak: 0, best: 0, seen: {} }
    this.save()
  }
}
