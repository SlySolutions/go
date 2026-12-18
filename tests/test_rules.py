#!/usr/bin/env python3
"""SlyGo rules test: the engine against a slow second version of the rules (tests/reference.js), in Chrome without a
window. Random games on boards of 5, 7, 9 and 13: after every move the same allowed moves, the same board and at the
end the same score. Then positions made by hand: capture, suicide, a move without liberties that captures, ko,
an older position that comes back, snapback, two passes, eyes, dead stones taken off, and seki.

    python3 tests/test_rules.py              3000 games (about five minutes)
    python3 tests/test_rules.py --games 300  fewer

Needs Chrome or Chromium (set CHROME to its path if it is not found)."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, '..', 'tools'))
import chrome_run

games = int(sys.argv[sys.argv.index('--games') + 1]) if '--games' in sys.argv else 3000
r = chrome_run.run([os.path.join(H, '..', 'src', 'engine.js'), os.path.join(H, 'reference.js'), os.path.join(H, 'rules.js')], {'games': games}, 3600)
if 'error' in r:
    sys.exit('error: ' + r['error'])
print('%d games, %d moves compared with the second version of the rules (%.0f s)' % (r['games'], r['moves'], r['ms'] / 1000))
print('%d times only an older position (not the plain ko) forbade a move' % r['longKo'])
for f in r['fail']:
    print('FAIL:', f)
if r['dump']:
    print('the first game that differs:', r['dump'])
if r['fail']:
    sys.exit('%d failed' % len(r['fail']))
print('all good')
