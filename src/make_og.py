#!/usr/bin/env python3
"""SlyGo share image (1200 x 630) for link previews: writes ../site/go/og-image.png.
The text, the name and the address come from the kit (kit/og.py) and game.json; this script draws only the board:
a game of nine by nine in the middle of a fight, with the last move ringed in orange."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import og

card = og.Card(H)
card.text('GO ON 9 X 9 · AGAINST THE COMPUTER', 'Learn and play Go in your browser',
          ['No account · no cookies', 'Nothing leaves your browser'])

N = 9
POS = ['.........',
       '...O.....',
       '..OXX.O..',
       '..OX.XO..',
       '.OX..XO..',
       '..OX.XO..',
       '...XXO...',
       '...OO....',
       '.........']
LAST = (5, 6)
d, S = card.d, card.S
x0, y0, step = 712, 92, 54                           # the first intersection and the distance between lines
size = step * (N - 1)
d.rounded_rectangle([(x0 - 34) * S, (y0 - 34) * S, (x0 + size + 34) * S, (y0 + size + 34) * S], radius=16 * S, fill='#D9AE62')
for k in range(N):
    w = 3 if k in (0, N - 1) else 2
    d.line([x0 * S, (y0 + k * step) * S, (x0 + size) * S, (y0 + k * step) * S], fill='#5B4220', width=w * S)
    d.line([(x0 + k * step) * S, y0 * S, (x0 + k * step) * S, (y0 + size) * S], fill='#5B4220', width=w * S)
for i, j in ((2, 2), (6, 2), (2, 6), (6, 6), (4, 4)):
    cx, cy = x0 + i * step, y0 + j * step
    d.ellipse([(cx - 5) * S, (cy - 5) * S, (cx + 5) * S, (cy + 5) * S], fill='#5B4220')
r = step * 0.48
for j, row in enumerate(POS):
    for i, ch in enumerate(row):
        if ch == '.':
            continue
        cx, cy = x0 + i * step, y0 + j * step
        if ch == 'X':
            d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill='#1E2126')
            d.ellipse([(cx - r * 0.55) * S, (cy - r * 0.62) * S, (cx - r * 0.05) * S, (cy - r * 0.2) * S], fill='#30343B')
        else:
            d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill='#F7F4EC', outline='#B9B2A3', width=2 * S)
        if (i, j) == LAST:
            q = r * 0.45
            d.ellipse([(cx - q) * S, (cy - q) * S, (cx + q) * S, (cy + q) * S], outline=og.ORANGE, width=5 * S)
card.save()
