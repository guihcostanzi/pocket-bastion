// =====================================================================
// Pocket Bastion — motor de pixel art: superfícies, rampas, dithering,
// luz dinâmica colorida e fonte bitmap.
// =====================================================================
'use strict';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

function hash(x, y, s = 1) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, s = 1) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s = 1) { return vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.15; }

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

// ---------- rampas de material (escuro -> claro) ----------
const R = {};
function defRamp(name, list) { R[name] = list.map(hex); }
defRamp('stone', ['#0e1017', '#1a1f2a', '#272e3b', '#36404f', '#4a5566', '#647283', '#8592a0', '#aab4bd']);
defRamp('stoneG', ['#0c1312', '#152220', '#1f302d', '#2b403b', '#3a544c', '#4f6c61', '#6a887a', '#8ca595']);
defRamp('floor', ['#0f1116', '#191c24', '#232832', '#2f3541', '#3e4552', '#525a67', '#6b7380']);
defRamp('moss', ['#141f14', '#1f3020', '#2d4527', '#3f5d2c', '#587a33', '#7a983e']);
defRamp('wood', ['#160d09', '#2a1810', '#422617', '#5c3720', '#7c4c2b', '#a06637', '#c4864a']);
defRamp('woodD', ['#0f0907', '#1d120c', '#2e1d13', '#40291a', '#563722']);
defRamp('earth', ['#0d0908', '#18110d', '#241a13', '#33251a', '#443123', '#58402c']);
defRamp('rock', ['#0f0e12', '#1b1a20', '#29272f', '#39363f', '#4c4852', '#635e68', '#7f7984']);
defRamp('gold', ['#3a2006', '#6e430c', '#a86d14', '#dba223', '#f6cf4a', '#ffe98f', '#fffbe0']);
defRamp('fire', ['#4a1206', '#8f2a08', '#d4540c', '#f58a1f', '#ffc043', '#ffe98a', '#fffbe8']);
defRamp('red', ['#1f070c', '#3f0e16', '#6a1620', '#99232a', '#c43c36', '#e4674f', '#f59a7a']);
defRamp('metal', ['#111319', '#262a36', '#3e4455', '#5c6478', '#8790a6', '#b9c1d2', '#eef2fb']);
defRamp('bone', ['#211b17', '#433a31', '#6c6252', '#9a907a', '#c4bca3', '#e6e0cc', '#fbf8ee']);
defRamp('crystal', ['#05202b', '#0a3f52', '#127085', '#21a7bd', '#55d8e3', '#a8f5f5', '#efffff']);
defRamp('magic', ['#150826', '#2c1152', '#4d1f8a', '#7b3cc7', '#a96ef0', '#d6aeff', '#f5ebff']);
defRamp('slime', ['#0b2210', '#164a1c', '#257a2a', '#45a83a', '#7bd04a', '#bff07d', '#effccf']);
defRamp('cursed', ['#071a10', '#0d3320', '#155433', '#1f7d47', '#36b061', '#7ae495', '#d4ffe0']);
defRamp('cloth', ['#0c0a12', '#17131f', '#231c2e', '#30273e', '#41354f', '#574762']);
defRamp('skin', ['#3a1c12', '#6b3722', '#9c5a38', '#c98557', '#e9b07e', '#fbd6ad']);
defRamp('sky', ['#06070f', '#0b0d1c', '#111529', '#191d38', '#232647', '#2f2f57', '#3e3863']);
defRamp('grass', ['#0d1a10', '#152a17', '#1f3d1f', '#2c5527', '#3d6e2f', '#56893a']);

// cor da rampa com dithering ordenado (t: 0..1)
function rc(ramp, t, x, y) {
  const n = ramp.length - 1;
  const f = clamp(t, 0, 1) * n;
  let i = Math.floor(f);
  if (f - i > bay(x, y)) i++;
  return ramp[clamp(i, 0, n)];
}

// ---------- superfície de pixels ----------
class Surf {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h;
    this.x = this.c.getContext('2d');
    this.img = this.x.createImageData(w, h); this.d = this.img.data;
  }
  p(x, y, c, a = 1) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return;
    const i = (y * this.w + x) * 4, d = this.d;
    if (a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
    else {
      const ia = d[i + 3] / 255;
      d[i] = d[i] * (1 - a) + c[0] * a; d[i + 1] = d[i + 1] * (1 - a) + c[1] * a; d[i + 2] = d[i + 2] * (1 - a) + c[2] * a;
      d[i + 3] = Math.max(d[i + 3], 255 * Math.max(a, ia));
    }
  }
  g(x, y) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
  // escurece (multiplica) um pixel existente
  dark(x, y, k) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] *= k; this.d[i + 1] *= k; this.d[i + 2] *= k; }
  rect(x, y, w, h, fn) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const c = typeof fn === 'function' ? fn(i, j, i - x, j - y) : fn; if (c) this.p(i, j, c); } }
  ellipse(cx, cy, rx, ry, fn) {
    for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const dx = (i + 0.5 - cx) / rx, dy = (j + 0.5 - cy) / ry, d = dx * dx + dy * dy;
        if (d <= 1) { const c = typeof fn === 'function' ? fn(i, j, dx, dy, d) : fn; if (c) this.p(i, j, c); }
      }
  }
  line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) { this.p(x0, y0, typeof c === 'function' ? c(x0, y0) : c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  blit(spr, x, y, flip = false) {
    for (let j = 0; j < spr.h; j++) for (let i = 0; i < spr.w; i++) {
      const c = spr.px[j * spr.w + (flip ? spr.w - 1 - i : i)];
      if (c) this.p(x + i, y + j, c);
    }
  }
  flush() { this.x.putImageData(this.img, 0, 0); return this; }
}

// ---------- sprites a partir de texto ----------
// pal: { char: '#hex' }  '.' e ' ' = transparente
function spr(pal, rows) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const px = new Array(w * h).fill(null);
  const P = {}; for (const k in pal) P[k] = hex(pal[k]);
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch !== '.' && ch !== ' ' && P[ch]) px[j * w + i] = P[ch]; } });
  const s = { w, h, px };
  s.cv = toCanvas(s, false); s.cvf = toCanvas(s, true); s.white = toCanvas(s, false, [255, 255, 255]);
  return s;
}
function toCanvas(s, flip, tint) {
  const c = document.createElement('canvas'); c.width = s.w; c.height = s.h;
  const x = c.getContext('2d'), im = x.createImageData(s.w, s.h);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const col = s.px[j * s.w + (flip ? s.w - 1 - i : i)];
    if (!col) continue; const k = (j * s.w + i) * 4, cc = tint || col;
    im.data[k] = cc[0]; im.data[k + 1] = cc[1]; im.data[k + 2] = cc[2]; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c;
}
// troca de paleta (personagens com cores alternativas)
function recolor(base, map) {
  const M = {}; for (const k in map) M[k] = hex(map[k]);
  const s = { w: base.w, h: base.h, px: base.px.map(c => { if (!c) return c; const key = '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); return M[key] || c; }) };
  s.cv = toCanvas(s, false); s.cvf = toCanvas(s, true); s.white = toCanvas(s, false, [255, 255, 255]);
  return s;
}

// ---------- luz dinâmica colorida ----------
class Lighting {
  constructor(w, h) { this.resize(w, h); }
  resize(w, h) { this.w = w; this.h = h; const n = w * h; this.r = new Float32Array(n); this.g = new Float32Array(n); this.b = new Float32Array(n); }
  clear(amb) { this.r.fill(amb[0]); this.g.fill(amb[1]); this.b.fill(amb[2]); }
  // gradiente vertical de ambiente
  clearGrad(fn) { const { w, h } = this; for (let y = 0; y < h; y++) { const a = fn(y); const o = y * w; for (let x = 0; x < w; x++) { this.r[o + x] = a[0]; this.g[o + x] = a[1]; this.b[o + x] = a[2]; } } }
  add(cx, cy, rad, col, inten = 1, sy = 1) {
    const { w, h } = this, x0 = Math.max(0, (cx - rad) | 0), x1 = Math.min(w - 1, (cx + rad) | 0);
    const ry = rad * sy, y0 = Math.max(0, (cy - ry) | 0), y1 = Math.min(h - 1, (cy + ry) | 0);
    const ir = 1 / rad, cr = col[0] * inten, cg = col[1] * inten, cb = col[2] * inten;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / sy; const o = y * w;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx; const d = Math.sqrt(dx * dx + dy * dy) * ir;
        if (d >= 1) continue; const f = (1 - d) * (1 - d);
        const i = o + x; this.r[i] += cr * f; this.g[i] += cg * f; this.b[i] += cb * f;
      }
    }
  }
  // aplica a luz numa ImageData (quantizada em faixas com dithering)
  apply(src, dst, steps = 7) {
    const s = src.data, d = dst.data, { w, h, r, g, b } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, k = i * 4, bb = bay(x, y);
      const lr = Math.min(1.7, Math.floor(r[i] * steps + bb) / steps);
      const lg = Math.min(1.7, Math.floor(g[i] * steps + bb) / steps);
      const lb = Math.min(1.7, Math.floor(b[i] * steps + bb) / steps);
      d[k] = s[k] * lr; d[k + 1] = s[k + 1] * lg; d[k + 2] = s[k + 2] * lb; d[k + 3] = 255;
    }
  }
}
const LC = { warm: [1.0, 0.72, 0.42], fire: [1.0, 0.55, 0.22], candle: [1.0, 0.78, 0.48], moon: [0.55, 0.65, 1.0], violet: [0.7, 0.4, 1.0], cyan: [0.35, 0.9, 1.0], green: [0.45, 1.0, 0.55], gold: [1, 0.85, 0.4], white: [1, 1, 1], red: [1, 0.3, 0.25] };

// ---------- glows pré-renderizados (halo dithered) ----------
const glowCache = {};
function glow(r, col) {
  const key = r + col; if (glowCache[key]) return glowCache[key];
  const c = document.createElement('canvas'); c.width = c.height = r * 2; const x = c.getContext('2d');
  const im = x.createImageData(r * 2, r * 2); const cc = hex(col);
  for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) {
    const d = Math.hypot(i + 0.5 - r, j + 0.5 - r) / r; if (d >= 1) continue;
    const a = (1 - d) * (1 - d); const q = Math.floor(a * 4 + bay(i, j)) / 4; if (q <= 0) continue;
    const k = (j * r * 2 + i) * 4; im.data[k] = cc[0]; im.data[k + 1] = cc[1]; im.data[k + 2] = cc[2]; im.data[k + 3] = q * 120;
  }
  x.putImageData(im, 0, 0); glowCache[key] = c; return c;
}

// ---------- fonte bitmap 3x5 (números de dano, rótulos curtos) ----------
const FONT = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100110001110', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  '+': '000010111010000', '-': '000000111000000', '!': '010010010000010', 'K': '101110100110101', 'x': '000101010101000',
  '/': '001001010100100', '.': '000000000000010', ' ': '000000000000000', 'S': '011100010001110', 'M': '101111111101101',
  'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'D': '110101101101110', 'E': '111100110100111', 'F': '111100110100100',
  'G': '011100101101011', 'H': '101101111101101', 'I': '111010010010111', 'J': '001001001101010', 'L': '100100100100111', 'N': '110101101101101',
  'O': '010101101101010', 'P': '110101110100100', 'Q': '010101101110011', 'R': '110101110101101', 'T': '111010010010010', 'U': '101101101101111',
  'V': '101101101101010', 'W': '101101111111101', 'X': '101101010101101', 'Y': '101101010010010', 'Z': '111001010100111', ',': '000000000010100', ':': '000010000010000', '?': '111001010000010'
};
const normTxt = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
function ptext(ctx, str, x, y, col, out = '#140c10', sc = 1) {
  str = normTxt(str); let cx = x | 0; y |= 0;
  for (const ch of str) {
    const g = FONT[ch] || FONT[' '];
    if (out) { ctx.fillStyle = out; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') ctx.fillRect(cx + i * sc - sc, y + j * sc - sc, sc * 3, sc * 3); }
    ctx.fillStyle = col; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') ctx.fillRect(cx + i * sc, y + j * sc, sc, sc);
    cx += 4 * sc;
  }
}
const ptextW = (str, sc = 1) => String(str).length * 4 * sc - sc;

// ---------- formas volumétricas (pseudo-3D) ----------
// barril/cilindro vertical: sombreado pelo ângulo da superfície
function cyl(S, x, y, w, h, ramp, bands, seed = 1) {
  const ry = Math.max(2, Math.round(w * 0.22));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const nx = (i + 0.5) / w * 2 - 1; const bulge = 1 - Math.abs(j / h * 2 - 1) * 0.12;
    if (Math.abs(nx) > bulge) continue;
    let t = 0.62 - nx * 0.38 - (1 - Math.sqrt(1 - Math.min(1, nx * nx))) * 0.35;
    if (j < 1) t += 0.15;
    if (bands && bands.some(b => Math.abs(j - b * h) < 1.2)) { S.p(x + i, y + ry + j, rc(R.metal, t * 0.9, x + i, y + j)); continue; }
    if (((i + seed) % 4) === 0) t -= 0.1;
    S.p(x + i, y + ry + j, rc(ramp, t, x + i, y + j));
  }
  // tampa elíptica
  S.ellipse(x + w / 2, y + ry, w / 2, ry, (i, j, dx, dy, d) => d > 0.7 ? rc(ramp, 0.75, i, j) : rc(ramp, 0.5 - dy * 0.15, i, j));
}
// caixa vista de 3/4: tampo + frente
function box(S, x, y, w, h, top, ramp, seed = 3, plank = true) {
  for (let j = 0; j < top; j++) for (let i = 0; i < w; i++) {
    let t = 0.78 - j / top * 0.12 + (hash(i >> 2, j, seed) - 0.5) * 0.08; if (plank && j % 4 === 3) t -= 0.18; if (j === 0) t += 0.12;
    S.p(x + i, y + j, rc(ramp, t, x + i, y + j));
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let t = 0.44 - j / h * 0.2 + (hash(i, j >> 1, seed + 1) - 0.5) * 0.06;
    if (plank && (i % 7 === 0)) t -= 0.14; if (j === 0) t -= 0.18; if (i === 0) t += 0.08; if (i === w - 1) t -= 0.12;
    S.p(x + i, y + top + j, rc(ramp, t, x + i, y + j));
  }
}
// sombra de contato (elipse translúcida)
function contactShadow(S, cx, cy, rx, ry, k = 0.55) { S.ellipse(cx, cy, rx, ry, (i, j, dx, dy, d) => { S.dark(i, j, lerp(k, 1, d)); return null; }); }
function shadowCtx(ctx, cx, cy, rx, ry, a = 0.45) {
  ctx.fillStyle = `rgba(4,3,8,${a})`;
  for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); ctx.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2, 1); }
}

// chama animada em pixels (emissiva)
function flame(ctx, cx, cy, t, sc = 1, ramp = R.fire, seed = 1) {
  const h = 7 * sc, w = 3 * sc;
  for (let j = 0; j < h; j++) {
    const k = j / h; const wob = Math.sin(t * 0.25 + j * 0.7 + seed) * (k * 1.3);
    const half = Math.max(0.5, w * Math.sin((1 - k) * Math.PI * 0.62 + 0.25) * (1 - k * 0.35));
    for (let i = -Math.ceil(half); i <= Math.ceil(half); i++) {
      const e = Math.abs(i) / half; if (e > 1) continue;
      const v = (1 - e) * 0.75 + (1 - k) * 0.35 + (hash(i, j + ((t >> 2) & 7), seed) - 0.5) * 0.25;
      const c = rc(ramp, clamp(v, 0.15, 1), i, j);
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(Math.round(cx + i + wob), Math.round(cy - j), 1, 1);
    }
  }
}

// partículas simples
class Particles {
  constructor() { this.a = []; }
  emit(o) { this.a.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 30, t: 0, col: '#fff', sz: 1, fade: true }, o)); }
  update() { this.a = this.a.filter(p => { p.t++; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.drag || 1; p.vy *= p.drag || 1; return p.t < p.life; }); }
  draw(ctx, ox = 0, oy = 0) {
    for (const p of this.a) {
      if (p.fade && p.t > p.life * 0.6 && ((p.t + (p.x | 0)) & 1)) continue;
      ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x - ox), Math.round(p.y - oy), p.sz, p.sz);
    }
  }
}
