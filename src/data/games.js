// Reviewed games from real online play, newest first.
//
// `moves` is light PGN like the repertoire: a {comment} belongs to the move before it.
// `better` is keyed by ply number (1 = White's first move) and names the move that
// should have been played instead, from the position before that ply. It works for
// both sides: on an opponent's ply it shows what they missed.
//
// To add a game: copy an entry, paste the moves, and write notes for the key moments.

export const GAMES = [
  {
    id: '2026-12-09-oreqper',
    date: '2026-12-09',
    side: 'w',
    white: 'Meserkion (371)',
    black: 'oReqper (354)',
    result: 'Won by resignation',
    url: 'https://www.chess.com/game/live/189177643010',
    title: 'Giuoco Piano: a clean Italian win',
    summary:
      'A real Italian Game: the Giuoco Piano with 4.c3 and 5.d4, just like the trainer. Black left the book with 4...d6, and 6...d5? was a mistake you could punish harder with 7.exd5!. After the queen trade you collected material calmly and won.',
    takeaways: [
      'When a pawn move attacks two things, look at every capture: 7.exd5! hit the c6 knight and kept the extra pawn.',
      'Your c3 and d4 centre worked exactly as in the Giuoco Piano lines.',
      'Keep checking for loose pieces: you won a knight and a rook that were left undefended.',
    ],
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.c3 {The Giuoco Piano, as in the trainer: c3 prepares d4.}
      d6 {Black leaves the book here. The trainer line is 4...Nf6.}
      5.d4 {Right: build the centre anyway.}
      exd4 6.cxd4 {You now have the ideal pawn centre on d4 and e4.}
      d5? {A mistake. The c5 bishop is attacked by your d4 pawn, and Black opens the centre too late. The usual move is 6...Bb6 or 6...Bb4+.}
      7.dxc5 {Wins the bishop, but Black wins your bishop back.}
      dxc4 8.Qxd8+ Nxd8 {Queens are off and material is level, but Black's pawns are weak.}
      9.Nc3 Nf6 10.O-O b6 11.cxb6 cxb6
      12.Bg5 O-O 13.Bxf6 gxf6 {Black's king is now open.}
      14.Nd5 Nc6 15.Nxf6+ {You win a pawn with check.}
      Kg7 16.Nh5+ Kg6 17.Nf4+ Kh6 18.Rac1 Be6 19.Nxe6 fxe6 20.Rxc4 {You also win back the c4 pawn.}
      Ne5? {This knight is undefended.}
      21.Nxe5 {A free knight.}
      Kg5 22.Nd7 Rf4 23.Ra4 b5 24.Ra5 Rxe4 25.Nb6 Re5?
      26.Nxa8 {And a free rook. Black resigned.}`,
    better: {
      13: { san: 'exd5', why: 'Take with the e-pawn: now the c6 knight and the c5 bishop are both attacked, and Black cannot save everything. The engine rates it about +3 for White, against less than +1 after 7.dxc5.' },
    },
  },
  {
    id: '2026-12-09-ivanccioo',
    date: '2026-12-09',
    side: 'b',
    white: 'ivanccioo (317)',
    black: 'Meserkion (355)',
    result: 'Won by checkmate',
    url: 'https://www.chess.com/game/live/189176472402',
    title: 'Mate in 14 against 2.Qh5',
    summary:
      'You met the early queen raid with 2...Nc6, the move from the trainer, punished 5.Nxe5 with 5...Qxf2+ and trapped the queen with 8...Nf6. A clean win.',
    takeaways: [
      'When the white queen comes out early, develop with tempo against it.',
      'Look for checks on f2: after Nxe5, ...Qxf2+ is often there.',
      'Before every move, check every capture you can make (12...Qxh2 was free).',
    ],
    moves: `1.e4 e5
      2.Qh5 {The queen raid. You have faced this 31 times.}
      Nc6! {The right reply: defend e5 with a developing move. Not 2...Nf6??, which drops e5 with check.}
      3.Bc4 {Threatens Qxf7#.}
      Qf6 {This guards f7 too. The trainer's move is 3...g6, which kicks the queen at the same time.}
      4.Nf3 Bc5
      5.Nxe5? {White grabs the pawn, but f2 is now weak.}
      Qxf2+! {Check, winning a pawn back and wrecking White's king.}
      6.Kd1 Qxg2 {Another pawn, and the h1 rook is attacked.}
      7.Rf1 d5 {Open lines for your bishop and gain time.}
      8.exd5 Nf6! {Attacks the queen on h5.}
      9.dxc6?? {White ignores the threat.}
      Nxh5 {You win the queen.}
      10.Nxf7 Rf8 {The rook joins the attack on the f-file.}
      11.cxb7 Bxb7
      12.Nc3 Rd8?! {This works, but it gives up a rook for nothing if White defends.}
      13.Nxd8? {White takes the rook and misses the mate threat.}
      Rxf1+! {Remove the defender.}
      14.Bxf1 Qxf1# {Checkmate.}`,
    better: {
      6: { san: 'g6', why: 'The trainer line: block the f7 threat and kick the queen in one move.' },
      24: { san: 'Qxh2', why: 'A free pawn, and everything stays safe.' },
    },
  },
  {
    id: '2026-12-09-lucasgroda',
    date: '2026-12-09',
    side: 'b',
    white: 'LucasGroda (326)',
    black: 'Meserkion (348)',
    result: 'Won (White abandoned)',
    url: 'https://www.chess.com/game/live/189175389628',
    title: 'Sharp attack, but free pieces missed',
    summary:
      'You left the trainer lines with 3...Bb4 and lost two tempi with the bishop, but then grabbed e4 and f2 nicely. Later you missed several free pieces and hung your queen on c3, which White did not see.',
    takeaways: [
      'Play 3...Bc5 in the Italian: it is in your repertoire.',
      'Before every move, check all captures and checks. Four misses here were free pieces.',
      'Before putting the queen on a square, check whether an enemy knight covers it.',
    ],
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4
      Bb4?! {Out of book. After 4.c3 and 5.b4 the bishop has to move twice more.}
      4.c3 Ba5 5.b4 Bb6 6.Na3 Nf6 7.Nb5
      Nxe4! {The knight trip left e4 undefended: free pawn.}
      8.Qc2 Nxf2! {Nice: the b6 bishop guards f2, so the king cannot take, and the h1 rook is attacked.}
      9.Rf1 Ng4
      10.Ng5 {This knight is undefended.}
      Nxh2? {Another pawn, but there was a whole knight to take.}
      11.Nxf7 {Forks your queen and rook.}
      Qh4+ {Good: check first.}
      12.Rf2 Rf8? {Saves the rook, but you could win White's rook instead.}
      13.g3? Qxg3? {The rook on f2 was still hanging.}
      14.d4 Qg1+ 15.Bf1 Qg3? {The f7 knight was free.}
      16.Nxe5 Rxf2 17.Qxf2
      Qxc3+?? {The b5 knight covers c3: White can take your queen.}
      18.Qd2? {White misses it.}
      Qxa1 {You win the rook.}
      19.Bh3 Bxd4 20.Nxd4 Nxd4 21.Qxh2
      Nf3+! {A fork: the knight checks the king and attacks the queen on h2. White gave up.}`,
    better: {
      6: { san: 'Bc5', why: 'The Giuoco Piano from your repertoire. After 4.c3, play 4...Nf6.' },
      20: { san: 'Qxg5', why: 'Your queen reaches g5 along the d8-h4 diagonal: the knight is free.' },
      24: { san: 'Bxf2+', why: 'The rook on f2 has no defender: take it with check.' },
      26: { san: 'Bxf2+', why: 'Still there: the rook on f2 hangs.' },
      30: { san: 'Rxf7', why: 'The f7 knight has no defender.' },
      34: { san: 'Qxf2+', why: 'Trade queens and keep your two extra pawns. On c3 the queen can be taken by the b5 knight.' },
      35: { san: 'Nxc3', why: 'White could have taken your queen.' },
    },
  },
]
