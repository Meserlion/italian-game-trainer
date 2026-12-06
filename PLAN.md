# Italian Game Trainer — Plan

## Goal
A browser app for learning the Italian Game (1.e4 e5 2.Nf3 Nc6 3.Bc4) **from both sides**.
As White you meet Black's main defences; as Black you meet White's main tries.
The app plays the opponent's moves and checks yours against a curated repertoire.

## Stack
- **Vite** (dev server + static build), vanilla ES modules, no framework
- **chess.js**: move legality, SAN, FEN
- **cm-chessboard**: SVG board with drag/click input, markers and arrows
- **Vitest**: checks that every line in the repertoire is legal
- `localStorage` for progress (no backend)

## Repertoire (data in `src/data/repertoire.js`)
Every move node has a SAN move, an optional comment explaining the idea, and child replies.
Lines covered:
- **Giuoco Piano** 3...Bc5 4.c3 Nf6 5.d4 (main line, Moller-style ideas) and 4.d3 (Giuoco Pianissimo)
- **Evans Gambit** 4.b4 (accepted and declined)
- **Two Knights** 3...Nf6: 4.Ng5 d5 5.exd5 Na5 (main), 5...Nxd5? (Fried Liver), 4...Bc5 (Traxler), 4.d3 (quiet)
- **Hungarian Defence** 3...Be7, **Paris Defence** 3...d6
- **Traps**: Blackburne Shilling 3...Nd4, Rousseau Gambit 3...f5, Legal-style ideas

Each line has a side (which colour "owns" the repertoire moves) so one tree serves both colours.

## Modes
1. **Learn**: step through a line; each move is shown with an arrow and its explanation.
2. **Drill**: the app picks a line (weakest first) and plays the opponent; you play your side.
   Wrong move: shake + show the right move; retry. Hints available.
3. **Explore**: browse the tree freely, see all known replies with names and stats.
4. **Progress**: mastery per line (spaced repetition: correct runs push the next review further out).

## UI
- Board on the left, a panel on the right: opening name, move list, comment, controls
- Side toggle (White/Black), line picker grouped by variation
- Responsive down to phone width, keyboard shortcuts (← → flip, H hint)
- Dark, wood/green board theme, clean typography

## Iteration cycles (20)
Each cycle: build or fix, run tests, look at the real page in the browser, note issues, commit.
Rough order: scaffold → board → data → learn → drill → explore → progress → styling → mobile →
content review → polish → README.
