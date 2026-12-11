// =====================================================================
// TELA 1 — BASTIÃO: corte vertical na terra. O castelo na superfície
// evolui em 6 estágios (ruínas -> cidadela); salas são escavadas.
// =====================================================================
'use strict';

const Base = (() => {
  const W = 240, GROUND = 196, RX0 = 6, RX1 = 202, RH = 124, GAP = 22, DX = 32, DYB = 36, SH0 = 208, SH1 = 234;
  const rooms = ROOMS.map((d, i) => ({ id: d.id, def: d, y: GROUND + 22 + i * (RH + GAP), h: d.gate ? 170 : RH }));
  const last = rooms[rooms.length - 1], WH = last.y + last.h + 16;
  let S, F, built = false, tick = 0, scrollY = 0, shake = 0;
  const parts = new Particles(), floaters = [];
  let roomLights = {}, roomFlames = {}, roomNpcs = {}, surfLights = [], surfFlames = [], surfWins = [], surfBanners = [], builders = [], scaffolds = [];

  function geom(r) {
    const x0 = RX0, x1 = RX1, y0 = r.y, y1 = r.y + r.h, H = y1 - y0, Wd = x1 - x0, dyT = Math.max(0, H * 2 * DX / Wd - DYB);
    return { x0, x1, y0, y1, bx0: x0 + DX, bx1: x1 - DX, by0: y0 + dyT, by1: y1 - DYB, cx: (x0 + x1) / 2 };
  }
  rooms.forEach(r => r.g = geom(r));
  const ROCKY = ['mine', 'gate', 'garden', 'hoard'];
  const st = id => G.rooms[id] || {};
  const isDug = r => r.def.gate || st(r.id).dug;

  // ---------- texturas ----------
  function brickT(x, y, seed, bw = 12, bh = 6) {
    const row = Math.floor(y / bh), xx = x + ((row & 1) ? bw / 2 : 0) + hash(row, 0, seed) * 3;
    const col = Math.floor(xx / bw), lx = xx - col * bw, ly = y - row * bh;
    if (lx < 1 || ly < 1) return 0.06;
    let t = 0.44 + (hash(col, row, seed) - 0.5) * 0.24;
    if (ly < 2) t += 0.2; else if (ly >= bh - 1) t -= 0.12;
    if (lx < 2) t += 0.07; else if (lx >= bw - 1) t -= 0.08;
    t += (hash(x | 0, y | 0, seed + 5) - 0.5) * 0.1;
    if (hash(col, row, seed + 9) < 0.1 && hash(x | 0, y | 0, seed + 3) < 0.4) t -= 0.18;
    return t;
  }
  function tileT(u, v, seed, ts = 16) {
    const tx = Math.floor(u / ts), ty = Math.floor(v / ts), lx = u - tx * ts, ly = v - ty * ts;
    if (lx < 1 || ly < 1) return 0.06;
    let t = 0.46 + (hash(tx, ty, seed) - 0.5) * 0.22;
    if (ly < 2) t += 0.16; if (lx < 2) t += 0.08; if (ly > ts - 2) t -= 0.14; if (lx > ts - 2) t -= 0.1;
    t += (hash(u | 0, v | 0, seed + 2) - 0.5) * 0.12;
    if (hash(tx, ty, seed + 4) < 0.18 && Math.abs((lx - ly * 0.7) - 6) < 0.7) t -= 0.25;
    // cantos lascados
    if ((lx < 3 && ly < 3 && lx + ly < 3.2) && hash(tx, ty, seed + 6) < 0.4) t = 0.1;
    return t;
  }
  function plankT(u, v, seed, pw = 6) {
    const row = Math.floor(v / pw), ly = v - row * pw, off = hash(row, 1, seed) * 40, seg = Math.floor((u + off) / 38), lx = (u + off) - seg * 38;
    if (ly < 1 || lx < 1) return 0.07;
    let t = 0.5 + (hash(seg, row, seed) - 0.5) * 0.2;
    if (ly < 2) t += 0.14; if (ly > pw - 2) t -= 0.12;
    t += (vnoise(u / 7, row * 3.3, seed) - 0.5) * 0.26;
    if (lx > 2 && lx < 4 && ly > 2 && ly < 4 && hash(seg, row, seed + 1) < 0.5) t -= 0.3;
    return t;
  }
  function rockT(x, y, seed) {
    const f = (a, b) => fbm(a / 11, b / 8, seed);
    const c = f(x, y); let t = 0.36 + (c - f(x + 1.5, y + 1.5)) * 7 + (c - 0.5) * 0.4;
    if (Math.abs(fbm(x / 23, y / 17, seed + 4) - 0.5) < 0.018) t -= 0.3;
    return t;
  }
  function earthAt(x, y) {
    const dpt = (y - GROUND) / (WH - GROUND);
    let t = 0.5 - dpt * 0.25 + (fbm(x / 18, y / 7, 11) - 0.5) * 0.5 + (Math.sin(y / 9 + fbm(x / 30, y / 40, 2) * 6) > 0.85 ? -0.1 : 0);
    if (hash(x, y, 21) < 0.012 && dpt > 0.3) return rc(R.gold, 0.6, x, y);
    return rc(R.earth, t, x, y);
  }

  function region(g, x, y) {
    if (y >= g.by0 && y < g.by1 && x >= g.bx0 && x < g.bx1) return 'back';
    if (y >= g.by1) { const t = (y - g.by1) / (g.y1 - g.by1), lx = lerp(g.bx0, g.x0, t), rx = lerp(g.bx1, g.x1, t); return x >= lx && x < rx ? 'floor' : x < lx ? 'left' : 'right'; }
    if (y < g.by0) { const t = (g.by0 - y) / (g.by0 - g.y0), lx = lerp(g.bx0, g.x0, t), rx = lerp(g.bx1, g.x1, t); return x >= lx && x < rx ? 'ceil' : x < lx ? 'left' : 'right'; }
    return x < g.bx0 ? 'left' : 'right';
  }
  function roomPixel(r, x, y) {
    const g = r.g, k = region(g, x, y), sd = r.y, id = r.id, rocky = ROCKY.includes(id);
    let ramp = R.stone, t = 0.4;
    if (k === 'back') {
      const lx = x - g.bx0, ly = y - g.by0;
      if (id === 'tavern') { if (y > g.by1 - 18) { ramp = R.wood; t = 0.38 + ((lx % 7) < 1 ? -0.2 : 0) + (vnoise(lx / 3, ly / 9, 2) - 0.5) * 0.2 + (y === Math.floor(g.by1 - 18) + 1 ? 0.3 : 0); } else t = brickT(lx, ly, sd) * 0.95; }
      else if (id === 'shrine') t = brickT(lx, ly, sd, 22, 12) * 0.85;
      else if (rocky) { ramp = R.rock; t = rockT(x, y, sd); }
      else if (id === 'alchemy') { ramp = R.stoneG; t = brickT(lx, ly, sd, 10, 6); }
      else if (id === 'cellar') t = brickT(lx, ly, sd, 14, 7) * 0.9 + (ly > 70 ? -0.06 : 0);
      else if (id === 'mint') t = brickT(lx, ly, sd, 16, 8);
      else if (id === 'library') { ramp = R.woodD; t = plankT(ly + 40, lx, sd, 9) * 0.95 + 0.05; }
      else t = brickT(lx, ly, sd);
      if (!rocky && fbm(x / 9, y / 6, sd) > 0.66 && ly > 20) { ramp = R.moss; t = 0.35 + hash(x, y) * 0.3; }
      const e = Math.min(lx, g.bx1 - 1 - x, g.by1 - 1 - y, ly); if (e < 3) t -= (3 - e) * 0.07;
    } else if (k === 'floor') {
      const vy = g.y1 - ((g.x1 - g.x0) / 2 / DX) * DYB, z = (g.y1 - vy) / (y - vy + 0.001), X = (x - g.cx) * z, Z = (z - 1) * (g.y1 - vy);
      if (id === 'tavern') { ramp = R.wood; t = plankT(X + 200, Z, sd) * 0.92; if (Math.abs(X) < 34 && Z > 6 && Z < 30) { ramp = R.red; t = 0.45 + ((Math.abs(X) > 30 || Z < 9 || Z > 27) ? 0.25 : 0) + (((X | 0) + (Z | 0)) % 6 === 0 ? -0.15 : 0); } }
      else if (id === 'cellar') { ramp = R.wood; t = plankT(X + 200, Z, sd) * 0.82; }
      else if (id === 'garden') { const n = fbm(X / 6, Z / 4, 5); ramp = n > 0.52 ? R.moss : R.earth; t = 0.4 + (n - 0.5) * 0.7 + (hash(X | 0, Z | 0) < 0.05 ? 0.2 : 0); }
      else if (id === 'hoard') { ramp = R.rock; t = 0.36 + (fbm(X / 7, Z / 5, 8) - 0.5) * 0.6; if (hash(X | 0, Z | 0, 3) < 0.07) { ramp = R.gold; t = 0.5 + hash(X | 0, Z | 0, 4) * 0.4; } }
      else if (id === 'mine') { ramp = R.earth; t = 0.55 + (fbm(X / 6, Z / 4, 3) - 0.5) * 0.6 + (hash(X | 0, Z | 0) < 0.06 ? 0.25 : 0); }
      else { ramp = id === 'gate' || id === 'shrine' || id === 'alchemy' || id === 'library' ? R.stoneG : R.floor; t = tileT(X + 400, Z + 4, sd); if (id === 'gate' && fbm(X / 12, Z / 8, 9) > 0.6) { ramp = R.moss; t = 0.3 + hash(x, y) * 0.3; } }
      const d = (g.y1 - y) / (g.y1 - g.by1); t -= Math.max(0, d - 0.85) * 1.2;
    } else if (k === 'ceil') { ramp = rocky ? R.rock : R.woodD; t = 0.25 + ((x - g.cx) % 14 === 0 ? -0.2 : 0); }
    else {
      const left = k === 'left', u = left ? (x - g.x0) / (g.bx0 - g.x0) : (g.x1 - 1 - x) / (g.x1 - g.bx1);
      const top = lerp(g.y0, g.by0, u), bot = lerp(g.y1, g.by1, u), v = (y - top) / (bot - top), tu = u * DX * 1.5, tv = v * (g.by1 - g.by0);
      if (rocky) { ramp = R.rock; t = rockT(tu + (left ? 0 : 300), tv + sd, sd + 1); }
      else if (id === 'shrine') t = brickT(tu, tv, sd + 2, 22, 12) * 0.85;
      else t = brickT(tu, tv, sd + (left ? 1 : 2));
      t *= left ? 0.86 : 0.68; if (u > 0.92) t -= 0.12;
    }
    return rc(ramp, t, x, y);
  }

  // ---------- construção ----------
  function build() {
    S = new Surf(W, WH); F = new Surf(W, WH);
    for (let y = GROUND - 4; y < WH; y++) for (let x = 0; x < W; x++) S.p(x, y, earthAt(x, y));
    for (let cy = GROUND + 6; cy < WH; cy += 11) for (let cx = 0; cx < W; cx += 11) {
      if (hash(cx, cy, 31) > 0.33) continue;
      const px = cx + hash(cx, cy, 32) * 8, py = cy + hash(cx, cy, 33) * 8, rr = 1.5 + hash(cx, cy, 34) * 3;
      S.ellipse(px, py, rr * 1.2, rr, (i, j, dx, dy) => rc(R.rock, 0.5 - dx * 0.25 - dy * 0.3, i, j));
    }
    for (let n = 0; n < 11; n++) { let x = 8 + hash(n, 1, 40) * 220, y = GROUND; const len = 20 + hash(n, 2, 40) * 50; for (let k = 0; k < len; k++) { S.p(x, y, rc(R.wood, 0.3, x | 0, y | 0)); S.p(x + 1, y, rc(R.woodD, 0.4, x | 0, y | 0)); y += 0.8; x += Math.sin(k / 6 + n) * 0.7; } }
    rooms.forEach((r, n) => { const by = r.y - 12 - (n % 3); for (let i = 0; i < 6; i++) S.p(16 + n * 37 % 180 + i, by + (i > 2 ? 1 : 0), R.bone[5]); });
    buildShaft();
    rooms.forEach(buildRoom);
    buildSurface();
    built = true;
  }
  function flush() { S.flush(); F.flush(); }

  function buildShaft() {
    // poço com bordas de terra irregulares
    for (let y = GROUND + 1; y < WH - 8; y++) {
      const jl = Math.round(fbm(y / 6, 1, 70) * 3), jr = Math.round(fbm(y / 6, 2, 70) * 3);
      for (let x = SH0 - jl; x < SH1 + jr; x++) {
        let t = 0.28 + (((x - SH0) % 6) === 0 ? -0.15 : 0) + (vnoise(x / 2, y / 9, 6) - 0.5) * 0.2;
        if ((y % 44) < 3) t = 0.5 - (y % 44) * 0.1;
        if (x < SH0 || x >= SH1) { S.p(x, y, rc(R.rock, 0.3, x, y)); continue; }
        S.p(x, y, rc(R.woodD, t, x, y));
      }
      S.p(SH0 + 1, y, R.wood[4]); S.p(SH0 + 2, y, R.wood[2]); S.p(SH1 - 2, y, R.wood[2]); S.p(SH1 - 3, y, R.wood[4]);
    }
  }

  // borda irregular entre a terra e a sala + sombra projetada
  function jagEdges(r) {
    const g = r.g, rocky = ROCKY.includes(r.id);
    for (let y = g.y0 - 2; y < g.y1 + 5; y++) for (let x = g.x0 - 3; x < g.x1 + 3; x++) {
      const dT = y - g.y0, dB = g.y1 - 1 - y, dL = x - g.x0, dR = g.x1 - 1 - x;
      const jT = 2 + fbm(x / 7, 1, r.y) * 7, jB = 1 + fbm(x / 5, 2, r.y) * 3, jL = 1.5 + fbm(y / 6, 3, r.y) * 6, jR = 1.5 + fbm(y / 6, 4, r.y) * 6;
      const inT = dT < jT, inB = dB < jB, inL = dL < jL, inR = dR < jR;
      if (inT || inL || inR) {
        const lip = (inT && dT > jT - 1.5) || (inL && dL > jL - 1.5) || (inR && dR > jR - 1.5);
        S.p(x, y, lip ? rc(R.rock, 0.62, x, y) : (rocky ? rc(R.rock, rockT(x, y, 9) * 0.8, x, y) : earthAt(x, y)));
      } else if (inB) S.p(x, y, rc(R.stone, dB > jB - 1.5 ? 0.78 : 0.42 - (jB - dB) * 0.06, x, y));
      else if (dT >= jT && dT < jT + 3) S.dark(x, y, 0.55 + (dT - jT) * 0.12);
      else if (dL >= jL && dL < jL + 2) S.dark(x, y, 0.65);
      else if (dR >= jR && dR < jR + 2) S.dark(x, y, 0.6);
    }
    // raízes penduradas do teto
    for (let n = 0; n < 4; n++) { let x = g.x0 + 20 + hash(n, r.y, 2) * 150; const len = 4 + hash(n, r.y, 3) * 12; for (let k = 0; k < len; k++) { S.p(x, g.y0 + 3 + k, rc(R.wood, 0.28 - k * 0.01, x | 0, k)); x += Math.sin(k / 3 + n) * 0.4; } }
    // escoras de madeira inclinadas nos cantos
    if (r.id !== 'gate') [[g.x0 + 2, 1], [g.x1 - 3, -1]].forEach(([bx, s]) => { for (let k = 0; k < 16; k++) { const x = bx + s * k, y = g.y0 + 5 + k * 0.55; for (let w = 0; w < 3; w++) F.p(x, y + w, rc(R.wood, 0.6 - w * 0.15, x | 0, w)); } F.rect(bx - (s < 0 ? 2 : 0), g.y0 + 2, 3, g.y1 - g.y0 - 8, (i, j) => rc(R.wood, (i - bx) * s > 0 ? 0.35 : 0.55, i, j)); });
  }

  function buildRoom(r) {
    const g = r.g;
    // limpa a área
    for (let y = g.y0 - 10; y < g.y1 + 6; y++) for (let x = g.x0 - 4; x < g.x1 + 4; x++) { F.p(x, y, null); const i = (y * W + x) * 4; if (i >= 0) F.d[i + 3] = 0; S.p(x, y, earthAt(x, y)); }
    roomLights[r.id] = []; roomFlames[r.id] = []; roomNpcs[r.id] = [];
    if (!isDug(r)) { buildBuried(r); flush(); return; }
    for (let y = g.y0; y < g.y1; y++) for (let x = g.x0; x < g.x1; x++) S.p(x, y, roomPixel(r, x, y));
    const P = props[r.id]; if (P) P(r, g, g.y0, st(r.id).tier || 0);
    jagEdges(r);
    flush();
  }
  function buildBuried(r) {
    const g = r.g;
    // terra solta, pedras grandes e uma cavidade escura sugerindo a sala
    S.ellipse(g.cx, g.y0 + 70, 60, 34, (i, j, dx, dy, d) => d > 0.82 ? rc(R.rock, 0.35 - dy * 0.2, i, j) : rc(R.earth, 0.12 + fbm(i / 6, j / 6, 4) * 0.2, i, j));
    for (let n = 0; n < 12; n++) { const cx = g.x0 + 16 + hash(n, 1, r.y) * 170, cy = g.y0 + 14 + hash(n, 2, r.y) * 100, rr = 4 + hash(n, 3, r.y) * 9; S.ellipse(cx, cy, rr * 1.3, rr, (i, j, dx, dy) => rc(R.rock, 0.5 - dx * 0.22 - dy * 0.3 + (hash(i, j, 4) - 0.5) * 0.16, i, j)); }
    for (let k = 0; k < 30; k++) { const x = g.cx - 40 + k * 2.6, y = g.y0 + 102 + Math.sin(k) * 2; S.p(x, y, R.wood[2]); S.p(x, y + 1, R.wood[3]); }
    roomLights[r.id].push({ x: g.cx, y: g.y0 + 70, r: 70, c: LC.warm, i: 0.12, f: 0 });
  }

  // ---------- superfície e castelo ----------
  function surfClear() { for (let y = 0; y < GROUND + 2; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; F.d[i + 3] = 0; } }
  function sky() {
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < W; x++) { S.p(x, y, rc(R.sky, 0.12 + (y / GROUND) * 0.78, x, y)); if (hash(x, y, 77) < 0.004 && y < 140) S.p(x, y, hex(hash(x, y, 78) < 0.5 ? '#ffffff' : '#9fb4ff')); }
    S.ellipse(200, 34, 12, 12, (i, j, dx, dy) => rc(R.bone, 0.82 - dx * 0.25 - dy * 0.2 - (vnoise(i / 3, j / 3, 5) > 0.62 ? 0.18 : 0), i, j));
    for (let x = 0; x < W; x++) {
      const h1 = 104 + fbm(x / 45, 0, 3) * 52, h2 = 156 + fbm(x / 28, 2, 4) * 28 - 10;
      for (let y = h1 | 0; y < GROUND; y++) S.p(x, y, rc(R.sky, 0.62 - (y - h1) / 220, x, y));
      for (let y = h2 | 0; y < GROUND; y++) S.p(x, y, rc(R.grass, 0.18 + (y < h2 + 2 ? 0.1 : 0), x, y));
    }
    [[8, 34], [24, 46], [216, 30], [232, 40]].forEach(([tx, th], n) => { for (let j = 0; j < th; j++) { const w = Math.floor((j / th) * 9 + (j % 6 < 3 ? 1 : 0)); for (let i = -w; i <= w; i++) S.p(tx + i, GROUND - th + j, rc(R.grass, 0.25 + (i < 0 ? 0.15 : 0) + hash(i, j, n) * 0.1, tx + i, j)); } });
  }
  function wall(x0, x1, topFn, opts = {}) {
    for (let x = x0; x < x1; x++) { const top = Math.round(topFn(x)); for (let y = top; y < GROUND; y++) {
      let t = brickT(x, y, opts.seed || 90, 10, 5) * (opts.k || 1); const edge = y - top;
      if (opts.broken && edge < 2) t -= 0.12; if (y > GROUND - 7 && fbm(x / 5, y / 3, 2) > 0.55) { S.p(x, y, rc(R.moss, 0.4, x, y)); continue; }
      if (x === x0) t += 0.12; if (x === x1 - 1) t -= 0.15; S.p(x, y, rc(R.stone, t, x, y)); } }
    if (opts.cren) for (let x = x0 - 1; x < x1 + 1; x += 8) { const top = Math.round(topFn(x)); for (let j = 0; j < 5; j++) for (let i = 0; i < 5 && x + i < x1 + 1; i++) S.p(x + i, top - 5 + j, rc(R.stone, j < 1 ? 0.82 : 0.52 - i * 0.04, x + i, j)); for (let i = x0 - 1; i < x1 + 1; i++) S.p(i, Math.round(topFn(i)), rc(R.stone, 0.75, i, 0)); }
  }
  function tower(cx, hw, top, opts = {}) {
    const jag = x => opts.broken ? top + Math.round(fbm(x / 4, 7, opts.seed || 5) * opts.broken) : top;
    for (let x = cx - hw; x < cx + hw; x++) { const n = (x - cx) / hw, tp = jag(x); for (let y = tp; y < (opts.base || GROUND); y++) { let t = brickT(x, y, opts.seed || 92, 9, 5) * (1.12 - Math.abs(n - 0.3) * 0.75); if (opts.broken && y - tp < 2) t -= 0.15; S.p(x, y, rc(R.stone, t, x, y)); } }
    if (opts.cren && !opts.broken) for (let x = cx - hw - 1; x < cx + hw + 1; x += 6) for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) S.p(x + i, top - 5 + j, rc(R.stone, j < 1 ? 0.85 : 0.55 - (x + i - cx) / hw * 0.2, x + i, j));
    if (opts.roof) cone(cx, hw + 3, top, opts.roof, opts.ramp || R.red, opts.gold);
    if (opts.win) for (let k = 0; k < opts.win; k++) { const wy = top + 10 + k * 16; if (wy > (opts.base || GROUND) - 20) break; [[cx - 2, wy]].forEach(([wx, wy2]) => { S.rect(wx - 1, wy2 - 1, 6, 10, R.stone[1]); S.rect(wx, wy2, 4, 8, hex('#2a1606')); surfWins.push([wx, wy2, 4, 8]); }); }
  }
  function cone(cx, hw, baseY, h, ramp, gold) {
    for (let y = baseY - h; y < baseY + 2; y++) { const k = (y - (baseY - h)) / h, half = hw * k; for (let x = Math.ceil(cx - half); x < cx + half; x++) { const n = (x - cx + half) / (2 * half + 0.01); const t = 0.55 - Math.abs(n - 0.35) * 0.6 + (((y + (Math.floor(x / 4) & 1) * 2) % 4) === 0 ? -0.15 : 0) + (y > baseY ? -0.2 : 0); S.p(x, y, rc(ramp, t, x, y)); } }
    if (gold) { S.rect(cx - 1, baseY - h - 6, 2, 6, R.gold[4]); S.p(cx, baseY - h - 7, R.gold[6]); }
  }
  function door(cx, hw, h, wood = true) {
    S.ellipse(cx, GROUND - h + hw, hw + 2, hw, R.stone[6]); S.rect(cx - hw - 2, GROUND - h + hw, hw * 2 + 4, h - hw, R.stone[6]);
    if (!wood) { S.ellipse(cx, GROUND - h + hw + 1, hw, hw - 1, hex('#0a0605')); S.rect(cx - hw, GROUND - h + hw + 1, hw * 2, h - hw, hex('#0a0605')); return; }
    S.ellipse(cx, GROUND - h + hw + 1, hw, hw - 1, (i, j) => rc(R.wood, 0.4 + (i % 5 === 0 ? -0.2 : 0), i, j)); S.rect(cx - hw, GROUND - h + hw + 1, hw * 2, h - hw, (i, j) => rc(R.wood, 0.42 + ((i - cx) % 5 === 0 ? -0.22 : 0), i, j));
    S.rect(cx - hw, GROUND - h + 10, hw * 2, 2, R.metal[2]); S.rect(cx - hw, GROUND - 8, hw * 2, 2, R.metal[2]); S.p(cx + hw - 4, GROUND - h / 2, R.gold[4]);
  }
  function palisade(x0, x1, h, seed) {
    for (let x = x0; x < x1; x += 4) { const hh = h + Math.round(hash(x, seed, 3) * 8 - 4); for (let i = 0; i < 4; i++) for (let y = GROUND - hh - (i === 1 || i === 2 ? 2 : 0); y < GROUND; y++) S.p(x + i, y, rc(R.wood, (i === 0 ? 0.6 : i === 3 ? 0.25 : 0.42) + (y % 9 === 0 ? -0.15 : 0), x + i, y)); }
    for (let x = x0; x < x1; x++) { S.p(x, GROUND - h + 6, R.wood[1]); S.p(x, GROUND - 8, R.wood[1]); }
  }
  function tent(cx, hw, h, ramp) { for (let y = 0; y < h; y++) { const half = hw * (y / h); for (let x = Math.ceil(-half); x < half; x++) S.p(cx + x, GROUND - h + y, rc(ramp, 0.55 - (x / hw) * 0.3 + (x === 0 ? -0.3 : 0), cx + x, y)); } S.rect(cx - 1, GROUND - 6, 3, 6, hex('#0a0605')); }
  function rubble(cx, n, spread, seed) { for (let k = 0; k < n; k++) { const x = cx + (hash(k, seed, 1) - 0.5) * spread, rr = 1.5 + hash(k, seed, 2) * 3.5, y = GROUND - rr * 0.6; S.ellipse(x, y, rr * 1.3, rr, (i, j, dx, dy) => rc(R.stone, 0.55 - dx * 0.2 - dy * 0.3, i, j)); } }
  function scaffold(x0, x1, top) {
    scaffolds.push([x0, x1, top]);
    for (let x = x0; x <= x1; x += Math.max(8, (x1 - x0) / 3 | 0)) for (let y = top; y < GROUND; y++) F.p(x, y, rc(R.wood, 0.55, x, y));
    for (let y = top; y < GROUND; y += 14) { for (let x = x0 - 2; x <= x1 + 2; x++) { F.p(x, y, rc(R.wood, 0.7, x, 0)); F.p(x, y + 1, rc(R.wood, 0.35, x, 1)); } for (let k = 0; k < 14 && y + k < GROUND; k++) F.p(x0 + k * (x1 - x0) / 14, y + k, R.wood[2]); }
  }

  function buildSurface() {
    surfClear(); surfLights = []; surfFlames = []; surfWins = []; surfBanners = []; builders = []; scaffolds = [];
    sky();
    const sg = G.castle.stage, lv = G.castle.lvl, p = (lv - 1) % 5; // progresso dentro do estágio (0..4)
    // castelete do elevador
    for (let j = 0; j < 52; j++) { const k = j / 52; S.p(lerp(206, 216, k), GROUND - j, R.wood[3]); S.p(lerp(207, 217, k), GROUND - j, R.wood[5]); S.p(lerp(236, 226, k), GROUND - j, R.wood[2]); S.p(lerp(235, 225, k), GROUND - j, R.wood[4]); }
    S.rect(212, GROUND - 52, 18, 3, (i, j) => rc(R.wood, 0.6, i, j));
    S.ellipse(221, GROUND - 55, 7, 7, (i, j, dx, dy, d) => d > 0.6 ? rc(R.wood, 0.5 - dy * 0.3, i, j) : null);
    if (sg === 0) {
      wall(34, 86, x => GROUND - 12 - fbm(x / 9, 1, 3) * 26, { broken: 1, seed: 11 });
      wall(152, 200, x => GROUND - 8 - fbm(x / 7, 2, 3) * 20, { broken: 1, seed: 12 });
      tower(120, 20, GROUND - 52, { broken: 14, seed: 6 });
      door(120, 7, 22, false);
      rubble(64, 9, 36, 1); rubble(110, 7, 30, 2); rubble(176, 8, 36, 3); rubble(150, 4, 10, 4);
      surfFlames.push({ x: 96, y: GROUND - 2, sc: 1.1, s: 1 }); surfLights.push({ x: 96, y: GROUND - 6, r: 46, c: LC.fire, i: 0.9, f: 0.25 });
      S.rect(91, GROUND - 2, 10, 2, R.wood[2]);
      if (p >= 1) tent(72, 11, 16, R.red);
      if (p >= 2) palisade(160, 186, 14, 2);
      if (p >= 3) scaffold(104, 136, GROUND - 60);
      if (p >= 4) surfBanners.push([70, GROUND - 30, 10]);
      builders.push({ x: 88, y: GROUND, min: 60, max: 140, s: 0 });
    } else if (sg === 1) {
      palisade(18, 222, 30, 4);
      tower(120, 20, GROUND - 74, { broken: 6, seed: 7 });
      for (let y = 0; y < 14; y++) for (let x = -24 + y; x < 24 - y; x++) S.p(120 + x, GROUND - 76 - 13 + y + 13 - y * 2 + y, rc(R.wood, 0.5 - x / 30 + (y % 3 === 0 ? -0.15 : 0), x, y));
      door(120, 8, 26, true);
      tent(56, 12, 18, R.red); tent(186, 10, 15, R.cloth);
      surfFlames.push({ x: 86, y: GROUND - 2, sc: 1.2, s: 1 }); surfLights.push({ x: 86, y: GROUND - 6, r: 50, c: LC.fire, i: 1, f: 0.25 });
      surfBanners.push([132, GROUND - 88, 12]);
      if (p >= 2) wall(150, 176, x => GROUND - 24 - fbm(x / 6, 4, 3) * 10, { broken: 1 });
      if (p >= 3) scaffold(146, 180, GROUND - 46);
      if (p >= 4) surfBanners.push([40, GROUND - 40, 10]);
      builders.push({ x: 150, y: GROUND, min: 100, max: 196, s: 1 });
    } else if (sg === 2) {
      palisade(16, 62, 30, 5); palisade(178, 224, 30, 6);
      wall(60, 100, () => GROUND - 40, { cren: 1, seed: 13 });
      wall(140, 180, x => GROUND - 18 - fbm(x / 6, 5, 3) * 20, { broken: 1, seed: 14 });
      tower(120, 21, GROUND - 106, { cren: 0, roof: 26, ramp: R.wood, win: 3, seed: 8 });
      door(120, 9, 30, true);
      surfBanners.push([96, GROUND - 92, 12]);
      if (p >= 2) wall(140, 160, () => GROUND - 40, { cren: 1, seed: 15 });
      if (p >= 3) scaffold(150, 184, GROUND - 52);
      if (p >= 4) surfBanners.push([66, GROUND - 38, 10]);
      builders.push({ x: 160, y: GROUND, min: 132, max: 196, s: 2 });
    } else if (sg === 3) {
      wall(54, 186, () => GROUND - 54, { cren: 1, seed: 16 });
      tower(120, 24, GROUND - 104, { roof: 40, win: 3, seed: 17 });
      door(120, 11, 32, true);
      surfBanners.push([74, GROUND - 52, 18], [158, GROUND - 52, 18]);
      surfWins.push([72, GROUND - 34, 4, 8], [164, GROUND - 34, 4, 8]); [[72, GROUND - 34], [164, GROUND - 34]].forEach(([wx, wy]) => { S.rect(wx - 1, wy - 1, 6, 10, R.stone[1]); S.rect(wx, wy, 4, 8, hex('#2a1606')); });
      if (p >= 2) scaffold(24, 50, GROUND - 60);
      if (p >= 3) scaffold(190, 216, GROUND - 60);
      if (p >= 4) surfBanners.push([112, GROUND - 120, 10]);
      builders.push({ x: 40, y: GROUND, min: 14, max: 60, s: 3 });
    } else {
      const big = sg === 5;
      if (big) { wall(6, 234, () => GROUND - 20, { cren: 1, seed: 21, k: 0.92 }); }
      tower(36, 15, GROUND - (big ? 110 : 84), { roof: big ? 38 : 30, win: 4, seed: 18, base: big ? GROUND - 20 : GROUND });
      tower(204, 15, GROUND - (big ? 110 : 84), { roof: big ? 38 : 30, win: 4, seed: 19, base: big ? GROUND - 20 : GROUND });
      wall(50, 190, () => GROUND - (big ? 74 : 60), { cren: 1, seed: 20 });
      tower(120, big ? 26 : 24, GROUND - (big ? 150 : 124), { roof: big ? 48 : 42, win: 5, seed: 22, gold: big });
      if (big) { tower(96, 9, GROUND - 92, { roof: 18, seed: 23 }); tower(144, 9, GROUND - 92, { roof: 18, seed: 24 }); }
      door(120, big ? 13 : 11, big ? 38 : 34, true);
      surfBanners.push([70, GROUND - (big ? 70 : 56), 20], [162, GROUND - (big ? 70 : 56), 20], [32, GROUND - (big ? 104 : 80), 12], [200, GROUND - (big ? 104 : 80), 12]);
      if (big) { surfBanners.push([112, GROUND - 160, 14]); surfFlames.push({ x: 120, y: GROUND - 205, sc: 1.6, s: 9 }); surfLights.push({ x: 120, y: GROUND - 210, r: 60, c: LC.fire, i: 1.1, f: 0.2 }); }
      [[70, 54], [88, 54], [152, 54], [170, 54]].forEach(([wx, h]) => { const wy = GROUND - h + 12; S.rect(wx - 1, wy - 1, 6, 10, R.stone[1]); S.rect(wx, wy, 4, 8, hex('#2a1606')); surfWins.push([wx, wy, 4, 8]); });
      if (!big && p >= 2) scaffold(8, 232, GROUND - 22);
    }
    // tochas do portão (a partir do acampamento)
    if (sg >= 1) [[104, GROUND - 26], [136, GROUND - 26]].forEach(([tx, ty], n) => { S.rect(tx, ty, 2, 6, R.wood[2]); surfFlames.push({ x: tx + 1, y: ty - 1, sc: 0.8, s: 3 + n }); surfLights.push({ x: tx + 1, y: ty - 4, r: 40, c: LC.fire, i: 0.9, f: 0.2 }); });
    surfWins.forEach(([wx, wy]) => surfLights.push({ x: wx + 2, y: wy + 4, r: 22, c: LC.warm, i: 0.5, f: 0.1 }));
    // grama irregular + caminho de terra até o portão
    for (let x = 0; x < W; x++) { const hh = 2 + Math.floor(hash(x, 0, 50) * 4); for (let j = 0; j < hh; j++) if (Math.abs(x - 120) > 10 + j * 2) S.p(x, GROUND - j, rc(R.grass, 0.35 + j * 0.12, x, j)); S.p(x, GROUND + 1, rc(R.grass, 0.2, x, 1)); }
    for (let y = GROUND - 1; y < GROUND + 4; y++) for (let x = 108; x < 132; x++) if (Math.abs(x - 120) < 10 + (y - GROUND) * 2) S.p(x, y, rc(R.earth, 0.75 + hash(x, y) * 0.2, x, y));
    flush();
  }

  // ---------- adereços das salas (coordenadas relativas ao topo Y) ----------
  const props = {
    tavern(r, g, Y, tier) {
      S.rect(42, Y + 54, 32, 34, (i, j) => rc(R.stone, brickT(i, j, 5, 8, 4) + 0.1, i, j));
      for (let x = 40; x < 76; x++) for (let j = 0; j < 4; j++) S.p(x, Y + 51 + j - (hash(x >> 2, 1) < 0.2 && j === 0 ? 1 : 0), rc(R.wood, 0.65 - j * 0.12, x, j));
      S.ellipse(58, Y + 72, 9, 8, hex('#0b0605')); S.rect(49, Y + 72, 18, 16, hex('#0b0605'));
      roomFlames.tavern.push({ x: 55, y: Y + 86, sc: 1.4, s: 1 }, { x: 61, y: Y + 86, sc: 1.1, s: 2 });
      roomLights.tavern.push({ x: 58, y: Y + 80, r: 80, c: LC.fire, i: 1.15, f: 0.18 }, { x: 104, y: Y + 31, r: 100, c: LC.warm, i: 0.95, f: 0.06 }, { x: 104, y: Y + 82, r: 140, c: LC.warm, i: 0.32 + tier * 0.08, f: 0 });
      S.rect(84, Y + 44, 52, 3, (i, j) => rc(R.wood, 0.6 - (j - Y - 44) * 0.15, i, j));
      ['#3f9a35', '#99232a', '#3174eb', '#ebaf30', '#6a2bb0', '#3f9a35', '#c98c4f', '#99232a'].forEach((c, n) => { const bx = 87 + n * 6, h = 5 + (n % 3), cc = hex(c); S.rect(bx, Y + 44 - h, 3, h, (i) => i === bx ? cc.map(v => Math.min(255, v + 60)) : cc); S.p(bx + 1, Y + 44 - h - 1, R.wood[2]); });
      S.ellipse(152, Y + 37, 7, 7, (i, j, dx, dy, d) => d > 0.7 ? R.metal[4] : rc(R.red, 0.5 - dy * 0.2, i, j)); S.rect(151, Y + 32, 2, 10, R.gold[4]); S.rect(147, Y + 36, 10, 2, R.gold[4]);
      cyl(S, 140, Y + 62, 12, 20, R.wood, [0.2, 0.8], 1); cyl(S, 154, Y + 66, 12, 18, R.wood, [0.2, 0.8], 3); cyl(S, 147, Y + 52, 11, 12, R.wood, [0.25, 0.75], 2);
      S.line(104, Y + 5, 104, Y + 26, R.metal[2]); S.rect(101, Y + 26, 7, 8, (i, j) => (i === 101 || i === 107 || j === Y + 26 || j === Y + 33) ? R.metal[1] : null);
      if (tier >= 1) { for (let j = 0; j < 20; j++) for (let i = 0; i < 9; i++) { if (j > 16 && Math.abs(i - 4) < j - 16) continue; S.p(78 + i, Y + 14 + j, rc(R.red, 0.55 - i * 0.03, i, j)); } S.rect(80, Y + 20, 5, 5, R.gold[4]); }
      if (tier >= 2) { S.line(70, Y + 5, 70, Y + 20, R.metal[2]); S.ellipse(70, Y + 22, 8, 2, R.gold[3]); roomLights.tavern.push({ x: 70, y: Y + 22, r: 60, c: LC.candle, i: 0.6, f: 0.1 }); }
      box(F, 116, Y + 94, 66, 15, 5, R.wood, 4); F.rect(118, Y + 90, 4, 4, (i) => rc(R.bone, 0.7 - (i - 118) * 0.1, i, 0)); F.rect(160, Y + 90, 4, 4, (i) => rc(R.bone, 0.7 - (i - 160) * 0.1, i, 0));
      F.ellipse(58, Y + 106, 15, 5, (i, j, dx, dy, d) => rc(R.wood, d > 0.75 ? 0.35 : 0.62 - dy * 0.15, i, j)); F.rect(56, Y + 111, 4, 9, (i, j) => rc(R.wood, 0.35, i, j)); F.ellipse(58, Y + 120, 7, 2, R.wood[1]);
      F.rect(52, Y + 102, 3, 4, R.bone[4]); F.rect(63, Y + 103, 3, 3, R.gold[3]);
      roomNpcs.tavern.push({ s: [SP.vil, SP.vil, SP.vil], x: 136, y: Y + 79, bar: [124, 162], ph: 0 });
      const n = Math.min(5, 1 + Math.floor(G.rooms.tavern.lvl / 6));
      const spots = [[30, Y + 116], [76, Y + 112], [98, Y + 118], [128, Y + 118], [150, Y + 120], [176, Y + 116], [44, Y + 94]];
      for (let k = 0; k < n; k++) roomNpcs.tavern.push({ s: SP.walkers[k % SP.walkers.length], x: spots[k][0], y: spots[k][1], spots, tgt: (k + 2) % spots.length, wait: 40 + k * 50, ph: k });
    },
    forge(r, g, Y, tier) {
      S.rect(58, Y, 22, 30, (i, j) => rc(R.stone, brickT(i, j, 6, 8, 4) * 0.9, i, j));
      for (let y = Y + 28; y < Y + 40; y++) for (let x = 44; x < 92; x++) S.p(x, y, rc(R.stone, 0.72 - (y - Y - 28) * 0.03, x, y));
      for (let y = Y + 40; y < Y + 96; y++) for (let x = 44; x < 92; x++) S.p(x, y, rc(R.stone, brickT(x, y, 7, 9, 5) + (x > 86 ? -0.15 : 0), x, y));
      S.ellipse(67, Y + 66, 13, 10, hex('#120604')); S.rect(54, Y + 66, 26, 28, hex('#120604'));
      S.rect(54, Y + 88, 26, 6, (i, j) => rc(R.fire, 0.35 + hash(i, j) * 0.3, i, j));
      roomFlames.forge.push({ x: 62, y: Y + 90, sc: 2.2, s: 4 }, { x: 72, y: Y + 90, sc: 1.8, s: 5 });
      roomLights.forge.push({ x: 67, y: Y + 84, r: 110, c: LC.fire, i: 1.45, f: 0.2, forge: 1 }, { x: 110, y: Y + 88, r: 140, c: LC.warm, i: 0.28, f: 0 });
      S.rect(118, Y + 36, 48, 3, (i, j) => rc(R.wood, 0.6, i, j));
      [122, 132, 142, 152, 160].forEach((wx, n) => { const h = 18 + (n % 2) * 6; S.rect(wx, Y + 39, 2, h, (i) => rc(R.metal, i === wx ? 0.85 : 0.55, i, 0)); S.rect(wx - 2, Y + 39, 6, 2, tier >= 1 ? R.gold[4] : R.wood[3]); });
      [[148, Y + 84], [154, Y + 84], [151, Y + 80]].concat(tier >= 1 ? [[160, Y + 84], [157, Y + 80], [154, Y + 76]] : []).forEach(([gx, gy]) => S.rect(gx, gy, 7, 4, (i, j) => rc(R.gold, j === gy ? 0.95 : 0.6 - (i - gx) * 0.03, i, j)));
      cyl(S, 116, Y + 98, 16, 10, R.wood, null, 2);
      ['..kkkkkkkkkkkk..', '.kHHHHHHHHHHHSSk', 'kSSSSSSSSSSSSSdk', '.kkdSSSSSSSdkkk.', '....kSSSSSdk....', '...kSSSSSSSdk...', '..kddddddddddk..'].forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.') continue; S.p(116 + i, Y + 88 + j, ch === 'k' ? hex('#101218') : ch === 'H' ? R.metal[6] : ch === 'S' ? R.metal[3] : R.metal[1]); } });
      cyl(F, 172, Y + 98, 13, 14, R.wood, [0.2, 0.8], 5); F.ellipse(178.5, Y + 101, 5, 2, hex('#1a3a52'));
      roomNpcs.forge.push({ s: [SP.smith, SP.smith, SP.smith], x: 98, y: Y + 96, smith: 1, ph: 0 });
    },
    shrine(r, g, Y, tier) {
      const lv = Eco.shrineLvl();
      S.ellipse(104, Y + 48, 30, 38, (i, j, dx, dy, d) => d > 0.62 ? rc(R.stone, 0.62 - dy * 0.25 - dx * 0.1 + ((Math.floor(Math.atan2(dy, dx) * 5) & 1) ? 0 : -0.12) + (d > 0.95 && hash(i, j) < 0.3 ? -0.3 : 0), i, j) : hex('#0d0618'));
      S.rect(72, Y + 82, 64, 6, (i, j) => rc(R.stone, j === Y + 82 ? 0.85 : 0.5, i, j)); S.rect(66, Y + 88, 76, 4, (i, j) => rc(R.stone, j === Y + 88 ? 0.75 : 0.42, i, j));
      [42, 150].forEach(x => { const fy = Y + 92; S.rect(x - 2, fy - 6, 20, 6, (i, j) => rc(R.stone, j < fy - 4 ? 0.7 : 0.4, i, j)); for (let j = 0; j < 34; j++) { const half = 3 + j * 0.16 + (j < 9 ? 2 - Math.abs(j - 4) * 0.3 : 0); for (let i = -half; i <= half; i++) { let t = 0.5 - i / half * 0.25 + (Math.abs(Math.sin(i * 1.2 + j * 0.05)) < 0.2 ? -0.12 : 0); if (j < 9 && Math.abs(i) < 2.5 && j > 3) t = 0.08; S.p(x + 8 + i, fy - 40 + j, rc(R.stone, t, (x + i) | 0, j)); } } });
      roomLights.shrine.push({ x: 104, y: Y + 48, r: 120, c: LC.violet, i: 1.0 + lv * 0.05, f: 0.05, pulse: 1 }, { x: 104, y: Y + 104, r: 100, c: LC.cyan, i: 0.45, f: 0, sy: 0.35 });
      [[54, Y + 106], [60, Y + 110], [150, Y + 106], [144, Y + 110], [78, Y + 118], [130, Y + 118]].forEach(([cx, cy], n) => { S.rect(cx, cy - 4, 2, 5, (i) => rc(R.bone, i === cx ? 0.9 : 0.6, i, 0)); roomFlames.shrine.push({ x: cx + 1, y: cy - 5, sc: 0.55, s: 10 + n }); roomLights.shrine.push({ x: cx, y: cy - 6, r: 26, c: LC.candle, i: 0.55, f: 0.25 }); });
      S.ellipse(104, Y + 106, 58, 11, (i, j, dx, dy, d) => d > 0.86 ? (S.dark(i, j, 0.55), null) : null);
      S.ellipse(104, Y + 106, 44, 8, (i, j, dx, dy, d) => d > 0.82 ? (S.dark(i, j, 0.6), null) : null);
    },
    mine(r, g, Y, tier) {
      S.ellipse(104, Y + 46, 21, 12, hex('#050406')); S.rect(83, Y + 46, 42, 42, (i, j) => rc(R.rock, 0.06 + (j - Y - 46) / 42 * 0.12, i, j));
      S.rect(80, Y + 38, 4, 50, (i) => rc(R.wood, i === 80 ? 0.7 : 0.4, i, 0)); S.rect(124, Y + 38, 4, 50, (i) => rc(R.wood, i === 124 ? 0.6 : 0.35, i, 0));
      for (let x = 77; x < 131; x++) for (let j = 0; j < 5; j++) S.p(x, Y + 34 + j + (x > 120 ? 1 : 0), rc(R.wood, 0.68 - j * 0.12, x, j));
      for (let k = 0; k <= 36; k++) { const y = Y + 88 + k, sp = 6 + k * 0.5; if (k % 5 === 0) S.rect(Math.round(104 - sp - 3), y, Math.round(sp * 2 + 6), 1, R.wood[2]); S.p(104 - sp, y, R.metal[4]); S.p(104 + sp, y, R.metal[4]); }
      for (let x = 10; x < 200; x++) { if (x % 6 === 0) S.rect(x, Y + 112, 2, 6, R.wood[2]); S.p(x, Y + 113, R.metal[5]); S.p(x, Y + 117, R.metal[4]); }
      const cs = [[22, Y + 76, 5], [158, Y + 62, 4], [186, Y + 100, 4], [48, Y + 106, 3]].concat(tier >= 1 ? [[130, Y + 70, 3], [70, Y + 60, 3]] : []);
      cs.forEach(([cx, by, n], k) => { crystal(cx, by, n, k + 1); roomLights.mine.push({ x: cx, y: by - 8, r: 55, c: LC.cyan, i: 0.9, f: 0.04, pulse: 1 }); });
      S.ellipse(146, Y + 94, 11, 5, (i, j, dx, dy) => hash(i, j, 3) < 0.2 ? R.gold[4] : rc(R.rock, 0.5 - dy * 0.3 - dx * 0.1, i, j));
      S.line(104, Y + 39, 104, Y + 48, R.metal[2]); roomLights.mine.push({ x: 104, y: Y + 52, r: 70, c: LC.warm, i: 0.85, f: 0.08 }, { x: 104, y: Y + 90, r: 140, c: LC.cyan, i: 0.2, f: 0 });
      roomNpcs.mine.push({ s: [SP.miner, SP.miner, SP.miner], x: 34, y: Y + 90, miner: 1, ph: 0 });
      r.crystals = cs;
    },
    alchemy(r, g, Y, tier) {
      // bancada com livros, prateleiras, alambique e caldeirão
      [[40, Y + 40], [136, Y + 46]].forEach(([sx, sy], q) => { S.rect(sx, sy, 34, 3, (i) => rc(R.wood, 0.6, i, 0)); for (let n = 0; n < 6; n++) { const c = hex(['#3f9a35', '#21a7bd', '#c084fc', '#ebaf30', '#e4674f', '#7ae495'][(n + q * 2) % 6]); const h = 4 + (n % 3); S.rect(sx + 2 + n * 5, sy - h, 3, h, c); S.p(sx + 2 + n * 5, sy - h, c.map(v => Math.min(255, v + 90))); } });
      box(S, 30, Y + 86, 34, 12, 4, R.wood, 7); [['#99232a', 34], ['#3174eb', 40], ['#3f9a35', 46]].forEach(([c, x]) => S.rect(x, Y + 80, 5, 6, hex(c)));
      S.ellipse(150, Y + 76, 7, 7, (i, j, dx, dy) => rc(R.crystal, 0.55 - dy * 0.3 + (dx < -0.3 && dy < -0.3 ? 0.35 : 0), i, j)); S.line(150, Y + 69, 162, Y + 60, R.metal[4]); S.line(162, Y + 60, 166, Y + 78, R.metal[4]); S.rect(144, Y + 84, 14, 3, R.metal[3]);
      S.ellipse(104, Y + 104, 16, 10, (i, j, dx, dy, d) => rc(R.metal, 0.4 - dx * 0.25 - dy * 0.15, i, j)); S.ellipse(104, Y + 97, 14, 4, (i, j, dx, dy, d) => d > 0.75 ? R.metal[4] : rc(R.cursed, 0.6 - dy * 0.2, i, j));
      roomFlames.alchemy.push({ x: 100, y: Y + 116, sc: 0.9, s: 3 }, { x: 108, y: Y + 116, sc: 0.8, s: 4 });
      roomLights.alchemy.push({ x: 104, y: Y + 92, r: 90, c: LC.green, i: 1, f: 0.08, pulse: 1 }, { x: 104, y: Y + 112, r: 40, c: LC.fire, i: 0.8, f: 0.2 }, { x: 104, y: Y + 70, r: 140, c: LC.green, i: 0.22, f: 0 });
    },
    cellar(r, g, Y, tier) {
      const id = 'cellar', hoop = tier >= 2 ? R.gold : R.metal;
      const face = (L, cx, cy, rr, sd) => L.ellipse(cx, cy, rr, rr, (i, j, dx, dy, d) => d > 0.78 ? rc(hoop, 0.62 - dy * 0.3, i, j) : d < 0.05 ? R.wood[1] : rc(R.wood, 0.55 - dy * 0.22 - dx * 0.1 + (((i + sd) % 4) === 0 ? -0.14 : 0) + (hash(i, j, sd) - 0.5) * 0.1, i, j));
      [[40, 84], [126, 168]].forEach(([a, b]) => { [Y + 54, Y + 86].forEach(sy => S.rect(a, sy, b - a, 3, (i, j) => rc(R.wood, j === sy ? 0.7 : 0.38, i, j))); S.rect(a, Y + 28, 3, 60, (i) => rc(R.wood, 0.5, i, 0)); S.rect(b - 3, Y + 28, 3, 60, (i) => rc(R.wood, 0.4, i, 0)); });
      [[47, 61, 75], [133, 147, 161]].forEach((xs, q) => { xs.forEach((x, n) => { face(S, x, Y + 79, 7, n + q * 3); if (n < 2) face(S, x + 7, Y + 66, 6.5, n + 5 + q); }); face(S, xs[1], Y + 46, 7, 9 + q); });
      if (tier >= 1) [[54, Y + 39], [140, Y + 39]].forEach(([x, y], n) => face(S, x, y, 6, 12 + n));
      S.ellipse(104, Y + 56, 22, 24, (i, j, dx, dy, d) => { const ring = Math.abs(dy + 0.55) < 0.07 || Math.abs(dy - 0.55) < 0.07; return d > 0.86 || ring ? rc(hoop, 0.66 - dy * 0.3 - dx * 0.15, i, j) : rc(R.wood, 0.56 - dy * 0.2 - dx * 0.28 + ((i % 5) === 0 ? -0.15 : 0) + (hash(i >> 2, j, 6) - 0.5) * 0.1, i, j); });
      S.ellipse(104, Y + 56, 6, 6, (i, j, dx, dy, d) => d > 0.6 ? R.gold[2] : rc(R.gold, 0.7 - dy * 0.3, i, j));
      S.rect(102, Y + 78, 5, 3, (i, j) => rc(R.metal, j === Y + 78 ? 0.8 : 0.5, i, j)); S.rect(103, Y + 81, 2, 2, R.metal[2]);
      S.rect(80, Y + 80, 48, 8, (i, j) => rc(R.wood, j === Y + 80 ? 0.6 : 0.32, i, j));
      [[62, Y + 6], [146, Y + 6]].forEach(([lx, ly], n) => { S.line(lx, ly, lx, ly + 12, R.metal[2]); S.rect(lx - 3, ly + 12, 7, 9, (i, j) => (i === lx - 3 || i === lx + 3 || j === ly + 12 || j === ly + 20) ? R.metal[2] : rc(R.fire, 0.75, i, j)); roomLights[id].push({ x: lx, y: ly + 16, r: 70, c: LC.candle, i: 0.95, f: 0.1 }); });
      roomLights[id].push({ x: 104, y: Y + 80, r: 140, c: LC.warm, i: 0.35 + tier * 0.06, f: 0 });
      cyl(F, 22, Y + 94, 14, 16, R.wood, [0.2, 0.8], 2); cyl(F, 172, Y + 98, 14, 16, R.wood, [0.2, 0.8], 4); cyl(F, 182, Y + 106, 12, 12, R.wood, [0.25, 0.75], 1);
      box(F, 128, Y + 104, 30, 9, 4, R.wood, 8); [[132, '#ebaf30'], [140, '#c98c4f'], [149, '#ebaf30']].forEach(([x, c]) => { F.rect(x, Y + 99, 4, 5, (i) => i === x ? R.bone[5] : hex(c)); F.p(x + 4, Y + 101, R.bone[3]); });
      F.ellipse(48, Y + 112, 9, 6, (i, j, dx, dy) => rc(R.bone, 0.45 - dy * 0.25 - dx * 0.15, i, j)); F.rect(46, Y + 105, 4, 2, R.wood[3]);
      const n = Math.min(3, 1 + Math.floor(st(id).lvl / 10)), spots = [[40, Y + 116], [84, Y + 112], [120, Y + 118], [160, Y + 120], [70, Y + 96]];
      for (let k = 0; k < n; k++) roomNpcs[id].push({ s: SP.walkers[(k + 2) % SP.walkers.length], x: spots[k][0], y: spots[k][1], spots, tgt: (k + 1) % spots.length, wait: 30 + k * 60, ph: k + 3 });
    },
    mint(r, g, Y, tier) {
      const id = 'mint';
      S.rect(42, Y + 40, 30, 48, (i, j) => rc(R.stone, brickT(i, j, 12, 7, 4) + 0.08 + (i > 68 ? -0.15 : 0), i, j));
      S.ellipse(57, Y + 70, 8, 7, hex('#160604')); S.rect(49, Y + 70, 16, 14, hex('#160604')); S.rect(49, Y + 80, 16, 4, (i, j) => rc(R.fire, 0.4 + hash(i, j) * 0.3, i, j));
      S.ellipse(57, Y + 38, 10, 4, (i, j, dx, dy, d) => d > 0.6 ? R.metal[3] : rc(R.gold, 0.8 - dy * 0.2, i, j));
      roomFlames[id].push({ x: 55, y: Y + 82, sc: 1.4, s: 6 }, { x: 60, y: Y + 82, sc: 1.1, s: 7 });
      roomLights[id].push({ x: 57, y: Y + 78, r: 80, c: LC.fire, i: 1.2, f: 0.2 }, { x: 57, y: Y + 36, r: 30, c: LC.gold, i: 0.6, f: 0.1 });
      [86, 118].forEach((px, n) => S.rect(px, Y + 22, 5, 66, (i) => rc(R.wood, 0.62 - (i - px) * 0.08 - n * 0.08, i, 0)));
      S.rect(84, Y + 18, 40, 6, (i, j) => rc(R.wood, j === Y + 18 ? 0.75 : 0.45, i, j));
      for (let j = Y + 24; j < Y + 60; j++) for (let i = 101; i < 108; i++) S.p(i, j, rc(R.metal, 0.6 - (i - 101) * 0.06 + (((j * 2 + i) % 6) < 2 ? 0.2 : -0.05), i, j));
      S.rect(96, Y + 60, 17, 5, (i, j) => rc(R.metal, j === Y + 60 ? 0.85 : 0.5, i, j)); S.rect(98, Y + 72, 13, 8, (i, j) => rc(R.metal, j === Y + 72 ? 0.7 : 0.35, i, j)); S.rect(92, Y + 80, 25, 8, (i, j) => rc(R.stone, j === Y + 80 ? 0.7 : 0.4, i, j));
      S.rect(80, Y + 30, 2, 2, R.metal[4]); S.line(82, Y + 31, 101, Y + 31, R.metal[3]);
      const stacks = [[132, 6], [138, 9], [144, 5], [150, 11], [156, 7], [162, 4]].concat(tier >= 1 ? [[134, 3], [160, 13]] : []);
      S.rect(128, Y + 86, 40, 2, R.wood[3]);
      stacks.forEach(([x, h]) => { for (let k = 0; k < h; k++) S.rect(x, Y + 85 - k * 2, 5, 2, (i, j) => rc(R.gold, (j === Y + 85 - k * 2 ? 0.85 : 0.5) - (i - x) * 0.06, i, j)); });
      [[136, Y + 50], [154, Y + 46]].forEach(([bx, by], n) => { S.ellipse(bx, by, 7, 8, (i, j, dx, dy) => rc(R.wood, 0.55 - dy * 0.3 - dx * 0.2, i, j)); S.rect(bx - 3, by - 9, 6, 2, R.wood[2]); S.rect(bx - 2, by - 2, 4, 4, R.gold[4]); });
      roomLights[id].push({ x: 148, y: Y + 76, r: 50, c: LC.gold, i: 0.7 + tier * 0.1, f: 0, pulse: 1 }, { x: 104, y: Y + 70, r: 140, c: LC.warm, i: 0.28, f: 0 });
      box(F, 30, Y + 100, 30, 12, 5, R.wood, 3); F.rect(32, Y + 97, 26, 3, (i, j) => rc(R.gold, 0.6 + hash(i, j, 2) * 0.4, i, j));
      F.rect(154, Y + 104, 2, 12, R.metal[3]); F.rect(144, Y + 104, 22, 1, R.metal[4]); F.ellipse(145, Y + 107, 4, 2, R.gold[3]); F.ellipse(165, Y + 108, 4, 2, R.gold[3]); F.rect(149, Y + 116, 12, 2, R.wood[3]);
      for (let k = 0; k < 14; k++) F.p(70 + hash(k, 1, Y) * 70, Y + 106 + hash(k, 2, Y) * 14, R.gold[4 + (k % 2)]);
      const spots = [[70, Y + 112], [104, Y + 116], [130, Y + 112], [176, Y + 118]];
      roomNpcs[id].push({ s: SP.walkers[4 % SP.walkers.length], x: 104, y: Y + 116, spots, tgt: 0, wait: 60, ph: 7 });
      if (tier >= 1) roomNpcs[id].push({ s: SP.walkers[1 % SP.walkers.length], x: 70, y: Y + 112, spots, tgt: 2, wait: 120, ph: 8 });
    },
    garden(r, g, Y, tier) {
      const id = 'garden';
      for (let n = 0; n < 9; n++) { let x = 40 + hash(n, 3, Y) * 130; const len = 10 + hash(n, 4, Y) * 26; for (let k = 0; k < len; k++) { S.p(x, Y + 4 + k, rc(R.moss, 0.55 - k * 0.008, x | 0, k)); if (k % 5 === 2) S.p(x + 1, Y + 4 + k, rc(R.slime, 0.5, x | 0, k)); x += Math.sin(k / 4 + n) * 0.35; } }
      const shroom = (L, x, base, h, rx, ramp, sd) => {
        for (let j = 0; j < h; j++) { const w = 2 + (j / h) * 2.2; for (let i = -w; i <= w; i++) L.p(x + i, base - j, rc(R.bone, 0.62 - i / w * 0.3 + (hash(i | 0, j, sd) - 0.5) * 0.1, (x + i) | 0, j)); }
        const cy = base - h, ry = rx * 0.6;
        L.ellipse(x, cy, rx, ry, (i, j, dx, dy, d) => { if (dy > 0.35) return null; if (dy > 0.12) return rc(ramp, 0.3 - Math.abs(dx) * 0.1 + ((i % 2) ? -0.06 : 0), i, j); const spot = hash((i - x + 40) / 3 | 0, (j - cy + 40) / 3 | 0, sd) < 0.16; return rc(ramp, 0.72 - dy * 0.45 - dx * 0.3 + (spot ? 0.32 : 0) + (d > 0.85 ? -0.12 : 0), i, j); });
        return [x, cy];
      };
      const big = [[66, Y + 88, 34, 18, R.crystal, LC.cyan], [146, Y + 88, 26, 15, R.magic, LC.violet], [104, Y + 88, 44, 21, R.slime, LC.green]].concat(tier >= 1 ? [[176, Y + 90, 18, 10, R.crystal, LC.cyan]] : []);
      big.forEach(([x, b, h, rx, ramp, lc], n) => { const [cx, cy] = shroom(S, x, b, h, rx, ramp, n + 2); roomLights[id].push({ x: cx, y: cy, r: 50 + rx * 2, c: lc, i: 0.85, f: 0.03, pulse: 1 }); });
      F.ellipse(108, Y + 110, 28, 6, (i, j, dx, dy, d) => d > 0.8 ? rc(R.rock, 0.5 - dy * 0.3, i, j) : rc(R.crystal, 0.22 + (Math.abs(dy) < 0.15 && hash(i, j, 3) < 0.3 ? 0.35 : 0) - dy * 0.1, i, j));
      roomLights[id].push({ x: 108, y: Y + 110, r: 40, c: LC.cyan, i: 0.5, f: 0 });
      [[30, Y + 108, 10, 6, R.magic], [44, Y + 116, 7, 4, R.slime], [168, Y + 114, 11, 6, R.crystal], [180, Y + 108, 7, 4, R.magic], [76, Y + 118, 6, 4, R.crystal]].concat(tier >= 2 ? [[140, Y + 120, 8, 5, R.slime]] : []).forEach(([x, b, h, rx, ramp], n) => shroom(F, x, b, h, rx, ramp, n + 9));
      for (let k = 0; k < 30; k++) { const x = 20 + hash(k, 5, Y) * 170, y = Y + 92 + hash(k, 6, Y) * 28; F.p(x, y, rc(R.grass, 0.7, x | 0, 1)); F.p(x, y - 1, rc(R.grass, 0.9, x | 0, 2)); }
      roomLights[id].push({ x: 104, y: Y + 70, r: 150, c: LC.green, i: 0.18, f: 0 });
      const spots = [[40, Y + 118], [92, Y + 120], [134, Y + 116], [176, Y + 120]];
      roomNpcs[id].push({ s: SP.walkers[3 % SP.walkers.length], x: 92, y: Y + 120, spots, tgt: 2, wait: 80, ph: 11 });
    },
    library(r, g, Y, tier) {
      const id = 'library', cols = ['#99232a', '#3174eb', '#3f9a35', '#ebaf30', '#6a2bb0', '#c98c4f', '#1f7d47', '#5c6478', '#e4674f'];
      const shelf = (x0, x1, y0, y1, sd) => {
        S.rect(x0, y0, x1 - x0, y1 - y0, (i, j) => rc(R.woodD, 0.3 + (hash(i, j, sd) - 0.5) * 0.1, i, j));
        S.rect(x0, y0, 3, y1 - y0, (i) => rc(R.wood, 0.55 - (i - x0) * 0.1, i, 0)); S.rect(x1 - 3, y0, 3, y1 - y0, (i) => rc(R.wood, 0.4 - (i - x1 + 3) * 0.08, i, 0)); S.rect(x0 - 2, y0 - 3, x1 - x0 + 4, 3, (i, j) => rc(R.wood, j === y0 - 3 ? 0.75 : 0.5, i, j));
        for (let sy = y0 + 15; sy <= y1; sy += 15) {
          S.rect(x0 + 3, sy - 1, x1 - x0 - 6, 2, (i, j) => rc(R.wood, j === sy - 1 ? 0.65 : 0.4, i, j));
          let x = x0 + 3, k = 0;
          while (x < x1 - 5) { const w = 2 + (hash(x, sy, sd) * 2 | 0), h = 8 + (hash(x, sy, sd + 1) * 5 | 0), c = hex(cols[(hash(x, sy, sd + 2) * cols.length) | 0]); if (hash(x, sy, sd + 3) < 0.1) { x += 3; continue; }
            S.rect(x, sy - 1 - h, w, h, (i, j) => { const top = j < sy - 1 - h + 2 && (k % 3 === 0); return top ? R.gold[4] : (i === x ? c.map(v => Math.min(255, v + 50)) : i === x + w - 1 ? c.map(v => v * 0.6 | 0) : c); }); x += w; k++; }
        }
      };
      shelf(40, 80, Y + 12, Y + 88, 3); shelf(128, 168, Y + 12, Y + 88, 7);
      for (let y = Y + 20; y < Y + 88; y++) { S.p(84, y, R.wood[4]); S.p(90, y, R.wood[3]); if ((y - Y) % 8 === 0) S.rect(84, y, 7, 1, R.wood[5]); }
      S.rect(100, Y + 70, 8, 18, (i) => rc(R.wood, 0.55 - (i - 100) * 0.06, i, 0)); S.rect(92, Y + 64, 24, 6, (i, j) => rc(R.wood, j === Y + 64 ? 0.7 : 0.45, i, j));
      S.rect(94, Y + 60, 9, 5, (i, j) => rc(R.bone, 0.9 - (j - Y - 60) * 0.05, i, j)); S.rect(105, Y + 60, 9, 5, (i, j) => rc(R.bone, 0.8 - (j - Y - 60) * 0.05, i, j)); S.rect(103, Y + 60, 2, 5, R.wood[2]);
      for (let k = 0; k < 4; k++) { S.p(96 + k * 2, Y + 62, R.magic[4]); S.p(107 + k * 2, Y + 62, R.magic[4]); }
      roomLights[id].push({ x: 104, y: Y + 58, r: 70, c: LC.violet, i: 1.05, f: 0.06, pulse: 1 });
      const cand = [[70, Y + 26], [96, Y + 18], [116, Y + 30], [138, Y + 20], [60, Y + 44], [152, Y + 40]].concat(tier >= 1 ? [[80, Y + 12], [126, Y + 10]] : []);
      cand.forEach(([cx, cy], n) => { S.rect(cx, cy, 2, 5, (i) => rc(R.bone, i === cx ? 0.95 : 0.7, i, 0)); roomFlames[id].push({ x: cx + 1, y: cy - 1, sc: 0.5, s: 30 + n }); roomLights[id].push({ x: cx + 1, y: cy - 2, r: 30, c: LC.candle, i: 0.7, f: 0.25 }); });
      roomLights[id].push({ x: 104, y: Y + 80, r: 150, c: LC.warm, i: 0.25, f: 0 });
      F.rect(66, Y + 104, 76, 12, (i, j) => { const e = i < 68 || i > 139 || j < Y + 106 || j > Y + 113; return rc(R.red, e ? 0.62 : 0.4 + (((i + j) % 6) === 0 ? 0.12 : 0), i, j); });
      [[28, Y + 112], [176, Y + 114]].forEach(([bx, by], n) => { for (let k = 0; k < 4 + n; k++) F.rect(bx - k % 2, by - k * 3, 12 - (k % 3), 3, (i, j) => { const c = hex(cols[(k + n * 3) % cols.length]); return j === by - k * 3 ? c.map(v => Math.min(255, v + 40)) : c; }); });
      F.ellipse(164, Y + 96, 7, 7, (i, j, dx, dy, d) => d > 0.8 ? R.gold[3] : rc(dx * dx + dy > 0.2 && hash((i / 2) | 0, (j / 2) | 0, 5) < 0.5 ? R.grass : R.crystal, 0.6 - dy * 0.3 - dx * 0.2, i, j)); F.rect(163, Y + 103, 3, 6, R.wood[3]); F.rect(159, Y + 108, 11, 2, R.wood[4]);
      const spots = [[56, Y + 112], [104, Y + 118], [146, Y + 112], [120, Y + 100]];
      roomNpcs[id].push({ s: SP.walkers[5 % SP.walkers.length], x: 104, y: Y + 118, spots, tgt: 0, wait: 90, ph: 13 });
    },
    hoard(r, g, Y, tier) {
      const id = 'hoard', pile = (L, cx, cy, rx, ry, sd) => L.ellipse(cx, cy, rx, ry, (i, j, dx, dy, d) => dy > 0 ? null : rc(R.gold, 0.5 - dy * 0.32 - dx * 0.12 + (hash(i, j, sd) - 0.5) * 0.36 + (((i + j * 3) % 5) === 0 ? 0.16 : 0) + (d > 0.85 ? -0.12 : 0), i, j));
      pile(S, 104, Y + 92, 78, 32 + tier * 3, 4); pile(S, 50, Y + 92, 26, 16, 5); pile(S, 166, Y + 92, 24, 14, 6);
      const sc = (i, j, t) => rc(R.red, t + ((((i >> 1) + (j >> 1)) & 1) ? 0.06 : -0.04), i, j);
      for (let k = 0; k < 16; k++) { const a = k / 15, x = 142 + Math.sin(a * 3.6) * 22 + a * 10, y = Y + 74 + a * 14 - Math.cos(a * 3.6) * 6, rr = 6 - a * 4.5; S.ellipse(x, y, rr, rr * 0.8, (i, j, dx, dy) => sc(i, j, 0.45 - dy * 0.3)); }
      S.ellipse(116, Y + 68, 30, 13, (i, j, dx, dy, d) => dy > 0.45 ? rc(R.gold, 0.45 - (dy - 0.45) * 0.6 + ((j & 1) ? 0 : -0.08), i, j) : sc(i, j, 0.52 - dy * 0.38 - dx * 0.1));
      for (let x = 96; x < 142; x += 6) { const y = Y + 56 + Math.abs(x - 118) * 0.12; for (let k = 0; k < 4; k++) { S.p(x + k, y - (k < 2 ? k : 3 - k) - 1, R.bone[4 - (k & 1)]); } }
      for (let k = 0; k < 18; k++) { const t = k / 17, x = 120 + t * 26, y = Y + 58 - t * 14 + t * t * 18; S.line(116, Y + 62, x, y, R.red[t < 0.5 ? 2 : 1]); }
      S.line(116, Y + 62, 146, Y + 46, R.bone[3]); S.line(146, Y + 46, 146, Y + 64, R.bone[2]); S.line(116, Y + 62, 134, Y + 66, R.red[1]);
      S.ellipse(88, Y + 68, 12, 7, (i, j, dx, dy) => sc(i, j, 0.5 - dy * 0.35 - dx * 0.15));
      S.ellipse(74, Y + 70, 10, 6.5, (i, j, dx, dy) => sc(i, j, 0.55 - dy * 0.35 - dx * 0.1));
      S.ellipse(65, Y + 72, 6, 4, (i, j, dx, dy) => sc(i, j, 0.6 - dy * 0.35));
      S.p(61, Y + 71, R.red[0]); S.p(62, Y + 71, R.red[0]); S.line(70, Y + 75, 64, Y + 75, R.red[1]); S.p(66, Y + 76, R.bone[6]);
      S.line(71, Y + 67, 76, Y + 68, R.red[0]); S.line(70, Y + 66, 77, Y + 66, R.red[5]);
      S.line(78, Y + 65, 86, Y + 57, R.bone[5]); S.line(79, Y + 66, 87, Y + 58, R.bone[3]); S.line(75, Y + 65, 79, Y + 57, R.bone[4]);
      roomLights[id].push({ x: 104, y: Y + 78, r: 160, c: LC.gold, i: 0.75 + tier * 0.1, f: 0.03, pulse: 1 }, { x: 60, y: Y + 72, r: 26, c: LC.fire, i: 0.6, f: 0.35 });
      [[36, Y + 34], [172, Y + 30]].forEach(([tx, ty], n) => { S.rect(tx - 1, ty, 3, 8, R.metal[2]); roomFlames[id].push({ x: tx, y: ty - 1, sc: 1, s: 40 + n }); roomLights[id].push({ x: tx, y: ty - 4, r: 60, c: LC.fire, i: 0.8, f: 0.2 }); });
      box(F, 22, Y + 102, 26, 14, 6, R.wood, 9); F.rect(22, Y + 108, 26, 2, R.gold[3]); F.rect(33, Y + 106, 4, 5, R.gold[4]); pile(F, 35, Y + 103, 11, 5, 7);
      box(F, 160, Y + 106, 24, 12, 5, R.wood, 10); F.rect(160, Y + 111, 24, 2, R.gold[3]);
      pile(F, 104, Y + 120, 30, 9, 8); pile(F, 142, Y + 116, 12, 6, 9);
      F.rect(80, Y + 108, 5, 7, (i, j) => rc(R.gold, 0.8 - (i - 80) * 0.1, i, j)); F.rect(79, Y + 107, 7, 2, R.gold[5]); F.rect(81, Y + 115, 3, 2, R.gold[3]);
      F.rect(124, Y + 108, 9, 3, R.gold[4]); [124, 128, 132].forEach(x => F.p(x, Y + 107, R.gold[5])); F.p(128, Y + 109, hex('#e4674f'));
      if (tier >= 1) F.ellipse(60, Y + 116, 5, 5, (i, j, dx, dy) => rc(R.crystal, 0.7 - dy * 0.3 - dx * 0.2, i, j));
    },
    gate(r, g, Y) {
      const cx = 104;
      [64, 132].forEach(px => cyl(S, px, Y + 76, 12, 56, R.stone, [0.05, 0.95], 4));
      S.ellipse(cx, Y + 52, 32, 26, (i, j, dx, dy) => rc(R.bone, 0.55 - dx * 0.22 - dy * 0.28 + (vnoise(i / 4, j / 4, 8) - 0.5) * 0.3, i, j));
      S.ellipse(cx, Y + 74, 22, 10, (i, j, dx) => rc(R.bone, 0.42 - dx * 0.2, i, j));
      [-12, 12].forEach(ex => S.ellipse(cx + ex, Y + 56, 7, 6, (i, j, dx, dy, d) => d > 0.7 ? R.bone[1] : hex('#050807')));
      S.rect(cx - 2, Y + 64, 4, 5, hex('#0a0908'));
      for (let i = -16; i < 16; i += 4) S.rect(cx + i, Y + 76, 3, 6, (a, b) => rc(R.bone, b === Y + 76 ? 0.85 : 0.6, a, b));
      for (let k = 0; k < 22; k++) { S.p(cx + 6 + k * 0.5, Y + 32 + k, hex('#2b2420')); if (k > 8) S.p(cx + 7 + k * 0.5, Y + 32 + k, hex('#ff8a3d')); }
      S.ellipse(cx, Y + 98, 20, 14, hex('#030404')); S.rect(cx - 20, Y + 98, 40, 36, hex('#030404'));
      [130, 124, 119, 115, 112, 109].forEach((sy, n) => S.rect(cx - 18 + n * 2, Y + sy, 36 - n * 4, 1, rc(R.stoneG, 0.4 - n * 0.06, 0, n)));
      [[50, Y + 148], [158, Y + 148]].forEach(([bx, by], n) => { S.rect(bx - 1, by - 10, 3, 14, R.metal[2]); S.ellipse(bx, by - 11, 9, 4, (i, j, dx, dy) => rc(R.metal, 0.5 - dy * 0.3 - dx * 0.15, i, j)); roomFlames.gate.push({ x: bx, y: by - 13, sc: 1.6, s: 20 + n, ramp: R.cursed }); roomLights.gate.push({ x: bx, y: by - 18, r: 85, c: LC.green, i: 1.15, f: 0.2 }); });
      roomLights.gate.push({ x: cx - 12, y: Y + 56, r: 30, c: LC.green, i: 0.8, f: 0.1 }, { x: cx + 12, y: Y + 56, r: 30, c: LC.green, i: 0.8, f: 0.1 }, { x: cx, y: Y + 138, r: 150, c: LC.green, i: 0.2, f: 0 });
    }
  };
  function crystal(cx, by, n, seed) {
    for (let k = 0; k < n; k++) {
      const h = 6 + hash(k, seed, 1) * 10, w = 2 + hash(k, seed, 2) * 2, ox = (k - n / 2) * 3.2 + hash(k, seed, 3) * 2, lean = (hash(k, seed, 4) - 0.5) * 0.6;
      for (let j = 0; j < h; j++) { const ww = w * (j > h - 4 ? (h - j) / 4 : 1); for (let i = -ww; i <= ww; i++) { const x = cx + ox + i + lean * (h - j), y = by - j; S.p(x, y, rc(R.crystal, 0.45 + (i < 0 ? 0.25 : -0.1) + (j > h - 3 ? 0.3 : 0), x | 0, y | 0)); } }
    }
  }

  // ---------- estado animado ----------
  const lift = { y: 0, target: 0, wait: 0, stop: 0 }, cart = { x: 20, dir: 1, wob: 0 };
  const crows = [0, 1, 2].map(i => ({ a: i * 2.1, r: 30 + i * 8, sp: 0.012 + i * 0.004 }));
  let pulses = [];

  function init() { if (!built) build(); lift.y = lift.target = rooms[0].g.y1 - 6; }
  function setScroll(s) { scrollY = s; }

  function update() {
    tick++;
    if (shake > 0) { shake *= 0.86; if (shake < 0.3) shake = 0; }
    // produção (estoque por sala)
    ROOMS.filter(d => d.base).forEach(({ id }) => { const r = G.rooms[id]; if (r && r.dug) r.store = Math.min(Eco.cap(id), (r.store || 0) + Eco.rate(id) / 60); });
    G.crystals += Eco.crystalRate() / 60;
    // elevador
    const stops = rooms.filter(r => isDug(r) && !r.def.gate).map(r => r.g.y1 - 6);
    if (lift.wait > 0) lift.wait--; else { const d = lift.target - lift.y; if (Math.abs(d) < 0.6) { lift.y = lift.target; lift.wait = 70; lift.stop = (lift.stop + 1) % stops.length; lift.target = stops[lift.stop]; } else lift.y += Math.sign(d) * Math.min(1.2, 0.1 + Math.abs(d) * 0.04); }
    cart.x += cart.dir * 0.5; if (cart.x > 178) cart.dir = -1; if (cart.x < 56) cart.dir = 1;
    // NPCs com destino e ciclo de caminhada
    Object.values(roomNpcs).forEach(list => list.forEach(n => {
      if (n.spots) {
        if (n.wait > 0) { n.wait--; n.moving = false; return; }
        const [tx, ty] = n.spots[n.tgt], dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy);
        if (d < 1) { n.wait = 90 + Math.floor(hash(n.tgt, tick, n.ph) * 200); n.tgt = Math.floor(hash(tick, n.ph, 3) * n.spots.length); }
        else { n.x += dx / d * 0.35; n.y += dy / d * 0.35; n.moving = true; n.dir = dx < 0 ? -1 : 1; }
      }
    }));
    const forge = rooms.find(r => r.id === 'forge');
    if (isDug(forge) && tick % 48 === 40) { shakeLight = 6; for (let k = 0; k < 12; k++) parts.emit({ x: 124, y: forge.g.y0 + 88, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.8 - 0.4, g: 0.09, life: 16 + Math.random() * 16, col: Math.random() < 0.5 ? '#ffe98a' : '#ffa52e' }); }
    const mine = rooms.find(r => r.id === 'mine');
    if (isDug(mine) && tick % 44 === 30) for (let k = 0; k < 5; k++) parts.emit({ x: 26, y: mine.g.y0 + 72, vx: Math.random() * 1.2, vy: -Math.random() * 1.2, g: 0.1, life: 20, col: '#a8f5f5' });
    if (shakeLight > 0) shakeLight--;
    const dug = id => { const r = rooms.find(q => q.id === id); return r && isDug(r) ? r : null; }; let q;
    if ((q = dug('cellar')) && tick % 50 === 0) parts.emit({ x: 104, y: q.g.y0 + 84, vy: 0.5, g: 0.08, life: 12, col: '#ebaf30' });
    if ((q = dug('mint')) && tick % 40 === 22) for (let k = 0; k < 7; k++) parts.emit({ x: 104, y: q.g.y0 + 74, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.5, g: 0.1, life: 18, col: k & 1 ? '#ffe98f' : '#f6cf4a' });
    if ((q = dug('garden')) && tick % 6 === 0) parts.emit({ x: 44 + Math.random() * 120, y: q.g.y0 + 50 + Math.random() * 50, vx: (Math.random() - 0.5) * 0.2, vy: -0.2 - Math.random() * 0.2, life: 80, col: ['#a8f5f5', '#d6aeff', '#bff07d'][tick % 3] });
    if ((q = dug('library')) && tick % 10 === 0) parts.emit({ x: 100 + Math.random() * 8, y: q.g.y0 + 64, vx: (Math.random() - 0.5) * 0.4, vy: -0.3 - Math.random() * 0.3, life: 46, col: Math.random() < 0.5 ? '#d6aeff' : '#f5ebff' });
    if ((q = dug('hoard'))) { if (tick % 150 < 40 && tick % 7 === 0) parts.emit({ x: 61, y: q.g.y0 + 70, vx: -0.25 - Math.random() * 0.2, vy: -0.22, life: 55, col: '#6c6252' }); if (tick % 9 === 0) parts.emit({ x: 40 + Math.random() * 130, y: q.g.y0 + 72 + Math.random() * 18, life: 10, col: '#fffbe0' }); }
    const shrine = rooms.find(r => r.id === 'shrine');
    if (isDug(shrine) && tick % 9 === 0) { const a = Math.random() * 6.28; parts.emit({ x: 104 + Math.cos(a) * 20, y: shrine.g.y0 + 48 + Math.sin(a) * 28, vx: -Math.cos(a) * 0.3, vy: -Math.sin(a) * 0.3, life: 40, col: Math.random() < 0.5 ? '#d6aeff' : '#a8f5f5' }); }
    const alch = rooms.find(r => r.id === 'alchemy');
    if (isDug(alch) && tick % 10 === 0) parts.emit({ x: 96 + Math.random() * 16, y: alch.g.y0 + 96, vy: -0.4 - Math.random() * 0.3, life: 24, col: Math.random() < 0.5 ? '#7ae495' : '#d4ffe0' });
    // brasas do fogo do acampamento / chaminé
    if (tick % 8 === 0) surfFlames.forEach(f => parts.emit({ x: f.x + (Math.random() - 0.5) * 3, y: f.y - 6, vx: (Math.random() - 0.5) * 0.3, vy: -0.5 - Math.random() * 0.4, life: 30, col: '#ffa52e' }));
    // poeira no ar das salas
    if (tick % 5 === 0) { const r = rooms[Math.floor(Math.random() * rooms.length)]; if (isDug(r)) parts.emit({ x: r.g.x0 + 20 + Math.random() * 160, y: r.g.y0 + 20 + Math.random() * 80, vx: 0.08, vy: 0.04, life: 120, col: '#8a806b' }); }
    builders.forEach(b => { if (b.wait > 0) { b.wait--; return; } b.x += (b.dir || 1) * 0.3; if (b.x > b.max || b.x < b.min) { b.dir = -(b.dir || 1); b.wait = 80 + Math.random() * 120; } });
    crows.forEach(c => c.a += c.sp);
    parts.update();
    floaters.forEach(f => { f.t++; f.y -= f.t < 12 ? 1 : 0.3; }); for (let i = floaters.length - 1; i >= 0; i--) if (floaters[i].t > 70) floaters.splice(i, 1);
    pulses.forEach(p => p.t++); pulses = pulses.filter(p => p.t < 50);
  }
  let shakeLight = 0;

  function render(ctx, L, VH) {
    const sx = shake ? Math.round((Math.random() - 0.5) * shake) : 0;
    const oy = Math.round(scrollY);
    ctx.setTransform(1, 0, 0, 1, sx, 0);
    ctx.clearRect(-4, 0, W + 8, VH);
    ctx.drawImage(S.c, 0, oy, W, VH, 0, 0, W, VH);
    const on = (y, m = 40) => y - oy > -m && y - oy < VH + m;
    const drawNpc = n => {
      if (!on(n.y)) return;
      let x = n.x, frame = n.s[2];
      if (n.bar) x = lerp(n.bar[0], n.bar[1], (Math.sin(tick / 90) + 1) / 2);
      if (n.moving) frame = n.s[(tick >> 3) & 1];
      const bob = n.moving ? ((tick >> 3) & 1) : Math.round(Math.sin(tick / 14 + n.ph * 2) * 0.6);
      const fy = n.spots ? n.y - 16 : n.y;
      shadowCtx(ctx, x + 5, fy + 16 - oy, 5, 1);
      ctx.drawImage(n.dir < 0 ? frame.cvf : frame.cv, Math.round(x), Math.round(fy - oy - (n.moving ? bob : 0) + (n.moving ? 0 : bob)));
      if (n.smith) { // martelo: sobe devagar, desce rápido
        const t = tick % 48, ang = t < 30 ? -0.4 - (t / 30) * 1.9 : t < 40 ? -2.3 : -2.3 + Math.min(1, (t - 40) / 3) * 2.1;
        const hx = x + 10, hy = n.y - oy + 7; drawWeapon(ctx, 'icoHammer', hx, hy, ang);
      }
      if (n.miner) { const t = tick % 44, ang = t < 28 ? Math.PI + 0.3 + (t / 28) * 1.2 : Math.PI + 1.5 - Math.min(1, (t - 28) / 3) * 1.6; ctx.fillStyle = '#7c4c2b'; const ex = x + 2 + Math.cos(ang) * 6, ey = n.y - oy + 7 + Math.sin(ang) * 6; ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2); ctx.fillStyle = '#b9c1d2'; ctx.fillRect(Math.round(ex - 2), Math.round(ey - 1), 5, 1); ctx.fillStyle = '#7c4c2b'; for (let k = 0; k < 6; k++) ctx.fillRect(Math.round(x + 2 + Math.cos(ang) * k), Math.round(n.y - oy + 7 + Math.sin(ang) * k), 1, 1); }
    };
    const front = [];
    Object.keys(roomNpcs).forEach(id => roomNpcs[id].forEach(n => { const r = rooms.find(q => q.id === id); if (n.spots && n.y > r.g.y0 + 109) front.push(n); else drawNpc(n); }));
    // construtores na superfície
    builders.forEach(b => { const fr = SP.walkers[b.s % SP.walkers.length]; const img = b.wait > 0 ? fr[2] : fr[(tick >> 3) & 1]; ctx.drawImage((b.dir || 1) < 0 ? img.cvf : img.cv, Math.round(b.x), GROUND - 16 - oy); if (b.wait > 0 && (tick % 30) < 6) { ctx.fillStyle = '#ffe98a'; ctx.fillRect(Math.round(b.x) + 10, GROUND - 10 - oy, 1, 1); } });
    // elevador
    const ly = Math.round(lift.y - oy), sway = Math.round(Math.sin(tick / 40) * 0.6);
    ctx.fillStyle = '#6c6252'; ctx.fillRect(221, -20, 1, Math.max(0, ly + 20 - 10));
    ctx.fillStyle = '#5c3720'; ctx.fillRect(SH0 + 3 + sway, ly, SH1 - SH0 - 6, 3); ctx.fillStyle = '#a06637'; ctx.fillRect(SH0 + 3 + sway, ly, SH1 - SH0 - 6, 1);
    ctx.fillStyle = '#3e4455'; ctx.fillRect(SH0 + 4 + sway, ly - 10, 1, 10); ctx.fillRect(SH1 - 5 + sway, ly - 10, 1, 10); ctx.fillRect(SH0 + 4 + sway, ly - 10, SH1 - SH0 - 8, 1);
    ctx.drawImage(SP.chest.cv, 213 + sway, ly - 12);
    // carrinho da mina
    const mine = rooms.find(r => r.id === 'mine');
    if (isDug(mine) && on(mine.g.y0 + 112)) { const cx = Math.round(cart.x), cy = mine.g.y0 + 102 - oy; shadowCtx(ctx, cx + 8, cy + 16, 9, 1); ctx.fillStyle = '#262a36'; ctx.fillRect(cx, cy + 4, 18, 10); ctx.fillStyle = '#5c6478'; ctx.fillRect(cx + 1, cy + 5, 16, 1); ctx.fillStyle = '#3e4455'; ctx.fillRect(cx + 1, cy + 7, 16, 6); for (let k = 0; k < 6; k++) { ctx.fillStyle = k & 1 ? '#55d8e3' : '#f6cf4a'; ctx.fillRect(cx + 2 + k * 2.4, cy + 2 + (k % 2), 3, 3); } const wf = (tick >> 2) & 1; [cx + 2, cx + 12].forEach(wx => { ctx.fillStyle = '#111319'; ctx.fillRect(wx, cy + 13, 4, 4); ctx.fillStyle = '#5c6478'; ctx.fillRect(wx + (wf ? 1 : 2), cy + 14 + (wf ? 1 : 0), 1, 1); }); }
    ctx.drawImage(F.c, 0, oy, W, VH, 0, 0, W, VH);
    front.forEach(drawNpc);

    // ---------- luz ----------
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    L.clearGrad(y => { const wy = y + oy; if (wy < GROUND) return [0.5, 0.55, 0.85]; const k = clamp((wy - GROUND) / 120, 0, 1); return [lerp(0.42, 0.2, k), lerp(0.42, 0.19, k), lerp(0.58, 0.25, k)]; });
    L.add(200, 34 - oy, 170, LC.moon, 0.35);
    const addL = l => { if (!on(l.y, l.r)) return; let i = l.i * (1 + (l.f ? (Math.sin(tick * 0.23 + l.x) * 0.5 + Math.sin(tick * 0.61 + l.y) * 0.5) * l.f : 0)); if (l.pulse) i *= 0.85 + Math.sin(tick / 20) * 0.15; if (l.forge && shakeLight) i *= 1.35; L.add(l.x + sx, l.y - oy, l.r, l.c, i, l.sy || 1); };
    Object.values(roomLights).forEach(list => list.forEach(addL)); surfLights.forEach(addL);
    pulses.forEach(p => { const r = rooms.find(q => q.id === p.id); if (r) L.add(r.g.cx, r.g.y0 + 60 - oy, 140, LC.gold, (1 - p.t / 50) * 1.2); });
    L.add(221, lift.y - oy - 4, 26, LC.warm, 0.5);
    const src = ctx.getImageData(0, 0, W, VH); L.apply(src, src); ctx.putImageData(src, 0, 0);
    ctx.setTransform(1, 0, 0, 1, sx, 0);

    // ---------- emissivos ----------
    Object.values(roomFlames).forEach(list => list.forEach(f => { if (on(f.y)) flame(ctx, f.x, f.y - oy, tick, f.sc, f.ramp || R.fire, f.s); }));
    surfFlames.forEach(f => { if (on(f.y)) flame(ctx, f.x, f.y - oy, tick, f.sc, R.fire, f.s); });
    surfWins.forEach(([wx, wy], n) => { if (!on(wy)) return; ctx.fillStyle = (tick + n * 53) % 420 < 400 ? '#ffc043' : '#d4540c'; ctx.fillRect(wx, wy - oy, 4, 2); ctx.fillRect(wx, wy + 3 - oy, 4, 5); ctx.fillStyle = '#2a1606'; ctx.fillRect(wx + 1, wy - oy, 1, 8); });
    // estandartes ondulando (coluna a coluna)
    surfBanners.forEach(([bx, by, len], n) => { if (!on(by)) return; ctx.fillStyle = '#3a2216'; ctx.fillRect(bx - 1, by - 1 - oy, 11, 2); for (let i = 0; i < 9; i++) { const off = Math.round(Math.sin(tick / 9 - i * 0.6 + n) * (i / 9) * 1.5); for (let j = 0; j < len; j++) { if (j > len - 4 && Math.abs(i - 4) < j - (len - 4)) continue; const c = rc(R.red, 0.55 - i * 0.03 + (i === 0 ? 0.15 : 0) + (off > 0 ? 0.08 : -0.05), i, j); ctx.fillStyle = `rgb(${c})`; ctx.fillRect(bx + i, by + j + off - oy, 1, 1); } } ctx.fillStyle = '#f6cf4a'; ctx.fillRect(bx + 3, by + 5 - oy, 3, 3); });
    // corvos sobre as ruínas
    if (G.castle.stage <= 1 && on(80)) crows.forEach((c, k) => { const x = 120 + Math.cos(c.a) * c.r * 1.6, y = 70 + Math.sin(c.a * 1.3) * c.r * 0.4; ctx.drawImage(((tick >> 3) + k) & 1 ? SP.crow1.cv : SP.crow2.cv, Math.round(x), Math.round(y - oy)); });
    const shrine = rooms.find(r => r.id === 'shrine');
    if (isDug(shrine) && on(shrine.g.y0 + 48, 60)) {
      const Y = shrine.g.y0, lv = Eco.shrineLvl();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(40, '#7b3cc7'), 64, Y + 48 - oy - 40); ctx.restore();
      for (let k = 0; k < 140; k++) { const a = k * 0.32 + tick * 0.05, rr = (k / 140); const c = rc(lv >= 7 ? R.crystal : R.magic, 1 - rr * 0.7 + Math.sin(a * 3) * 0.1, k, tick >> 2); ctx.fillStyle = `rgb(${c})`; ctx.fillRect(Math.round(104 + Math.cos(a) * rr * 17), Math.round(Y + 48 + Math.sin(a) * rr * 23 - oy), 2, 2); }
      for (let ring = 0; ring < (lv >= 4 ? 2 : 1); ring++) for (let k = 0; k < 48; k++) { if ((k + (tick >> 3)) % 4 === 0) continue; const a = k / 48 * 6.283 + tick * (ring ? -0.015 : 0.01); ctx.fillStyle = k % 6 === 0 ? '#efffff' : '#55d8e3'; ctx.fillRect(Math.round(104 + Math.cos(a) * (56 - ring * 14)), Math.round(Y + 106 + Math.sin(a) * (10 - ring * 2.5) - oy), 2, 1); }
    }
    if (isDug(mine) && mine.crystals) mine.crystals.forEach(([cx, by], k) => { if ((tick + k * 17) % 60 < 4) { ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 1 + k % 3, by - 10 - (k % 4), 1, 3); ctx.fillRect(cx - 2 + k % 3, by - 9 - (k % 4), 3, 1); } });
    parts.draw(ctx, 0, oy);
    // bolhas de coleta
    rooms.forEach(r => {
      const s = G.rooms[r.id]; if (!r.def.base || !s.dug || !on(r.y)) return;
      if (s.store >= Math.max(5, Eco.cap(r.id) * 0.2)) { const full = s.store >= Eco.cap(r.id) - 1; const bx = r.g.cx - 5, by = r.y + 22 + Math.round(Math.sin(tick / 10) * 2) - oy; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(10, full ? '#ffe98f' : '#dba223'), bx - 6, by - 6); ctx.restore(); ctx.drawImage(SP.coin.cv, bx, by); ptext(ctx, fmt(s.store), bx + 12, by + 2, full ? '#fffbe0' : '#ffe98f'); }
    });
    pulses.forEach(p => { const r = rooms.find(q => q.id === p.id); if (!r) return; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, rr = p.t * 2.2; ctx.fillStyle = k % 2 ? '#ffe98f' : '#fffbe0'; if (p.t < 30) ctx.fillRect(Math.round(r.g.cx + Math.cos(a) * rr * 1.4), Math.round(r.g.y0 + 60 + Math.sin(a) * rr * 0.6 - oy), 2, 2); } });
    floaters.forEach(f => { const sc = f.big && f.t < 30 ? 2 : 1; ptext(ctx, f.txt, Math.round(f.x - ptextW(f.txt, sc) / 2), Math.round(f.y - oy), f.col || (f.t % 8 < 4 ? '#fffbe0' : '#f6cf4a'), '#140c10', sc); });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function roomAt(wx, wy) { return rooms.find(r => wx >= r.g.x0 && wx <= r.g.x1 && wy >= r.g.y0 && wy <= r.g.y1); }
  function collect(r) {
    const s = G.rooms[r.id]; if (!s || !s.dug || !r.def.base || s.store < 1) return 0;
    const v = Math.floor(s.store); s.store -= v; G.gold += v;
    floaters.push({ x: r.g.cx, y: r.y + 24, txt: '+' + fmt(v), t: 0 });
    for (let k = 0; k < 16; k++) parts.emit({ x: r.g.cx, y: r.y + 26, vx: (Math.random() - 0.5) * 2.6, vy: -Math.random() * 2.2 - 0.6, g: 0.12, life: 28, col: k & 1 ? '#f6cf4a' : '#fffbe0', sz: 2 });
    return v;
  }
  function upgradeFx(id, txt) { const r = rooms.find(q => q.id === id); if (!r) return; pulses.push({ id, t: 0 }); floaters.push({ x: r.g.cx, y: r.g.y0 + 50, txt, t: 0, big: 1, col: '#fffbe0' }); for (let k = 0; k < 30; k++) parts.emit({ x: r.g.cx + (Math.random() - 0.5) * 120, y: r.g.y1 - 10, vy: -0.8 - Math.random() * 1.4, life: 40, col: k % 3 ? '#f6cf4a' : '#fffbe0' }); }
  function digFx(id) {
    const r = rooms.find(q => q.id === id); shake = 7;
    for (let k = 0; k < 80; k++) parts.emit({ x: r.g.cx + (Math.random() - 0.5) * 150, y: r.g.y0 + 30 + Math.random() * 80, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, g: 0.14, life: 40 + Math.random() * 20, col: ['#58402c', '#443123', '#635e68', '#8a806b'][k % 4], sz: k % 3 ? 1 : 2 });
    buildRoom(r); upgradeFx(id, 'ESCAVADA!');
  }
  function castleFx(txt) { shake = 4; for (let k = 0; k < 60; k++) parts.emit({ x: 30 + Math.random() * 180, y: GROUND - Math.random() * 120, vy: -0.4 - Math.random(), life: 50, col: k % 2 ? '#f6cf4a' : '#fffbe0' }); floaters.push({ x: 120, y: GROUND - 70, txt, t: 0, big: 1, col: '#fffbe0' }); }
  function rebuildRoom(id) { const r = rooms.find(q => q.id === id); if (r) buildRoom(r); }

  return { W, WH, GROUND, rooms, init, update, render, setScroll, roomAt, collect, upgradeFx, digFx, castleFx, rebuildRoom, rebuildSurface: buildSurface, isDug };
})();
