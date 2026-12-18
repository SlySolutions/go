/* Plays games between two players and reports the results. ARG: { n, games, komi, a, b, seed }
   A player is { level } or { playouts } or { bot: 'random' | 'playout' }. Colours swap every game. */
const E = SlyGoEngine(), A = ARG, res = { a: 0, b: 0, games: [], moves: 0, msA: 0, msB: 0, movesA: 0, movesB: 0 };
let rs = A.seed || 7; const rnd = k => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) % k; };
function choose(p, moves) {
  E.set({ n: A.n, komi: A.komi, moves });
  if (p.bot === 'random') { const L = E.legal(); return L.length ? L[rnd(L.length)] : -1; }
  if (p.bot === 'playout') { E.seed(rnd(1e9) + 1); return E.playoutMove(); }
  const t = E.think(Object.assign({ seed: rnd(1e9) + 1 }, p));
  return t ? t.move : -1;
}
for (let g = 0; g < A.games; g++) {
  const aBlack = g % 2 === 0, moves = []; let resigned = 0;
  while (moves.length < A.n * A.n * 3) {
    E.set({ n: A.n, komi: A.komi, moves }); if (E.info().over) break;
    const black = E.info().side === 1, isA = black === aBlack, t0 = Date.now();
    const m = choose(isA ? A.a : A.b, moves);
    if (isA) { res.msA += Date.now() - t0; res.movesA++; } else { res.msB += Date.now() - t0; res.movesB++; }
    moves.push(m);
  }
  E.set({ n: A.n, komi: A.komi, moves });
  const est = E.estimate({ playouts: 600, seed: 99 }), margin = est.score.margin;   // dead stones by the playouts, area score
  const blackWins = margin > 0, aWins = blackWins === aBlack;
  if (aWins) res.a++; else res.b++;
  res.moves += moves.length;
  res.games.push((aBlack ? 'A' : 'B') + ' black, ' + (margin > 0 ? 'B+' : 'W+') + Math.abs(margin) + ', ' + moves.length + ' moves');
}
res.msA = Math.round(res.msA / Math.max(1, res.movesA)); res.msB = Math.round(res.msB / Math.max(1, res.movesB));
delete res.movesA; delete res.movesB;
out(res);
