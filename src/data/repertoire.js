// Italian Game repertoire.
//
// Each line is written in light PGN: move numbers are optional, and a {comment}
// belongs to the move just before it. Comments on shared moves only need to be
// written once: the tree carries them to every line that passes through.
//
// `sides` says which colour can train the line. 'w' means White plays the
// repertoire moves and the app plays Black, 'b' the reverse. A line where one
// side blunders (the Fried Liver, the Shilling trap) is only trained by the
// side that profits.

export const GROUPS = [
  { id: 'giuoco', name: 'Giuoco Piano', blurb: '3...Bc5 4.c3: the classical fight for the centre.' },
  { id: 'evans', name: 'Evans Gambit', blurb: '3...Bc5 4.b4: a pawn for time and a big centre.' },
  { id: 'twoknights', name: 'Two Knights Defence', blurb: '3...Nf6: Black counter-attacks e4.' },
  { id: 'sidelines', name: 'Sidelines & Traps', blurb: 'Rare third moves for Black and how to meet them.' },
  { id: 'french', name: 'French Defence: Advance', blurb: '1.e4 e6 2.d4 d5 3.e5: when Black answers 1.e4 with 1...e6, White grabs space and cramps the black position.' },
  // The groups below come from real games: the replies that online opponents actually play
  // instead of walking into the Italian. `intro` is how many plies "skip the first moves"
  // auto-plays, so the drill stops just before the opponent's deviation.
  { id: 'scandi', name: 'Scandinavian (1...d5)', blurb: '1.e4 d5 2.exd5: take the pawn and develop with tempo against the black queen.', intro: 1 },
  { id: 'black2', name: "Black's other second moves", blurb: 'Philidor 2...d6, Petrov 2...Nf6 and 2...Qf6: when Black does not play 2...Nc6.', intro: 3 },
  { id: 'white2', name: "White's early attacks", blurb: '2.Qh5, 2.Bc4 and 2.d4: how to meet the quick raids you face as Black.', intro: 2 },
  { id: 'knights', name: 'Four Knights & Scotch', blurb: '2...Nc6 3.Nc3 or 3.d4: when White skips 3.Bc4.', intro: 4 },
]

/** Plies that "skip the first moves" plays for you in a drill. */
export const introPlies = (groupId) => GROUPS.find((g) => g.id === groupId)?.intro ?? 5

export const LINES = [
  // ───────────────────────────── Giuoco Piano ─────────────────────────────
  {
    id: 'giuoco-main',
    group: 'giuoco',
    name: 'Main line: 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2',
    sides: ['w', 'b'],
    summary:
      'White builds the ideal pawn centre with c3 and d4. Black breaks it up with ...exd4, checks on b4 and strikes back with ...d5. The result is an open, balanced position where White has an isolated d-pawn and active pieces.',
    moves: `1.e4 {The king's pawn opens lines for the queen and the light-squared bishop and grabs the centre.}
      e5 {Black claims an equal share of the centre.}
      2.Nf3 {Develops with tempo: the knight attacks e5.}
      Nc6 {The most natural defence of e5, developing a piece.}
      3.Bc4 {The Italian bishop. It aims at f7, the weakest square in Black's camp, defended only by the king.}
      Bc5 {The Giuoco Piano ("quiet game"). Black mirrors White and aims at f2.}
      4.c3 {Prepares d4 to build a big pawn centre. It also gives the queen b3 and the bishop a retreat to c2.}
      Nf6 {Counter-attacks e4 straight away. If White pushes d4 now, Black is ready.}
      5.d4 {White strikes in the centre while the e4 pawn is under fire.}
      exd4 {Black must release the tension: 5...Bb6? 6.dxe5 wins space and the e5 pawn with tempo.}
      6.cxd4 {White now owns the ideal centre with pawns on d4 and e4.}
      Bb4+ {The bishop is attacked, so it gives check on its way out.}
      7.Bd2 {The solid answer: White offers to trade bishops. 7.Nc3 leads to the sharp Moller Attack.}
      Bxd2+ {Black trades, removing a defender of the centre.}
      8.Nbxd2 {Recapturing with the knight keeps d4 defended and develops.}
      d5! {The key freeing move. Black attacks the centre before White can play e5.}
      9.exd5 Nxd5 {Both sides have traded the e-pawn. White is left with an isolated d-pawn but more space.}
      10.Qb3 {Pressures d5 and b7 and lines up against f7 with the bishop.}
      Nce7 {Defends the d5 knight a second time without allowing a pin.}
      11.O-O O-O
      12.Rfe1 {The rook takes the half-open e-file and eyes the e7 knight.}
      c6 {Black secures d5 for good. The position is balanced: White has activity, Black targets the isolated d4 pawn.}`,
  },
  {
    id: 'giuoco-moller',
    group: 'giuoco',
    name: 'Moller Attack: 7.Nc3 Nxe4 8.O-O',
    sides: ['w', 'b'],
    summary:
      'White sacrifices the e4 and c3 pawns for a lead in development and an attack down the e-file. Black has to know the exact path to safety: ...Bxc3, ...Bf6, ...Ne7 and the key resource ...h6!',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+
      7.Nc3 {The aggressive gambit. White lets Black take on e4.}
      Nxe4 {Black accepts. Refusing with 7...d5 is also playable.}
      8.O-O {White castles into the attack, ignoring the pinned knight on c3.}
      Bxc3 {Black removes the knight, but this opens the long diagonal.}
      9.d5 {The point: White gains space and attacks c6 instead of recapturing.}
      Bf6 {The bishop retreats to a safe square, guarding g7.}
      10.Re1 {Pins the e4 knight to the e-file.}
      Ne7 {The c6 knight steps away from the d-pawn and blocks the e-file.}
      11.Rxe4 {White wins the piece back.}
      d6 {Black prepares to castle and frees the c8 bishop.}
      12.Bg5 {Trades off the defender of the dark squares around Black's king.}
      Bxg5 13.Nxg5 {Now the threat is Nxh7 or Qh5 with a crushing attack.}
      h6! {The only good move. 13...O-O? runs into 14.Nxh7!. With ...h6 Black kicks the knight first.}
      14.Qe2 {White keeps the attack going and pins along the e-file.}
      hxg5 15.Re1 {Doubling on the e-file against the e7 knight.}
      Be6 {Black blocks with the bishop.}
      16.dxe6 f6 {The dust settles. Black has extra material but an exposed king; with accurate play theory considers the chances balanced.}`,
  },
  {
    id: 'giuoco-e5',
    group: 'giuoco',
    name: '6.e5: the advance',
    sides: ['w', 'b'],
    summary:
      'Instead of recapturing on d4, White kicks the f6 knight with e5. Black answers in the centre with ...d5!, lands the knight on e4, and trades off the dark-squared bishops.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4
      6.e5 {Gains space and attacks the knight.}
      d5! {Counter-attacks the c4 bishop. The knight will go to e4, supported by the d5 pawn.}
      7.Bb5 {Pins the c6 knight and keeps pressure on d4's defender.}
      Ne4 {A strong outpost in the middle of the board.}
      8.cxd4 Bb4+ {Again the bishop checks on the way out.}
      9.Bd2 Nxd2 {Black trades off White's good bishop.}
      10.Nbxd2 O-O {Black is solid and can attack the c-file and d4. Equal.}`,
  },
  {
    id: 'giuoco-pianissimo',
    group: 'giuoco',
    name: 'Giuoco Pianissimo: 5.d3',
    sides: ['w', 'b'],
    summary:
      'The modern, slow approach played at the top level. White keeps the centre closed, expands on the queenside with a4 and b4 and prepares d4 later. Plans matter more than concrete moves here.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6
      5.d3 {The "very quiet game". White protects e4 and keeps all options open.}
      d6 {Black mirrors, solidifying e5.}
      6.O-O a6 {Gives the bishop a retreat on a7, so b4-b5 will not trap or harass it.}
      7.a4 {Gains space on the queenside and stops ...b5.}
      Ba7 {The bishop steps back early so it cannot be hit by b4 or d4.}
      8.Re1 {Supports e4 and prepares the d4 break.}
      O-O 9.h3 {Stops ...Bg4, a pin on the f3 knight.}
      h6 {Black does the same against Bg5.}
      10.Nbd2 {The knight heads for f1 and g3, a typical manoeuvre in slow Italians.}
      Re8 11.b4 {Expands on the queenside.}
      Be6 {Black challenges the c4 bishop.}
      12.Bxe6 Rxe6 {A rich middlegame with chances for both sides.}`,
  },
  {
    id: 'giuoco-d3',
    group: 'giuoco',
    name: 'Pianissimo move order: 4.d3',
    sides: ['w', 'b'],
    summary:
      'White plays d3 before c3, the most common choice at club level. The plans match the 5.d3 line: a slow build-up with Re1, Bb3, Nbd2-f1-g3, while Black keeps the bishop safe on a7 and challenges with ...Be6.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.d3 {Solid and flexible: e4 is protected and c3 can come later.}
      Nf6 {Develops and adds pressure on e4.}
      5.O-O {King safety first.}
      d6 {Holds e5 and opens the c8 bishop.}
      6.c3 {Now White has the same set-up as the Giuoco Pianissimo, aiming for d4 one day.}
      O-O {Black castles too.}
      7.Re1 {Supports e4 and prepares d4.}
      a6 {Makes room on a7 so the bishop cannot be hit by d4 or b4.}
      8.Bb3 {Pre-empts ...Na5 and keeps the bishop on the a2-g8 diagonal.}
      Ba7 {The bishop goes to its safe square.}
      9.h3 {Stops ...Bg4.}
      h6 {Stops Bg5.}
      10.Nbd2 {The start of the typical knight trip to f1 and g3.}
      Re8 {Supports e5 against a later d4.}
      11.Nf1 {The knight continues towards g3, eyeing f5.}
      Be6 {Black offers a bishop trade to blunt White's best piece. The game is balanced.}`,
  },

  // ───────────────────────────── Evans Gambit ─────────────────────────────
  {
    id: 'evans-lasker',
    group: 'evans',
    name: 'Accepted: Lasker Defence 6...d6 7.O-O Bb6',
    sides: ['w', 'b'],
    summary:
      'The safest way for Black to meet the Evans: give the pawn back and head for an endgame where White has little attack left. White still gets a comfortable game.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
      4.b4 {The Evans Gambit. White gives a pawn to gain time for c3 and d4.}
      Bxb4 {Accepting is the principled answer.}
      5.c3 {Hits the bishop with tempo and prepares d4.}
      Ba5 {The bishop keeps an eye on c3 and the e1-a5 diagonal.}
      6.d4 {White builds the centre at once.}
      d6 {The Lasker Defence: Black holds e5 rather than grabbing more pawns.}
      7.O-O Bb6 {The bishop retreats to safety, aiming at d4 and f2.}
      8.dxe5 dxe5 9.Qxd8+ {White trades queens; the attack is over, but White's activity remains.}
      Nxd8 10.Nxe5 {White wins back the pawn.}
      Be6 {Trades off White's strong bishop. The endgame is close to equal.}`,
  },
  {
    id: 'evans-accepted-exd4',
    group: 'evans',
    name: 'Accepted: 6...exd4 7.O-O Nge7',
    sides: ['w'],
    summary:
      'When Black takes a second pawn, White gets a huge lead in development. Ba3 stops Black from castling and the king stays in the centre.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4
      exd4 {Greedy. Black grabs another pawn and opens lines in the centre.}
      7.O-O {Castle first: the king is safe and the rook is ready for e1.}
      Nge7 {Defends against ideas on f7 and prepares ...d5.}
      8.cxd4 d5 {Black returns material to catch up in development.}
      9.exd5 Nxd5
      10.Ba3 {The key move: the bishop controls f8 and Black cannot castle.}
      Be6 {Black develops, but the king is stuck in the centre. White has more than enough for the pawn.}`,
  },
  {
    id: 'evans-declined',
    group: 'evans',
    name: 'Declined: 4...Bb6 5.a4',
    sides: ['w', 'b'],
    summary:
      'Black keeps the bishop and refuses the pawn. White uses the b4 pawn to gain queenside space with a4-a5 and tries to make the bishop uncomfortable.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4
      Bb6 {Declining: solid and avoids White's prepared attack.}
      5.a4 {Threatens a5, trapping or chasing the bishop.}
      a6 {Gives the bishop a7 as a retreat.}
      6.Nc3 Nf6 7.Nd5 {Hits the b6 bishop and f6 knight.}
      Nxd5 8.exd5 Nd4 {The knight jumps to an active square.}
      9.a5 Ba7 10.d6! {The pawn lunges forward and attacks c7. Taking it with 10...cxd6 leaves Black with a weak d-pawn.}
      O-O {Black ignores the pawn and castles.}
      11.O-O {White castles too. The d6 pawn cramps Black's queenside.}
      Qf6 {The queen joins the attack on f2 and the f3 knight.}
      12.Nxd4 {Removes Black's best piece.}
      Bxd4 {Recapture. The bishop looks strong on d4, but it can be kicked.}
      13.c3 {Kicks the bishop and prepares d4. White keeps a small edge thanks to the d6 pawn and queenside space.}`,
  },

  // ─────────────────────────── Two Knights Defence ───────────────────────────
  {
    id: 'twoknights-main',
    group: 'twoknights',
    name: '4.Ng5 d5 5.exd5 Na5: main line',
    sides: ['w', 'b'],
    summary:
      'White attacks f7 with Ng5. Black gives up a pawn to gain time and chase White\'s pieces. A classic gambit line where Black gets real activity for the pawn.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4
      Nf6 {The Two Knights Defence. Black counter-attacks e4 instead of copying White.}
      4.Ng5 {Goes straight for f7, attacked by both knight and bishop.}
      d5! {Blocks the bishop's diagonal. Black is ready to give a pawn for activity.}
      5.exd5 Na5! {The best move: the knight attacks the c4 bishop. 5...Nxd5? allows the Fried Liver attack.}
      6.Bb5+ {The bishop checks with tempo before retreating.}
      c6 7.dxc6 bxc6 {Black has given a pawn but has strong central pawns and open lines.}
      8.Be2 {The bishop retreats to safety.}
      h6 {Kicks the g5 knight.}
      9.Nf3 e4 {Chases the knight again, gaining space with tempo.}
      10.Ne5 Bd6 {Develops and attacks the e5 knight.}
      11.d4 exd3 {En passant capture, opening the position.}
      12.Nxd3 Qc7 {Black has a big lead in development for the pawn. Dynamic balance.}`,
  },
  {
    id: 'twoknights-morphy',
    group: 'twoknights',
    name: '4.Ng5 d5 5.exd5 Na5 6.d3',
    sides: ['w', 'b'],
    summary:
      'White keeps the extra pawn and defends c4 with the d-pawn instead of checking on b5. Black chases the knight and gives up the knight for the bishop to get the bishop pair.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5
      6.d3 {Protects the bishop and keeps the d5 pawn.}
      h6 {Kicks the knight with tempo.}
      7.Nf3 e4 {Kicks the knight again.}
      8.Qe2 {Pins the e4 pawn.}
      Nxc4 9.dxc4 Bc5 {Develops towards f2 and gets ready to castle. Black has the bishop pair and quick development for the pawn.}
      10.h3 {Stops ...Bg4, which would add a second attacker to the f3 knight.}
      O-O {With the king off the e-file the e4 pawn is no longer pinned, so ...exf3 is a real threat and the knight has to move again.}`,
  },
  {
    id: 'twoknights-friedliver',
    group: 'twoknights',
    name: 'Fried Liver: 5...Nxd5? 6.Nxf7!',
    sides: ['w'],
    summary:
      'If Black recaptures on d5 with the knight, White sacrifices on f7 and drags the king into the open. One of the most famous attacks in chess.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5
      Nxd5? {Natural but a mistake: the knight on d5 becomes a target and f7 is left with too few defenders.}
      6.Nxf7! {The Fried Liver sacrifice.}
      Kxf7 7.Qf3+ {Checks the king and attacks the pinned d5 knight.}
      Ke6 {Forced to defend the knight.}
      8.Nc3 {Piles up on the pinned knight.}
      Ncb4 {Black defends d5 and threatens Nxc2+.}
      9.O-O! {Castle and ignore the threat: 9...Nxc2? 10.Bxd5+ leaves White winning.}
      c6 {Black props up the d5 knight.}
      10.d4! {Opens the centre while the black king is still stuck on e6.}
      Qf6 {Black defends e5 and tries to cover the king.}
      11.Qe2 {The queen steps onto the e-file, lining up against e5 and the king.}
      Ke7 {The king steps away from the e-file pin.}
      12.Ne4 {Hits the queen and joins the attack. White has a pawn and a lasting attack for the piece, and the black king never finds a safe home.}`,
  },
  {
    id: 'twoknights-traxler',
    group: 'twoknights',
    name: 'Traxler: 4.Ng5 Bc5 5.Bxf7+',
    sides: ['w'],
    summary:
      'Black ignores the threat to f7 and counter-attacks f2. White can avoid the wild complications by taking on f7 with the bishop and keeping a safe extra pawn.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
      Bc5 {The Traxler Counter-attack: Black lets f7 go and aims at f2.}
      5.Bxf7+ {The practical choice: grab the pawn and drive the king out.}
      Ke7 {The king cannot go to f8 since Ne6+ would fork king and queen.}
      6.Bd5 {The bishop keeps the e6 square and the long diagonal.}
      Rf8 {Black uses the half-open f-file.}
      7.O-O d6 8.c3 {White is a pawn up with a safe king. Black's king is awkwardly placed on e7.}`,
  },
  {
    id: 'twoknights-quiet',
    group: 'twoknights',
    name: '4.d3: the quiet Two Knights',
    sides: ['w', 'b'],
    summary:
      'White avoids sharp theory and plays a Ruy Lopez-style manoeuvring game. Black develops calmly and expands on the queenside.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6
      4.d3 {Defends e4 calmly.}
      Be7 {Solid. 4...Bc5 transposes to the Giuoco Pianissimo.}
      5.O-O O-O 6.Re1 d6 7.c3
      Na5 {Hunts the c4 bishop.}
      8.Bb5 a6 9.Ba4 b5 10.Bc2 c5 {Black has gained queenside space. A strategic battle.}`,
  },
  {
    id: 'twoknights-fourknights',
    group: 'twoknights',
    name: '4.Nc3: the fork trick',
    sides: ['b'],
    summary:
      'Against the quiet 4.Nc3, Black has a neat tactic: take on e4 and use the fork ...d5 to win the piece back with a fine position.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6
      4.Nc3 {The Italian Four Knights. It looks natural but allows a trick.}
      Nxe4! {The fork trick. Black gives up the knight for a moment.}
      5.Nxe4 d5 {The pawn forks bishop and knight, winning the piece back.}
      6.Bd3 dxe4 7.Bxe4 Bd6 {Black has free development and the bishop pair.}
      8.d4 Nxd4 9.Nxd4 exd4 10.Qxd4 O-O {Black is at least equal, with active pieces.}`,
  },

  // ───────────────────────────── Sidelines & traps ─────────────────────────────
  {
    id: 'side-hungarian',
    group: 'sidelines',
    name: 'Hungarian Defence: 3...Be7',
    sides: ['w'],
    summary:
      'A passive but solid choice. White takes the centre with d4 and gains space with d5, getting a pleasant game with no risk.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4
      Be7 {The Hungarian Defence: solid, but passive.}
      4.d4 {Take the centre while Black is passive.}
      d6 5.d5 {Gains space and kicks the knight.}
      Nb8 6.Bd3 {The bishop steps back to make room for c4.}
      Nf6 7.c4 O-O 8.Nc3 {White has a big space advantage, like a King's Indian with an extra tempo.}`,
  },
  {
    id: 'side-paris',
    group: 'sidelines',
    name: 'Paris Defence: 3...d6',
    sides: ['w'],
    summary:
      'Black defends e5 with a pawn, which shuts in the f8 bishop. White opens the centre with d4 and enjoys free development.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4
      d6 {Solid but cramped: the f8 bishop is blocked in.}
      4.d4 {Open the centre while ahead in development.}
      exd4 5.Nxd4 Nf6 6.Nc3 Be7 7.O-O O-O
      8.Re1 {White has more space and freer pieces.}`,
  },
  {
    id: 'side-shilling-trap',
    group: 'sidelines',
    name: 'Blackburne Shilling: the trap',
    sides: ['b'],
    summary:
      'A cheeky trap for Black. 3...Nd4 invites White to grab e5. If White then takes on f7 too, Black mates on f3. Know it, but do not rely on it against strong players.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4
      Nd4?! {The Blackburne Shilling Gambit: objectively dubious, but full of traps.}
      4.Nxe5? {Greedy. White takes the pawn.}
      Qg5! {Attacks the knight on e5 and the g2 pawn at the same time.}
      5.Nxf7? {Going for the rook. This loses.}
      Qxg2 {Attacks the h1 rook.}
      6.Rf1 Qxe4+ {Check, picking up the e4 pawn.}
      7.Be2 Nf3# {Smothered mate. The knight cannot be taken because the bishop on e2 is pinned.}`,
  },
  {
    id: 'side-shilling-refute',
    group: 'sidelines',
    name: 'Blackburne Shilling: the refutation',
    sides: ['w'],
    summary:
      'Against 3...Nd4 do not take on e5. Trade the knight, castle, and only then attack the d4 pawn with c3. White gets a strong centre and a lead in development.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4?!
      4.Nxd4! {Trade off the annoying knight.}
      exd4 5.O-O! {Castle first. The d4 pawn is not going anywhere, and White wants Re1 before opening the centre.}
      c6 {Prepares ...d5 to blunt the c4 bishop.}
      6.Re1 {The rook backs up e4, so ...d5 can be met calmly.}
      d6 {Black settles for a solid set-up.}
      7.c3 {Now the pawn break: White opens the c-file and goes after the d4 pawn.}
      Be7 8.d3 {Keeps e4 solid. cxd4 comes next.}
      Nf6 9.cxd4 {White has the full centre and a lead in development. Black's opening has not paid off.}`,
  },

  // ─────────────────────── French Defence: Advance (as White) ───────────────────────
  {
    id: 'french-main',
    group: 'french',
    name: 'Main line: 5...Qb6 6.a3 c4',
    sides: ['w'],
    summary:
      'Black attacks the d4 pawn with ...c5, ...Nc6 and ...Qb6, and White holds it with c3 and Nf3. After 6.a3 Black usually closes the queenside with ...c4, and White answers by opening the b-file with b4.',
    moves: `1.e4
      e6 {The French Defence. Black prepares ...d5 with a pawn ready to support it.}
      2.d4 {Takes the whole centre while Black allows it.}
      d5 {Black challenges e4 straight away.}
      3.e5! {The Advance Variation. White grabs space and cramps Black: the g8 knight can no longer go to f6.}
      c5 {The standard French counter: Black attacks d4, the base of White's pawn chain.}
      4.c3 {Supports d4 with a pawn, so the chain d4-e5 stays intact.}
      Nc6 {More pressure on d4.}
      5.Nf3 {A third defender of d4. The knight also guards e5.}
      Qb6 {The queen joins the attack on d4 and eyes the b2 pawn.}
      6.a3! {Prepares b4 to gain queenside space and take the c5 square from Black.}
      c4 {Black closes the queenside so that b4 can be met by taking en passant. The centre is now locked.}
      7.Nbd2 {Develops the knight, ready to go to b3 or f1 later.}
      Na5 {The knight covers b3.}
      8.Rb1 {Prepares b4: the rook will stand on the b-file once it opens.}
      Bd7 9.h4 {Grabs space on the kingside, where Black's pieces are cramped.}
      O-O-O {Black castles long, away from White's kingside space.}
      10.b4! {Opens the b-file towards Black's king.}
      cxb3 {Black takes en passant.}
      11.Nxb3 {Recapture. The rook on b1 now looks down the open b-file at Black's king. A rich, double-edged position.}`,
  },
  {
    id: 'french-nh6',
    group: 'french',
    name: '6.a3 Nh6: the knight goes for f5',
    sides: ['w'],
    summary:
      'Black brings the knight to f5 via h6 to add a fourth attacker to d4. White strikes first with b4, then takes the knight with the bishop. Black gets the bishop pair, White a healthier pawn structure.',
    moves: `1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3
      Nh6 {The knight heads for f5 to pile up on d4. It cannot go to f6 because of the e5 pawn.}
      7.b4 {Attacks the c5 pawn and gains queenside space.}
      cxd4 {Black opens the c-file before White can take on c5.}
      8.Bxh6! {Removes the knight before it reaches f5. Black's kingside pawns are doubled.}
      gxh6 9.cxd4 {Recapture: White's centre is restored.}
      Bd7 {Black develops and prepares ...Rc8 on the open c-file.}
      10.Be2 {Develops and gets ready to castle. Black has the bishop pair, White the better structure. Roughly balanced.}`,
  },
  {
    id: 'french-bd7',
    group: 'french',
    name: '5...Bd7 6.Be2',
    sides: ['w'],
    summary:
      'Black delays ...Qb6 and brings the g8 knight to f5 via e7 instead. White develops calmly, swaps on d4 and reroutes the queenside knight to c2 to keep d4 safe.',
    moves: `1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3
      Bd7 {Black develops first and keeps ...Qb6 in reserve.}
      6.Be2 {A solid set-up: White castles quickly and keeps the centre.}
      Nge7 {The knight heads for f5 via e7.}
      7.Na3 {The knight heads for c2, where it protects d4 a second time.}
      cxd4 8.cxd4 {Recapture with the pawn: White keeps the strong d4-e5 chain.}
      Nf5 {Black piles up on d4.}
      9.Nc2 {Now d4 is held by the queen, the f3 knight and the c2 knight.}
      Be7 10.O-O {White's king is safe and the centre stands firm. Later, g4 can kick the f5 knight.}`,
  },
  {
    id: 'french-qb6',
    group: 'french',
    name: '4...Qb6 5.Nf3 Bd7: the bishop swap',
    sides: ['w'],
    summary:
      'Black brings the queen out early and plans ...Bb5 to trade the light-squared bishops: Black\'s bishop is hemmed in by its own pawns on e6 and d5. White lets the swap happen and wins time against the queen.',
    moves: `1.e4 e6 2.d4 d5 3.e5 c5 4.c3
      Qb6 {Black brings the queen out at once, before ...Nc6.}
      5.Nf3 {Defends d4 again and develops.}
      Bd7 {Black wants ...Bb5 to trade off the bad light-squared bishop.}
      6.Be2 {Develops and gets ready to castle.}
      Bb5 7.Bxb5+ {Take on b5 with check: Black has to recapture with the queen.}
      Qxb5 8.Na3 {Develops with tempo: the knight hits the queen.}
      Qd7 9.Nc2 {The knight lands on c2, where it supports d4.}
      Nc6 10.O-O {White has castled and the centre holds. Black has spent many moves with the queen.}`,
  },
  {
    id: 'french-b6',
    group: 'french',
    name: '3...b6: swapping the bad bishop',
    sides: ['w'],
    summary:
      'Black plays ...b6 and ...Ba6 to trade off the light-squared bishop, the problem piece in the French. White allows the trade and uses the time to grab space on the kingside.',
    moves: `1.e4 e6 2.d4 d5 3.e5
      b6 {Black prepares ...Ba6 to trade the bishop that is stuck behind the e6 and d5 pawns.}
      4.c3 {Keeps the centre solid: d4 is supported for good.}
      Qd7 {Prepares ...Ba6 by covering the a4 square.}
      5.Nf3 {Develops and protects d4 and e5.}
      Ba6 6.Bxa6 {Swap the bishops. Black gets the trade, but it costs time.}
      Nxa6 7.h4 {White uses the time to grab kingside space with h4 and h5. Black's king will find no comfortable home.}`,
  },
  {
    id: 'french-bd7-early',
    group: 'french',
    name: '3...Bd7: a different move order',
    sides: ['w'],
    summary:
      'Black develops the problem bishop before playing ...c5. White answers with the same set-up as always, and after ...c5 and ...Nc6 the game reaches the 5...Bd7 line by a different route.',
    moves: `1.e4 e6 2.d4 d5 3.e5
      Bd7 {A flexible move: Black develops the problem bishop first and waits to see White's set-up.}
      4.c3 {Supports d4, the same answer as against every French set-up.}
      c5 5.Nf3 {Defends d4 and e5.}
      Nc6 6.Be2 {By a different move order this is the 5...Bd7 line, so the same plan applies.}
      Nge7 7.Na3 cxd4 8.cxd4 Nf5 9.Nc2 Be7 10.O-O`,
  },
  {
    id: 'french-ne7',
    group: 'french',
    name: '3...Ne7: straight to f5',
    sides: ['w'],
    summary:
      'Black sends the g8 knight to f5 at once to pressure d4. White supports d4 with c3 and Nf3 and brings the queenside knight to c2, the same plan as in the 5...Bd7 line.',
    moves: `1.e4 e6 2.d4 d5 3.e5
      Ne7 {Black heads for f5 with the knight at once, adding pressure on d4.}
      4.c3 {Supports d4, the usual answer.}
      c5 5.Nf3 {Another defender for d4.}
      Nbc6 {Black lines up against d4: the c5 pawn, this knight and soon the other one on f5.}
      6.Na3! {The knight heads for c2 to protect d4.}
      Nf5 7.Nc2 {Now d4 is held by the queen, both knights and the c3 pawn.}
      cxd4 8.cxd4 {Recapture with the pawn and keep the d4-e5 chain.}
      Be7 9.Bd3 {Develops and challenges the strong f5 knight.}
      f6 {The usual French break against e5.}
      10.O-O {White castles. The fight now turns on e5 and the f-file.}`,
  },
  {
    id: 'french-nc6',
    group: 'french',
    name: '3...Nc6: attacking with ...f6',
    sides: ['w'],
    summary:
      'Black develops the queenside knight early, which blocks the usual ...c5 break, so Black hits e5 with ...f6 instead. After the trades on e5, White keeps a pawn there that cramps Black for good.',
    moves: `1.e4 e6 2.d4 d5 3.e5
      Nc6 {Black puts pressure on d4 straight away, but the knight blocks the c-pawn, so the usual ...c5 break is harder.}
      4.Nf3 {Defends d4 and e5.}
      f6 {Black attacks the head of the pawn chain instead.}
      5.c3 {Keeps d4 solid, so after ...fxe5 White can recapture with the knight.}
      fxe5 6.Nxe5 {Recapture with the knight, which is strong on e5.}
      Nxe5 7.dxe5 {The pawn on e5 now cramps Black: the g8 knight has no f6 square and the c8 bishop is still blocked.}`,
  },
  // ─────────────────────── Scandinavian (as White) ───────────────────────
  {
    id: 'scandi-qa5',
    group: 'scandi',
    name: 'Main line: 3...Qa5',
    sides: ['w'],
    summary:
      'Black attacks e4 at once and recaptures with the queen. You develop with tempo against it: Nc3, d4, Nf3, Bc4 and Bd2. The queen on a5 keeps getting in the way, and White ends up ahead in development.',
    moves: `1.e4 d5 {The Scandinavian. Black hits e4 straight away.}
      2.exd5 {Take the pawn. If Black recaptures with the queen, it can be chased around. 2.e5 is playable, but it gives Black an easy French-like game.}
      Qxd5 {The usual recapture.}
      3.Nc3 {Develop with tempo: the knight attacks the queen.}
      Qa5 {The most popular retreat. The queen is out of the way but can still pin the c3 knight.}
      4.d4 {Take the centre and open the c1 bishop.}
      Nf6 5.Nf3 {Develop the kingside so you can castle soon.}
      c6 {Gives the queen a retreat on c7 and stops Nb5 or Nd5.}
      6.Bc4 {Your Italian diagonal: the bishop aims at f7.}
      Bf5 {Black develops the light bishop before closing it in with ...e6.}
      7.Bd2 {Unpins the c3 knight. Now Nd5 would be a discovered attack on the a5 queen.}
      e6 8.Qe2 {Gets ready to castle long. White is well ahead in development.}
      Bb4 9.O-O-O {The king is safe on c1 and the rook joins the d-file.}
      Nbd7 10.a3 {Ask the bishop at once: it must take on c3 or retreat.}`,
  },
  {
    id: 'scandi-qe5',
    group: 'scandi',
    name: '3...Qe5+',
    sides: ['w'],
    summary:
      'A favourite below 1000: the queen gives check. Block with the bishop, then hit the queen again with Nf3. Castle, take the centre with d4, and use h3 to ask the g4 bishop. You come out with the bishop pair and a lead in development.',
    moves: `1.e4 d5 2.exd5 Qxd5 3.Nc3
      Qe5+ {Check, but it costs Black another tempo.}
      4.Be2 {Block with the bishop. It wanted to develop anyway, and Nf3 is coming with tempo.}
      Nf6 5.Nf3 {The queen is attacked again.}
      Qa5 6.O-O {Castle. You have three pieces out, Black has one.}
      c6 7.d4 {Now take the centre.}
      Bg4 8.h3 {Put the question to the bishop.}
      Bxf3 9.Bxf3 {You get the bishop pair, and the f3 bishop eyes the long diagonal.}
      e6 10.Bf4 {Develop the last minor piece. White is clearly better: more space, two bishops and a safe king.}`,
  },
  {
    id: 'scandi-qd8',
    group: 'scandi',
    name: '3...Qd8',
    sides: ['w'],
    summary:
      'The queen goes all the way home. That is solid, but it means White has gained two tempi. Take the centre, develop, castle and enjoy the extra space.',
    moves: `1.e4 d5 2.exd5 Qxd5 3.Nc3
      Qd8 {The safest square for the queen, but it is back where it started.}
      4.d4 {You have a free hand in the centre.}
      Nf6 5.Nf3 {Simple development.}
      Bg4 {Pins the knight against the queen.}
      6.Be2 {Breaks the pin and prepares to castle.}
      e6 7.O-O {Castle first.}
      Be7 8.h3 {Ask the bishop: take on f3 or retreat.}
      Bh5 9.Be3 {Finish development. White has more space and an easy game.}`,
  },
  {
    id: 'scandi-nf6',
    group: 'scandi',
    name: 'Modern: 2...Nf6',
    sides: ['w'],
    summary:
      'Black recaptures with the knight instead of the queen. Build a centre with d4 and Nf3, castle, then kick the d5 knight with c4. White gets a space advantage with no risk.',
    moves: `1.e4 d5 2.exd5
      Nf6 {The Modern Scandinavian: Black will take back with the knight.}
      3.d4 {Take the centre while Black spends a move recapturing.}
      Nxd5 4.Nf3 {Develop and keep it simple.}
      Bg4 5.Be2 {Break the pin before it starts and get ready to castle.}
      e6 6.O-O {King safety first.}
      Nc6 7.c4 {Kick the knight out of the centre with tempo.}
      Nb6 8.Nc3 {Defend d5 and develop.}
      Be7 9.d5! {Strike now: the pawn attacks the c6 knight and opens lines while Black's king is still in the centre.}
      exd5 10.cxd5 {Recapture. The c6 knight is attacked again.}
      Bxf3 11.Bxf3 {Take back with the bishop: you keep the bishop pair.}
      Ne5 12.Be4 {Keep the bishop on the long diagonal. White has more space and better pieces.}`,
  },

  // ─────────────────────── Black's other second moves (as White) ───────────────────────
  {
    id: 'black2-philidor',
    group: 'black2',
    name: 'Philidor Defence: 2...d6',
    sides: ['w'],
    summary:
      'Black defends e5 with a pawn, which shuts in the f8 bishop. Hit the centre at once with 3.d4, take back with the knight, and develop with Nc3, Bf4, Qd2 and castling long. White gets more space and freer pieces.',
    moves: `1.e4 e5 2.Nf3
      d6 {The Philidor Defence: solid but passive.}
      3.d4 {Strike in the centre. 3.Bc4 is fine too, and it sets a trap: 3...Bg4? 4.Nc3 g6? 5.Nxe5! is Legal's mate.}
      exd4 {Black gives up the centre, the most common reply.}
      4.Nxd4 {Take back. The knight is strong on d4.}
      Nf6 5.Nc3 {Defend e4 and develop.}
      Be7 6.Bf4 {Develop actively and put pressure on d6. 6.Bc4 is also fine, but the bishop does less against this solid set-up.}
      O-O 7.Qd2 {Connect the rooks and get ready to castle long.}
      Nc6 8.O-O-O {Castle long. White has more space and can later attack on the kingside with f3, g4 and h4.}`,
  },
  {
    id: 'black2-petrov',
    group: 'black2',
    name: 'Petrov Defence: 3.Nxe5 d6',
    sides: ['w'],
    summary:
      'Black copies you and attacks e4. Take on e5 first, retreat when kicked, then use d4, Bd3, castling and c4 to put pressure on the e4 knight and the d5 pawn.',
    moves: `1.e4 e5 2.Nf3
      Nf6 {The Petrov: Black counter-attacks e4 instead of defending e5.}
      3.Nxe5 {Take the pawn. Nothing defends e5.}
      d6 {The right order: kick the knight first, then take on e4.}
      4.Nf3 {Back to safety.}
      Nxe4 {Black wins the pawn back.}
      5.d4 {Take the centre and take squares away from the e4 knight.}
      d5 6.Bd3 {Develop with pressure on the e4 knight.}
      Nc6 7.O-O {Castle before opening the centre.}
      Be7 8.c4 {Hit the d5 pawn that holds up the e4 knight.}
      Nb4 9.Be2 {Keep the bishop. Black's knights look active, but they can be pushed back.}
      O-O 10.Nc3 {Add another attacker on e4 and d5. White has the easier game.}`,
  },
  {
    id: 'black2-petrov-trap',
    group: 'black2',
    name: 'Petrov: punishing 3...Nxe4?',
    sides: ['w'],
    summary:
      'A very common mistake: Black copies you once too often with 3...Nxe4. After 4.Qe2! the e4 knight is pinned. If it moves, Nc6+ wins the queen; if Black defends, White wins a pawn.',
    moves: `1.e4 e5 2.Nf3 Nf6 3.Nxe5
      Nxe4? {Copying again. This loses a pawn.}
      4.Qe2! {Pins along the e-file. If the knight moves, 5.Nc6+ is a discovered check that wins the queen.}
      Qe7 {The only good defence.}
      5.Qxe4 {Take the knight.}
      d6 {Black attacks your knight and pins it to the queen.}
      6.d4 {Defend the knight once more.}
      dxe5 7.dxe5 {You are a pawn up.}
      Nc6 8.Bb5 {Pin the knight and develop. Black has no good way to win the pawn back.}`,
  },
  {
    id: 'black2-qf6',
    group: 'black2',
    name: '2...Qf6',
    sides: ['w'],
    summary:
      'Black defends e5 with the queen. It looks natural, but the queen takes f6 from the knight and becomes a target. Develop fast, threaten Nd5, open the centre with d4 and hit the queen again with Bg5.',
    moves: `1.e4 e5 2.Nf3
      Qf6 {Defends e5, but the queen comes out early and blocks the g8 knight.}
      3.Nc3 {Develop, threatening Nd5, which would hit the queen and the c7 pawn.}
      c6 {Stops Nd5.}
      4.d4 {Open the centre while Black's queen is in the way.}
      d6 5.Bg5! {Develop with tempo: the bishop attacks the queen.}
      Qg6 6.dxe5 {Open the centre. If 6...dxe5, 7.Nxe5! wins a pawn and hits the queen.}
      Bg4 7.Qd2 {Defend and connect. If Black takes on f3, recapture with the g-pawn and the g-file opens for your rook.}
      Bxf3 8.gxf3 {The doubled pawns do not matter: you have the bishop pair and a big lead in development.}
      Nd7 9.exd6 {Clear the centre. White is clearly better.}`,
  },

  // ─────────────────────── White's early attacks (as Black) ───────────────────────
  {
    id: 'white2-qh5',
    group: 'white2',
    name: 'Queen raid: 2.Qh5',
    sides: ['b'],
    summary:
      'White brings the queen out early to attack e5 and f7. Defend e5 with 2...Nc6, block the f7 threat with ...g6 and ...Nf6, and develop with tempo against the queen. Never 2...Nf6??, which drops e5 with check.',
    moves: `1.e4 e5
      2.Qh5 {The early queen raid. It attacks e5 and f7.}
      Nc6! {Defend e5 with a developing move. Not 2...Nf6??: 3.Qxe5+ wins the pawn with check.}
      3.Bc4 {Now Qxf7# is threatened.}
      g6 {Stop the mate and kick the queen at the same time. 3...Nh6 also stops it, but the knight is badly placed on the rim.}
      4.Qf3 {The queen comes back to f3 with the same threat on f7.}
      Nf6 {Block with a developing move. Now f7 is safe.}
      5.Ne2 {White's knight cannot go to f3, the queen is there.}
      Bg7 {The bishop is strong on the long diagonal and prepares castling.}
      6.Nbc3 d6 {Solid. Black has an easy game and White's queen is misplaced.}
      7.d3 Bg4 {Hit the queen again. Every move the queen spends running is a free move for you.}
      8.Qg3 O-O {Castle. Black is fully developed and at least equal.}`,
  },
  {
    id: 'white2-bc4',
    group: 'white2',
    name: "Bishop's Opening: 2.Bc4",
    sides: ['b'],
    summary:
      'White aims the bishop at f7 straight away. Attack e4 with ...Nf6, prepare ...d5 with ...c6, and take the centre. Then trade on e4 and gain queenside space with ...a5.',
    moves: `1.e4 e5
      2.Bc4 {The Bishop's Opening: f7 is the target.}
      Nf6 {Develop and attack e4.}
      3.d3 {Defends e4.}
      c6 {Prepares ...d5 to take the centre and block the c4 bishop.}
      4.Nf3 d5 {Strike now, while White is slow.}
      5.Bb3 {The bishop steps out of the attack.}
      Bd6 {Defend e5 and get ready to castle.}
      6.O-O dxe4 {Release the tension now. The b3 bishop then hits a solid wall on c6 and e6 can be covered.}
      7.dxe4 a5 {Threatens ...a4, chasing the bishop off its diagonal.}
      8.a4 O-O {Castle. Black is at least equal and has a firm hold on e5.}`,
  },
  {
    id: 'white2-center',
    group: 'white2',
    name: 'Centre Game: 2.d4',
    sides: ['b'],
    summary:
      'Take on d4 and develop with tempo against the white queen. Pin the c3 knight with ...Bb4, castle and pile up on e4 with ...Re8.',
    moves: `1.e4 e5
      2.d4 {The Centre Game.}
      exd4 {Take. If the queen recaptures, you can develop with tempo against it.}
      3.Qxd4 Nc6 {Develop and hit the queen.}
      4.Qe3 Nf6 {Develop and attack e4.}
      5.Nc3 Bb4 {Pin the knight that defends e4.}
      6.Bd2 O-O {Castle. ...Re8 next adds a third attacker on e4.}
      7.O-O-O Re8 {Pressure on e4 and the e-file. Black is comfortable.}`,
  },

  // ─────────────────────── Four Knights & Scotch (as Black) ───────────────────────
  {
    id: 'knights-scotch4',
    group: 'knights',
    name: 'Scotch Four Knights: 4.d4',
    sides: ['b'],
    summary:
      'After 3.Nc3 Nf6 4.d4, take on d4, pin the c3 knight and strike back with ...d5. Black gets a sound centre and equal play.',
    moves: `1.e4 e5 2.Nf3 Nc6
      3.Nc3 {The Three Knights. Against 3.Nc3 Nf6 4.Bc4, the fork trick 4...Nxe4! works.}
      Nf6 {The Four Knights: the most natural reply.}
      4.d4 {The Scotch Four Knights.}
      exd4 {Take: White was attacking e5 twice.}
      5.Nxd4 Bb4 {Pin the c3 knight, so e4 is loose.}
      6.Nxc6 bxc6 {Take towards the centre.}
      7.Bd3 d5 {Hit the centre at once.}
      8.exd5 cxd5 {Black has a strong pawn on d5.}
      9.O-O O-O {Both kings are safe.}
      10.Bg5 c6 {Solid: d5 is secure and Black is equal.}`,
  },
  {
    id: 'knights-d3',
    group: 'knights',
    name: 'Four Knights: quiet 4.d3',
    sides: ['b'],
    summary:
      'When White plays slowly with 4.d3, take the centre with ...d5. After the trade on d5, develop with ...Be7 and castle. Black has the easier game.',
    moves: `1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6
      4.d3 {Solid but passive.}
      d5 {Take the centre while White is slow.}
      5.exd5 Nxd5 {The knight is strong in the centre.}
      6.Be2 Be7 {Develop and get ready to castle.}
      7.O-O O-O {Black is comfortable, with a good share of the centre.}`,
  },
  {
    id: 'knights-scotch',
    group: 'knights',
    name: 'Scotch Game: 3.d4',
    sides: ['b'],
    summary:
      'Against 3.d4 always take on d4. Then hit the d4 knight with ...Bc5 and ...Qf6, develop the g8 knight to e7, and castle.',
    moves: `1.e4 e5 2.Nf3 Nc6
      3.d4 {The Scotch: White opens the centre at once.}
      exd4 {Always take. 3...Nf6 4.d5 or 3...Bb4+ lets White gain space with tempo.}
      4.Nxd4 Bc5 {The Classical Scotch: hit the d4 knight.}
      5.Be3 Qf6 {Add a second attacker on d4.}
      6.c3 Nge7 {Develop, keeping f6 for the queen.}
      7.Bc4 O-O {Castle.}
      8.O-O Bb6 {The bishop steps out of reach of b4 and keeps the pressure on d4. Equal.}`,
  },
]

// Names for key positions, keyed by the moves from the start.
export const POSITION_NAMES = {
  '': 'Starting position',
  'e4': "King's Pawn Opening",
  'e4 e5': 'Open Game',
  'e4 e5 Nf3': "King's Knight Opening",
  'e4 e5 Nf3 Nc6': "King's Knight Opening",
  'e4 e5 Nf3 Nc6 Bc4': 'Italian Game',
  'e4 e5 Nf3 Nc6 Bc4 Bc5': 'Giuoco Piano',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3': 'Giuoco Piano',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3': 'Giuoco Pianissimo',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 d3': 'Giuoco Pianissimo',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3': 'Giuoco Piano: Moller Attack',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 e5': 'Giuoco Piano: Advance',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 b4': 'Evans Gambit',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4': 'Evans Gambit Accepted',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 d6': 'Evans Gambit: Lasker Defence',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6': 'Evans Gambit Declined',
  'e4 e5 Nf3 Nc6 Bc4 Nf6': 'Two Knights Defence',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5': 'Two Knights: Knight Attack',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5': 'Two Knights: Main Line',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5': 'Two Knights: Fried Liver territory',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7': 'Fried Liver Attack',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5': 'Two Knights: Traxler Counter-attack',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 d3': 'Two Knights: Modern 4.d3',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3': 'Italian Four Knights',
  'e4 e5 Nf3 Nc6 Bc4 Be7': 'Hungarian Defence',
  'e4 e5 Nf3 Nc6 Bc4 d6': 'Paris Defence',
  'e4 e5 Nf3 Nc6 Bc4 Nd4': 'Blackburne Shilling Gambit',
  'e4 e6': 'French Defence',
  'e4 e6 d4 d5 e5': 'French: Advance Variation',
  'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4': 'French Advance: 6...c4',
  'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 Nh6': 'French Advance: 6...Nh6',
  'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7': 'French Advance: 5...Bd7',
  'e4 e6 d4 d5 e5 c5 c3 Qb6': 'French Advance: 4...Qb6',
  'e4 e6 d4 d5 e5 b6': 'French Advance: 3...b6',
  'e4 e6 d4 d5 e5 Bd7': 'French Advance: 3...Bd7',
  'e4 e6 d4 d5 e5 Ne7': 'French Advance: 3...Ne7',
  'e4 e6 d4 d5 e5 Nc6': 'French Advance: 3...Nc6',
  'e4 d5': 'Scandinavian Defence',
  'e4 d5 exd5 Qxd5 Nc3 Qa5': 'Scandinavian: 3...Qa5',
  'e4 d5 exd5 Qxd5 Nc3 Qe5+': 'Scandinavian: 3...Qe5+',
  'e4 d5 exd5 Qxd5 Nc3 Qd8': 'Scandinavian: 3...Qd8',
  'e4 d5 exd5 Nf6': 'Scandinavian: Modern 2...Nf6',
  'e4 e5 Nf3 d6': 'Philidor Defence',
  'e4 e5 Nf3 Nf6': 'Petrov Defence',
  'e4 e5 Nf3 Nf6 Nxe5 Nxe4': 'Petrov: 3...Nxe4?',
  'e4 e5 Nf3 Qf6': "King's Knight Opening: 2...Qf6",
  'e4 e5 Qh5': "Parham Attack (2.Qh5)",
  'e4 e5 Bc4': "Bishop's Opening",
  'e4 e5 d4': 'Centre Game',
  'e4 e5 Nf3 Nc6 Nc3': 'Three Knights',
  'e4 e5 Nf3 Nc6 Nc3 Nf6': 'Four Knights',
  'e4 e5 Nf3 Nc6 Nc3 Nf6 d4': 'Scotch Four Knights',
  'e4 e5 Nf3 Nc6 d4': 'Scotch Game',
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5': 'Scotch: Classical',
}

// Extra explanations, keyed by line id and ply number (1 = White's first move).
// Used when a move has no inline {comment}. Shared moves need a note only once.
export const NOTES = {
  'giuoco-main': {
    17: 'Trade pawns: leaving the d5 pawn would let Black take on e4 or c4.',
    21: 'Castle into safety before opening more lines.',
    22: 'Black also castles; both kings are safe and the fight is about the d4 pawn.',
  },
  'giuoco-moller': {
    24: 'Trade bishops. Leaving it would let White take on f6 and wreck the pawns in front of the black king.',
    28: 'Take the knight. White gets an open h-file for the queen, but has given up a lot of material.',
    31: 'White wins the bishop back and the e6 pawn digs into Black\'s position.',
  },
  'giuoco-e5': {
    15: 'Recapture and keep a pawn on d4, supporting e5.',
    17: 'Block the check by offering a bishop trade.',
    19: 'Recapture, developing the knight towards the centre.',
  },
  'giuoco-pianissimo': {
    11: 'Castle before starting any plans in the centre.',
    16: 'Black castles too: the slow battle of manoeuvres begins.',
    20: 'The rook supports e5, which matters once White plays d4.',
    23: 'Take on e6: Black has to recapture with the rook or accept doubled pawns.',
  },
  'evans-lasker': {
    13: 'Castle and get ready to open the centre.',
    15: 'Open the d-file while Black\'s king is still in the centre.',
    16: 'Recapture, keeping a pawn on e5.',
    18: 'Recapture with the knight. Black\'s king has lost castling rights but queens are off.',
  },
  'evans-accepted-exd4': {
    15: 'Recapture and rebuild the full centre with pawns on d4 and e4.',
    17: 'Take: opening the e-file is good for the side that is better developed.',
  },
  'evans-declined': {
    11: 'Develop and prepare to jump to d5.',
    12: 'Black develops and attacks e4.',
    14: 'Black trades knights, avoiding the pressure on b6.',
    15: 'Recapture, gaining space in the centre.',
    17: 'Chase the bishop to a7, where it is less active.',
    18: 'The bishop keeps its long diagonal towards f2.',
  },
  'twoknights-main': {
    9: 'Take the pawn: anything else lets Black seize the centre.',
    12: 'Black offers a second pawn to open lines and gain tempi.',
    13: 'Take it: declining gives Black a free centre.',
    17: 'The knight has to retreat, it is attacked by the h6 pawn.',
    19: 'Centralise the knight. Ne5 is active but exposed.',
    21: 'Strike back in the centre, attacking the e4 pawn base.',
    23: 'Recapture. White is a pawn up but behind in development.',
  },
  'twoknights-morphy': {
    13: 'The knight has to step back.',
    16: 'Black takes the bishop pair: the knight has done its job.',
    17: 'Recapture. White\'s doubled c-pawns control d5 and b5.',
  },
  'twoknights-traxler': {
    13: 'Castle and keep the extra pawn safely.',
  },
  'twoknights-quiet': {
    9: 'Castle first, there is no hurry in this line.',
    10: 'Black castles too.',
    11: 'Support e4 and prepare the slow d4 break.',
    12: 'Solidify e5 and free the c8 bishop.',
    13: 'Gives the bishop a retreat square on c2 and prepares d4.',
    15: 'Keep the bishop: on b5 it is out of reach of the knight.',
    16: 'Kick the bishop.',
    17: 'Keep the bishop on the a4-e8 diagonal.',
    18: 'Gain queenside space with tempo.',
    19: 'Retreat to c2, where the bishop still eyes the kingside.',
  },
  'twoknights-fourknights': {
    12: 'Take the knight back: the fork has won it back.',
    16: 'Simplify: take on d4 first.',
    18: 'Recapture and open the long diagonal for the d6 bishop.',
  },
  'side-hungarian': {
    13: 'Grab more space, building a pawn chain from c4 to e4.',
  },
  'side-paris': {
    9: 'Recapture with the knight, which is strong in the centre.',
    11: 'Develop, defending e4.',
    13: 'Castle; White is ahead in space and development.',
  },
}
