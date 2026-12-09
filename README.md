# Italian Game Trainer

Learn the Italian Game (**1.e4 e5 2.Nf3 Nc6 3.Bc4**) from **both sides of the board**.
Play as White against Black's main defences, or as Black against White's main attacks.
And because many players answer 1.e4 with 1...e6, White also gets a French Advance repertoire (**1.e4 e6 2.d4 d5 3.e5**).
The trainer plays the other side and checks your moves against a curated repertoire.

**Try it: https://meserlion.github.io/italian-game-trainer/**

![Learn mode: the Fried Liver attack, with the next move arrow and an explanation for every move](docs/screenshot.jpg)

## Features

- **Learn**: step through each line move by move. Every move you play comes with a short explanation of the idea behind it.
- **Drill**: the trainer plays your opponent and you find your repertoire moves. Wrong moves are flagged, and a hint shows the piece and then the move. Reviews are blind: the line's name stays hidden until the end, and if you pick another line from your repertoire (4.b4 instead of 4.c3, say), the drill follows you. You can start drills after 3.Bc4 to skip the moves you already know.
- **Spaced repetition**: lines you play cleanly come back less often (1, 3, 7, 16, then 35 days). Lines you get wrong come back sooner. The smart queue serves due reviews first (weakest first), then new lines. Practising a line before it is due is fine, but only reviews on time raise its level.
- **Explore**: browse the whole repertoire tree from either side, see every book move, and jump from any position to the lines that pass through it.
- **Puzzles**: 444 easy tactics puzzles (600–1400) from the Lichess puzzle database: mates in one and two, forks, pins, skewers, hanging pieces, back-rank mates and more. You get a puzzle rating, puzzles are picked near it, and each pattern is explained after you solve it.
- **Play**: practice games against a built-in engine at four strengths (about 400 to 1000). It opens with the repertoire, then thinks for itself. The coach stops you when a move hangs material or allows mate, shows the threat on the board and offers a takeback, and points out free captures you missed.
- **Progress**: mastery per line, review dates, accuracy and a daily streak, kept separately for White and Black. Progress is stored in your browser; download a backup file to keep it safe or move it to another device.
- Keyboard shortcuts (press `?`), sound effects, works on phones.
- Works offline after the first visit, and can be installed as an app ("Add to Home Screen" on a phone, the install icon in desktop Chrome).

## Repertoire

| Family | Lines | Train as |
| --- | --- | --- |
| Giuoco Piano | Main line 5.d4 with 7.Bd2, Moller Attack 7.Nc3, 6.e5 advance, Giuoco Pianissimo (5.d3 and 4.d3) | both |
| Evans Gambit | Lasker Defence, 6...exd4 with 10.Ba3, declined with 4...Bb6 5.a4 | both / White |
| Two Knights | 4.Ng5 d5 5.exd5 Na5 (6.Bb5+ and 6.d3), quiet 4.d3 | both |
| Two Knights traps | Fried Liver, Traxler (5.Bxf7+) | White |
| Two Knights | Fork trick against 4.Nc3 | Black |
| Sidelines | Hungarian 3...Be7, Paris 3...d6, Blackburne Shilling (trap and refutation) | White / Black |
| French Advance | 5...Qb6 6.a3 c4, 6...Nh6, 5...Bd7, 4...Qb6 with ...Bb5, 3...b6, 3...Bd7, 3...Ne7, 3...Nc6 | White |
| Scandinavian | 3...Qa5, 3...Qe5+, 3...Qd8, Modern 2...Nf6 | White |
| Black's other 2nd moves | Philidor 2...d6, Petrov 2...Nf6 (main line and punishing 3...Nxe4?), 2...Qf6 | White |
| White's early attacks | 2.Qh5, Bishop's Opening 2.Bc4, Centre Game 2.d4 | Black |
| Four Knights & Scotch | Scotch Four Knights 4.d4, quiet 4.d3, Classical Scotch 3.d4 exd4 4.Nxd4 Bc5 | Black |

41 lines in total. The last four families come from real online games at club level: they are the replies that opponents most often play instead of walking into the Italian. Each line says which side trains it: a line where one side blunders, like the Fried Liver, is only drilled by the side that profits.

## Running it

```bash
npm install
npm run dev      # http://localhost:5199
npm test         # checks every line is legal and explained
npm run build    # static site in dist/
npm run deploy   # build and publish to GitHub Pages (gh-pages branch)
npm run engine-check   # compare every trainee move with Lichess cloud evals
```

The build is a static site with relative paths, so `dist/` can be hosted anywhere (GitHub Pages, Netlify, a USB stick).

## Adding a line

Lines live in [`src/data/repertoire.js`](src/data/repertoire.js), written in light PGN with `{comments}`:

```js
{
  id: 'my-line',
  group: 'giuoco',
  name: 'My new line',
  sides: ['w', 'b'],
  summary: 'What the line is about, in two sentences.',
  moves: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 {Prepares d4.} Nf6 ...`,
}
```

Comments on shared moves only need to be written once. The test suite fails if a move is illegal, if a line is fully contained in another, or if a move the trainee plays has no explanation (the `NOTES` table can supply those by ply number).

`npm run engine-check -- my-line` then compares each move the trainee plays with the Lichess cloud engine and lists any that lose 0.4 pawns or more. The current repertoire passes, apart from deliberate choices: the Evans Gambit itself, declining it with 4...Bb6, and the Blackburne Shilling trap.

## Tech

Vanilla JavaScript with [Vite](https://vitejs.dev/), [chess.js](https://github.com/jhlywa/chess.js) for the rules and [cm-chessboard](https://github.com/shaack/cm-chessboard) for the board. Progress is stored in `localStorage`; there is no backend.

## Credits

- Puzzles: [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0), refreshed with `npm run fetch-puzzles`
- Board: cm-chessboard by Stefan Haack (MIT)
- Chess rules: chess.js by Jeff Hlywa (BSD-2-Clause)
- Pieces: Wikimedia chess set by Colin M.L. Burnett, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

## License

Code: MIT. See [LICENSE](LICENSE).
