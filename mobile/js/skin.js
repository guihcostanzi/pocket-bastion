// =====================================================================
// PELES IRREGULARES — cada moldura, botão e anel de habilidade ganha um
// contorno de pixel gerado no tamanho exato dele: tijolos de castelo,
// pedra lascada, raízes que escapam pelas bordas e tufos de musgo.
// Aplicado num ::before (var --skin) atrás do conteúdo; 1 px de arte = 2 px.
// =====================================================================
'use strict';

const Skin = (() => {
  const A = 2, cache = new Map(), OUT = '#0b0807';
  const mul = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const BTN = {
    gold: { ramp: R.gold, t0: 0.78, t1: 0.42 },
    g: { ramp: R.cursed, t0: 0.76, t1: 0.42 },
    v: { ramp: R.magic, t0: 0.72, t1: 0.38 },
    r: { ramp: R.red, t0: 0.78, t1: 0.42 },
    dk: { ramp: R.cloth, t0: 0.85, t1: 0.35 },
    tab: { ramp: R.wood, t0: 0.6, t1: 0.28 }
  };
  // cor qualquer (#hex ou rgb()) -> rampa de 7 tons, do quase preto ao claro
  function parseCol(c) { c = String(c || '').trim(); if (c[0] === '#') { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return hex(c.slice(0, 7)); } const m = c.match(/(\d+)\D+(\d+)\D+(\d+)/); return m ? [+m[1], +m[2], +m[3]] : null; }
  function rampOf(col) { return [0.18, 0.32, 0.5, 0.72, 0.9, 1, 1.25].map(k => col.map(v => Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)))); }
  // ---------- contorno em degraus (como alvenaria) ----------
  function edges(n, rough, rnd) { const e = new Int8Array(n); let i = 0; while (i < n) { const len = 3 + Math.floor(rnd() * 7), v = rnd() < 0.55 ? 0 : 1 + Math.floor(rnd() * rough); for (let k = 0; k < len && i < n; k++, i++) e[i] = v; } return e; }
  function shape(bw, bh, rough, chamf, rnd) {
    const L = edges(bh, rough, rnd), Rr = edges(bh, rough, rnd), T = edges(bw, rough, rnd), B = edges(bw, rough, rnd);
    const ch = [chamf + Math.floor(rnd() * 2), chamf + Math.floor(rnd() * 2), chamf + Math.floor(rnd() * 2), chamf + Math.floor(rnd() * 2)];
    const inside = (x, y) => {
      if (x < 0 || y < 0 || x >= bw || y >= bh) return false;
      if (x < L[y] || x >= bw - Rr[y] || y < T[x] || y >= bh - B[x]) return false;
      const cx = Math.min(x, bw - 1 - x), cy = Math.min(y, bh - 1 - y), c = ch[(x < bw / 2 ? 0 : 1) + (y < bh / 2 ? 0 : 2)];
      return cx + cy >= c;
    };
    const dist = (x, y, m) => { for (let d = 0; d < m; d++) if (!inside(x - d - 1, y) || !inside(x + d + 1, y) || !inside(x, y - d - 1) || !inside(x, y + d + 1)) return d; return m; };
    return { inside, dist };
  }
  function surf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data; const p = (i, j, col, a = 255) => { i |= 0; j |= 0; if (i < 0 || j < 0 || i >= w || j >= h || !col) return; const k = (j * w + i) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = a; }; const g = (i, j) => { if (i < 0 || j < 0 || i >= w || j >= h) return 0; return d[(j * w + i) * 4 + 3]; }; return { c, x, im, p, g, done: () => { x.putImageData(im, 0, 0); return c; } }; }
  const OC = hex(OUT);
  // ---------- enfeites que escapam das bordas ----------
  function outlineAll(S, w, h, col = OC) { const add = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!S.g(i, j) && (S.g(i - 1, j) > 200 || S.g(i + 1, j) > 200 || S.g(i, j - 1) > 200 || S.g(i, j + 1) > 200)) add.push(i, j); for (let k = 0; k < add.length; k += 2) S.p(add[k], add[k + 1], col); }
  function root(S, x, y, ang, len, rnd, w0 = 2) {
    let w = w0; const pts = [];
    for (let k = 0; k < len; k++) {
      if (k > len * 0.6) w = 1;
      for (let q = 0; q < w; q++) { const ox = Math.round(-Math.sin(ang) * q), oy = Math.round(Math.cos(ang) * q); pts.push([x + ox, y + oy, q]); }
      x += Math.cos(ang); y += Math.sin(ang); ang += (rnd() - 0.5) * 0.5;
      if (rnd() < 0.08 && k > 3) { let bx = x, by = y, ba = ang + (rnd() < 0.5 ? 1 : -1) * (0.8 + rnd() * 0.6); for (let m = 0; m < 3 + rnd() * 4; m++) { pts.push([bx, by, 1]); bx += Math.cos(ba); by += Math.sin(ba); ba += (rnd() - 0.5) * 0.6; } }
      if (rnd() < 0.07) pts.push([x + (rnd() < 0.5 ? -1 : 1), y - 1, 'leaf']);
    }
    pts.forEach(([px, py, q]) => { if (q === 'leaf') { S.p(px, py, rc(R.slime, 0.55, px, py)); S.p(px + 1, py, rc(R.slime, 0.35, px, py)); } else S.p(px, py, rc(R.wood, q ? 0.32 : 0.6 + (Math.round(px + py) % 3 === 0 ? -0.12 : 0), px | 0, py | 0)); });
  }
  function chunk(S, x, y, w, h, rnd, ramp = R.stone) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && rnd() < 0.7) continue; let t = 0.52 + (j === 0 ? 0.22 : j === h - 1 ? -0.2 : 0) + (i === 0 ? 0.08 : i === w - 1 ? -0.1 : 0) + (hash(x + i, y + j, 3) - 0.5) * 0.12; S.p(x + i, y + j, rc(ramp, t, x + i, y + j)); } }
  function moss(S, x, y, w, rnd) { for (let i = 0; i < w; i++) { const hh = 1 + Math.floor(rnd() * 2 + (i > 0 && i < w - 1 ? 1 : 0)); for (let j = 0; j < hh; j++) S.p(x + i, y - j, rc(R.moss, 0.45 + j * 0.25, x + i, j)); if (rnd() < 0.3) { const dl = 1 + Math.floor(rnd() * 4); for (let j = 1; j <= dl; j++) S.p(x + i, y + j, rc(R.moss, 0.5 - j * 0.08, x + i, j)); } } }

  // ---------- painéis: aro de tijolos + madeira, raízes, musgo ----------
  function panel(bw, bh, seed, o) {
    const O = o.O, w = bw + O * 2, h = bh + O * 2, rnd = mul(seed * 7919 + 13), S = surf(w, h), sh = shape(bw, bh, o.rough, o.chamf, rnd), RIM = o.rim;
    const fill = hex(o.fill);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      if (!sh.inside(x, y)) continue;
      const d = sh.dist(x, y, RIM + 3), X = x + O, Y = y + O;
      if (d === 0) { S.p(X, Y, OC); continue; }
      if (d <= RIM) {
        if (o.bricks) {
          const horiz = Math.min(y, bh - 1 - y) <= Math.min(x, bw - 1 - x), u = horiz ? x : y, v = horiz ? (y < bh / 2 ? d : RIM - d) : (x < bw / 2 ? d : RIM - d), row = Math.floor((v - 1) / 2), bl = 5 + (hash(row, u >> 3, seed) * 3 | 0), off = (row & 1) * 3, col = Math.floor((u + off) / bl), lu = (u + off) % bl, lv = (v - 1) % 2;
          if (hash(col, row * 7 + (horiz ? 0 : 3), seed + 5) < 0.06) { S.p(X, Y, rc(R.stone, 0.06, X, Y)); continue; }
          if (lu === 0) { S.p(X, Y, rc(R.stone, 0.12, X, Y)); continue; }
          const mossy = hash(col, row, seed + 9) < o.mossK, ramp = mossy ? R.stoneG : o.ramp;
          let t = 0.5 + (hash(col, row, seed + 2) - 0.5) * 0.25 + (lv === 0 ? 0.12 : -0.06) + (lu === 1 ? 0.06 : 0) + (y < bh / 2 && horiz ? 0.08 : 0) - (y > bh / 2 && horiz ? 0.1 : 0);
          S.p(X, Y, rc(ramp, t + (hash(X, Y, 4) - 0.5) * 0.08, X, Y));
        } else {
          const top = Math.min(y, bh - 1 - y) <= Math.min(x, bw - 1 - x) ? (y < bh / 2 ? 0.2 : -0.2) : (x < bw / 2 ? 0.08 : -0.1);
          S.p(X, Y, rc(o.ramp, 0.5 + top + (d === 1 ? 0.1 : 0) + (hash(X >> 1, Y >> 1, seed) - 0.5) * 0.16, X, Y));
        }
        continue;
      }
      if (d === RIM + 1) { S.p(X, Y, OC); continue; }
      if (d === RIM + 2 && o.beam) { S.p(X, Y, rc(R.wood, 0.35 + (hash(x >> 2, y >> 2, seed) - 0.5) * 0.2, X, Y), 250); continue; }
      const n = hash(X, Y, seed + 1) < 0.025 ? 1.25 : 1;
      S.p(X, Y, [fill[0] * n, fill[1] * n, fill[2] * n], o.alpha);
    }
    // pedaços de tijolo saltando para fora
    const per = 2 * (bw + bh), nC = o.chunks ? Math.max(2, Math.min(o.chunks, Math.round(per / 70))) : 0;
    for (let k = 0; k < nC; k++) {
      const side = Math.floor(rnd() * 4), cw = 5 + Math.floor(rnd() * 4), chh = 3 + Math.floor(rnd() * 2);
      let x, y; if (side < 2) { x = O + 4 + Math.floor(rnd() * (bw - 8 - cw)); y = side === 0 ? O - 2 - Math.floor(rnd() * 2) : O + bh - chh + 2 + Math.floor(rnd() * 2); } else { y = O + 4 + Math.floor(rnd() * (bh - 8 - chh)); x = side === 2 ? O - 2 - Math.floor(rnd() * 2) : O + bw - cw + 2 + Math.floor(rnd() * 2); }
      chunk(S, x, y, cw, chh, rnd, rnd() < o.mossK ? R.stoneG : o.ramp);
      if (rnd() < 0.5) chunk(S, x + (rnd() < 0.5 ? -2 : cw - 2), y + (side === 1 ? -2 : chh - 1), 3, 2, rnd, o.ramp);
    }
    // cantos desmoronados
    if (o.bricks) for (let c = 0; c < 4; c++) if (rnd() < 0.5) { const cx2 = c & 1 ? O + bw - 4 : O - 2, cy2 = c & 2 ? O + bh - 3 : O - 2; chunk(S, cx2, cy2, 6, 4, rnd, o.ramp); }
    // musgo no topo
    for (let k = 0; k < o.moss; k++) { const x = O + 3 + Math.floor(rnd() * (bw - 12)); moss(S, x, O + 1, 3 + Math.floor(rnd() * 6), rnd); }
    // raízes atravessando as bordas
    for (let k = 0; k < o.roots; k++) {
      const side = Math.floor(rnd() * 4), len = Math.min(18 + rnd() * 30, side < 2 ? bw * 0.6 : bh * 0.8);
      if (side === 0) root(S, O + 2 + rnd() * (bw - len), O - 2 + rnd() * 3, (rnd() - 0.5) * 0.4, len, rnd);
      else if (side === 1) root(S, O + 2 + rnd() * (bw - len), O + bh - 2 + rnd() * 2, (rnd() - 0.5) * 0.4, len, rnd);
      else if (side === 2) root(S, O - 2 + rnd() * 2, O + 2 + rnd() * (bh - len), Math.PI / 2 + (rnd() - 0.5) * 0.4, len, rnd);
      else root(S, O + bw - 1 + rnd() * 2, O + 2 + rnd() * (bh - len), Math.PI / 2 + (rnd() - 0.5) * 0.4, len, rnd);
    }
    outlineAll(S, w, h);
    return { c: S.done(), O };
  }
  // ---------- botões: laje de pedra pintada ----------
  function button(bw, bh, seed, v, swc, on) {
    const M = swc ? { ramp: rampOf(swc), t0: 0.8, t1: 0.5 } : BTN[v] || BTN.gold, O = 3, w = bw + O * 2, h = bh + O * 2, rnd = mul(seed * 104729 + bw * 31 + bh), S = surf(w, h), sh = shape(bw, bh, 1, 2, rnd);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      if (!sh.inside(x, y)) continue;
      const d = sh.dist(x, y, 4), X = x + O, Y = y + O;
      if (d === 0) { S.p(X, Y, OC); continue; }
      if (on && d === 1) { S.p(X, Y, hex('#fffbe0')); continue; }
      const k = y / bh; let t = lerp(M.t0, M.t1, k) + (hash(X >> 1, Y >> 1, seed) - 0.5) * 0.08;
      if (d === 1 && y < bh * 0.5) t += 0.18; else if (d <= 2 && y > bh * 0.62) t -= 0.22;
      if (d === 1 && x < bw * 0.3) t += 0.06;
      S.p(X, Y, rc(M.ramp, t, X, Y));
    }
    if (swc) { outlineAll(S, w, h); return { c: S.done(), O }; }
    // rachaduras e lascas
    if (v !== 'tab' && rnd() < 0.7) { let x = O + 3 + rnd() * (bw - 6), y = O + 1, a = Math.PI / 2 + (rnd() - 0.5); for (let k = 0; k < 3 + rnd() * 4; k++) { if (sh.inside(Math.round(x - O), Math.round(y - O))) S.p(x, y, rc(M.ramp, 0.12, x | 0, y | 0)); x += Math.cos(a); y += Math.sin(a); a += (rnd() - 0.5) * 0.8; } }
    if (v === 'g' || (v === 'dk' && rnd() < 0.4)) moss(S, O + 2 + Math.floor(rnd() * Math.max(1, bw - 10)), O + 1, 3 + Math.floor(rnd() * 4), rnd);
    if (v === 'v') { const cx = rnd() < 0.5 ? O + 1 : O + bw - 3; for (let j = 0; j < 5; j++) for (let i = 0; i < 2 - (j > 3 ? 1 : 0); i++) S.p(cx + i, O - 2 + j - 2, rc(R.crystal, 0.8 - j * 0.1, i, j)); }
    if (v === 'gold' && rnd() < 0.5) chunk(S, O + bw - 4, O + bh - 3, 4, 3, rnd, R.stone);
    if (rnd() < (v === 'tab' ? 0.9 : 0.45)) { const L = rnd() < 0.5, len = 7 + rnd() * 8; root(S, L ? O - 2 : O + bw + 1, O + 1 + rnd() * (bh * 0.4), L ? 0.9 + rnd() * 0.4 : Math.PI - 0.9 - rnd() * 0.4, len, rnd, 1); }
    outlineAll(S, w, h);
    return { c: S.done(), O };
  }
  // ---------- anéis de habilidade ----------
  function ring(D, seed, gold) {
    const O = 3, w = D + O * 2, rnd = mul(seed * 7 + D), S = surf(w, w), c = w / 2 - 0.5, R0 = D / 2, RI = R0 - (gold ? 4 : 3), NB = Math.round(D * 0.55);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const dx = i - c, dy = j - c, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), seg = Math.floor(((a + Math.PI) / (2 * Math.PI)) * NB), wob = hash(seg, 1, seed) < 0.3 ? 1 : 0;
      if (r > R0 + wob) continue;
      if (r > R0 - 1 + wob) { S.p(i, j, OC); continue; }
      if (r > RI) { const la = ((a + Math.PI) / (2 * Math.PI)) * NB - seg; if (la < 0.12) { S.p(i, j, OC); continue; } const ramp = gold ? R.gold : hash(seg, 2, seed) < 0.25 ? R.stoneG : R.stone; S.p(i, j, rc(ramp, 0.5 + (hash(seg, 3, seed) - 0.5) * 0.25 - dy / R0 * 0.25 + (r > R0 - 2 ? -0.08 : 0.06), i, j)); continue; }
      if (r > RI - 1) { S.p(i, j, OC); continue; }
      S.p(i, j, rc(R.wood, 0.28 - r / RI * 0.22 - dy / RI * 0.05, i, j), 245);
    }
    let a = rnd() * 6.28; const span = 1.4 + rnd(), r = R0 + 0.5;
    for (let k = 0; k < span * r; k++) { const aa = a + k / r, rr = r + Math.sin(k * 0.7) * 1.2; for (let q = 0; q < 2 - (k > span * r * 0.7 ? 1 : 0); q++) S.p(c + Math.cos(aa) * (rr - q), c + Math.sin(aa) * (rr - q), rc(R.wood, q ? 0.32 : 0.58, k, q)); if (k % 9 === 4) S.p(c + Math.cos(aa) * (rr + 2), c + Math.sin(aa) * (rr + 2), rc(R.slime, 0.5, k, 0)); }
    outlineAll(S, w, w);
    return { c: S.done(), O };
  }

  const KINDS = {
    panel: (bw, bh, s) => panel(bw, bh, s, { O: 5, rough: 2, chamf: 3, rim: 4, bricks: 1, beam: 1, ramp: R.stone, mossK: 0.18, fill: '#16101a', alpha: 242, chunks: 6, moss: Math.max(1, Math.round(bw / 70)), roots: bw > 120 ? 2 : 1 }),
    stone: (bw, bh, s) => panel(bw, bh, s, { O: 3, rough: 1, chamf: 2, rim: 2, bricks: 0, ramp: R.stone, mossK: 0.1, fill: '#0d0a12', alpha: 232, chunks: 2, moss: hash(s, 1) < 0.5 ? 1 : 0, roots: hash(s, 2) < 0.35 ? 1 : 0 }),
    moss: (bw, bh, s) => panel(bw, bh, s, { O: 4, rough: 2, chamf: 2, rim: 3, bricks: 1, ramp: R.stoneG, mossK: 0.4, fill: '#081010', alpha: 225, chunks: 3, moss: 2 + Math.round(bw / 60), roots: 1 })
  };
  function make(kind, wCss, hCss, seed) {
    const bw = Math.max(6, Math.round(wCss / A)), bh = Math.max(6, Math.round(hCss / A)), key = `${kind}|${bw}|${bh}|${seed}`;
    let r = cache.get(key); if (r) return r;
    let out;
    if (kind.startsWith('btn:')) out = button(bw, bh, seed, kind.slice(4));
    else if (kind.startsWith('sw:')) { const [, c, on] = kind.split('|'); out = button(bw, bh, seed, 'sw', parseCol(c), on === '1'); }
    else if (kind.startsWith('card:')) { const [, c, on] = kind.split('|'), col = parseCol(c) || [122, 92, 60]; out = panel(bw, bh, seed, { O: 3, rough: 1, chamf: 2, rim: on === '1' ? 3 : 2, bricks: 0, ramp: rampOf(on === '1' ? col.map(v => Math.min(255, v + 40)) : col), mossK: 0, fill: on === '1' ? '#261d30' : '#1b1522', alpha: 250, chunks: 0, moss: hash(seed, 1) < 0.3 ? 1 : 0, roots: hash(seed, 2) < 0.25 ? 1 : 0 }); }
    else if (kind.startsWith('ring')) out = ring(Math.min(bw, bh), seed, kind === 'ring:gold');
    else out = KINDS[kind](bw, bh, seed);
    r = { url: `url(${out.c.toDataURL()})`, so: out.O * A, bwA: bw, bhA: bh };
    if (cache.size > 400) cache.clear();
    cache.set(key, r); return r;
  }

  // ---------- quem recebe pele ----------
  const RULES = [
    ['.sheet,.mpanel,.hpanel,.spanel,.lvpanel,.dres-in', () => 'panel'],
    ['.chip,.res,.goal,.stag', () => 'stone'],
    ['.party,.floorcard', () => 'moss'],
    ['.btn', el => 'btn:' + (el.id === 'autoAtk' ? (el.getAttribute('aria-pressed') === 'true' ? 'g' : 'dk') : (['g', 'v', 'dk', 'r'].find(c => el.classList.contains(c)) || 'gold'))],
    ['.sk', el => el.classList.contains('atk') ? 'ring:gold' : 'ring'],
    ['.seg button.sw', el => 'sw:|' + el.style.backgroundColor + '|' + (el.getAttribute('aria-pressed') === 'true' ? 1 : 0)],
    ['.card,.wc,.eqbox,.skc', el => 'card:|' + getComputedStyle(el).getPropertyValue('--rc') + '|' + (el.getAttribute('aria-pressed') === 'true' || el.classList.contains('feat') ? 1 : 0)],
    ['.row', () => 'stone'],
    ['.mtabs button,.seg button,.tg,.banner button', el => el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true' ? 'btn:tab' : 'btn:dk']
  ];
  const SEL = RULES.map(r => r[0]).join(',');
  let seq = 1, pending = false, lastScan = 0;
  // semente estável: mesmo elemento na mesma posição = mesma textura, mesmo se a tela for redesenhada
  function stableSeed(el) {
    let str = JSON.stringify(el.dataset), e = el;
    for (let d = 0; d < 6 && e && e !== document.body; d++) { const p = e.parentElement; str += '/' + e.tagName + (e.id ? '#' + e.id : '') + ':' + (p ? Array.prototype.indexOf.call(p.children, e) : 0); e = p; }
    let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 99991) + 1;
  }
  function kindOf(el) { for (const [s, f] of RULES) if (el.matches(s)) return f(el); return null; }
  function scan(root = document) {
    pending = false; lastScan = performance.now();
    root.querySelectorAll('.skn').forEach(el => { if (!el.matches(SEL)) { el.classList.remove('skn'); el._sk = null; } });
    root.querySelectorAll(SEL).forEach(el => {
      const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
      const kind = kindOf(el); if (!kind) return;
      const key = kind + w + 'x' + h; if (el._sk === key) return; el._sk = key;
      if (!el._seed) el._seed = stableSeed(el);
      const cs = getComputedStyle(el), bwid = parseFloat(cs.borderTopWidth) || 0;
      const r = make(kind, w, h, el._seed);
      if (!el.classList.contains('skn')) { if (cs.position === 'static') el.style.position = 'relative'; el.classList.add('skn'); }
      el.style.setProperty('--skin', r.url); el.style.setProperty('--so', (r.so + bwid) + 'px');
    });
  }
  const soon = () => { if (pending) return; pending = true; const wait = Math.max(0, 160 - (performance.now() - lastScan)); setTimeout(() => requestAnimationFrame(() => scan()), wait); };
  function init() {
    new MutationObserver(soon).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'aria-selected', 'aria-pressed', 'disabled'] });
    new ResizeObserver(soon).observe(document.body);
    setInterval(soon, 1200); scan();
  }
  return { init, scan, make };
})();
