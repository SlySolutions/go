/* SlyGo's own check, run in the page by kit/check.py. It plays through the parts of a game: a move against the
   computer in a Worker, a move that is not allowed, a hint, take back, the learning view, the area, two passes and the
   count, the share link, SGF out and in, and a game of the computer against itself to the end.
   Ends in 'ok'; an error is the reason it failed. */
const D = SlyGoDebug, $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const need = (ok, why) => { if (!ok) throw new Error(why); };
const until = async (fn, why, ms) => { const end = Date.now() + (ms || 15000); while (Date.now() < end) { if (fn()) return; await sleep(50); } throw new Error('waited in vain: ' + (typeof why === 'function' ? why() : why)); };
const at = (x, y) => y * D.G.n + x;
const conf = D.S.confirm; D.S.confirm = false;

/* Against level 1 on 9 x 9: one move, and the computer answers from a Worker */
$('#segOpp [data-v="cpu"]').click(); $('#segSize [data-v="9"]').click(); $('#segColor [data-v="1"]').click();
document.querySelector('.lv[data-lv="1"]').click(); $('#selHcp').value = 'even'; $('#selHcp').dispatchEvent(new Event('change'));
$('#bStart').click(); if (D.hist.last() > 0) $('#bStart').click();
need(D.G.n === 9 && D.G.komi === 7.5 && D.hist.last() === 0, 'new game on 9 x 9 with komi 7.5');
D.tap(at(4, 4));
await until(() => D.hist.last() === 2, 'the answer of the computer');
need($('#term').textContent.indexOf('· worker') > 0, 'the engine did not run in a Worker');
/* a move on a stone is refused with a message */
const before = D.hist.last(); D.tap(at(4, 4)); await sleep(50);
need(D.hist.last() === before && /stone|steen/.test($('.toast').textContent), 'a move on a stone must be refused');

/* With confirm on, the first tap only shows a shadow stone */
D.S.confirm = true; const free = D.E.legal().find(p => p !== D.E.info().last);
D.tap(free); await sleep(50); need(D.hist.last() === before && document.querySelector('#board .ghost'), 'confirm: a shadow stone first');
D.tap(free); await until(() => D.hist.last() === 4, 'the second tap plays the move, the computer answers');
D.S.confirm = false;

/* A hint at the fullest step marks three moves; asked twice it is counted once */
$('#rngHint').value = 3; $('#rngHint').dispatchEvent(new Event('input'));
$('#bHint2').click();
await until(() => document.querySelectorAll('#board .hmv').length >= 1, 'the hint', 20000);
$('#bHint2').click(); await sleep(100);
need(D.hints.used === 1, 'a hint for one position is counted once');

/* Learning view: the number of liberties on every group (hidden while the moves of a hint are shown) */
$('#bHintOff').click(); $('#bLearn').click(); await sleep(50);
need(document.querySelectorAll('#board .libn').length >= 1, 'learning view shows liberties');
$('#bLearn').click();
/* Area: an estimate on the board and in the status line */
$('#bArea').click();
await until(() => D.est && /Schatting|Estimate/.test($('#statusSub').textContent), 'the area estimate', 20000);
$('#bArea').click();

/* Take back skips the move of the computer */
$('#bUndo').click(); need(D.hist.cur === 2, 'take back one move of each');
$('#bUndo').click(); need(D.hist.cur === 0, 'take back to the start');
$('#bRedo').click(); need(D.hist.cur === 2, 'forward again');
$('#bRedo').click(); need(D.hist.cur === 4 && D.hist.atEnd(), 'forward to the end');

/* Two players: capture, ko, two passes and the count */
location.hash = '#s=7&km=8.5&o=h&m=';
await until(() => D.G.opp === 'human' && D.G.n === 7 && location.hash === '', 'a game for two from a link');
/* Black takes a white stone; White may not take back at once (ko) */
for (const [x, y] of [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2], [6, 6], [1, 1]]) D.tap(at(x, y));
need(D.E.info().caps[1] === 0, 'no capture yet');
D.tap(at(2, 1));                                     // Black takes White's stone at 1,1: a ko
need(D.E.info().caps[0] === 1 && D.E.board()[at(1, 1)] === 0, 'Black takes one stone');
const k0 = D.hist.last(); D.tap(at(1, 1)); await sleep(50);
need(D.hist.last() === k0 && /Ko/.test($('.toast').textContent), 'White may not take back at once');
$('#bPass').click(); $('#bPass').click();
await until(() => D.G.scoring && !D.G.scoring.busy, 'the computer proposes the dead stones', 20000);
need(!$('#bScoreOk').hidden, 'the button to confirm the count');
$('#bScoreOk').click();
need(D.G.over && D.G.over.why === 'score' && $('#status').classList.contains('end'), 'the count ends the game');

/* SGF out and in gives the same game */
const sgf = D.sgf();
need(/SZ\[7\]/.test(sgf) && /KM\[8\.5\]/.test(sgf) && /RE\[/.test(sgf), 'SGF has size, komi and result');
const g = D.readSgf(sgf);
need(g && g.n === 7 && g.moves.length === D.hist.last(), 'SGF reads back: ' + (g && g.moves.length) + ' moves');
need(D.readSgf('(;SZ[19];B[pd])').bad === 'sgfSize', 'a board of 19 is refused');
need(D.readSgf('(;SZ[9];B[ee](;W[cc];B[dd])(;W[gg]))').moves.length === 3, 'SGF: the main line at a fork');
need(D.readSgf('nonsense') === null, 'nonsense is no SGF');

/* The share link holds the game */
const url = D.shareUrl(true); need(/s=7/.test(url) && /r=score/.test(url), 'share link: ' + url);
need(JSON.parse(localStorage.getItem('slygo_v1')).G.moves.length === D.hist.last(), 'the game is in storage');

/* The computer against itself on 7 x 7, level 1, to the end */
$('#segOpp [data-v="demo"]').click(); $('#segSize [data-v="7"]').click(); document.querySelector('.lv[data-lv="1"]').click();
$('#bStart').click(); if (!D.G || D.G.opp !== 'demo' || D.hist.last() > 0) $('#bStart').click();
await until(() => D.G.over, 'the demo game ends', 50000);
need(D.G.over.why === 'score' || D.G.over.why === 'resign', 'the demo game ends with a count');

D.S.confirm = conf; $('#segOpp [data-v="cpu"]').click(); $('#segSize [data-v="9"]').click(); $('#bStart').click();
return 'ok';
