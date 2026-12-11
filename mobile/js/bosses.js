// =====================================================================
// Chefes únicos (um por bioma, a cada 10 andares). Arte procedural com
// sombreamento por rampa + contorno, 2 quadros de animação, pontos
// emissivos (olhos, gemas, fendas) e a lista de poderes de cada um.
// =====================================================================
'use strict';
defRamp('royal', ['#140a1c', '#22102c', '#3b1d4a', '#5c2d70', '#7a4290', '#9a5fb0']);
defRamp('shroom', ['#2a0c2e', '#4a1550', '#6e2275', '#94329a', '#b84fbf', '#d97ddb']);
defRamp('demon', ['#2a0606', '#4a0c0a', '#6e1810', '#962618', '#c23e22', '#e8663a']);
defRamp('crimson', ['#2a0608', '#5e121b', '#99232a', '#c43c36', '#e4674f', '#f59a7a']);
defRamp('pale', ['#5a5466', '#8a8496', '#b4aec0', '#d8d2e2', '#efeaf5', '#ffffff']);

const BOSSART = (() => {
  const D = {};
  function sprOf(S) {
    const w = S.w, h = S.h, px = new Array(w * h).fill(null);
    for (let i = 0; i < w * h; i++) if (S.d[i * 4 + 3] > 0) px[i] = [S.d[i * 4], S.d[i * 4 + 1], S.d[i * 4 + 2]];
    const s = { w, h, px }; s.cv = toCanvas(s, false); s.cvf = toCanvas(s, true); s.white = toCanvas(s, false, [255, 255, 255]); return s;
  }
  function outline(S, col) {
    const w = S.w, h = S.h, a = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a[i] = S.d[i * 4 + 3] > 0 ? 1 : 0;
    const c = hex(col);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (a[y * w + x]) continue; if ((x > 0 && a[y * w + x - 1]) || (x < w - 1 && a[y * w + x + 1]) || (y > 0 && a[(y - 1) * w + x]) || (y < h - 1 && a[(y + 1) * w + x])) S.p(x, y, c); }
  }
  // primitivas com luz vinda de cima/esquerda
  const blob = (S, cx, cy, rx, ry, ramp, base = 0.5, k = 0.35) => S.ellipse(cx, cy, rx, ry, (i, j, dx, dy, d) => rc(ramp, base - dy * k * 0.8 - dx * k * 0.5 - d * d * 0.12 + (hash(i, j, 7) - 0.5) * 0.06, i, j));
  function poly(S, pts, fn) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi) inside = !inside; }
      if (inside) { const c = fn(x, y, (x - x0) / Math.max(1, x1 - x0), (y - y0) / Math.max(1, y1 - y0)); if (c) S.p(x, y, c); }
    }
  }
  function line(S, x0, y0, x1, y1, w, fn) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1;
    for (let k = 0; k <= n; k++) { const t = k / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t), ww = typeof w === 'function' ? w(t) : w; for (let j = -ww / 2; j < ww / 2; j++) for (let i = -ww / 2; i < ww / 2; i++) { const c = fn(x + i, y + j, t, (i + ww / 2) / Math.max(1, ww)); if (c) S.p(x + i, y + j, c); } }
  }
  const curve = (S, pts, w, fn) => { for (let k = 0; k < pts.length - 1; k++) line(S, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], typeof w === 'function' ? (t => w((k + t) / (pts.length - 1))) : w, (x, y, t, u) => fn(x, y, (k + t) / (pts.length - 1), u)); };
  const C = c => hex(c);
  function make(id, w, h, draw, meta) {
    const frames = [0, 1].map(f => { const S = new Surf(w, h); draw(S, f); outline(S, '#0b0807'); S.flush(); return sprOf(S); });
    D[id] = Object.assign({ f: frames, w, h }, meta);
  }

  // 1 — REI OSSUDO: rei esqueleto de manto real, cetro com gema verde
  make('moss', 40, 48, (S, f) => {
    poly(S, [[11, 17], [29, 17], [37 + f, 46], [3 - f, 46]], (x, y, u, v) => { if (y > 42 && hash(x >> 1, 3) < 0.4) return null; return rc(R.royal, 0.55 - u * 0.35 + (Math.sin(x * 0.9) * 0.08), x, y); });
    poly(S, [[15, 19], [25, 19], [29, 45], [11, 45]], (x, y) => rc(R.moss, 0.3 + hash(x, y) * 0.15, x, y));
    for (const lx of [16, 24]) line(S, lx, 36, lx, 46, 2, (x, y) => rc(R.bone, 0.75 - (x - lx) * 0.2, x, y));
    blob(S, 20, 35, 6, 3, R.bone, 0.6);
    line(S, 20, 18, 20, 34, 2, (x, y) => rc(R.bone, 0.7, x, y));
    for (let k = 0; k < 5; k++) S.ellipse(20, 22 + k * 3 + f * (k > 2 ? 1 : 0) * 0, 7 - k * 0.6, 2, (i, j, dx, dy, d) => d > 0.6 && dy > -0.2 ? rc(R.bone, 0.8 - dx * 0.3, i, j) : null);
    blob(S, 12, 20, 4, 3, R.gold, 0.55); blob(S, 28, 20, 4, 3, R.gold, 0.5);
    curve(S, [[11, 22], [8, 31], [10, 38]], 2, (x, y) => rc(R.bone, 0.7, x, y));
    curve(S, [[29, 22], [32, 29], [31, 33]], 2, (x, y) => rc(R.bone, 0.6, x, y));
    line(S, 32, 15, 32, 45, 2, (x, y, t, u) => rc(R.gold, 0.7 - u * 0.4, x, y));
    blob(S, 32, 12 + f, 3, 3, R.cursed, 0.7);
    blob(S, 20, 11 + f, 7, 7, R.bone, 0.62);
    S.rect(16, 16 + f, 9, 3, (x, y) => rc(R.bone, (x % 2 ? 0.5 : 0.75), x, y));
    S.ellipse(17, 11 + f, 2, 2, C('#0b0807')); S.ellipse(23, 11 + f, 2, 2, C('#0b0807')); S.p(20, 14 + f, C('#0b0807'));
    S.rect(13, 5 + f, 15, 2, (x, y) => rc(R.gold, 0.75 - (y - 5) * 0.3, x, y));
    for (const [sx, sh] of [[14, 3], [18, 4], [22, 4], [26, 3]]) for (let j = 0; j < sh; j++) for (let i = -1 + (j > 1 ? 1 : 0); i <= 1 - (j > 1 ? 1 : 0); i++) S.p(sx + i, 4 - j + f, rc(R.gold, 0.8, sx, j));
    S.p(18, 5 + f, C('#ff3b5f')); S.p(22, 5 + f, C('#33a8ff'));
  }, { glow: [[17, 11, 3, '#7affb0'], [23, 11, 3, '#7affb0'], [32, 12, 5, '#7affb0']], col: '#7affb0', eyesY: 1 });

  // 2 — CAPATAZ RACHADO: golem de rocha com fendas de magma, capacete e picareta
  make('mine', 48, 46, (S, f) => {
    line(S, 37, 44, 44, 5, 2, (x, y) => rc(R.wood, 0.55, x, y));
    curve(S, [[37, 3], [42, 2], [47, 7]], 3, (x, y, t) => rc(R.metal, 0.75 - t * 0.3, x, y));
    blob(S, 16, 40, 6, 6, R.rock, 0.45); blob(S, 32, 40, 6, 6, R.rock, 0.4);
    blob(S, 24, 26 + f, 16, 13, R.rock, 0.5, 0.45);
    for (let b = 0; b < 5; b++) { let x = 24, y = 27, a = b * 1.256 + 0.3; for (let k = 0; k < 13; k++) { S.p(x, y + f, rc(R.fire, 0.8 - k * 0.03, k, b)); if (k < 5) S.p(x + 1, y + f, rc(R.fire, 0.55, k, b)); a += (hash(k, b, 3) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * 0.8; } }
    blob(S, 10, 22, 4, 5, R.rock, 0.55); blob(S, 38, 22, 4, 5, R.rock, 0.4);
    blob(S, 7, 31 + f, 6, 7, R.rock, 0.5); blob(S, 41, 31 + f, 6, 7, R.rock, 0.42);
    blob(S, 24, 12, 7, 6, R.rock, 0.58);
    S.rect(19, 12, 11, 2, C('#1b1a20')); S.p(21, 13, C('#ffa52e')); S.p(22, 13, C('#ffc043')); S.p(26, 13, C('#ffc043')); S.p(27, 13, C('#ffa52e'));
    S.rect(20, 16, 9, 1, C('#1b1a20'));
    S.ellipse(24, 8, 8, 4, (i, j, dx, dy) => dy < 0.2 ? rc(R.gold, 0.7 - dy * 0.4 - dx * 0.2, i, j) : null);
    S.rect(15, 9, 18, 1, C('#a86d14'));
  }, { glow: [[24, 5, 4, '#fff2b0'], [22, 12, 2, '#ffa52e'], [26, 12, 2, '#ffa52e'], [24, 26, 8, '#ff8a3d']], col: '#ff8a3d', lamp: [24, 5] });

  // 3 — MÃE-ESPORO: cogumelo gigante com bocarra e três olhos
  make('fungus', 48, 46, (S, f) => {
    for (let k = 0; k < 6; k++) { const a = -0.3 + k * 0.72, ex = 24 + Math.cos(a) * 26 - 2, ey = 44; curve(S, [[24, 38], [24 + (ex - 24) * 0.5, 40 + hash(k, 1) * 3], [ex, ey]], t => 3 - t * 2, (x, y) => rc(R.shroom, 0.3, x, y)); }
    blob(S, 24, 32, 10, 12, R.bone, 0.45, 0.4);
    for (let k = -2; k <= 2; k++) line(S, 24 + k * 3, 22, 24 + k * 4, 42, 1, (x, y) => rc(R.bone, 0.3, x, y));
    S.ellipse(24, 33, 6, 3 + f, C('#14060f'));
    for (let i = -5; i <= 5; i += 2) { S.p(24 + i, 31 - f, C('#f1ecdc')); S.p(24 + i, 35 + f, C('#f1ecdc')); }
    S.ellipse(24, 15 + f, 22 + f, 11 - f, (i, j, dx, dy, d) => rc(R.shroom, 0.6 - dy * 0.35 - dx * 0.2 + (d > 0.9 ? -0.2 : 0), i, j));
    S.ellipse(24, 20 + f, 20, 4, (i, j, dx, dy) => dy > 0 ? rc(R.shroom, 0.15 + ((i % 3) ? 0.1 : 0), i, j) : null);
    for (const [sx, sy, r] of [[14, 10, 3], [27, 7, 2.5], [35, 13, 2.5], [21, 15, 2], [9, 16, 1.5], [31, 18, 1.5]]) S.ellipse(sx, sy + f, r, r * 0.8, (i, j, dx, dy) => rc(R.bone, 0.85 - dy * 0.2, i, j));
  }, { glow: [[19, 27, 3, '#c6ff6a'], [24, 26, 3, '#c6ff6a'], [29, 27, 3, '#c6ff6a']], col: '#c6ff6a', dots: [[19, 27], [24, 26], [29, 27]] });

  // 4 — RAINHA GÉLIDA: rainha flutuante, coroa de cristais, vestido que vira estilhaços
  make('ice', 38, 50, (S, f) => {
    poly(S, [[13, 21], [25, 21], [35, 47], [3, 47]], (x, y, u, v) => { if (y > 41 && (hash(x, 9 + f) < 0.45 || (x + f) % 4 === 0)) return null; return rc(R.iceS, 0.75 - u * 0.4 + v * 0.1 + (x % 5 === 0 ? 0.08 : 0), x, y); });
    for (let k = 0; k < 5; k++) { const x = 6 + k * 6 + f, y = 46 + (k % 2) * 2; S.p(x, y, rc(R.crystal, 0.8, x, y)); S.p(x, y + 1, rc(R.crystal, 0.6, x, y)); }
    blob(S, 19, 19, 5, 5, R.crystal, 0.75);
    line(S, 14, 17, 9, 27, 2, (x, y) => rc(R.pale, 0.7, x, y));
    line(S, 24, 17, 30, 25, 2, (x, y) => rc(R.pale, 0.6, x, y));
    line(S, 31, 9, 31, 40, 1, (x, y) => rc(R.crystal, 0.7, x, y));
    for (let a = 0; a < 6; a++) line(S, 31, 6, 31 + Math.cos(a * 1.047) * 3, 6 + Math.sin(a * 1.047) * 3, 1, (x, y) => rc(R.crystal, 0.95, x, y));
    S.ellipse(15, 13, 2, 7, (i, j) => rc(R.pale, 0.85, i, j)); S.ellipse(23, 13, 2, 7, (i, j) => rc(R.pale, 0.7, i, j));
    blob(S, 19, 10, 4, 5, R.pale, 0.75);
    for (const [sx, sh] of [[15, 4], [17, 6], [19, 8], [21, 6], [23, 4]]) for (let j = 0; j < sh; j++) S.p(sx, 5 - j, rc(R.crystal, 0.6 + j / sh * 0.4, sx, j));
  }, { glow: [[18, 10, 2, '#8ff2ff'], [21, 10, 2, '#8ff2ff'], [31, 6, 5, '#a8f5f5']], col: '#8ff2ff', float: 1 });

  // 5 — HIDRA AFOGADA: três pescoços saindo de um poço
  make('sunken', 52, 46, (S, f) => {
    S.ellipse(26, 40, 25, 6, (i, j, dx, dy, d) => rc(R.crystal, d > 0.85 ? 0.75 : 0.2 + (Math.sin(i * 0.7 + j) > 0.8 ? 0.25 : 0), i, j));
    const heads = [[9 - f, 13], [26, 6 + f], [43 + f, 13]];
    [[15, 39], [26, 38], [37, 39]].forEach(([bx, by], n) => {
      const [hx, hy] = heads[n], mx = (bx + hx) / 2 + (n - 1) * -6, my = (by + hy) / 2 + 4;
      curve(S, [[bx, by], [mx, my], [hx, hy + 4]], t => 6 - t * 2.5, (x, y, t, u) => rc(R.sunkS, 0.75 - u * 0.5 + (u > 0.65 ? 0.25 : 0), x, y));
      const dir = n === 0 ? -1 : n === 2 ? 1 : 0;
      poly(S, [[hx - 3 - dir * 2, hy - 5], [hx + 3 - dir * 2, hy - 5], [hx - dir * 4, hy - 9]], (x, y) => rc(R.crystal, 0.55, x, y));
      blob(S, hx + dir * 2, hy, 7, 4.5, R.sunkS, 0.8);
      S.ellipse(hx + dir * 5, hy + 3, 4, 2, (i, j, dx, dy) => rc(R.sunkS, 0.55 - dy * 0.3, i, j));
      S.rect(hx - 3 + dir * 3, hy + 2, 7, 1, C('#0b0807'));
      for (let i = -2; i <= 3; i += 2) S.p(hx + i + dir * 3, hy + 3, C('#efffff'));
      S.p(hx - 2 + dir * 2, hy - 1, C('#4dffd2')); S.p(hx + 2 + dir * 2, hy - 1, C('#4dffd2'));
    });
  }, { glow: [[7, 12, 3, '#4dffd2'], [26, 5, 3, '#4dffd2'], [45, 12, 3, '#4dffd2']], col: '#4dffd2', heads: [[9, 13], [26, 6], [43, 13]], still: 1 });

  // 6 — FERREIRO INFERNAL: demônio de avental, barba de fogo e malho rúnico
  make('lava', 46, 48, (S, f) => {
    line(S, 38, 34, 43, 12, 2, (x, y) => rc(R.wood, 0.5, x, y));
    S.rect(37, 4, 9, 9, (x, y) => rc(R.metal, 0.7 - (x - 37) / 9 * 0.4 - (y - 4) / 9 * 0.2, x, y)); S.rect(40, 7, 3, 3, (x, y) => rc(R.fire, 0.7, x, y));
    blob(S, 16, 42, 4, 6, R.basalt, 0.4); blob(S, 30, 42, 4, 6, R.basalt, 0.35);
    blob(S, 23, 24 + f, 11, 9, R.demon, 0.6);
    poly(S, [[15, 28], [31, 28], [33, 44], [13, 44]], (x, y, u) => rc(R.wood, 0.3 - u * 0.15, x, y));
    S.rect(15, 33, 18, 1, C('#5c6478'));
    blob(S, 10, 26, 5, 7, R.demon, 0.6); blob(S, 36, 26, 5, 7, R.demon, 0.45);
    S.rect(7, 30, 7, 2, (x) => rc(R.metal, 0.6, x, 0)); S.rect(33, 30, 7, 2, (x) => rc(R.metal, 0.5, x, 0));
    blob(S, 23, 10, 6, 6, R.demon, 0.6);
    curve(S, [[18, 6], [15, 2], [12, 0]], t => 3 - t * 2, (x, y) => rc(R.bone, 0.7, x, y));
    curve(S, [[28, 6], [31, 2], [34, 0]], t => 3 - t * 2, (x, y) => rc(R.bone, 0.55, x, y));
    for (let k = 0; k < 7; k++) { const x = 19 + k, len = 4 + Math.round(hash(k, f, 5) * 4); for (let j = 0; j < len; j++) S.p(x, 15 + j, rc(R.fire, 0.95 - j / len * 0.6, x, j)); }
  }, { glow: [[21, 9, 2, '#ffd23a'], [25, 9, 2, '#ffd23a'], [22, 17, 6, '#ff8a3d'], [41, 8, 4, '#ffc043']], col: '#ff8a3d' });

  // 7 — CONDE SANGUÍNEO: vampiro de colarinho alto e capa como asas
  make('blood', 42, 50, (S, f) => {
    poly(S, [[21, 14], [41, 19 - f], [38, 44], [30, 39], [21, 48], [12, 39], [4, 44], [1, 19 - f]], (x, y, u) => rc(R.bloodS, 0.45 - Math.abs(u - 0.5) * 0.3 + (x % 4 === 0 ? -0.08 : 0), x, y));
    poly(S, [[21, 17], [36, 22 - f], [33, 40], [21, 44], [9, 40], [6, 22 - f]], (x, y, u) => rc(R.crimson, 0.45 - Math.abs(u - 0.5) * 0.4, x, y));
    poly(S, [[17, 18], [25, 18], [27, 44], [15, 44]], (x, y, u) => rc(R.eclS, 0.5 - u * 0.3, x, y));
    S.rect(20, 19, 3, 7, (x, y) => rc(R.bone, 0.85 - (x - 20) * 0.1, x, y)); S.p(21, 27, C('#f6cf4a')); S.p(21, 28, C('#a86d14'));
    poly(S, [[13, 4], [18, 12], [17, 16], [12, 12]], (x, y) => rc(R.crimson, 0.55, x, y)); poly(S, [[29, 4], [24, 12], [25, 16], [30, 12]], (x, y) => rc(R.crimson, 0.35, x, y));
    blob(S, 21, 10, 4, 5, R.pale, 0.65);
    S.ellipse(21, 6, 5, 3, (i, j, dx, dy) => dy < 0.3 ? rc(R.eclS, 0.4, i, j) : null); S.p(21, 8, rc(R.eclS, 0.4, 0, 0));
    S.p(20, 14, C('#ffffff')); S.p(22, 14, C('#ffffff'));
  }, { glow: [[19, 10, 2, '#ff3b3b'], [23, 10, 2, '#ff3b3b']], col: '#ff3b3b' });

  // 8 — COLOSSO DE ENGRENAGENS: autômato de latão, engrenagem no peito, olho-lente
  make('clock', 48, 48, (S, f) => {
    for (const px of [16, 32]) line(S, px, 2, px, 14, 3, (x, y) => rc(R.metal, 0.55 - (x - px) * 0.1, x, y));
    S.rect(14, 36, 6, 11, (x, y) => rc(R.metal, 0.6 - (x - 14) * 0.08, x, y)); S.rect(28, 36, 6, 11, (x, y) => rc(R.metal, 0.5 - (x - 28) * 0.08, x, y));
    blob(S, 17, 37, 4, 2, R.brass, 0.6); blob(S, 31, 37, 4, 2, R.brass, 0.5);
    S.ellipse(24, 26, 15, 11, (i, j, dx, dy, d) => rc(R.brass, 0.62 - dy * 0.3 - dx * 0.2 - (d > 0.92 ? 0.25 : 0), i, j));
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; S.p(24 + Math.cos(a) * 12, 26 + Math.sin(a) * 8, C('#f6cf4a')); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + f * 0.31; line(S, 24 + Math.cos(a) * 5, 26 + Math.sin(a) * 5, 24 + Math.cos(a) * 7.5, 26 + Math.sin(a) * 7.5, 2, (x, y) => rc(R.metal, 0.75, x, y)); }
    S.ellipse(24, 26, 5, 5, (i, j, dx, dy, d) => rc(R.metal, d < 0.4 ? 0.3 : 0.6 - dy * 0.3, i, j));
    for (const [gx, s] of [[9, 1], [39, -1]]) { S.ellipse(gx, 20, 4, 4, (i, j, dx, dy) => rc(R.brass, 0.6 - dy * 0.3, i, j)); line(S, gx, 22, gx - s * 3, 33, 3, (x, y) => rc(R.metal, 0.55, x, y)); line(S, gx - s * 3, 33, gx - s * 5, 38, 2, (x, y) => rc(R.metal, 0.7, x, y)); line(S, gx - s * 3, 33, gx - s * 1, 38, 2, (x, y) => rc(R.metal, 0.5, x, y)); }
    S.ellipse(24, 10, 7, 6, (i, j, dx, dy) => rc(R.brass, 0.65 - dy * 0.35 - dx * 0.2, i, j));
    S.rect(18, 10, 13, 2, C('#0b0807'));
    S.ellipse(24, 11, 2, 2, (i, j) => rc(R.crystal, 0.85, i, j));
  }, { glow: [[24, 11, 4, '#4deeea'], [24, 26, 3, '#4deeea']], col: '#4deeea' });

  // 9 — ARAUTO DO ABISMO: olho gigante encapuzado, auréola e tentáculos
  make('void', 46, 48, (S, f) => {
    for (let k = 0; k < 5; k++) { const bx = 12 + k * 5.5; const pts = []; for (let j = 0; j <= 4; j++) pts.push([bx + Math.sin(j * 1.3 + k + f * 1.5) * 2.5, 34 + j * 3.2]); curve(S, pts, t => 3 - t * 2, (x, y) => rc(R.magic, 0.45, x, y)); }
    poly(S, [[23, 3], [38, 12], [41, 37], [5, 37], [8, 12]], (x, y, u, v) => rc(R.voidS, 0.6 - Math.abs(u - 0.5) * 0.5 + v * 0.1, x, y));
    S.ellipse(23, 20, 11, 13, C('#050208'));
    S.ellipse(23, 20, 8, 6, (i, j, dx, dy, d) => rc(R.pale, 0.85 - d * 0.5 - dy * 0.15, i, j));
    S.ellipse(23 + f, 20, 4, 4, (i, j, dx, dy, d) => rc(R.magic, 0.85 - d * 0.6, i, j));
    S.rect(23 + f, 17, 1, 6, C('#05030a'));
  }, { glow: [[23, 20, 6, '#d6aeff']], col: '#d6aeff', halo: [23, 2, 13, 3], float: 1 });

  // 10 — O ECLIPSE: sol negro com coroa de raios e máscara dourada
  make('eclipse', 52, 52, (S, f) => {
    poly(S, [[14, 30], [38, 30], [34, 51], [26, 46], [18, 51]], (x, y, u) => { if (y > 46 && hash(x, y) < 0.4) return null; return rc(R.eclS, 0.3 - Math.abs(u - 0.5) * 0.3, x, y); });
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + (f ? 0.2 : 0), len = (k % 2 ? 23 : 26) - (f && k % 2 ? 2 : 0); line(S, 26 + Math.cos(a) * 15, 24 + Math.sin(a) * 15, 26 + Math.cos(a) * len, 24 + Math.sin(a) * len, t => 2.5 - t * 1.8, (x, y, t) => rc(R.gold, 0.95 - t * 0.5, x, y)); }
    S.ellipse(26, 24, 16, 16, (i, j, dx, dy, d) => d > 0.9 ? rc(R.gold, 0.9 - dy * 0.3, i, j) : C('#050407'));
    S.ellipse(26, 26, 7, 9, (i, j, dx, dy, d) => rc(R.gold, 0.55 - dy * 0.25 - dx * 0.2 - d * 0.15, i, j));
    S.rect(21, 24, 4, 1, C('#0b0807')); S.rect(28, 24, 4, 1, C('#0b0807'));
    line(S, 29, 18, 27, 33, 1, () => C('#3a2a1a'));
    for (const [hx, s] of [[6, 1], [46, -1]]) { S.ellipse(hx, 38 + f, 5, 4, (i, j, dx, dy) => rc(R.gold, 0.5 - dy * 0.3 - dx * 0.15 * s, i, j)); S.rect(hx - 3, 41 + f, 6, 2, (x) => rc(R.eclS, 0.4, x, 0)); }
  }, { glow: [[23, 24, 2, '#fff2b0'], [30, 24, 2, '#fff2b0'], [26, 24, 18, '#ffc043']], col: '#ffd23a', float: 1 });
  return D;
})();

// poderes: lista de padrões que o chefe alterna (executados em dungeon.js)
const BOSS_KIT = {
  moss: { hp: 1, sp: 0.26, pats: ['summon:skel:3', 'slam', 'radial:10:bone'] },
  mine: { hp: 1.1, sp: 0.22, pats: ['charge', 'rain:5:rock', 'slam', 'charge'] },
  fungus: { hp: 1.15, sp: 0.15, pats: ['pools:poison:3', 'radial:12:spore', 'summon:slime:3'] },
  ice: { hp: 1, sp: 0.3, pats: ['spiral:ice', 'rain:6:ice', 'blink', 'pools:ice:2'] },
  sunken: { hp: 1.25, sp: 0, pats: ['beams:3', 'radial:14:water', 'summon:slime:2', 'beams:3'] },
  lava: { hp: 1.15, sp: 0.24, pats: ['slam:fire', 'charge', 'radial:12:fire', 'rain:4:meteor'] },
  blood: { hp: 1.05, sp: 0.3, pats: ['blink', 'summon:bat:4', 'drain', 'radial:16:blood'] },
  clock: { hp: 1.3, sp: 0.18, pats: ['sweep', 'rain:6:bomb', 'charge', 'radial:10:bolt'] },
  void: { hp: 1.2, sp: 0.25, pats: ['blink', 'spiral:void', 'homing:5', 'summon:wisp:3'] },
  eclipse: { hp: 1.4, sp: 0.22, pats: ['spiral:sun', 'sweep', 'rain:7:meteor', 'homing:6', 'summon:brute:1', 'radial:20:sun'] }
};
const PROJ_COL = { bone: '#f1ecdc', spore: '#c6ff6a', ice: '#a8f5f5', water: '#4dffd2', fire: '#ffa52e', blood: '#ff3b3b', bolt: '#4deeea', void: '#d6aeff', sun: '#ffd23a', arrow: '#e6dcef', orb: '#bff07d' };
