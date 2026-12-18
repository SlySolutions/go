/* SlyGo user interface. A Sly Solutions project (https://slysolutions.nl). No network requests, ever.
   This file holds what belongs to Go: the texts, the board, how a game runs, the count at the end, hints, the review
   after the game and SGF. Language, storage, theme, message, share link, sound, Worker, clock, hints and take-back come
   from the kit (SlyKit). */
(function () {
'use strict';
const K = SlyKit, $ = K.$, $$ = K.$$;
const E = SlyGoEngine();

/* ---------- Texts ---------- */
const T = {
nl: {
  title: 'SlyGo: Go op 9 x 9 tegen de computer, zonder dat er iets je browser verlaat',
  eyebrow: 'Go · privé · in je browser', h1: 'Go op een klein bord tegen de computer',
  intro: 'Het oudste bordspel dat nog gespeeld wordt, op een bord van 9 bij 9 waar een partij een kwartier duurt. Met uitleg, een leerstand die vrijheden toont, hints met winstkans, een schatting van het gebied en een analyse na afloop. Alles rekent in je eigen browser: geen account, geen cookies, niets wordt verstuurd.',
  boardLbl: 'Go-bord', pt: '{c}', ptB: '{c}: zwarte steen', ptW: '{c}: witte steen',
  undo: 'Terug', redo: 'Vooruit', pass: 'Pas', hintBtn: 'Hint', again: 'Opnieuw', learn: 'Vrijheden', area: 'Gebied',
  newTitle: 'Nieuw spel', opp: 'Tegenstander', oppCpu: 'Computer', oppHuman: '2 spelers', oppDemo: 'Demo',
  color: 'Jij speelt', black: 'Zwart', white: 'Wit', size: 'Bord', hcp: 'Voorgift voor zwart',
  hcpEven: 'Geen (komi {k})', hcpNoKomi: 'Zwart zonder komi', hcpStones: '{n} stenen',
  lv: [null, 'Atari', 'Hane', 'Keima', 'Tesuji', 'Sente', 'Honte'],
  lvDesc: [null,
    'Kijkt nauwelijks vooruit en kiest losjes. Om de regels te leren.',
    'Slaat wat het kan slaan en redt wat in atari staat, maar ziet weinig van gebied.',
    'Denkt even na. Wint van wie net begint, maakt nog duidelijke fouten.',
    'Een halve seconde per zet. Speelt al stevig; voor wie de regels goed kent.',
    'Een paar seconden per zet. Leest korte gevechten goed.',
    'Het sterkste niveau: een paar seconden per zet. Een echte tegenstander voor wie begint of een paar jaar speelt; een sterke clubspeler wint.'],
  clock: 'Klok', noClock: 'Geen klok', clkMin: '{n} min elk',
  newGame: 'Start nieuw spel', newSure: 'Zeker? Dit spel stopt',
  hintTitle: 'Hint', hintHow: 'Hoeveel wil je prijsgeven?', hd1: 'Kansen', hd2: 'De plek', hd3: 'De zetten',
  hintGo: 'Geef hint', hintHide: 'Verberg', hintBusy: 'Even rekenen', hintNone: 'Geen hint mogelijk in deze stand.', hintUsed: '{n} gebruikt',
  hintIdle: 'Schuif naar rechts voor meer. De hint blijft staan tot je zet.',
  hChance: 'Je kans om te winnen: <b>{p}%</b>.', hLead: '{s} staat ongeveer <b>{n}</b> punten voor.', hEven: 'De stand is ongeveer gelijk.',
  hPlace: 'Kijk naar het gemarkeerde gebied.', hPass: 'Er valt niets meer te halen: passen is goed.',
  hMoves: 'De beste zetten en je kans daarna:',
  gameTitle: 'Partij', resign: 'Opgeven', resignSure: 'Zeker opgeven?', review: 'Analyseer partij', reviewBusy: 'Analyse: zet {n} van {m}',
  reviewNote: 'De lijn toont de kans voor zwart (boven) per zet. Tik op de lijn of op een fout om die stand te zien; de betere zet staat dan op het bord.',
  reviewNone: 'Geen grote fouten gevonden. Netjes.', reviewShort: 'Speel eerst een paar zetten.',
  mistake: 'Zet {n}: {c} {m}', better: 'beter {b}',
  rulesTitle: 'Zo werkt Go',
  rules: [
    '<b>Om de beurt</b> zetten zwart en wit een steen op een kruispunt. Stenen schuiven niet en gaan niet weg, tenzij ze geslagen worden. Zwart begint.',
    '<b>Vrijheden.</b> De lege kruispunten direct naast een steen (niet schuin) zijn zijn vrijheden. Stenen die naast elkaar liggen vormen een groep en delen hun vrijheden. Zet de knop <i>Vrijheden</i> aan om ze te zien.',
    '<b>Slaan.</b> Neem je de laatste vrijheid van een groep in, dan gaat die groep van het bord. Een groep met nog één vrijheid staat in <b>atari</b>. Een zet waarmee je eigen groep zonder vrijheden komt mag niet, behalve als je daarmee slaat.',
    '<b>Ko.</b> Soms kun je één steen slaan en kan de ander meteen terugslaan, eindeloos. Daarom mag een zet nooit een stand van het hele bord terugbrengen die er al eerder was: eerst elders spelen.',
    '<b>Ogen en leven.</b> Een groep met twee losse lege plekken binnenin (twee ogen) kan nooit geslagen worden: de ander kan niet in beide tegelijk zetten.',
    '<b>Gebied en einde.</b> Pas als er niets meer te winnen is; na twee keer passen is de partij uit. Je telt je stenen plus de lege punten die alleen jij omsluit. Wit krijgt <b>komi</b> (7,5 op 9 x 9) omdat zwart begint. Wie meer heeft wint.',
  ],
  shareTitle: 'Delen en bewaren', copyLink: 'Kopieer link', linkCopied: 'Link gekopieerd. Open hem waar je maar wilt.',
  linkNote: 'De link bevat het hele spel (bord, zetten, niveau). SGF is het gewone bestand voor Go-partijen, te openen in elk Go-programma. Er wordt niets opgeslagen op een server.',
  sgfOut: 'Download SGF', sgfCopy: 'Kopieer SGF', sgfCopied: 'SGF gekopieerd', sgfIn: 'SGF inlezen (plakken of bestand)', sgfLoad: 'Laad SGF', sgfFile: 'Kies bestand',
  sgfBad: 'Deze SGF kan ik niet lezen.', sgfSize: 'Alleen borden van 7, 9 en 13 zijn mogelijk.', sgfLoaded: 'Partij geladen uit SGF ({n} zetten)',
  shareRes: 'Deel uitslag', resCopied: 'Uitslag en link gekopieerd',
  shWon: 'Gewonnen van niveau {l} in SlyGo ({r}).', shLost: 'Verloren van niveau {l} in SlyGo ({r}).', sh2p: 'Een partij SlyGo: {r}.',
  shSee: 'Bekijk de partij:', shBy: 'Een Sly Solutions-project',
  statTitle: 'Jouw score', statW: 'gewonnen', statD: 'gelijk', statL: 'verloren', statReset: 'Wis score',
  optTitle: 'Opties', oConfirm: 'Zet bevestigen', oConfirmNote: 'De eerste tik zet een schaduwsteen neer, de tweede tik op dezelfde plek speelt hem. Handig op een telefoon, waar je zo naast het bedoelde punt tikt.',
  oCoords: 'Letters en cijfers langs het bord', oSound: 'Geluid',
  keys: 'Toetsen: <kbd>←</kbd> terug · <kbd>→</kbd> vooruit · <kbd>P</kbd> pas · <kbd>H</kbd> hint. Op het bord: pijltjes en <kbd>Enter</kbd>.',
  you: 'Jij', cpu: 'Computer', playerB: 'Zwart', playerW: 'Wit', caps: '{n} geslagen',
  toMoveYou: 'Jij bent aan zet ({c})', toMoveB: 'Zwart is aan zet', toMoveW: 'Wit is aan zet', thinking: 'De computer denkt', viewing: 'Je kijkt terug: zet {n} van {m}',
  tapAgain: 'Tik nog een keer om te zetten', cpuPassed: 'De computer past. Pas ook als alles beslist is.', oppPassed: '{c} past.',
  atariYou: 'Let op: een groep van jou staat in atari.',
  scoring: 'Telling: tik op groepen die dood zijn', scoringBusy: 'De computer bekijkt welke stenen dood zijn', scoreOk: 'Telling klopt', resume: 'Verder spelen',
  dispute: 'De computer is het hier niet mee eens. Zet het terug, of speel verder om het uit te spelen.',
  scoreLine: 'Zwart {b} · wit {w} + {k} komi',
  wonB: 'Zwart wint', wonW: 'Wit wint', won: 'Je hebt gewonnen', lost: 'De computer wint', drawn: 'Gelijkspel (jigo)',
  byPts: 'met {n} punten', byResign: 'door opgave', byTime: 'de tijd is op',
  estLine: 'Schatting: {s} +{n}', estEven: 'Schatting: gelijk',
  illTaken: 'Daar ligt al een steen.', illSuicide: 'Mag niet: je steen of groep zou geen vrijheden hebben (zelfmoord).', illKo: 'Ko: die stand was er al. Speel eerst ergens anders.',
  loaded: 'Spel geladen uit de link', resumed: 'Je vorige spel staat klaar', cpuResigns: 'De computer geeft op',
},
en: {
  title: 'SlyGo: Go on 9 x 9 against the computer, and nothing leaves your browser',
  eyebrow: 'Go · private · in your browser', h1: 'Go on a small board against the computer',
  intro: 'The oldest board game still played, on a board of 9 by 9 where a game takes a quarter of an hour. With the rules explained, a learning view that shows liberties, hints with the chance to win, an estimate of the area and a review after the game. Everything is worked out in your own browser: no account, no cookies, nothing is sent.',
  boardLbl: 'Go board', pt: '{c}', ptB: '{c}: black stone', ptW: '{c}: white stone',
  undo: 'Back', redo: 'Forward', pass: 'Pass', hintBtn: 'Hint', again: 'Again', learn: 'Liberties', area: 'Area',
  newTitle: 'New game', opp: 'Opponent', oppCpu: 'Computer', oppHuman: '2 players', oppDemo: 'Demo',
  color: 'You play', black: 'Black', white: 'White', size: 'Board', hcp: 'Handicap for Black',
  hcpEven: 'None (komi {k})', hcpNoKomi: 'Black without komi', hcpStones: '{n} stones',
  lv: [null, 'Atari', 'Hane', 'Keima', 'Tesuji', 'Sente', 'Honte'],
  lvDesc: [null,
    'Hardly looks ahead and chooses loosely. For learning the rules.',
    'Takes what it can take and saves what is in atari, but sees little of area.',
    'Thinks for a moment. Beats a beginner, still makes clear mistakes.',
    'Half a second per move. Already plays firmly; for those who know the rules well.',
    'A few seconds per move. Reads short fights well.',
    'The strongest level: a few seconds per move. A real opponent for those who start or have played a few years; a strong club player wins.'],
  clock: 'Clock', noClock: 'No clock', clkMin: '{n} min each',
  newGame: 'Start new game', newSure: 'Sure? This game ends',
  hintTitle: 'Hint', hintHow: 'How much do you want to be told?', hd1: 'Chances', hd2: 'The place', hd3: 'The moves',
  hintGo: 'Give hint', hintHide: 'Hide', hintBusy: 'Working it out', hintNone: 'No hint possible in this position.', hintUsed: '{n} used',
  hintIdle: 'Slide to the right for more. The hint stays until you move.',
  hChance: 'Your chance to win: <b>{p}%</b>.', hLead: '{s} is about <b>{n}</b> points ahead.', hEven: 'The game is about even.',
  hPlace: 'Look at the marked area.', hPass: 'Nothing is left to gain: passing is fine.',
  hMoves: 'The best moves and your chance after them:',
  gameTitle: 'Game', resign: 'Resign', resignSure: 'Sure to resign?', review: 'Review game', reviewBusy: 'Review: move {n} of {m}',
  reviewNote: 'The line shows the chance for Black (top) per move. Tap the line or a mistake to see that position; the better move is then on the board.',
  reviewNone: 'No big mistakes found. Well played.', reviewShort: 'Play a few moves first.',
  mistake: 'Move {n}: {c} {m}', better: 'better {b}',
  rulesTitle: 'How Go works',
  rules: [
    '<b>In turn</b> Black and White put a stone on an intersection. Stones do not move and do not leave, unless they are captured. Black starts.',
    '<b>Liberties.</b> The empty intersections right next to a stone (not diagonally) are its liberties. Stones next to each other form a group and share their liberties. Turn on <i>Liberties</i> to see them.',
    '<b>Capturing.</b> Take the last liberty of a group and that group leaves the board. A group with one liberty left is in <b>atari</b>. A move that leaves your own group without liberties is not allowed, unless it captures.',
    '<b>Ko.</b> Sometimes you can capture one stone and the other can capture back at once, forever. So a move may never bring back a position of the whole board that was there before: play elsewhere first.',
    '<b>Eyes and life.</b> A group with two separate empty points inside (two eyes) can never be captured: the other cannot play in both at once.',
    '<b>Area and the end.</b> Pass when nothing is left to win; after two passes the game is over. You count your stones plus the empty points only you surround. White gets <b>komi</b> (7.5 on 9 x 9) because Black starts. Whoever has more wins.',
  ],
  shareTitle: 'Share and keep', copyLink: 'Copy link', linkCopied: 'Link copied. Open it anywhere you like.',
  linkNote: 'The link holds the whole game (board, moves, level). SGF is the usual file for Go games and opens in any Go program. Nothing is stored on a server.',
  sgfOut: 'Download SGF', sgfCopy: 'Copy SGF', sgfCopied: 'SGF copied', sgfIn: 'Read SGF (paste or file)', sgfLoad: 'Load SGF', sgfFile: 'Choose file',
  sgfBad: 'I cannot read this SGF.', sgfSize: 'Only boards of 7, 9 and 13 are possible.', sgfLoaded: 'Game loaded from SGF ({n} moves)',
  shareRes: 'Share result', resCopied: 'Result and link copied',
  shWon: 'Won against level {l} in SlyGo ({r}).', shLost: 'Lost against level {l} in SlyGo ({r}).', sh2p: 'A game of SlyGo: {r}.',
  shSee: 'See the game:', shBy: 'A Sly Solutions project',
  statTitle: 'Your score', statW: 'won', statD: 'drawn', statL: 'lost', statReset: 'Clear score',
  optTitle: 'Options', oConfirm: 'Confirm moves', oConfirmNote: 'The first tap puts down a shadow stone, a second tap on the same point plays it. Handy on a phone, where a tap next to the point you meant is quickly made.',
  oCoords: 'Letters and numbers along the board', oSound: 'Sound',
  keys: 'Keys: <kbd>←</kbd> back · <kbd>→</kbd> forward · <kbd>P</kbd> pass · <kbd>H</kbd> hint. On the board: arrows and <kbd>Enter</kbd>.',
  you: 'You', cpu: 'Computer', playerB: 'Black', playerW: 'White', caps: '{n} captured',
  toMoveYou: 'Your move ({c})', toMoveB: 'Black to move', toMoveW: 'White to move', thinking: 'The computer is thinking', viewing: 'Looking back: move {n} of {m}',
  tapAgain: 'Tap again to play', cpuPassed: 'The computer passes. Pass too when everything is decided.', oppPassed: '{c} passes.',
  atariYou: 'Careful: a group of yours is in atari.',
  scoring: 'Counting: tap groups that are dead', scoringBusy: 'The computer looks at which stones are dead', scoreOk: 'Count is right', resume: 'Play on',
  dispute: 'The computer does not agree. Change it back, or play on to settle it on the board.',
  scoreLine: 'Black {b} · White {w} + {k} komi',
  wonB: 'Black wins', wonW: 'White wins', won: 'You won', lost: 'The computer wins', drawn: 'A draw (jigo)',
  byPts: 'by {n} points', byResign: 'by resignation', byTime: 'out of time',
  estLine: 'Estimate: {s} +{n}', estEven: 'Estimate: even',
  illTaken: 'There is a stone there already.', illSuicide: 'Not allowed: your stone or group would have no liberties (suicide).', illKo: 'Ko: that position was there before. Play elsewhere first.',
  loaded: 'Game loaded from the link', resumed: 'Your previous game is ready', cpuResigns: 'The computer resigns',
},
};
const CLOCKS = [0, 5, 10, 20];                         // minutes per player for the whole game; 0 is no clock
const KOMI = { 7: 8.5, 9: 7.5, 13: 7.5 };
const SIZES = [7, 9, 13];
const LETTERS = 'ABCDEFGHJKLMNOPQRST';

/* ---------- Settings and the kit parts ---------- */
const coarse = matchMedia('(pointer:coarse)').matches;
const st = K.store('slygo_v1', { opp: 'cpu', level: 3, color: 1, size: 9, hcp: 'even', clk: 0, sound: false, confirm: coarse, coords: true, learn: false, area: false, hd: 1, stats: {} });
const S = st.S;
if (!(S.level >= 1 && S.level <= 6)) S.level = 3;
if (['cpu', 'human', 'demo'].indexOf(S.opp) < 0) S.opp = 'cpu';
if (S.color !== 2) S.color = 1;
if (SIZES.indexOf(S.size) < 0) S.size = 9;
if (!/^(even|nokomi|[2-5])$/.test(S.hcp)) S.hcp = 'even';
if (CLOCKS.indexOf(S.clk) < 0) S.clk = 0;
if (!(S.hd >= 1 && S.hd <= 3)) S.hd = 1;
if (!S.stats || Array.isArray(S.stats)) S.stats = {};
const t = K.i18n(T, () => S.lang);
const sfx = K.sound({ on: () => S.sound });
const log = K.log('#term');
/* One Worker for the moves of the computer, one for everything else (hints, area, count, review), so asking for a
   hint never stops the computer thinking. The job function stands on its own: it is sent to the Worker as text. */
function job(E, q, info) {
  E.set(q.g);
  if (q.job === 'think') { const o = Object.assign({}, q.o); if (q.sync) o.ms = Math.min(o.ms || 3000, 1500); return E.think(o); }
  if (q.job === 'estimate') return E.estimate(q.o);
  if (q.job === 'review') {
    const res = [], all = q.g.moves;
    for (let k = 0; k <= all.length; k++) {
      E.set({ n: q.g.n, komi: q.g.komi, ab: q.g.ab, first: q.g.first, moves: all.slice(0, k) });
      if (E.info().over) break;
      const r = E.think({ playouts: q.sync ? 250 : q.p, ms: q.sync ? 300 : 2500, temp: 0, top: 3, seed: 1 + k });
      res.push(r ? { wr: r.winrate, side: E.info().side, best: r.best } : null);
      info(k);
    }
    return res;
  }
  return null;
}
const eng = K.worker({ make: SlyGoEngine, run: job, onFallback: () => log('worker blocked, using main thread') });
const aux = K.worker({ make: SlyGoEngine, run: job });

/* ---------- Game ---------- */
let G = null, hist = null, thinking = false, seq = 0, ready = false, fresh = -1, ghost = -1, cursor = -1, est = null, rev = null, showBest = -1, auxWhat = '';
const N = () => G.n;
const pts = n => Array.from({ length: n * n }, (_, i) => i);
function hcpPoints(n, k) {
  const lo = n >= 13 ? 3 : 2, hi = n - 1 - lo, c = (n - 1) / 2;
  return [[hi, lo], [lo, hi], [hi, hi], [lo, lo], [c, c]].slice(0, k).map(([x, y]) => y * n + x);
}
function coordName(i, n) { if (i < 0) return t('pass').toLowerCase(); n = n || N(); return LETTERS[i % n] + (n - Math.floor(i / n)); }
function moves(n) { return hist.items.slice(1, (n == null ? hist.cur : n) + 1).map(x => x.m); }
function spec(n) { return { n: G.n, komi: G.komi, ab: G.ab, first: G.first, moves: moves(n) }; }
function load() { E.set(spec()); }
const info = () => E.info();
function humanSide(s) { return G.opp === 'human' || (G.opp === 'cpu' && s === G.human); }
function cpuToMove() { return G.opp === 'demo' || (G.opp === 'cpu' && info().side !== G.human); }
function live() { return !hist.atEnd() || (!G.over && !G.scoring); }
function canMove() { return live() && !cpuToMove() && !info().over; }
function stop() { seq++; eng.cancel(); thinking = false; }
function sideAtPly(k) { const first = G.first; return k % 2 === 0 ? first : 3 - first; }  // who plays move k+1

/* o describes a game from storage, a link or an SGF; without it a new game with the settings of the card */
function newGame(o) {
  o = o || {};
  stop(); aux.cancel(); auxWhat = '';
  const n = SIZES.indexOf(o.n) >= 0 ? o.n : S.size;
  let ab = o.ab, komi = o.komi, first = o.first;
  if (!ab) {
    const h = S.hcp;
    ab = /^[2-5]$/.test(h) ? hcpPoints(n, +h) : [];
    komi = h === 'even' ? KOMI[n] : 0.5;
    first = ab.length ? 2 : 1;
  }
  G = { n, komi: komi == null ? KOMI[n] : komi, ab: ab.slice(), first: first === 2 ? 2 : 1, opp: o.opp || S.opp, human: o.human || S.color,
        level: o.level || S.level, sec: o.sec != null ? o.sec : S.clk * 60, over: null, scoring: null, counted: !!o.counted };
  const ms = G.sec * 1000, ts = o.ts || [];
  const time = i => Array.isArray(ts[i]) && ts[i].length === 2 && ts[i].every(x => x >= 0 && x <= ms) ? ts[i].slice() : (o.k || [ms, ms]).slice();
  hist = K.history({ m: null, t: time(0) });
  E.set(spec());
  for (const m of o.moves || []) { if (info().over || !E.play(m)) break; hist.push({ m, t: time(hist.cur + 1) }); }
  if (o.over && (o.over.why === 'resign' || o.over.why === 'time' || o.over.why === 'score')) G.over = o.over;
  if (o.cur != null) hist.go(o.cur);
  clock.t = hist.at().t.slice(); load(); fresh = -1; ghost = -1; est = null; rev = null; showBest = -1;
  if (o.dead && G.over && G.over.why === 'score') G.scoring = { dead: o.dead.slice(), cpu: o.dead.slice(), done: true };
  hints.reset(o.hints, o.seen);
  $('#review').hidden = true;
  render(); save();
  if (info().over && !G.over) startScoring(); else next();
}
function pack() {
  if (hist.atEnd()) hist.at().t = clock.t.slice();
  return { n: G.n, komi: G.komi, ab: G.ab, first: G.first, opp: G.opp, human: G.human, level: G.level, sec: G.sec, moves: moves(hist.last()),
           ts: hist.items.map(x => x.t), cur: hist.cur, over: G.over, dead: G.scoring && G.scoring.done ? G.scoring.dead : null, counted: G.counted,
           hints: hints.used, seen: hints.seen };
}
function save() { if (ready) st.save(pack()); }

function play(m) {
  if (!live()) return false;
  if (m >= 0) { const w = E.why(m); if (w) { if (!cpuToMove()) K.toast(t(w === 'taken' ? 'illTaken' : w === 'ko' ? 'illKo' : 'illSuicide')); return false; } }
  stop(); hints.clear(); showBest = -1;
  const mover = info().side, capsBefore = info().caps[mover - 1];
  if (!hist.atEnd()) { G.over = null; G.scoring = null; }
  hist.push({ m, t: clock.t.slice() });
  load(); fresh = m; ghost = -1; est = null;
  const took = info().caps[mover - 1] - capsBefore;
  sfx(took ? 'cap' : 'move');
  log((mover === 1 ? 'B ' : 'W ') + coordName(m) + (took ? ' x' + took : ''));
  render(); save();
  if (info().over) startScoring(); else next();
  return true;
}
/* The computer moves only at the end of the game: looking back (also in the review) never sets it going */
function next() { if (live() && hist.atEnd() && cpuToMove() && !info().over) cpuTurn(); else refreshAux(); }
function cpuTurn() {
  const my = ++seq, t0 = performance.now();
  thinking = true; renderStatus(); paint();
  const lv = E.LEVELS[G.level];
  eng.ask({ job: 'think', g: spec(), o: { level: G.level, top: 3 } }, r => {
    if (my !== seq || !r) return;
    log('L' + G.level + ' ' + r.playouts + ' playouts ' + r.ms + ' ms · ' + Math.round(r.playouts / Math.max(1, r.ms)) + 'k/s · win ' + Math.round(r.winrate * 100) + '% · ' + r.reason + ' · pv ' + r.pv.map(p => coordName(p)).join(' ') + (eng.inPage() ? ' · in page' : ' · worker'));
    $('#nps').textContent = Math.round(r.playouts / Math.max(1, r.ms)) + 'k playouts/s';
    /* resign a lost game instead of playing it out, from the middle level up */
    if (G.opp === 'cpu' && G.level >= 3 && r.winrate < 0.05 && r.playouts >= Math.min(500, lv.playouts) && hist.cur > G.n * G.n / 3) {
      setTimeout(() => { if (my !== seq) return; thinking = false; G.over = { r: G.human === 1 ? 'b' : 'w', why: 'resign' }; finish(); K.toast(t('cpuResigns')); sfx('win'); render(); save(); }, 300);
      return;
    }
    setTimeout(() => { if (my !== seq) return; thinking = false; play(r.move); }, Math.max(0, 350 - (performance.now() - t0)));
  });
}
function go(i) {
  if (hist.atEnd()) hist.at().t = clock.t.slice();
  stop(); hints.clear(); ghost = -1;
  if (typeof i === 'function') i(); else hist.go(i);
  clock.t = hist.at().t.slice(); load(); fresh = -1; est = null; render(); save();
  if (hist.atEnd() && info().over && !G.over && !G.scoring) startScoring(); else next();
}
const humanAt = i => G.opp !== 'cpu' || sideAtPly(i) === G.human;
const undo = () => { showBest = -1; go(() => hist.back(i => G.opp !== 'cpu' || humanAt(i))); };
const redo = () => { showBest = -1; go(() => hist.forward(i => G.opp !== 'cpu' || humanAt(i))); };

/* ---------- The end: the computer proposes the dead stones, the player can change them ---------- */
function startScoring() {
  G.scoring = { busy: true, dead: [], cpu: [] }; render();
  const my = ++seq;
  aux.ask({ job: 'estimate', g: spec(), o: { playouts: 1500, seed: 7 } }, r => {
    if (my !== seq || !G.scoring) return;
    G.scoring = { dead: r.dead.slice(), cpu: r.dead.slice() };
    log('count · dead ' + r.dead.map(p => coordName(p)).join(' ') + ' · ' + (r.score.margin > 0 ? 'B+' : 'W+') + Math.abs(r.score.margin));
    if (G.opp === 'demo') confirmScore(); else { render(); save(); }
  });
}
function chainAt(i) { return E.chains().find(c => c.stones.indexOf(i) >= 0); }
function toggleDead(i) {
  const c = chainAt(i); if (!c) return;
  const d = G.scoring.dead, isDead = d.indexOf(i) >= 0;
  G.scoring.dead = isDead ? d.filter(p => c.stones.indexOf(p) < 0) : d.concat(c.stones);
  render();
}
/* Against the computer a change that helps the player must be agreed by the computer: it is, when it said the same */
function disputed() {
  if (!G.scoring || G.opp !== 'cpu') return false;
  const me = G.human, b = E.board();
  const mine = G.scoring.dead.filter(p => b[p] !== me && G.scoring.cpu.indexOf(p) < 0);
  const back = G.scoring.cpu.filter(p => b[p] === me && G.scoring.dead.indexOf(p) < 0);
  return mine.length + back.length > 0;
}
function confirmScore() {
  if (!G.scoring || G.scoring.busy || disputed()) return;
  const sc = E.score(G.scoring.dead);
  G.scoring.done = true;
  G.over = { r: sc.margin > 0 ? 'b' : sc.margin < 0 ? 'w' : 'd', why: 'score', margin: Math.abs(sc.margin) };
  sfx(G.opp === 'cpu' && G.over.r === (G.human === 1 ? 'b' : 'w') ? 'win' : 'end');
  finish(); render(); save();
}
function resume() {
  if (!G.scoring) return;
  /* the two passes are taken back: the one who passed first is to move */
  hist.go(hist.last()); let k = 0;
  while (k < 2 && hist.last() > 0 && hist.at().m === -1) { hist.items.pop(); hist.cur--; k++; }
  G.scoring = null; G.over = null; load(); render(); save(); next();
}
function resign() {
  if (G.over || G.opp === 'demo' || !hist.atEnd()) return;
  stop(); const me = G.opp === 'cpu' ? G.human : info().side;
  G.over = { r: me === 1 ? 'w' : 'b', why: 'resign' }; G.scoring = null;
  sfx('end'); finish(); render(); save();
}
function finish() {
  if (G.opp !== 'cpu' || G.counted || !G.over) return;
  G.counted = true;
  const key = G.n + '-' + G.level, a = Array.isArray(S.stats[key]) ? S.stats[key] : [0, 0, 0];
  a[G.over.r === 'd' ? 1 : G.over.r === (G.human === 1 ? 'b' : 'w') ? 0 : 2]++; S.stats[key] = a;
}

/* ---------- Clock ---------- */
const clock = K.clock({
  side: () => G && G.sec && !G.over && !G.scoring && hist.atEnd() && hist.cur > 0 ? info().side - 1 : -1,
  onTick: drawClocks,
  onFlag: i => { stop(); G.over = { r: i === 0 ? 'w' : 'b', why: 'time' }; sfx('end'); finish(); log('flag ' + (i === 0 ? 'B' : 'W')); render(); save(); },
});
function drawClocks() {
  const run = clock.running() ? info().side - 1 : -1;
  [['#barBot', botSide()], ['#barTop', 3 - botSide()]].forEach(([id, s]) => {
    const el = $(id + ' .clk'), i = s - 1; el.hidden = !G.sec; if (!G.sec) return;
    el.textContent = K.fmtClock(clock.t[i]); el.classList.toggle('act', run === i); el.classList.toggle('low', run === i && clock.t[i] < 20000);
  });
}

/* ---------- Hints: the kit keeps the state and the slider, the game says what every step tells ---------- */
function hintOk() { return canMove() && !thinking; }
const hints = K.hints({
  range: '#rngHint', ticks: '#hintTicks',
  solve: done => aux.ask({ job: 'think', g: spec(), o: { level: 5, top: 3, ms: 4000 } }, r => done(r)),
  onLevel: n => { S.hd = n; save(); },
  onCount: () => save(),
  draw: h => {
    $('#hintUsed').textContent = h.used ? t('hintUsed', { n: h.used }) : '';
    $('#bHintOff').disabled = !h.data && !h.busy;
    const ln = s => '<div class="ln"><i></i><span>' + s + '</span></div>';
    let html = '';
    if (h.busy) html = t('hintBusy') + '<span class="think"></span>';
    else if (!h.data) html = '<p class="hint">' + t('hintIdle') + '</p>';
    else {
      const d = h.data, lv = h.level(), lead = Math.round(Math.abs(d.lead) * 2) / 2;
      html = ln(t('hChance', { p: Math.round(d.winrate * 100) }) + ' ' + (lead < 1 ? t('hEven') : t('hLead', { s: t(d.lead > 0 ? 'playerB' : 'playerW'), n: fmtPts(lead) })));
      if (lv >= 2) html += ln(d.best < 0 ? t('hPass') : t('hPlace'));
      if (lv >= 3) html += ln(t('hMoves') + ' ' + d.top.map((x, i) => '<b>' + (i + 1) + '</b> ' + coordName(x.move) + ' <small>' + Math.round(x.winrate * 100) + '%</small>').join(' · '));
    }
    $('#hintOut').innerHTML = html;
    if (ready) paint();
  },
});
function askHint() { if (!hintOk()) { K.toast(t('hintNone')); return; } hints.ask(G.n + ':' + moves().join(',')); }
const fmtPts = x => S.lang === 'nl' ? String(x).replace('.', ',') : String(x);

/* ---------- Area estimate (the button "Area") and the liberties of the learning view ---------- */
function refreshAux() {
  if (!S.area || G.scoring || est || thinking || aux.busy()) return;
  const my = seq, key = G.n + ':' + moves().join(',');
  if (auxWhat === key) return; auxWhat = key;
  aux.ask({ job: 'estimate', g: spec(), o: { playouts: 500, seed: 3 } }, r => {
    auxWhat = ''; if (my !== seq || key !== G.n + ':' + moves().join(',')) return;
    est = { own: r.own, dead: r.dead, margin: r.score.margin }; paint(); renderStatus();
  });
}

/* ---------- Drawing the board ---------- */
const svg = $('#board'), NS = 'http://www.w3.org/2000/svg';
function el(name, attrs, text) { let s = '<' + name; for (const k in attrs) s += ' ' + k + '="' + attrs[k] + '"'; return s + (text != null ? '>' + text + '</' + name + '>' : '/>'); }
function pad() { return S.coords ? 0.95 : 0.62; }
function xy(i) { const n = N(); return [1 + i % n, 1 + Math.floor(i / n)]; }
function paint() {
  if (!G) return;
  const n = N(), p = pad(), b = E.board(), inf = info(), fx = v => +v.toFixed(3);
  svg.setAttribute('viewBox', fx(1 - p) + ' ' + fx(1 - p) + ' ' + fx(n - 1 + 2 * p) + ' ' + fx(n - 1 + 2 * p));
  let s = '<defs><radialGradient id="gb" cx=".35" cy=".3" r=".75"><stop offset="0" style="stop-color:var(--stone-b2)"/><stop offset="1" style="stop-color:var(--stone-b)"/></radialGradient>' +
          '<radialGradient id="gw" cx=".35" cy=".3" r=".8"><stop offset="0" style="stop-color:var(--stone-w)"/><stop offset=".85" style="stop-color:var(--stone-w)"/><stop offset="1" style="stop-color:var(--stone-w2)"/></radialGradient></defs>';
  /* lines, star points and coordinates */
  for (let k = 0; k < n; k++) {
    s += el('path', { class: 'ln' + (k === 0 || k === n - 1 ? ' edge' : ''), d: 'M1 ' + (k + 1) + 'H' + n + 'M' + (k + 1) + ' 1V' + n });
  }
  const lo = n >= 13 ? 3 : 2, hi = n - 1 - lo, c = (n - 1) / 2;
  for (const [x, y] of [[lo, lo], [hi, lo], [lo, hi], [hi, hi], [c, c]].concat(n >= 13 ? [[c, lo], [c, hi], [lo, c], [hi, c]] : [])) s += el('circle', { class: 'star', cx: x + 1, cy: y + 1, r: n >= 13 ? 0.1 : 0.09 });
  if (S.coords) for (let k = 0; k < n; k++) {
    s += el('text', { class: 'co', x: k + 1, y: fx(1 - p * 0.62) }, LETTERS[k]) + el('text', { class: 'co', x: k + 1, y: fx(n + p * 0.62) }, LETTERS[k]);
    s += el('text', { class: 'co', x: fx(1 - p * 0.62), y: k + 1 }, n - k) + el('text', { class: 'co', x: fx(n + p * 0.62), y: k + 1 }, n - k);
  }
  /* who owns what: at the count, or as an estimate */
  let dead = [], owner = null;
  if (G.scoring && !G.scoring.busy) { dead = G.scoring.dead; owner = E.score(dead).owner; }
  else if (S.area && est && live()) { dead = est.dead; owner = est.own; }
  /* a square on every point that belongs to someone; for an estimate its size says how sure it is */
  if (owner) owner.forEach((o, i) => {
    if (Math.abs(o) < 0.2 || (b[i] && dead.indexOf(i) < 0)) return;
    const [x, y] = xy(i), h = fx(0.12 + 0.24 * Math.min(1, Math.abs(o)));
    s += el('rect', { class: 'terr ' + (o > 0 ? 'b' : 'w'), x: fx(x - h / 2), y: fx(y - h / 2), width: h, height: h, rx: 0.04 });
  });
  /* hint: the place (step 2) or the moves (step 3) */
  const hd = hints.data, hl = hints.level();
  if (hd && hl === 2 && hd.best >= 0) { const [x, y] = xy(hd.best); s += el('rect', { class: 'hint1', x: x - 1.5, y: y - 1.5, width: 3, height: 3, rx: 0.3 }); }
  /* stones */
  const lastM = inf.last;
  b.forEach((v, i) => {
    if (!v) return; const [x, y] = xy(i), cls = v === 1 ? 'b' : 'w';
    s += el('circle', { class: 'st ' + cls + (i === fresh ? ' new' : '') + (dead.indexOf(i) >= 0 ? ' dead' : ''), cx: x, cy: y, r: 0.47 });
    if (dead.indexOf(i) >= 0) s += el('path', { class: 'x', d: 'M' + (x - 0.18) + ' ' + (y - 0.18) + 'l.36 .36m0-.36-.36 .36', style: 'stroke:var(--' + (v === 1 ? 'stone-w' : 'stone-b') + ')' });
    if (i === lastM && !G.scoring) s += el('circle', { class: 'last ' + cls, cx: x, cy: y, r: 0.2 });
  });
  /* learning view: the number of liberties on every group, and the liberties of groups that are short of them */
  if (S.learn && !G.scoring && !(hd && hl >= 3)) {
    for (const ch of E.chains()) {
      const L = ch.libs.length, a = L === 1, cls = ch.color === 1 ? 'b' : 'w';
      if (L <= 2) for (const l of ch.libs) { const [x, y] = xy(l); s += el('circle', { class: 'libdot' + (a ? ' a' : ''), cx: x, cy: y, r: 0.12 }); }
      const head = ch.stones.reduce((m, q) => q > m ? q : m, -1), [x, y] = xy(head);
      if (a) for (const q of ch.stones) { const [qx, qy] = xy(q); s += el('circle', { class: 'ring', cx: qx, cy: qy, r: 0.5 }); }
      if (head !== lastM || a) s += el('text', { class: 'libn ' + cls + (a ? ' a' : ''), x, y: y + 0.02 }, L);
    }
  }
  /* the moves of a hint are squares, so they are not mistaken for the numbers of liberties on the stones */
  if (hd && hl >= 3) hd.top.forEach((m, k) => { if (m.move < 0) return; const [x, y] = xy(m.move); s += el('rect', { class: 'hmv r' + (k + 1), x: x - 0.34, y: y - 0.34, width: 0.68, height: 0.68, rx: 0.1 }) + el('text', { class: 'hmt', x, y: y + 0.02 }, k + 1); });
  if (showBest >= 0) { const [x, y] = xy(showBest); s += el('circle', { class: 'hmv', cx: x, cy: y, r: 0.36 }) + el('text', { class: 'hmt', x, y: y + 0.02 }, '!'); }
  if (ghost >= 0 && !b[ghost]) { const [x, y] = xy(ghost); s += el('circle', { class: 'st ghost on ' + (inf.side === 1 ? 'b' : 'w'), cx: x, cy: y, r: 0.47 }); }
  if (cursor >= 0 && document.activeElement === svg) { const [x, y] = xy(cursor); s += el('rect', { class: 'cur', x: x - 0.48, y: y - 0.48, width: 0.96, height: 0.96, rx: 0.1 }); }
  svg.innerHTML = s;
  svg.setAttribute('aria-label', t('boardLbl') + ' ' + n + ' x ' + n + (cursor >= 0 ? ', ' + t(b[cursor] === 1 ? 'ptB' : b[cursor] === 2 ? 'ptW' : 'pt', { c: coordName(cursor) }) : ''));
}
function pointAt(e) {
  const r = svg.getBoundingClientRect(), n = N(), p = pad(), size = n - 1 + 2 * p;
  const x = 1 - p + (e.clientX - r.left) / r.width * size, y = 1 - p + (e.clientY - r.top) / r.height * size;
  const ix = Math.round(x) - 1, iy = Math.round(y) - 1;
  if (ix < 0 || iy < 0 || ix >= n || iy >= n || Math.hypot(x - ix - 1, y - iy - 1) > 0.55) return -1;
  return iy * n + ix;
}
function tap(i, direct) {
  if (i < 0) return;
  if (G.scoring && !G.scoring.busy && !G.scoring.done) { if (E.board()[i]) toggleDead(i); return; }
  if (!canMove() || thinking) return;
  if (S.confirm && !direct && ghost !== i) { const w = E.why(i); if (w) { K.toast(t(w === 'taken' ? 'illTaken' : w === 'ko' ? 'illKo' : 'illSuicide')); return; } ghost = i; paint(); renderStatus(); return; }
  play(i);
}
svg.addEventListener('click', e => tap(pointAt(e)));
svg.addEventListener('keydown', e => {
  const n = N(); if (cursor < 0) cursor = Math.floor(n * n / 2);
  const x = cursor % n, y = Math.floor(cursor / n);
  const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (mv) { e.preventDefault(); e.stopPropagation(); cursor = Math.max(0, Math.min(n - 1, y + mv[1])) * n + Math.max(0, Math.min(n - 1, x + mv[0])); paint(); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tap(cursor, true); }
});
svg.addEventListener('focus', () => { if (cursor < 0) cursor = Math.floor(N() * N() / 2); paint(); });
svg.addEventListener('blur', () => paint());

/* ---------- Status, bars, cards ---------- */
function botSide() { return G.opp === 'cpu' ? G.human : 1; }
function resultText() {
  const o = G.over; if (!o) return '';
  if (o.r === 'd') return t('drawn');
  const how = o.why === 'score' ? t('byPts', { n: fmtPts(o.margin) }) : o.why === 'resign' ? t('byResign') : t('byTime');
  const head = G.opp === 'cpu' ? t(o.r === (G.human === 1 ? 'b' : 'w') ? 'won' : 'lost') : t(o.r === 'b' ? 'wonB' : 'wonW');
  return head + ' ' + how;
}
function renderStatus() {
  const inf = info(), end = hist.atEnd() && !!G.over, el = $('#status'), sc = G.scoring && hist.atEnd() && !G.over;
  el.classList.toggle('end', end); $('#bShare').hidden = !end;
  $('#bScoreOk').hidden = !sc || !!G.scoring.busy; $('#bResume').hidden = !sc || G.opp === 'demo';
  let s, sub = '';
  if (end) {
    s = resultText();
    if (G.over.why === 'score') { const r = E.score(G.scoring ? G.scoring.dead : []); sub = t('scoreLine', { b: r.black, w: r.white, k: fmtPts(G.komi) }); }
  } else if (sc) {
    if (G.scoring.busy) s = t('scoringBusy') + '<span class="think"></span>';
    else { s = t('scoring'); const r = E.score(G.scoring.dead); sub = disputed() ? t('dispute') : t('scoreLine', { b: r.black, w: r.white, k: fmtPts(G.komi) }); $('#bScoreOk').disabled = disputed(); }
  } else if (thinking) s = t('thinking') + '<span class="think"></span>';
  else {
    s = G.opp === 'cpu' ? t('toMoveYou', { c: t(G.human === 1 ? 'black' : 'white').toLowerCase() }) : t(inf.side === 1 ? 'toMoveB' : 'toMoveW');
    if (!hist.atEnd()) sub = t('viewing', { n: hist.cur, m: hist.last() });
    else if (ghost >= 0) sub = t('tapAgain');
    else if (inf.passes === 1) sub = G.opp === 'cpu' ? t('cpuPassed') : t('oppPassed', { c: t(inf.side === 1 ? 'white' : 'black') });
    else if (S.learn && E.chains().some(c => c.libs.length === 1 && humanSide(c.color) && c.color === inf.side)) sub = t('atariYou');
    else if (S.area && est) { const m = Math.round(Math.abs(est.margin) * 2) / 2; sub = m < 1 ? t('estEven') : t('estLine', { s: t(est.margin > 0 ? 'playerB' : 'playerW'), n: fmtPts(m) }); }
  }
  $('#statusText').innerHTML = s; $('#statusSub').textContent = sub;
  $('#bUndo').disabled = !hist.canBack(); $('#bRedo').disabled = !hist.canForward();
  $('#bHint').disabled = $('#bHint2').disabled = !hintOk(); $('#bPass').disabled = !canMove() || thinking;
  $('#bResign').disabled = !!G.over || G.opp === 'demo' || !hist.atEnd() || hist.last() === 0;
  $('#bReview').disabled = hist.last() < 4 || thinking;
  $('#gameInfo').textContent = G.n + ' x ' + G.n + ' · komi ' + fmtPts(G.komi) + (G.ab.length ? ' · ' + G.ab.length + 'H' : '') + ' · ' + hist.cur;
}
function renderBars() {
  const inf = info();
  [['#barBot', botSide()], ['#barTop', 3 - botSide()]].forEach(([id, s]) => {
    $(id + ' .mk').className = 'mk ' + (s === 1 ? 'b' : 'w');
    $(id + ' .who').innerHTML = G.opp === 'cpu' ? (s === G.human ? t('you') : t('cpu') + ' <small>· ' + t('lv')[G.level] + '</small>') : G.opp === 'demo' ? t('cpu') + ' <small>· ' + t(s === 1 ? 'black' : 'white').toLowerCase() + '</small>' : t(s === 1 ? 'playerB' : 'playerW');
    $(id + ' .cap').textContent = inf.caps[s - 1] ? t('caps', { n: inf.caps[s - 1] }) : '';
  });
  drawClocks();
}
function renderStats() {
  const key = S.size + '-' + S.level, a = Array.isArray(S.stats[key]) ? S.stats[key] : [0, 0, 0];
  $('#statLv').textContent = S.size + ' x ' + S.size + ' · ' + t('lv')[S.level];
  $('#stat').innerHTML = ['statW', 'statD', 'statL'].map((k, i) => '<div><b>' + a[i] + '</b><span>' + t(k) + '</span></div>').join('');
}
function render() { paint(); renderBars(); renderStatus(); renderStats(); drawReview(); }

/* ---------- Review after the game: the chance for Black per move and the biggest mistakes ---------- */
function review() {
  if (hist.last() < 4) { K.toast(t('reviewShort')); return; }
  const g = spec(hist.last()), my = ++seq, total = g.moves.length;
  stop(); rev = { busy: 0, total }; $('#review').hidden = false; drawReview();
  aux.ask({ job: 'review', g, p: 1200 }, r => {
    if (!rev || rev.total !== total) return;
    rev = { total, wrB: r.map(x => x ? (x.side === 1 ? x.wr : 1 - x.wr) : 0.5), best: r.map(x => x ? x.best : -1), moves: g.moves.slice() };
    log('review · ' + r.length + ' positions'); drawReview(); next();
  }, k => { if (rev && rev.busy != null) { rev.busy = k; drawReview(); } });
}
function drawReview() {
  const box = $('#review'); if (!rev) { box.hidden = true; return; }
  box.hidden = false;
  if (rev.busy != null) { $('#reviewNote').innerHTML = t('reviewBusy', { n: rev.busy, m: rev.total }) + '<span class="think"></span>'; $('#mistakes').innerHTML = ''; $('#wrGraph').innerHTML = ''; return; }
  const w = rev.wrB, L = Math.max(1, w.length - 1), X = k => (k / L * 300).toFixed(1), Y = v => (90 - v * 90).toFixed(1);
  const line = w.map((v, k) => X(k) + ',' + Y(v)).join(' ');
  $('#wrGraph').innerHTML = '<line class="half" x1="0" y1="45" x2="300" y2="45"/><polygon class="wra" points="0,90 ' + line + ' ' + X(L) + ',90"/><polyline class="wr" points="' + line + '"/>' +
    '<line class="now" x1="' + X(Math.min(hist.cur, L)) + '" y1="0" x2="' + X(Math.min(hist.cur, L)) + '" y2="90"/>';
  /* the loss of a move: the chance of the side that played it, before and after */
  const list = [];
  for (let k = 0; k + 1 < w.length; k++) {
    const side = sideAtPly(k), before = side === 1 ? w[k] : 1 - w[k], after = side === 1 ? w[k + 1] : 1 - w[k + 1], loss = before - after;
    if (G.opp === 'cpu' && side !== G.human) continue;
    if (loss >= 0.08 && rev.moves[k] !== rev.best[k]) list.push({ k, side, loss });
  }
  list.sort((a, b) => b.loss - a.loss);
  $('#reviewNote').textContent = t('reviewNote');
  $('#mistakes').innerHTML = list.length ? list.slice(0, 5).map(x => '<div class="mist" data-k="' + x.k + '"><b>' + (x.k + 1) + '</b><span>' + t(x.side === 1 ? 'black' : 'white') + ' ' + coordName(rev.moves[x.k]) + ' · ' + t('better', { b: coordName(rev.best[x.k]) }) + '</span><small>-' + Math.round(x.loss * 100) + '%</small></div>').join('') : '<p class="hint">' + t('reviewNone') + '</p>';
}
$('#mistakes').addEventListener('click', e => { const d = e.target.closest('.mist'); if (!d) return; const k = +d.dataset.k; go(k); showBest = rev.best[k]; paint(); });
$('#wrGraph').addEventListener('click', e => {
  if (!rev || rev.busy != null) return; const r = e.currentTarget.getBoundingClientRect(), L = Math.max(1, rev.wrB.length - 1);
  const k = Math.round((e.clientX - r.left) / r.width * L); go(k); showBest = rev.best[k] != null ? rev.best[k] : -1; paint();
});

/* ---------- Settings card ---------- */
const segOpp = K.seg('#segOpp', v => { S.opp = v; renderSettings(); save(); });
const segColor = K.seg('#segColor', v => { S.color = +v; renderSettings(); save(); });
const segSize = K.seg('#segSize', v => { S.size = +v; renderSettings(); renderStats(); save(); });
const stoneIcon = n => '<svg viewBox="0 0 30 30" aria-hidden="true">' + Array.from({ length: n }, (_, i) => '<circle cx="' + [15, 9, 21, 9, 21, 15][i] + '" cy="' + [15, 9, 21, 21, 9, 4][i] + '" r="3.6"/>').join('') + '</svg>';
function renderSettings() {
  segOpp.draw(S.opp); segColor.draw(S.color); segSize.draw(S.size);
  $('#lvWrap').hidden = S.opp === 'human'; $('#fldColor').hidden = S.opp !== 'cpu';
  $('#levels').innerHTML = [1, 2, 3, 4, 5, 6].map(i => '<button type="button" class="lv" data-lv="' + i + '" aria-pressed="' + (i === S.level) + '"><span class="mk">' + stoneIcon(i) + '</span><span>' + t('lv')[i] + '</span></button>').join('');
  $('#lvName').textContent = S.opp !== 'human' ? t('lv')[S.level] : ''; $('#lvDesc').textContent = t('lvDesc')[S.level];
  $('#selHcp').innerHTML = ['even', 'nokomi', '2', '3', '4', '5'].map(h => '<option value="' + h + '"' + (h === S.hcp ? ' selected' : '') + '>' + (h === 'even' ? t('hcpEven', { k: fmtPts(KOMI[S.size]) }) : h === 'nokomi' ? t('hcpNoKomi') : t('hcpStones', { n: h })) + '</option>').join('');
  $('#selClock').innerHTML = CLOCKS.map(c => '<option value="' + c + '"' + (c === S.clk ? ' selected' : '') + '>' + (c === 0 ? t('noClock') : t('clkMin', { n: c })) + '</option>').join('');
  $('#oSound').checked = S.sound; $('#oConfirm').checked = S.confirm; $('#oCoords').checked = S.coords;
  $('#bLearn').setAttribute('aria-pressed', String(S.learn)); $('#bArea').setAttribute('aria-pressed', String(S.area));
}
function applyLang() { t.apply(); $('#rules').innerHTML = t('rules').map(r => '<li>' + r + '</li>').join(''); renderSettings(); if (ready) { hints.draw(); render(); } }

/* ---------- Sharing: the whole game in the part of the link after #, which browsers never send to a server ---------- */
const enc = i => i < 0 ? 'tt' : String.fromCharCode(97 + i % G.n, 97 + Math.floor(i / G.n));
function shareUrl(res) {
  const n = res ? hist.last() : hist.cur, c = n === hist.cur && hist.atEnd() ? clock.t : hist.items[n].t;
  return K.share.url({
    s: G.n, km: G.komi, a: G.ab.map(enc).join(''), f: G.first === 2 ? 'w' : '',
    o: G.opp === 'cpu' ? 'c' + G.level + (G.human === 1 ? 'b' : 'w') : G.opp === 'demo' ? 'd' + G.level : 'h',
    m: moves(n).map(enc).join(''),
    t: G.sec ? G.sec / 60 : '', k: G.sec ? Math.round(c[0] / 1000) + '-' + Math.round(c[1] / 1000) : '',
    r: res && G.over ? G.over.why + '.' + G.over.r + (G.over.margin != null ? '.' + G.over.margin : '') : '',
  });
}
function decPts(s, n) {
  if (s.length % 2) return null; const o = [];
  for (let i = 0; i < s.length; i += 2) {
    const a = s.slice(i, i + 2); if (a === 'tt') { o.push(-1); continue; }
    const x = a.charCodeAt(0) - 97, y = a.charCodeAt(1) - 97; if (!(x >= 0 && x < n && y >= 0 && y < n)) return null; o.push(y * n + x);
  }
  return o;
}
function fromShare(p) {
  if (!p || !p.has('s')) return null;
  const n = +p.get('s'); if (SIZES.indexOf(n) < 0) return null;
  const mv = decPts(p.get('m') || '', n), ab = decPts(p.get('a') || '', n), km = parseFloat(p.get('km'));
  if (!mv || !ab || ab.indexOf(-1) >= 0) return null;
  const o = p.get('o') || 'h', g = { n, ab, komi: isFinite(km) && Math.abs(km) <= 50 ? km : KOMI[n], first: p.get('f') === 'w' ? 2 : 1, moves: mv };
  g.opp = o[0] === 'c' ? 'cpu' : o[0] === 'd' ? 'demo' : 'human';
  g.level = +o[1] >= 1 && +o[1] <= 6 ? +o[1] : 3; g.human = o[2] === 'w' ? 2 : 1;
  const sec = CLOCKS.indexOf(+p.get('t')) > 0 ? +p.get('t') * 60 : 0, k = (p.get('k') || '').split('-').map(Number), rr = (p.get('r') || '').split('.');
  g.sec = sec; if (sec && k.length === 2 && k.every(x => x >= 0 && x <= sec)) g.k = [k[0] * 1000, k[1] * 1000];
  if (rr.length >= 2 && ['score', 'resign', 'time'].indexOf(rr[0]) >= 0 && ['b', 'w', 'd'].indexOf(rr[1]) >= 0) { g.over = { why: rr[0], r: rr[1] }; if (rr[2]) g.over.margin = +rr[2]; g.counted = true; }
  return g;
}
function openShared(g) {
  S.opp = g.opp; S.size = g.n; if (g.opp !== 'human') S.level = g.level; if (g.opp === 'cpu') S.color = g.human;
  S.clk = g.sec / 60; renderSettings(); newGame(g); K.share.clear();
}
function shareResult() {
  if (!G.over) return;
  const v = { l: t('lv')[G.level], r: resultText() };
  const line = G.opp !== 'cpu' ? t('sh2p', v) : G.over.r === (G.human === 1 ? 'b' : 'w') ? t('shWon', v) : t('shLost', v);
  K.share.send({ title: 'SlyGo', text: line + ' ' + t('shSee'), url: shareUrl(true), by: t('shBy'), copied: t('resCopied') });
}

/* ---------- SGF: the usual file for Go games ---------- */
const sgfPt = i => i < 0 ? '' : String.fromCharCode(97 + i % G.n, 97 + Math.floor(i / G.n));
function sgf() {
  const who = s => G.opp === 'cpu' ? (s === G.human ? t('you') : 'SlyGo ' + t('lv')[G.level]) : G.opp === 'demo' ? 'SlyGo ' + t('lv')[G.level] : t(s === 1 ? 'playerB' : 'playerW');
  const d = new Date(), date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let s = '(;GM[1]FF[4]CA[UTF-8]AP[SlyGo:1]RU[Chinese]SZ[' + G.n + ']KM[' + G.komi + ']DT[' + date + ']PB[' + who(1) + ']PW[' + who(2) + ']';
  if (G.ab.length) s += 'HA[' + G.ab.length + ']AB' + G.ab.map(p => '[' + sgfPt(p) + ']').join('');
  if (G.first === 2 && !G.ab.length) s += 'PL[W]';
  if (G.over) s += 'RE[' + (G.over.r === 'd' ? '0' : G.over.r.toUpperCase() + '+' + (G.over.why === 'score' ? G.over.margin : G.over.why === 'resign' ? 'R' : 'T')) + ']';
  moves(hist.last()).forEach((m, k) => { s += (k % 10 === 0 ? '\n' : '') + ';' + (sideAtPly(k) === 1 ? 'B' : 'W') + '[' + sgfPt(m) + ']'; });
  return s + ')\n';
}
/* Reads the main line of an SGF: the first branch at every fork. Setup stones, size, komi and the moves. */
function readSgf(text) {
  text = String(text || ''); let i = text.indexOf('('); if (i < 0) return null;
  const ws = () => { while (i < text.length && /\s/.test(text[i])) i++; };
  /* a tree: '(' nodes, then child trees, ')'. Gives the nodes of the main line: the first child at every fork */
  function tree(depth) {
    if (depth > 400) throw new Error('deep');
    i++; const out = []; ws();
    while (text[i] === ';') {
      i++; const nd = {}; ws();
      while (/[A-Za-z]/.test(text[i] || '')) {
        let id = ''; while (/[A-Za-z]/.test(text[i] || '')) { if (text[i] === text[i].toUpperCase()) id += text[i]; i++; }
        ws(); const vals = [];
        while (text[i] === '[') { let v = ''; i++; while (i < text.length && text[i] !== ']') { if (text[i] === '\\') i++; v += text[i] || ''; i++; } i++; vals.push(v); ws(); }
        nd[id] = vals;
      }
      out.push(nd); ws();
    }
    let first = true;
    while (text[i] === '(') { const sub = tree(depth + 1); if (first) { out.push.apply(out, sub); first = false; } ws(); }
    if (text[i] !== ')') throw new Error('sgf');
    i++; return out;
  }
  let nodes;
  try { nodes = tree(0); } catch (e) { return null; }
  if (!nodes.length) return null;
  const root = nodes[0], n = root.SZ ? parseInt(root.SZ[0], 10) : 19;
  if (SIZES.indexOf(n) < 0) return { bad: 'sgfSize' };
  const pt = v => { if (v === '' || v === 'tt') return -1; const x = v.charCodeAt(0) - 97, y = v.charCodeAt(1) - 97; return x >= 0 && x < n && y >= 0 && y < n && v.length === 2 ? y * n + x : null; };
  const ab = (root.AB || []).map(pt), aw = root.AW || [];
  if (ab.some(p => p == null || p < 0) || aw.length) return null;           // white setup stones are not supported
  const km = root.KM ? parseFloat(root.KM[0]) : KOMI[n];
  let side = ab.length || (root.PL && root.PL[0] === 'W') ? 2 : 1;
  const first = side, mv = [];
  for (const nd of nodes) {
    const c = nd.B ? 1 : nd.W ? 2 : 0; if (!c) continue;
    const p = pt((nd.B || nd.W)[0]); if (p == null) return null;
    if (c !== side) mv.push(-1);                                           // two moves of one colour: the other passed
    mv.push(p); side = 3 - c;
  }
  return { n, ab, komi: isFinite(km) ? km : KOMI[n], first, moves: mv, opp: 'human' };
}
function loadSgf(text) {
  const g = readSgf(text);
  if (!g || g.bad) { K.toast(t(g && g.bad ? g.bad : 'sgfBad')); return; }
  S.opp = 'human'; S.size = g.n; renderSettings(); newGame(g); hist.go(0); go(0);
  K.toast(t('sgfLoaded', { n: g.moves.length }));
}

/* ---------- Controls ---------- */
$('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
$('#bPass').onclick = () => { if (canMove() && !thinking) play(-1); };
$('#bHint').onclick = $('#bHint2').onclick = askHint;
$('#bHintOff').onclick = () => hints.clear();
$('#bScoreOk').onclick = confirmScore; $('#bResume').onclick = resume;
const running = () => hist.last() > 0 && !G.over;
K.twoStep($('#bStart'), () => t('newGame'), () => t('newSure'), () => newGame(), running);
K.twoStep($('#bNew'), () => t('again'), () => t('sure'), () => newGame(), running);
K.twoStep($('#bResign'), () => t('resign'), () => t('resignSure'), resign);
$('#bReview').onclick = review;
$('#bLearn').onclick = () => { S.learn = !S.learn; renderSettings(); render(); save(); };
$('#bArea').onclick = () => { S.area = !S.area; renderSettings(); render(); refreshAux(); save(); };
$('#levels').onclick = e => { const b = e.target.closest('.lv'); if (!b) return; S.level = +b.dataset.lv; renderSettings(); renderStats(); save(); };
$('#selHcp').onchange = e => { S.hcp = e.target.value; save(); };
$('#selClock').onchange = e => { S.clk = +e.target.value; save(); };
$('#oSound').onchange = e => { S.sound = e.target.checked; save(); if (S.sound) sfx('move'); };
$('#oConfirm').onchange = e => { S.confirm = e.target.checked; ghost = -1; save(); render(); };
$('#oCoords').onchange = e => { S.coords = e.target.checked; save(); paint(); };
$('#bLink').onclick = () => K.copy(shareUrl(), t('linkCopied'));
$('#bShare').onclick = shareResult;
$('#bSgf').onclick = () => K.download(sgf(), 'slygo-' + G.n + 'x' + G.n + '.sgf', 'application/x-go-sgf');
$('#bSgfCopy').onclick = () => K.copy(sgf(), t('sgfCopied'));
$('#bSgfLoad').onclick = () => loadSgf($('#sgfIn').value);
$('#sgfFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#sgfIn').value = String(r.result).slice(0, 100000); loadSgf(r.result); }; r.readAsText(f); e.target.value = ''; };
$('#bStatReset').onclick = () => { S.stats = {}; renderStats(); save(); };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); undo(); } else if (e.key === 'ArrowRight') { e.preventDefault(); redo(); }
  else if (e.key === 'h' || e.key === 'H') askHint();
  else if ((e.key === 'p' || e.key === 'P') && canMove() && !thinking) play(-1);
});
K.langButtons(lang => { S.lang = lang; applyLang(); save(); });
K.theme.init(() => render());
K.autosave(save);
K.update();
K.share.onLink(p => { const g = fromShare(p); if (g) { openShared(g); K.toast(t('loaded')); } });

/* ---------- Start ---------- */
hints.setLevel(S.hd);
applyLang();
log('SlyGo engine ready · Monte Carlo tree search, own code, no libraries · kit ' + K.version);
log('net: no requests to others · CSP default-src \'none\' · storage: localStorage only');
let msg = '';
const shared = fromShare(K.share.read());
ready = true;
if (shared) { openShared(shared); msg = 'loaded'; }
else if (st.game && Array.isArray(st.game.moves)) { try { newGame(st.game); if (hist.last() > 0) msg = 'resumed'; } catch (e) { newGame(); } }
else newGame();
if (msg) K.toast(t(msg));
window.SlyGoDebug = { E, S, get G() { return G; }, get hist() { return hist; }, clock, hints, play, tap, shareUrl, sgf, readSgf, loadSgf, fromShare, confirmScore, resume, review, get rev() { return rev; }, get est() { return est; }, aux, get auxWhat() { return auxWhat; }, get thinking() { return thinking; } };
})();
