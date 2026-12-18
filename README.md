# SlyGo

**Go on a small board against the computer, in the browser. With the rules explained, so you learn it as well.**
One HTML file: no account, no cookies, no analytics, and nothing is sent to anyone. Installable as an app and works offline. Dutch and English.

Live: not yet (it will run on **https://slysolutions.nl/go/**). Source: local for now, `SlySolutions/go` later.

*Nederlands: zie [README.nl.md](README.nl.md). Design decisions (Dutch): [docs/BESLISSINGEN.md](docs/BESLISSINGEN.md).*

## What it does

- Go on 9 x 9 (default), 7 x 7 to learn, and 13 x 13. Against the computer at six levels (Atari, Hane, Keima, Tesuji, Sente, Honte), two players on one screen, or the computer against itself (Demo).
- Rules: area scoring (stones plus surrounded empty points), komi 7.5 (8.5 on 7 x 7), no suicide, no position of the whole board may come back (positional superko, which covers ko), the game ends after two passes. Handicap: Black without komi, or 2 to 5 stones.
- After two passes the computer proposes the dead stones; tap a group to change that. Against the computer a change in your favour must be one the computer agrees with, otherwise you play on and the board decides. You can resign; the computer resigns a lost game from level 3 up.
- **How Go works**: six short points on the page (turns, liberties, capture and atari, ko, eyes, area and the end).
- **Liberties** (button under the board): the number of liberties on every group, the liberties themselves for groups with two or one, atari ringed in red, and a warning when a group of yours is in atari.
- **Area** (button): who owns what, with squares whose size shows how sure it is, dead stones crossed, and the estimated score in the status line.
- **Hint** in three steps behind a slider: your chance to win and the lead; the area where the best move is; the three best moves with your chance after each. A hint counts once per position.
- **Review after the game**: Black's chance per move as a line, and the biggest mistakes with the better move. Tap a mistake to see that position with the better move on the board.
- An explanation for a move that is not allowed (a stone there already, suicide, ko).
- Back and forward through the game; an optional clock (5, 10 or 20 minutes each).
- **Confirm moves** (on by default on a touch screen): the first tap puts down a shadow stone, a second tap on the same point plays it. Letters and numbers along the board; keyboard: arrows and Enter on the board, P to pass, H for a hint.
- Sharing: a link with the whole game in the part after `#` (which browsers never send to a server), and SGF to download, copy, paste or read from a file.
- Score per board size and level, in the browser.
- Themes: auto, light, dark and nerd, in the style of slysolutions.nl. Nerd adds `engine.log` with the playouts, the time, the chance to win, why the computer chose its move and the line it expects.

## The engine

All in `src/engine.js`, own work without dependencies, one function so it can run in a Worker.

- **Board**: a wall around the board, per group a ring of stones and three running sums over its empty neighbours (count, sum, sum of squares). A group is in atari when sum times sum equals count times the sum of squares, and its liberty is then sum divided by count.
- **Positions seen before**: 53-bit Zobrist keys from a multiplying mix. Keys from a linear generator (xorshift) depend on each other and collide.
- **Search**: Monte Carlo tree search (UCT with RAVE). Every new node gets a first guess per move: capture and save (reading ladders), 3 x 3 shapes, near the last move, the third line in an empty corner, and a penalty for self-atari.
- **Playouts**: games to the end that capture, save, play thirteen 3 x 3 shapes (with their mirror images) and mostly avoid self-atari; otherwise random, never in an own eye.
- **Levels**: 40, 150, 600, 2,500, 8,000 and 25,000 playouts per move, with a time limit for slow phones. The low levels choose loosely among the moves they looked at.
- **The end**: ownership comes from the playouts; groups that mostly die there are dead, except in seki (two groups with exactly the same two liberties).

### How strong

Measured with `tests/strength.py`, colours swapping each game, on 9 x 9: level 1 wins 24 of 30 against a simple opponent (the playout rules), and each next level beats the one before 19 of 20, 20 of 20, 17 of 20, 14 of 16 and 11 of 12. On 13 x 13 level 4 wins all six against level 3 at 0.9 seconds per move. Not measured against a human or program of known strength; the estimate is that the top level on 9 x 9 sits somewhere between a beginning and an average club player. The page promises no club strength.

## Privacy by design

- No network traffic: no outside fonts, no analytics, no CDN. The CSP has `default-src 'none'` and no `connect-src`, enforced by the browser.
- Settings, the running game and the score live in your own browser's `localStorage` (key `slygo_v1`; the theme in `bb_theme`, shared with the other Sly apps).
- The share link holds the game in the part after `#`, which browsers never send.

## Build and test

```bash
python3 src/make_icon.py --sheet     # icons and docs/icon-sheet.png
python3 src/make_og.py               # site/go/og-image.png
python3 src/build.py                 # site/go/index.html, sw.js, manifest.webmanifest, .htaccess
python3 src/kit/check.py --shots docs/shots
python3 tests/test_rules.py          # 3000 games against a second version of the rules, and positions by hand
python3 tests/page_games.py          # twelve whole games through the page
python3 tests/strength.py 4 3        # two levels against each other
python3 tools/design.py              # docs/design.png
```

Needs Python 3 with Pillow, and Chrome or Chromium. Built with the Sly kit (copy in `src/kit/`, see `src/kit/SOURCE`).

## License

CC BY-NC-SA 4.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE); name and logo excluded. Fonts: Manrope and Space Mono (SIL Open Font License 1.1).
