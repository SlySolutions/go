#!/usr/bin/env python3
"""SlyGo strength: games between two levels (or a level and a simple opponent) in Chrome without a window.
Colours swap every game; the end is scored by area with the dead stones the playouts find.

    python3 tests/strength.py 4 3                   level 4 against level 3, 20 games on 9 x 9
    python3 tests/strength.py 1 bot --games 30      level 1 against the simple opponent (the playout rules)
    python3 tests/strength.py 4 3 --size 13 --games 6

Needs Chrome or Chromium (set CHROME to its path if it is not found)."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '..', 'tools'))
import chrome_run

KOMI = {7: 8.5, 9: 7.5, 13: 7.5}
args = sys.argv[1:]
opt = lambda k, d: int(args[args.index(k) + 1]) if k in args else d
size, games, seed = opt('--size', 9), opt('--games', 20), opt('--seed', 1)
who = lambda v: {'bot': 'playout'} if v == 'bot' else {'bot': 'random'} if v == 'random' else {'level': int(v)}
a, b = args[0], args[1]
q = {'n': size, 'komi': KOMI[size], 'games': games, 'seed': seed, 'a': who(a), 'b': who(b)}
r = chrome_run.run([os.path.join(H, '..', 'src', 'engine.js'), os.path.join(H, 'match.js')], q, 4 * 3600)
if 'error' in r:
    sys.exit('error: ' + r['error'])
for g in r['games']:
    print('  ' + g)
print('%s against %s on %d x %d: %d - %d · %d ms and %d ms per move' % (a, b, size, size, r['a'], r['b'], r['msA'], r['msB']))
