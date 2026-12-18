/* SlyGo reference rules: a slow and plain second version of the rules, written apart from engine.js, to compare with.
   Board as an array of n*n (0 empty, 1 Black, 2 White); every group found again by flood fill on every move. */
function RefGo(n, komi) {
  let b = new Array(n * n).fill(0), side = 1, passes = 0;
  const seen = new Set([b.join('')]);
  const nb = i => { const x = i % n, y = (i / n) | 0, o = []; if (x > 0) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y > 0) o.push(i - n); if (y < n - 1) o.push(i + n); return o; };
  function group(bd, i) { const c = bd[i], st = [i], g = new Set([i]), libs = new Set(); while (st.length) { const p = st.pop(); for (const q of nb(p)) { if (bd[q] === 0) libs.add(q); else if (bd[q] === c && !g.has(q)) { g.add(q); st.push(q); } } } return { g, libs }; }
  function after(i, c) {
    if (b[i] !== 0) return null;
    const bd = b.slice(); bd[i] = c; let caps = 0;
    for (const q of nb(i)) if (bd[q] === 3 - c) { const G = group(bd, q); if (G.libs.size === 0) for (const s of G.g) { bd[s] = 0; caps++; } }
    if (group(bd, i).libs.size === 0) return null;          // suicide
    if (seen.has(bd.join(''))) return null;                 // a position comes back
    return { bd, caps };
  }
  return {
    legal() { if (passes >= 2) return []; const o = []; for (let i = 0; i < n * n; i++) if (after(i, side)) o.push(i); return o; },
    play(i) { if (passes >= 2) return false; if (i < 0) { passes++; side = 3 - side; return true; } const r = after(i, side); if (!r) return false; b = r.bd; seen.add(b.join('')); side = 3 - side; passes = 0; return true; },
    board: () => b.slice(), side: () => side,
    area() { let bl = 0, wh = 0; const done = new Set();
      for (let i = 0; i < n * n; i++) { if (b[i] === 1) bl++; else if (b[i] === 2) wh++; else if (!done.has(i)) {
        const st = [i], reg = [i]; done.add(i); let touch = 0;
        while (st.length) { const p = st.pop(); for (const q of nb(p)) { if (b[q] === 0) { if (!done.has(q)) { done.add(q); st.push(q); reg.push(q); } } else touch |= b[q]; } }
        if (touch === 1) bl += reg.length; else if (touch === 2) wh += reg.length; } }
      return { black: bl, white: wh, margin: bl - wh - komi }; },
  };
}
