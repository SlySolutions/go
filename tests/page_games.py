#!/usr/bin/env python3
"""SlyGo games through the page: opens the built page (site/go/) in Chrome without a window and plays whole games
the way a visitor does, with taps on the board and the buttons. Half of them a player who taps random allowed points
(and passes once little is left) against the computer, the other half the computer against itself (Demo). Each game
must end with a count or a resignation, and then: the SGF reads back to the same moves, the share link opens the same
game, the stored game is the same, and the review finishes.

    python3 tests/page_games.py              12 games on 7, 9 and 13 (a few minutes)
    python3 tests/page_games.py --games 4

Needs Chrome or Chromium; build the page first (python3 src/build.py)."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(H, '..', 'src')
sys.path.insert(0, os.path.join(SRC, 'kit'))
import check, slykit

GAME = r"""(async () => {
  const D = SlyGoDebug, $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms) => { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await sleep(40); } return false; };
  const q = %s, out = { q, fails: [] }, need = (ok, why) => { if (!ok) out.fails.push(why); };
  D.S.confirm = false; localStorage.removeItem('slygo_v1');
  $('#segOpp [data-v="' + q.opp + '"]').click(); $('#segSize [data-v="' + q.n + '"]').click(); $('#segColor [data-v="' + q.color + '"]').click();
  document.querySelector('.lv[data-lv="' + q.level + '"]').click();
  $('#bStart').click(); if (D.hist.last() > 0) $('#bStart').click();
  let rs = q.seed; const rnd = k => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) %% k; };
  const t0 = Date.now();
  while (!D.G.over && Date.now() - t0 < 240000) {
    if (D.G.scoring) {
      if (!await until(() => !D.G.scoring || !D.G.scoring.busy, 30000)) { need(false, 'the count does not come'); break; }
      if (D.G.over) break;
      $('#bScoreOk').click(); await sleep(20);
      if (!D.G.over) { need(false, 'the count could not be confirmed'); break; }
      break;
    }
    if (q.opp === 'cpu' && !D.thinking && D.E.info().side === D.G.human && !D.E.info().over) {
      const L = D.E.legal(), eyes = L.filter(p => D.E.board().every((v, i) => true));
      if (!L.length || L.length < q.n || rnd(30) === 0) $('#bPass').click();
      else D.tap(L[rnd(L.length)]);
    }
    await sleep(30);
  }
  need(!!D.G.over, 'the game did not end');
  const moves = D.hist.items.slice(1).map(x => x.m);
  out.moves = moves.length; out.result = D.G.over ? D.G.over.why + ' ' + D.G.over.r + (D.G.over.margin != null ? '+' + D.G.over.margin : '') : 'none';
  need(D.E.selfCheck() === '', 'engine bookkeeping: ' + D.E.selfCheck());
  const g = D.readSgf(D.sgf());
  need(g && g.moves.join() === moves.join() && g.n === q.n && g.komi === D.G.komi, 'SGF does not read back to the same game');
  const stored = JSON.parse(localStorage.getItem('slygo_v1'));
  need(stored && stored.G.moves.join() === moves.join(), 'the stored game differs');
  const link = D.fromShare(new URLSearchParams(D.shareUrl(true).split('#')[1]));
  need(link && link.moves.join() === moves.join() && link.over && link.over.why === D.G.over.why, 'the share link does not hold the game');
  if (q.review) {
    $('#bReview').click();
    need(await until(() => D.rev && D.rev.wrB && D.rev.wrB.length >= 1, 120000), 'the review does not finish');
    out.reviewed = D.rev && D.rev.wrB ? D.rev.wrB.length : 0;
  }
  return out;
})()"""


def main():
    n = int(sys.argv[sys.argv.index('--games') + 1]) if '--games' in sys.argv else 12
    c = slykit.config(SRC)
    tmp = tempfile.mkdtemp()
    shutil.copytree(c['site_dir'], os.path.join(tmp, c['slug']))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(check.Quiet, directory=tmp))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/%s/' % (server.server_address[1], c['slug'])
    ch = check.Chrome()
    bad = 0
    try:
        target = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
        s = ch.call('Target.attachToTarget', {'targetId': target, 'flatten': True})['sessionId']
        ch.call('Page.enable', session=s); ch.call('Runtime.enable', session=s)
        ch.call('Page.navigate', {'url': url}, session=s); ch.wait('Page.loadEventFired'); ch.pump(0.8)
        for k in range(n):
            q = {'opp': 'cpu' if k % 2 == 0 else 'demo', 'n': [9, 7, 9, 13][k % 4], 'level': 1 + k % 3, 'color': 1 + (k // 2) % 2, 'seed': 101 + k, 'review': k % 4 == 1}
            r = ch.call('Runtime.evaluate', {'expression': GAME % json.dumps(q), 'awaitPromise': True, 'returnByValue': True}, session=s, timeout=420)
            if 'exceptionDetails' in r:
                print('FAIL game %d: %s' % (k + 1, r['exceptionDetails'].get('exception', {}).get('description', r['exceptionDetails'].get('text'))))
                bad += 1
                continue
            v = r['result']['value']
            print('%2d %-4s %2dx%-2d level %d: %3d moves, %s%s%s' % (k + 1, q['opp'], q['n'], q['n'], q['level'], v['moves'], v['result'],
                  ', review %d positions' % v['reviewed'] if 'reviewed' in v else '', '' if not v['fails'] else '  FAIL: ' + '; '.join(v['fails'])))
            bad += bool(v['fails'])
    finally:
        ch.close(); server.shutdown()
    if bad:
        sys.exit('%d of %d games failed' % (bad, n))
    print('all good')


if __name__ == '__main__':
    main()
