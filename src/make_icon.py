#!/usr/bin/env python3
"""SlyGo icon: writes icon-touch.png and icon-tab.png next to this script and the three icons of the installed app in
../site/go/. The drawing is on a 12 x 12 grid: the lines of a Go board every third cell, and stones of three by three
cells on the intersections. Orange is Black (the accent of Sly), light is White. Sizes, corners and ground come from
the kit (kit/icon.py).

    python3 make_icon.py --sheet    also write ../docs/icon-sheet.png: the three designs side by side, each at 180,
                                    64, 32 and 16 pixels on a light and a dark ground
    python3 make_icon.py B          write the icons from another design than the chosen one"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import icon, og
from PIL import Image, ImageDraw


def board(black, white, lines=(1, 4, 7, 10), corner=False):
    """Lines (g), and stones on intersections (i, j) from 0 to 3: Black o, White w. corner: only the lines of a corner"""
    g = [['.'] * 12 for _ in range(12)]
    for k in lines:
        for q in range(12):
            if not corner or q >= lines[0]:
                g[k][q] = 'g'
                g[q][k] = 'g'
    for ch, stones in (('o', black), ('w', white)):
        for i, j in stones:
            for dy in range(3):
                for dx in range(3):
                    g[3 * j + dy][3 * i + dx] = ch
    return [''.join(r) for r in g]


DESIGNS = {
    # A: atari. A white stone with three black stones around it: one liberty left. The first thing Go teaches
    'A': board([(1, 1), (0, 2), (2, 2)], [(1, 2)]),
    # B: the crosscut. Two black and two white stones crosswise in the middle: the shape where a fight begins
    'B': board([(1, 1), (2, 2)], [(2, 1), (1, 2)]),
    # C: the corner of a board, with one black stone on the star point and a white one coming close
    'C': board([(1, 1)], [(2, 2), (3, 1)], corner=True),
}
CHOSEN = 'A'                                           # chosen by Sylvester on 18 December 2026
COLOURS = {'o': icon.ORANGE, 'w': icon.INK, 'g': '#5A6470'}


def sheet(out):
    im = Image.new('RGB', (560 * 3, 440), '#F4F5F7')
    ImageDraw.Draw(im).rectangle([0, 220, 560 * 3, 440], fill='#14171B')
    for k, name in enumerate('ABC'):
        tab, touch = icon.draw(DESIGNS[name], COLOURS, 64, True, 4), icon.draw(DESIGNS[name], COLOURS, 180, False, 10)
        for y in (20, 240):
            x = 560 * k + 20
            ImageDraw.Draw(im).text((x + 400, y), name + (' (chosen)' if name == CHOSEN else ''), font=og.font('spacemono700.woff2', 22), fill='#22282F' if y == 20 else '#E7E9EC')
            im.paste(touch, (x, y), touch); x += 200
            for size in (64, 32, 16):
                small = tab.resize((size, size), Image.LANCZOS) if size != 64 else tab
                im.paste(small, (x, y + 180 - size), small); x += size + 30
    im.save(out, optimize=True)
    print('written', os.path.relpath(out, os.path.join(H, '..')))


if __name__ == '__main__':
    pick = next((a for a in sys.argv[1:] if a in DESIGNS), CHOSEN)
    icon.write(H, DESIGNS[pick], COLOURS)
    if '--sheet' in sys.argv:
        os.makedirs(os.path.join(H, '..', 'docs'), exist_ok=True)
        sheet(os.path.join(H, '..', 'docs', 'icon-sheet.png'))
