/* SlyGo engine: Go on a small board (7 x 7, 9 x 9 or 13 x 13). A Sly Solutions project (https://slysolutions.nl).
   Own work, no dependencies, no neural network: Monte Carlo tree search with playouts that know a little Go.
   One function that uses nothing outside itself, so it can also run in a Worker.

   The rules it plays by:
     - a stone or chain without liberties is taken off the board; first the other side's, then your own
     - a move that would leave your own chain without liberties is not allowed (no suicide)
     - a move may not bring back a position of the whole board that was there before (positional superko; the plain
       ko is the shortest case of it)
     - a pass is always allowed; two passes in a row end the game
     - the score is the area: your stones plus the empty points that reach only your stones, and komi for White

   Points are numbered for the page as y * n + x, from the top left; a pass is -1. Inside, the board has a wall around
   it and a point is (y + 1) * (n + 2) + x + 1; a pass is 0. Black is 1, White is 2.

   A chain is known by the point of one of its stones (its id). Every stone points to the next stone of its chain in a
   ring. Per chain three sums are kept: the number of (stone, empty neighbour) pairs, the sum of those empty points
   and the sum of their squares. A chain has exactly one liberty when sum * sum === count * squares, and then that
   liberty is sum / count: this is what makes a playout fast. */
function SlyGoEngine() {
'use strict';
const EMPTY = 0, BLACK = 1, WHITE = 2, WALL = 3;
/* What the search and the playouts go by. The numbers are the usual ones for this kind of program. */
const P = {
  EXPAND: 8,                 // visits before a node gets children
  RAVE_EQUIV: 3500,          // how long "this move was good somewhere in the playout" outweighs the real count
  PRIOR_EVEN: 10, PRIOR_SELFATARI: 10, PRIOR_CAPTURE_ONE: 15, PRIOR_CAPTURE_MANY: 30, PRIOR_PAT3: 10, PRIOR_CFG: [24, 22, 8], PRIOR_EMPTYAREA: 10,
  P_CAPTURE: 0.9, P_PAT3: 0.95, P_SSAREJECT: 0.9, P_RSAREJECT: 0.5,
  MARGIN: 0.05,              // the part of a result that looks at the size of the win, so a won game is not played sloppily
  LADDER: 1,                 // read ladders when a node gets its children
};
/* The levels: playouts per move, the longest it may think, and how loosely the move is chosen from the counts
   (temp 0 is always the most visited move). */
const LEVELS = [null,
  { playouts: 40, ms: 2000, temp: 1.0 },
  { playouts: 150, ms: 2000, temp: 0.5 },
  { playouts: 600, ms: 3000, temp: 0.25 },
  { playouts: 2500, ms: 5000, temp: 0 },
  { playouts: 8000, ms: 8000, temp: 0 },
  { playouts: 25000, ms: 12000, temp: 0 },
];

let N = 0, W = 0, SZ = 0, MAXLEN = 0, komi = 7;
let col, chain, nxt, cLibs, cSum, cSq, cSize, eList, ePos, lineH;
let nE = 0, ko = 0, toMove = BLACK, hLo = 0, hHi = 0, last1 = 0, last2 = 0, passes = 0, capB = 0, capW = 0;
let D4, DG, D9, zLo, zHi;
let R = null;                                    // the position the search starts from
let hist = new Set(), nMoves = 0;
let seen, queue, ownTmp, ownAcc, amaf, nStamp, cStamp, capS, cand, ppv, ppw, cfg, nbuf, stampS = 0, stampN = 0, stampC = 0, stampP = 0;
const STRIDE = [1, 2, 4, 5, 7, 8];
let rs = 0x2F6E2B1;
function seed(s) { rs = (s | 0) || 0x2F6E2B1; }
function rnd() { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return rs >>> 0; }
function rnd01() { return rnd() / 4294967296; }

/* ---------- 3 x 3 patterns: the shapes around the last move a playout answers at once ---------- */
const PAT_SRC = [
  ['XOX', '...', '???'], ['XO.', '...', '?.?'], ['XO?', 'X..', 'x.?'], ['.O.', 'X..', '...'],        // hane and attachment
  ['XO?', 'O.o', '?o?'], ['XO?', 'O.X', '???'], ['?X?', 'O.O', 'ooo'], ['OX?', 'o.O', '???'],        // cuts
  ['X.?', 'O.?', '   '], ['OX?', 'X.O', '   '], ['?X?', 'x.O', '   '], ['?XO', 'x.x', '   '], ['?OX', 'X.O', '   '],   // on the edge
];
const pat3 = new Uint8Array(65536);
(function () {
  const rot = p => [p[2][0] + p[1][0] + p[0][0], p[2][1] + p[1][1] + p[0][1], p[2][2] + p[1][2] + p[0][2]];
  const vflip = p => [p[2], p[1], p[0]];
  const hflip = p => p.map(l => l.split('').reverse().join(''));
  const swap = p => p.map(l => l.replace(/[XxOo]/g, ch => ({ X: 'O', O: 'X', x: 'o', o: 'x' })[ch]));
  const OPT = { '.': [0], X: [1], O: [2], ' ': [3], '?': [0, 1, 2, 3], x: [0, 2, 3], o: [0, 1, 3] };
  const fill = (s, i, code) => {
    if (i === 9) { pat3[code] = 1; return; }
    if (i === 4) { fill(s, 5, code); return; }
    const sh = (i < 4 ? i : i - 1) * 2;
    for (const v of OPT[s[i]]) fill(s, i + 1, code | v << sh);
  };
  for (const src of PAT_SRC) for (const a of [src, rot(src)]) for (const b of [a, vflip(a)]) for (const c of [b, hflip(b)]) for (const d of [c, swap(c)]) fill(d.join(''), 0, 0);
})();
function code(pt) {
  return col[pt - W - 1] | col[pt - W] << 2 | col[pt - W + 1] << 4 | col[pt - 1] << 6 | col[pt + 1] << 8 | col[pt + W - 1] << 10 | col[pt + W] << 12 | col[pt + W + 1] << 14;
}

/* ---------- The board ---------- */
function init(n) {
  if (n === N) return;
  N = n; W = n + 2; SZ = W * W; MAXLEN = n * n * 3;
  col = new Uint8Array(SZ); chain = new Int16Array(SZ); nxt = new Int16Array(SZ); cSize = new Int16Array(SZ);
  cLibs = new Int32Array(SZ); cSum = new Int32Array(SZ); cSq = new Int32Array(SZ);
  eList = new Int16Array(SZ); ePos = new Int16Array(SZ); lineH = new Int8Array(SZ);
  seen = new Int32Array(SZ); queue = new Int16Array(SZ); ownTmp = new Int8Array(SZ); ownAcc = new Int32Array(SZ); amaf = new Int8Array(SZ);
  nStamp = new Int32Array(SZ); cStamp = new Int32Array(SZ); capS = new Int32Array(SZ); cand = new Uint8Array(SZ);
  ppv = new Float32Array(SZ); ppw = new Float32Array(SZ); cfg = new Int8Array(SZ); nbuf = new Int16Array(20);
  D4 = [1, -1, W, -W]; DG = [W + 1, W - 1, -W + 1, -W - 1]; D9 = [0, 1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1];
  zLo = new Int32Array(SZ * 3); zHi = new Int32Array(SZ * 3);
  /* Always the same numbers, so a position always has the same key. They must not come from a linear generator such
     as xorshift: then the keys of different positions depend on each other and positions that never were there are
     taken for old ones. A multiplying mix (as in splitmix) has no such structure. */
  let z = 0x1234567 + n * 0x9E3779B9 | 0;
  const zr = () => { z = z + 0x9E3779B9 | 0; let h = z; h = Math.imul(h ^ h >>> 16, 0x21F0AAAD); h = Math.imul(h ^ h >>> 15, 0x735A2D97); return h ^ h >>> 15; };
  for (let i = 0; i < SZ * 3; i++) { zLo[i] = zr(); zHi[i] = zr(); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) lineH[(y + 1) * W + x + 1] = Math.min(x, y, n - 1 - x, n - 1 - y);
  R = { col: new Uint8Array(SZ), chain: new Int16Array(SZ), nxt: new Int16Array(SZ), cSize: new Int16Array(SZ), cLibs: new Int32Array(SZ),
        cSum: new Int32Array(SZ), cSq: new Int32Array(SZ), eList: new Int16Array(SZ), ePos: new Int16Array(SZ), s: null };
  stampS = stampN = stampC = stampP = 0;
}
function clear() {
  col.fill(WALL); nE = 0;
  for (let y = 1; y <= N; y++) for (let x = 1; x <= N; x++) { const p = y * W + x; col[p] = EMPTY; ePos[p] = nE; eList[nE++] = p; }
  ko = 0; toMove = BLACK; hLo = hHi = 0; last1 = last2 = 0; passes = 0; capB = capW = 0;
}
function saveRoot() {
  R.col.set(col); R.chain.set(chain); R.nxt.set(nxt); R.cSize.set(cSize); R.cLibs.set(cLibs); R.cSum.set(cSum); R.cSq.set(cSq); R.eList.set(eList); R.ePos.set(ePos);
  R.s = [nE, ko, toMove, hLo, hHi, last1, last2, passes, capB, capW];
}
function restore() {
  col.set(R.col); chain.set(R.chain); nxt.set(R.nxt); cSize.set(R.cSize); cLibs.set(R.cLibs); cSum.set(R.cSum); cSq.set(R.cSq); eList.set(R.eList); ePos.set(R.ePos);
  const s = R.s; nE = s[0]; ko = s[1]; toMove = s[2]; hLo = s[3]; hHi = s[4]; last1 = s[5]; last2 = s[6]; passes = s[7]; capB = s[8]; capW = s[9];
}
function inAtari(id) { const s = cSum[id]; return s * s === cLibs[id] * cSq[id]; }
function merge(a, b) {
  if (cSize[a] < cSize[b]) { const t = a; a = b; b = t; }
  let s = b; do { chain[s] = a; s = nxt[s]; } while (s !== b);
  const t = nxt[a]; nxt[a] = nxt[b]; nxt[b] = t;
  cSize[a] += cSize[b]; cLibs[a] += cLibs[b]; cSum[a] += cSum[b]; cSq[a] += cSq[b];
  return a;
}
function removeChain(id) {
  const c = col[id]; let s = id;
  do {
    const nx = nxt[s];
    col[s] = EMPTY; hLo ^= zLo[s * 3 + c]; hHi ^= zHi[s * 3 + c]; ePos[s] = nE; eList[nE++] = s;
    for (let k = 0; k < 4; k++) { const n = s + D4[k], v = col[n]; if (v === BLACK || v === WHITE) { const i2 = chain[n]; cLibs[i2]++; cSum[i2] += s; cSq[i2] += s * s; } }
    s = nx;
  } while (s !== id);
}
/* Puts a stone down. The move must be allowed (legalFast); gives back the number of stones taken. */
function place(pt, c) {
  const o = 3 - c, ei = ePos[pt], le = eList[--nE];
  eList[ei] = le; ePos[le] = ei;
  col[pt] = c; hLo ^= zLo[pt * 3 + c]; hHi ^= zHi[pt * 3 + c];
  chain[pt] = pt; nxt[pt] = pt; cSize[pt] = 1;
  let libs = 0, sum = 0, sq = 0;
  for (let k = 0; k < 4; k++) {
    const n = pt + D4[k], v = col[n];
    if (v === EMPTY) { libs++; sum += n; sq += n * n; }
    else if (v !== WALL) { const id = chain[n]; cLibs[id]--; cSum[id] -= pt; cSq[id] -= pt * pt; }
  }
  cLibs[pt] = libs; cSum[pt] = sum; cSq[pt] = sq;
  let me = pt;
  for (let k = 0; k < 4; k++) { const n = pt + D4[k]; if (col[n] === c) { const id = chain[n]; if (id !== me) me = merge(me, id); } }
  let ncap = 0, capPt = 0;
  for (let k = 0; k < 4; k++) { const n = pt + D4[k]; if (col[n] === o) { const id = chain[n]; if (cLibs[id] === 0) { ncap += cSize[id]; capPt = n; removeChain(id); } } }
  if (c === BLACK) capB += ncap; else capW += ncap;
  ko = ncap === 1 && cSize[me] === 1 && cLibs[me] === 1 ? capPt : 0;
  last2 = last1; last1 = pt; passes = 0; toMove = o;
  return ncap;
}
function doPass() { ko = 0; passes++; toMove = 3 - toMove; last2 = last1; last1 = 0; }
/* Allowed by everything except the rule against an older position coming back (the plain ko is checked). */
function legalFast(pt, c) {
  if (col[pt] !== EMPTY || pt === ko) return false;
  for (let k = 0; k < 4; k++) {
    const n = pt + D4[k], v = col[n];
    if (v === EMPTY) return true;
    if (v === WALL) continue;
    if (inAtari(chain[n]) !== (v === c)) return true;   // an own chain with more liberties, or another chain that is taken
  }
  return false;
}
function key() { return (hHi & 0x1FFFFF) * 4294967296 + (hLo >>> 0); }
/* The key of the board after a move, without making it */
function keyAfter(pt, c) {
  let lo = hLo ^ zLo[pt * 3 + c], hi = hHi ^ zHi[pt * 3 + c];
  const o = 3 - c; let a0 = -1, a1 = -1, a2 = -1;
  for (let k = 0; k < 4; k++) {
    const n = pt + D4[k]; if (col[n] !== o) continue;
    const id = chain[n]; if (id === a0 || id === a1 || id === a2 || !inAtari(id)) continue;
    a2 = a1; a1 = a0; a0 = id;
    let s = id; do { lo ^= zLo[s * 3 + o]; hi ^= zHi[s * 3 + o]; s = nxt[s]; } while (s !== id);
  }
  return (hi & 0x1FFFFF) * 4294967296 + (lo >>> 0);
}
function legalFull(pt, c) { return legalFast(pt, c) && !hist.has(keyAfter(pt, c)); }
/* A point that is an eye of c: playouts and the search never fill it */
function isEye(pt, c) {
  let wall = 0, opp = 0; const o = 3 - c;
  for (let k = 0; k < 4; k++) { const v = col[pt + D4[k]]; if (v === WALL) wall = 1; else if (v !== c) return false; }
  for (let k = 0; k < 4; k++) { const v = col[pt + DG[k]]; if (v === o) opp++; else if (v === WALL) wall = 1; }
  return wall ? opp === 0 : opp <= 1;
}
/* The number of liberties the chain would have after c plays at pt, counted up to cap. Taking stones counts as
   enough. saSize is the size of that chain. */
let saSize = 0;
const lf = new Int16Array(8);
function libsAfter(pt, c, cap) {
  const o = 3 - c; let nl = 0, a0 = -1, a1 = -1, a2 = -1; saSize = 1;
  for (let k = 0; k < 4; k++) {
    const n = pt + D4[k], v = col[n];
    if (v === EMPTY) { let j = 0; while (j < nl && lf[j] !== n) j++; if (j === nl) { lf[nl++] = n; if (nl >= cap) return cap; } }
    else if (v === o) { if (inAtari(chain[n])) return cap; }
    else if (v === c) {
      const id = chain[n]; if (id === a0 || id === a1 || id === a2) continue;
      a2 = a1; a1 = a0; a0 = id; saSize += cSize[id];
      let s = id;
      do {
        for (let q = 0; q < 4; q++) { const m = s + D4[q]; if (col[m] === EMPTY && m !== pt) { let j = 0; while (j < nl && lf[j] !== m) j++; if (j === nl) { lf[nl++] = m; if (nl >= cap) return cap; } } }
        s = nxt[s];
      } while (s !== id);
    }
  }
  return nl;
}
function selfAtari(pt, c) { return libsAfter(pt, c, 2) < 2 && saSize > 1; }
/* The real liberties of a chain, counted up to cap, in lf */
function libsOf(id, cap) {
  let nl = 0, s = id;
  do {
    for (let q = 0; q < 4; q++) { const m = s + D4[q]; if (col[m] === EMPTY) { let j = 0; while (j < nl && lf[j] !== m) j++; if (j === nl) { lf[nl++] = m; if (nl >= cap) return cap; } } }
    s = nxt[s];
  } while (s !== id);
  return nl;
}

/* ---------- The score: area ---------- */
/* Black's area minus White's, without komi. Leaves in ownTmp who each point belongs to (1 Black, -1 White, 0 nobody). */
function areaScore() {
  let b = 0, w = 0; stampS++;
  for (let y = 1; y <= N; y++) for (let x = 1; x <= N; x++) {
    const p = y * W + x, v = col[p];
    if (v === BLACK) { b++; ownTmp[p] = 1; }
    else if (v === WHITE) { w++; ownTmp[p] = -1; }
    else if (seen[p] !== stampS) {
      let n = 0, head = 0, touch = 0; queue[n++] = p; seen[p] = stampS;
      while (head < n) {
        const q = queue[head++];
        for (let k = 0; k < 4; k++) { const m = q + D4[k], u = col[m]; if (u === EMPTY) { if (seen[m] !== stampS) { seen[m] = stampS; queue[n++] = m; } } else if (u !== WALL) touch |= u; }
      }
      const own = touch === BLACK ? 1 : touch === WHITE ? -1 : 0;
      if (own > 0) b += n; else if (own < 0) w += n;
      for (let i = 0; i < n; i++) ownTmp[queue[i]] = own;
    }
  }
  return b - w;
}

/* ---------- Playouts ---------- */
function tryH(pt, c) { return legalFast(pt, c) && !(rnd01() < P.P_SSAREJECT && selfAtari(pt, c)); }
/* A move near the last two moves: take what can be taken, save what is about to be taken, or play a known shape */
function heuristicMove(c) {
  let nn = 0; stampN++;
  for (let t = 0; t < 2; t++) {
    const L = t ? last2 : last1; if (!L) continue;
    let j = rnd() % 9; const st = STRIDE[rnd() % 6];
    for (let k = 0; k < 9; k++) { const p = L + D9[j]; j += st; if (j >= 9) j -= 9; if (col[p] === WALL || nStamp[p] === stampN) continue; nStamp[p] = stampN; nbuf[nn++] = p; }
  }
  if (!nn) return 0;
  const o = 3 - c;
  if (rnd01() < P.P_CAPTURE) {
    stampC++;
    for (let i = 0; i < nn; i++) {
      const p = nbuf[i], v = col[p]; if (v === EMPTY) continue;
      const id = chain[p]; if (cStamp[id] === stampC) continue; cStamp[id] = stampC;
      if (!inAtari(id)) continue;
      const lib = cSum[id] / cLibs[id];
      if (v === o) { if (tryH(lib, c)) return lib; continue; }
      let s = id;
      do {
        for (let k = 0; k < 4; k++) { const m = s + D4[k]; if (col[m] === o) { const id2 = chain[m]; if (inAtari(id2)) { const l2 = cSum[id2] / cLibs[id2]; if (tryH(l2, c)) return l2; } } }
        s = nxt[s];
      } while (s !== id);
      if (libsAfter(lib, c, 2) >= 2 && tryH(lib, c)) return lib;
    }
  }
  if (rnd01() < P.P_PAT3) for (let i = 0; i < nn; i++) { const p = nbuf[i]; if (col[p] === EMPTY && pat3[code(p)] && tryH(p, c)) return p; }
  return 0;
}
function randomMove(c) {
  if (!nE) return 0;
  let i = rnd() % nE;
  for (let t = 0; t < nE; t++) {
    const pt = eList[i];
    if (legalFast(pt, c) && !isEye(pt, c) && !(rnd01() < P.P_RSAREJECT && selfAtari(pt, c))) return pt;
    if (++i >= nE) i = 0;
  }
  return 0;
}
function playout() {
  let len = 0;
  while (passes < 2 && len++ < MAXLEN) {
    const c = toMove; let mv = heuristicMove(c); if (!mv) mv = randomMove(c);
    if (mv) { if (amaf[mv] === 0) amaf[mv] = c; place(mv, c); } else doPass();
  }
}

/* ---------- Ladders: does a chain with two liberties get caught when it is chased? Read on the board itself ---------- */
/* Positions are put back by copying; a ladder is read only when a node gets its children, not in playouts. */
const LSTACK = [];
function push(d) {
  let f = LSTACK[d];
  if (!f) f = LSTACK[d] = { col: new Uint8Array(SZ), chain: new Int16Array(SZ), nxt: new Int16Array(SZ), cSize: new Int16Array(SZ), cLibs: new Int32Array(SZ), cSum: new Int32Array(SZ), cSq: new Int32Array(SZ), eList: new Int16Array(SZ), ePos: new Int16Array(SZ), s: null };
  else if (f.col.length !== SZ) { LSTACK.length = 0; return push(d); }
  f.col.set(col); f.chain.set(chain); f.nxt.set(nxt); f.cSize.set(cSize); f.cLibs.set(cLibs); f.cSum.set(cSum); f.cSq.set(cSq); f.eList.set(eList); f.ePos.set(ePos);
  f.s = [nE, ko, toMove, hLo, hHi, last1, last2, passes, capB, capW];
}
function pop(d) {
  const f = LSTACK[d];
  col.set(f.col); chain.set(f.chain); nxt.set(f.nxt); cSize.set(f.cSize); cLibs.set(f.cLibs); cSum.set(f.cSum); cSq.set(f.cSq); eList.set(f.eList); ePos.set(f.ePos);
  const s = f.s; nE = s[0]; ko = s[1]; toMove = s[2]; hLo = s[3]; hHi = s[4]; last1 = s[5]; last2 = s[6]; passes = s[7]; capB = s[8]; capW = s[9];
}
/* The chain at pt (colour v) has one liberty and its owner is to move: can it get away? */
function ladderEscapes(pt, d) {
  if (d > 40) return true;
  const id = chain[pt], v = col[pt], o = 3 - v;
  /* take a chaser that is itself in atari */
  let s = id;
  do {
    for (let k = 0; k < 4; k++) { const m = s + D4[k]; if (col[m] === o && inAtari(chain[m])) { const l2 = cSum[chain[m]] / cLibs[chain[m]]; if (legalFast(l2, v)) return true; } }
    s = nxt[s];
  } while (s !== id);
  const lib = cSum[id] / cLibs[id];
  if (!legalFast(lib, v)) return false;
  const n = libsAfter(lib, v, 3);
  if (n >= 3) return true;
  if (n < 2) return false;
  push(d); place(lib, v);
  const caught = ladderCatch(lib, d + 1) !== 0;
  pop(d);
  return !caught;
}
/* The chain at pt has two liberties and the other side is to move: the point that catches it in a ladder, or 0 */
function ladderCatch(pt, d) {
  const id = chain[pt], v = col[pt], o = 3 - v;
  if (libsOf(id, 3) !== 2) return 0;
  const l0 = lf[0], l1 = lf[1];
  for (let t = 0; t < 2; t++) {
    const l = t ? l1 : l0;
    if (!legalFast(l, o)) continue;
    if (libsAfter(l, o, 2) < 2) continue;                  // the chasing stone would be taken at once
    push(d); place(l, o);
    const esc = ladderEscapes(pt, d + 1);
    pop(d);
    if (!esc) return l;
  }
  return 0;
}

/* ---------- The tree ---------- */
let cap = 0, nNodes = 0, nMove, nV, nW, nPV, nPW, nAV, nAW, nFirst, nCnt, path = new Int32Array(1024), rootSide = BLACK, sims = 0;
function treeInit(need) {
  if (need > cap) {
    cap = need;
    nMove = new Int16Array(cap); nV = new Int32Array(cap); nW = new Float64Array(cap); nPV = new Float32Array(cap); nPW = new Float32Array(cap);
    nAV = new Int32Array(cap); nAW = new Float64Array(cap); nFirst = new Int32Array(cap); nCnt = new Int16Array(cap);
  }
  nNodes = 0;
}
function newNode(mv, pv, pw) {
  const i = nNodes++;
  nMove[i] = mv; nV[i] = 0; nW[i] = 0; nPV[i] = pv; nPW[i] = pw; nAV[i] = 0; nAW[i] = 0; nFirst[i] = -1; nCnt[i] = 0;
  return i;
}
function cfgDist(start) {
  cfg.fill(-1); cfg[start] = 0;
  let n = 0; queue[n++] = start;
  while (n) {
    const c = queue[--n];
    for (let k = 0; k < 4; k++) {
      const d = c + D4[k]; if (col[d] === WALL || (cfg[d] >= 0 && cfg[d] <= cfg[c])) continue;
      const before = cfg[d];
      cfg[d] = col[d] !== EMPTY && col[d] === col[c] ? cfg[c] : cfg[c] + 1;
      if (before < 0 || before > cfg[d]) queue[n++] = d;
    }
  }
}
function emptyArea(pt, dist) {
  for (let k = 0; k < 4; k++) {
    const d = pt + D4[k], v = col[d];
    if (v === BLACK || v === WHITE) return false;
    if (v === EMPTY && dist > 1 && !emptyArea(d, dist - 1)) return false;
  }
  return true;
}
function addCap(pt, bonus) { if (cand[pt] && capS[pt] !== stampP) { capS[pt] = stampP; ppv[pt] += bonus; ppw[pt] += bonus; } }
/* Gives a node its children: every allowed move that does not fill an own eye, each with a first guess of its worth */
function expand(node, isRoot) {
  const c = toMove, o = 3 - c; let cnt = 0;
  for (let i = 0; i < nE; i++) {
    const pt = eList[i];
    if (!legalFast(pt, c) || isEye(pt, c) || (isRoot && hist.has(keyAfter(pt, c)))) { cand[pt] = 0; continue; }
    cand[pt] = 1; ppv[pt] = P.PRIOR_EVEN; ppw[pt] = P.PRIOR_EVEN / 2; cnt++;
  }
  /* chains that can be taken or saved, anywhere on the board */
  stampP++; stampC++;
  for (let y = 1; y <= N; y++) for (let x = 1; x <= N; x++) {
    const p = y * W + x, v = col[p]; if (v === EMPTY) continue;
    const id = chain[p]; if (cStamp[id] === stampC) continue; cStamp[id] = stampC;
    const bonus = cSize[id] > 1 ? P.PRIOR_CAPTURE_MANY : P.PRIOR_CAPTURE_ONE;
    if (!inAtari(id)) {
      if (P.LADDER && v === o && cnt) { const l = ladderCatch(p, 0); if (l) addCap(l, bonus); }
      continue;
    }
    const lib = cSum[id] / cLibs[id];
    if (v === o) { addCap(lib, bonus); continue; }
    let s = id, counter = 0;
    do {
      for (let k = 0; k < 4; k++) { const m = s + D4[k]; if (col[m] === o && inAtari(chain[m])) { addCap(cSum[chain[m]] / cLibs[chain[m]], bonus); counter = 1; } }
      s = nxt[s];
    } while (s !== id);
    if (cand[lib]) {
      const n = libsAfter(lib, c, 3);
      if (n >= 3 || (n === 2 && counter)) addCap(lib, bonus);
      else if (n === 2) {
        if (!P.LADDER) addCap(lib, bonus);
        else { push(0); place(lib, c); const caught = ladderCatch(lib, 1) !== 0; pop(0); if (!caught) addCap(lib, bonus); }
      }
    }
  }
  if (last1) cfgDist(last1);
  const first = nNodes;
  for (let i = 0; i < nE; i++) {
    const pt = eList[i]; if (!cand[pt]) continue;
    let pv = ppv[pt], pw = ppw[pt];
    if (capS[pt] !== stampP && pat3[code(pt)]) { pv += P.PRIOR_PAT3; pw += P.PRIOR_PAT3; }
    if (last1) { const d = cfg[pt]; if (d >= 1 && d <= 3) { pv += P.PRIOR_CFG[d - 1]; pw += P.PRIOR_CFG[d - 1]; } }
    const h = lineH[pt];
    if (h <= 2 && emptyArea(pt, 3)) { pv += P.PRIOR_EMPTYAREA; if (h === 2) pw += P.PRIOR_EMPTYAREA; }
    const la = libsAfter(pt, c, 3);
    if (saSize > 1 && la < 2) pv += P.PRIOR_SELFATARI;
    else if (P.LADDER && saSize > 1 && la === 2) { push(0); place(pt, c); const caught = ladderCatch(pt, 1) !== 0; pop(0); if (caught) pv += P.PRIOR_SELFATARI; }
    newNode(pt, pv, pw);
  }
  /* a pass is a move like any other once little is left to play, or as the answer to a pass */
  if (isRoot || cnt === 0 || passes === 1 || cnt <= N * 2) { newNode(0, P.PRIOR_EVEN, P.PRIOR_EVEN / 2); cnt++; }
  nFirst[node] = first; nCnt[node] = cnt;
}
function simulate() {
  restore(); amaf.fill(0);
  let node = 0, plen = 1; path[0] = 0;
  while (nFirst[node] >= 0 && passes < 2 && plen < 1000) {
    const f = nFirst[node], cnt = nCnt[node];
    let best = f, bu = -1, ch = f + rnd() % cnt;
    for (let j = 0; j < cnt; j++) {
      const v = nV[ch] + nPV[ch], e = (nW[ch] + nPW[ch]) / v, av = nAV[ch];
      let u = e;
      if (av) { const beta = av / (av + v + v * av / P.RAVE_EQUIV); u = beta * nAW[ch] / av + (1 - beta) * e; }
      if (u > bu) { bu = u; best = ch; }
      if (++ch >= f + cnt) ch = f;
    }
    const mv = nMove[best], c = toMove;
    if (mv) { if (amaf[mv] === 0) amaf[mv] = c; place(mv, c); } else doPass();
    path[plen++] = best; node = best;
    if (nFirst[node] < 0 && nV[node] >= P.EXPAND && passes < 2 && nNodes + N * N + 2 < cap) expand(node, false);
  }
  /* two passes in the tree: the game would end here. It is scored as the page scores it, with the dead stones off:
     the playout plays on until they are taken (an own eye is never filled, so living groups stay) */
  if (passes >= 2) passes = 0;
  playout();
  const diff = areaScore() - komi, area = N * N;
  for (let y = 1; y <= N; y++) for (let x = 1; x <= N; x++) { const p = y * W + x; ownAcc[p] += ownTmp[p]; }
  const m = diff > area ? area : diff < -area ? -area : diff;
  const resB = (diff > 0 ? 1 : diff < 0 ? 0 : 0.5) * (1 - P.MARGIN) + P.MARGIN * (0.5 + 0.5 * m / area);
  for (let i = 0; i < plen; i++) {
    const nd = path[i], just = (i & 1) ? rootSide : 3 - rootSide, stm = 3 - just, f = nFirst[nd];
    nV[nd]++; nW[nd] += just === BLACK ? resB : 1 - resB;
    if (f >= 0) {
      const r = stm === BLACK ? resB : 1 - resB, e = f + nCnt[nd];
      for (let ch = f; ch < e; ch++) { const mv = nMove[ch]; if (mv && amaf[mv] === stm) { nAV[ch]++; nAW[ch] += r; } }
    }
  }
}

/* ---------- What the playouts say about the board: who owns what, and which stones are dead ---------- */
const toPt = i => (Math.floor(i / N) + 1) * W + i % N + 1;
const toIdx = p => (Math.floor(p / W) - 1) * N + p % W - 1;
/* From the ownership counted over n playouts: per point a number from -1 (White) to 1 (Black), the chains that are
   dead, whether everything is settled, and the score if the dead stones are taken off. */
function judge(n) {
  const own = new Array(N * N), dead = [];
  let settled = true;
  for (let i = 0; i < N * N; i++) own[i] = n ? ownAcc[toPt(i)] / n : 0;
  stampC++;
  for (let i = 0; i < N * N; i++) {
    const p = toPt(i), v = col[p];
    if (v === EMPTY) { if (Math.abs(own[i]) < 0.75) settled = false; continue; }
    const id = chain[p]; if (cStamp[id] === stampC) continue; cStamp[id] = stampC;
    let s = id, sum = 0; const st = [];
    do { st.push(toIdx(s)); sum += ownAcc[s]; s = nxt[s]; } while (s !== id);
    const avg = n ? sum / n / st.length * (v === BLACK ? 1 : -1) : 1;       // 1: surely alive, -1: surely dead
    if (avg <= -0.4 && !inSeki(id)) for (const q of st) dead.push(q);
    if (Math.abs(avg) < 0.75) settled = false;
  }
  const sc = score(dead);
  return { own, dead, settled, score: sc };
}
/* Seki: a chain with two liberties, and a chain of the other colour that has exactly the same two liberties and no
   other. Whoever plays on one of them puts his own chain in atari, so both stay. Playouts do not see this well,
   because a random move is now and then that very mistake. */
function libSet(id) { const o = []; let s = id; stampN++; do { for (let k = 0; k < 4; k++) { const m = s + D4[k]; if (col[m] === EMPTY && nStamp[m] !== stampN) { nStamp[m] = stampN; o.push(m); } } s = nxt[s]; } while (s !== id); return o; }
function inSeki(id) {
  const L = libSet(id); if (L.length !== 2 || cSize[id] < 2) return false;
  const o = 3 - col[id];
  for (const l of L) for (let k = 0; k < 4; k++) {
    const m = l + D4[k]; if (col[m] !== o) continue;
    const e = chain[m]; if (cSize[e] < 2) continue;
    const L2 = libSet(e);
    if (L2.length === 2 && L2.indexOf(L[0]) >= 0 && L2.indexOf(L[1]) >= 0) return true;
  }
  return false;
}
/* The area score of the position on the board, with the given stones taken off as dead */
function score(dead) {
  const keep = [];
  for (const i of dead || []) { const p = toPt(i); if (col[p] === BLACK || col[p] === WHITE) { keep.push(p, col[p]); col[p] = EMPTY; } }
  const d = areaScore(), owner = new Array(N * N);
  let b = 0, w = 0;
  for (let i = 0; i < N * N; i++) { const o = ownTmp[toPt(i)]; owner[i] = o; if (o > 0) b++; else if (o < 0) w++; }
  for (let i = 0; i < keep.length; i += 2) col[keep[i]] = keep[i + 1];
  return { black: b, white: w, komi, margin: d - komi, owner };
}

/* ---------- The game as the page knows it ---------- */
/* g: { n, komi, ab: [points Black starts with], aw: [the same for White], first: 1 or 2, moves: [point or -1] }.
   Gives back the number of moves that could be played (all of them when the game is sound). */
function set(g) {
  init(g.n || 9); clear();
  komi = g.komi == null ? 7 : +g.komi;
  for (const i of g.ab || []) { const p = toPt(i); if (col[p] === EMPTY) place(p, BLACK); }
  for (const i of g.aw || []) { const p = toPt(i); if (col[p] === EMPTY) place(p, WHITE); }
  ko = 0; last1 = last2 = 0; passes = 0; capB = capW = 0;
  toMove = g.first === WHITE || (g.first == null && (g.ab || []).length) ? WHITE : BLACK;
  hist = new Set([key()]); nMoves = 0;
  for (const m of g.moves || []) { if (!play(m)) break; }
  return nMoves;
}
function play(i) {
  if (passes >= 2) return false;
  if (i < 0) { doPass(); nMoves++; return true; }
  if (!(i < N * N)) return false;
  const p = toPt(i);
  if (!legalFull(p, toMove)) return false;
  place(p, toMove); hist.add(key()); nMoves++;
  return true;
}
function legal() { const o = []; if (passes >= 2) return o; for (let i = 0; i < N * N; i++) if (legalFull(toPt(i), toMove)) o.push(i); return o; }
/* Why a point cannot be played: 'taken', 'suicide', 'ko' (a position would come back), or '' when it can */
function why(i) {
  const p = toPt(i);
  if (col[p] !== EMPTY) return 'taken';
  if (p === ko) return 'ko';
  if (!legalFast(p, toMove)) return 'suicide';
  return hist.has(keyAfter(p, toMove)) ? 'ko' : '';
}
function board() { const o = new Array(N * N); for (let i = 0; i < N * N; i++) o[i] = col[toPt(i)]; return o; }
function info() { return { n: N, komi, side: toMove, ko: ko ? toIdx(ko) : -1, caps: [capB, capW], passes, over: passes >= 2, moves: nMoves, last: last1 ? toIdx(last1) : -1 }; }
/* Every chain with its stones and its liberties, for the page that teaches */
function chains() {
  const out = []; stampC++;
  for (let i = 0; i < N * N; i++) {
    const p = toPt(i), v = col[p]; if (v === EMPTY) continue;
    const id = chain[p]; if (cStamp[id] === stampC) continue; cStamp[id] = stampC;
    const stones = [], libs = []; let s = id; stampN++;
    do {
      stones.push(toIdx(s));
      for (let k = 0; k < 4; k++) { const m = s + D4[k]; if (col[m] === EMPTY && nStamp[m] !== stampN) { nStamp[m] = stampN; libs.push(toIdx(m)); } }
      s = nxt[s];
    } while (s !== id);
    out.push({ color: v, stones, libs });
  }
  return out;
}

/* ---------- Thinking ---------- */
/* o: { level } or { playouts, ms, temp }, and top (how many moves to report). Gives back the move (-1 is a pass),
   the chance of a win for the side to move, the moves it looked at most, who owns what, and the line it expects. */
function think(o) {
  o = o || {};
  const L = LEVELS[o.level] || LEVELS[4], t0 = Date.now();
  const playouts = o.playouts || L.playouts, maxMs = o.ms || L.ms, temp = o.temp != null ? o.temp : (o.level ? L.temp : 0);
  if (o.seed) seed(o.seed); else if (!o.keepSeed) seed((Math.random() * 4294967296) ^ Date.now());
  if (passes >= 2) return null;
  saveRoot(); rootSide = toMove; ownAcc.fill(0); sims = 0;
  treeInit(Math.min(3000000, (Math.ceil(playouts / P.EXPAND) + 4) * (N * N + 2) + 16));
  newNode(0, 0, 0); expand(0, true);
  const f = nFirst[0], cnt = nCnt[0];
  while (sims < playouts) {
    simulate(); sims++;
    if ((sims & 63) === 0) {
      if (Date.now() - t0 > maxMs) break;
      let a = 0, b = 0;                                    // stop when the second choice cannot catch up any more
      for (let ch = f; ch < f + cnt; ch++) { const v = nV[ch]; if (v > a) { b = a; a = v; } else if (v > b) b = v; }
      if (a - b > playouts - sims) break;
    }
  }
  restore();
  const kids = [];
  for (let ch = f; ch < f + cnt; ch++) kids.push(ch);
  kids.sort((x, y) => nV[y] - nV[x]);
  let pick = kids[0];
  if (temp > 0 && kids.length > 1) {
    let tot = 0; const wts = kids.map(ch => { const w = Math.pow(nV[ch], 1 / temp); tot += w; return w; });
    let r = rnd01() * tot;
    for (let i = 0; i < kids.length; i++) { r -= wts[i]; if (r <= 0) { pick = kids[i]; break; } }
  }
  const wr = ch => nV[ch] ? nW[ch] / nV[ch] : 0.5, mvOf = ch => nMove[ch] ? toIdx(nMove[ch]) : -1;
  const J = judge(sims), me = rootSide === BLACK ? 1 : -1;
  let move = mvOf(pick), reason = 'search';
  /* The polite end. Filling your own area changes nothing in an area score, so the search may like it as much as a
     pass: when the board is settled and a pass is worth about as much as the best move, pass. And answer a pass with
     a pass when the board as it is, with the dead stones off, is a win. */
  let pc = -1; for (let ch = f; ch < f + cnt; ch++) if (!nMove[ch]) pc = ch;
  if (move >= 0 && pc >= 0) {
    if (J.settled && nV[pc] >= Math.min(20, sims / 20) && wr(pc) >= wr(kids[0]) - 0.03) { move = -1; reason = 'settled'; }
    else if (passes === 1 && J.score.margin * me > 0 && wr(pc) >= 0.5) { move = -1; reason = 'wins'; }
  }
  const pv = []; let nd = kids[0];
  for (let d = 0; d < 8 && nd >= 0; d++) { pv.push(mvOf(nd)); let b = -1, bv = 0; const ff = nFirst[nd]; if (ff >= 0) for (let ch = ff; ch < ff + nCnt[nd]; ch++) if (nV[ch] > bv) { bv = nV[ch]; b = ch; } nd = b; }
  return {
    move, reason, winrate: wr(kids[0]), best: mvOf(kids[0]), playouts: sims, ms: Date.now() - t0, nodes: nNodes,
    top: kids.slice(0, o.top || 5).map(ch => ({ move: mvOf(ch), visits: nV[ch], winrate: wr(ch) })),
    own: J.own, dead: J.dead, settled: J.settled, lead: J.score.margin, pv,
  };
}
/* Only playouts, no tree: who owns what, which stones are dead, and the score that follows */
function estimate(o) {
  const n = (o && o.playouts) || 400;
  if (o && o.seed) seed(o.seed);
  saveRoot(); ownAcc.fill(0);
  const p0 = passes;
  for (let i = 0; i < n; i++) { restore(); passes = 0; amaf.fill(0); playout(); areaScore(); for (let y = 1; y <= N; y++) for (let x = 1; x <= N; x++) { const p = y * W + x; ownAcc[p] += ownTmp[p]; } }
  restore(); passes = p0;
  const J = judge(n);
  return { own: J.own, dead: J.dead, settled: J.settled, score: J.score };
}

/* ---------- For the tests ---------- */
/* Counts every chain and its liberties again from the stones on the board and compares with what is kept up to date */
function selfCheck() {
  let empties = 0;
  for (let p = 0; p < SZ; p++) {
    const v = col[p];
    if (v === EMPTY) { empties++; if (eList[ePos[p]] !== p || ePos[p] >= nE) return 'empty list wrong at ' + p; continue; }
    if (v === WALL) continue;
    const id = chain[p]; if (col[id] !== v) return 'chain id of another colour at ' + p;
    if (p !== id) continue;
    let s = id, size = 0, libs = 0, sum = 0, sq = 0;
    do {
      if (chain[s] !== id || col[s] !== v) return 'ring wrong at ' + s;
      size++;
      for (let k = 0; k < 4; k++) { const m = s + D4[k]; if (col[m] === EMPTY) { libs++; sum += m; sq += m * m; } else if (col[m] === v && chain[m] !== id) return 'neighbours not merged at ' + s; }
      s = nxt[s];
    } while (s !== id && size < SZ);
    if (size !== cSize[id] || libs !== cLibs[id] || sum !== cSum[id] || sq !== cSq[id]) return 'sums wrong for chain ' + id;
    if (libs === 0) return 'chain without liberties at ' + id;
  }
  if (empties !== nE) return 'number of empty points wrong';
  return '';
}
/* One playout from the position on the board; the board is left as the playout ended (for the tests) */
function debugPlayout(s) { if (s) seed(s); amaf.fill(0); playout(); return { diff: areaScore(), check: selfCheck() }; }
function playoutMove() { const c = toMove; let mv = heuristicMove(c); if (!mv) mv = randomMove(c); return mv ? toIdx(mv) : -1; }
function bench(n) { saveRoot(); const t0 = Date.now(); for (let i = 0; i < n; i++) { restore(); amaf.fill(0); playout(); areaScore(); } restore(); return Date.now() - t0; }

return { set, play, legal, why, board, info, chains, score, think, estimate, seed, LEVELS, P, selfCheck, debugPlayout, playoutMove, bench,
         simpleLegal: i => legalFast(toPt(i), toMove), ladder: i => { const l = ladderCatch(toPt(i), 0); return l ? toIdx(l) : -1; } };
}
