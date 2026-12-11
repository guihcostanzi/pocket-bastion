// =====================================================================
// TELA 3 — MERCADO NEGRO: close frontal. Mercador grande atrás do balcão,
// prateleiras, cortina, fumaça e luz verde de lampião.
// =====================================================================
'use strict';

const Market = (() => {
  const W = 240, CT = 196; // topo do balcão
  let bg = null, fg = null, mc = null, hc = null, sign = null, VH = 520, tick = 0, open = true;
  const parts = new Particles();

  function build() {
    const S = new Surf(W, VH), F = new Surf(W, VH), M = new Surf(W, VH), Hn = new Surf(W, VH), Sg = new Surf(W, VH);
    const brick = (x, y) => { const bh = 8, bw = 16, row = Math.floor(y / bh), xx = x + ((row & 1) ? 8 : 0), col = Math.floor(xx / bw), lx = xx - col * bw, ly = y - row * bh; if (lx < 1 || ly < 1) return 0.05; let t = 0.36 + (hash(col, row, 4) - 0.5) * 0.2; if (ly < 2) t += 0.16; if (ly > bh - 2) t -= 0.1; return t + (hash(x, y) - 0.5) * 0.08; };
    for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) S.p(x, y, rc(R.stone, brick(x, y), x, y));
    // cortina atrás do mercador
    for (let y = 30; y < CT; y++) for (let x = 62; x < 178; x++) {
      const sag = Math.sin((x - 62) / 116 * Math.PI) * 6; if (y < 34 + sag * 0.5) continue;
      const fold = Math.sin((x - 62) * 0.42 + Math.sin(y / 30) * 0.6); let t = 0.42 + fold * 0.22 - (y - 30) / 600;
      if (x < 66 || x > 173) t -= 0.15; S.p(x, y, rc(R.magic, t * 0.62, x, y));
    }
    for (let x = 58; x < 182; x++) for (let j = 0; j < 4; j++) S.p(x, 28 + j, rc(R.wood, 0.65 - j * 0.12, x, j));
    for (let x = 64; x < 176; x += 8) S.rect(x, 31, 3, 3, R.gold[3]);
    // prateleiras com frascos, livros e crânios
    const shelf = (x0, x1, y) => { S.rect(x0, y, x1 - x0, 4, (i, j) => rc(R.wood, 0.62 - (j - y) * 0.13, i, j)); S.rect(x0 + 2, y + 4, 2, 5, R.wood[1]); S.rect(x1 - 4, y + 4, 2, 5, R.wood[1]); };
    const bottle = (x, y, h, col, wide) => { const c = hex(col), w = wide ? 5 : 3; S.rect(x, y - h, w, h, (i, j) => i === x ? c.map(v => Math.min(255, v + 80)) : (i === x + w - 1 ? c.map(v => v * 0.6) : c)); S.rect(x + (wide ? 1 : 0), y - h - 2, wide ? 3 : 2, 2, hex('#6c6252')); S.p(x + (wide ? 2 : 1), y - h - 3, R.wood[3]); };
    [[8, 58, 86], [8, 58, 128], [182, 232, 80], [182, 232, 126]].forEach(([a, b, y], n) => {
      shelf(a, b, y);
      let x = a + 3;
      while (x < b - 6) {
        const k = hash(x, y, n);
        if (k < 0.45) { bottle(x, y, 5 + Math.floor(hash(x, 1, n) * 6), ['#3f9a35', '#99232a', '#3174eb', '#6a2bb0', '#ebaf30', '#21a7bd'][Math.floor(hash(x, 2, n) * 6)], hash(x, 3, n) < 0.3); x += 6; }
        else if (k < 0.75) { const h = 9 + Math.floor(hash(x, 4) * 4); for (let i = 0; i < 3; i++) S.rect(x + i * 3, y - h + (i % 2), 3, h - (i % 2), (q, j) => rc([R.red, R.cloth, R.moss][i], j === y - h ? 0.8 : 0.5 - (q % 3 === 2 ? 0.15 : 0), q, j)); x += 10; }
        else { S.ellipse(x + 3, y - 4, 3.5, 3.5, (i, j, dx, dy) => rc(R.bone, 0.75 - dx * 0.2 - dy * 0.2, i, j)); S.p(x + 2, y - 4, R.bone[0]); S.p(x + 4, y - 4, R.bone[0]); x += 9; }
      }
    });
    // ervas penduradas
    [70, 172].forEach(hx => { for (let k = 0; k < 4; k++) { const x = hx + k * 2 - 3; for (let j = 0; j < 8 + k; j++) S.p(x, 6 + j, rc(R.moss, 0.5 - j * 0.03, x, j)); } });
    // mercador (procedural, ~50 px)
    const MX = 120;
    // capa
    for (let y = 126; y < CT + 2; y++) { const k = (y - 126) / (CT - 126), half = lerp(26, 42, k); for (let x = Math.ceil(MX - half); x < MX + half; x++) { const n = (x - MX) / half; let t = 0.55 - n * 0.28 + Math.sin(x * 0.55 + k * 2) * 0.1 - k * 0.12; if (Math.abs(n) > 0.86) t += 0.3; M.p(x, y, rc(R.cloth, t, x, y)); } }
    // faixa de botões/costura dourada
    for (let y = 132; y < CT; y += 6) M.rect(MX - 1, y, 2, 2, R.gold[4]);
    // gola alta vermelha
    for (let y = 118; y < 132; y++) { const half = 14 + (y - 118) * 0.6; for (let x = Math.ceil(MX - half); x < MX + half; x++) { const n = (x - MX) / half; M.p(x, y, rc(R.red, 0.55 - n * 0.3 - (y - 118) * 0.015, x, y)); } }
    // rosto: queixo na sombra + máscara de porcelana com olhos em fenda
    M.ellipse(MX, 114, 11, 9, (i, j, dx, dy) => rc(R.cloth, 0.12 - dy * 0.05, i, j));
    M.ellipse(MX, 107, 10, 10, (i, j, dx, dy) => { if (dy > 0.62) return null; return rc(R.bone, 0.9 - dx * 0.3 - dy * 0.15 + (Math.abs(dx) < 0.12 && dy > -0.2 && dy < 0.35 ? 0.12 : 0), i, j); });
    [-4.5, 4.5].forEach(ex => M.ellipse(MX + ex, 106, 3, 1.6, hex('#050308')));
    M.line(MX - 8, 103, MX - 2, 104, R.bone[2]); M.line(MX + 2, 104, MX + 8, 103, R.bone[2]);
    for (let k = 0; k < 6; k++) M.p(MX - 3 + k, 116 + (k > 1 && k < 4 ? 1 : 0), R.gold[4]); // sorriso de dentes de ouro
    // chapéu de aba larga + pena
    M.ellipse(MX, 95, 32, 6, (i, j, dx, dy, d) => rc(R.cloth, d > 0.75 && dy < 0 ? 0.68 : 0.4 - dy * 0.2, i, j));
    for (let y = 66; y < 94; y++) { const half = lerp(13, 17, (y - 66) / 28); for (let x = Math.ceil(MX - half); x < MX + half; x++) { const n = (x - MX) / half; M.p(x, y, rc(R.cloth, 0.52 - n * 0.3 + (y < 68 ? 0.2 : 0) + (Math.abs(n) > 0.85 ? 0.2 : 0), x, y)); } }
    M.rect(MX - 17, 86, 34, 4, (i, j) => rc(R.red, j === 86 ? 0.75 : 0.45, i, j));
    for (let k = 0; k < 26; k++) { const x = MX + 14 + k * 0.7, y = 88 - k * 1.1 + (k * k) / 40; for (let w = -1; w <= 1; w++) M.p(x + w, y, rc(R.magic, 0.25 + (w === -1 ? 0.3 : 0), x | 0, y | 0)); }
    // cachimbo
    M.line(MX + 6, 116, MX + 18, 122, R.wood[2]); M.rect(MX + 17, 117, 4, 6, (i, j) => rc(R.wood, i === MX + 17 ? 0.6 : 0.35, i, j));
    // balcão (primeiro plano)
    for (let y = CT; y < VH; y++) for (let x = 0; x < W; x++) {
      let t; const top = y < CT + 7;
      if (top) t = 0.72 - (y - CT) * 0.05 + (vnoise(x / 9, y, 3) - 0.5) * 0.15 + (y === CT ? 0.15 : 0);
      else { const pan = ((x - 6) % 58), pj = (y - CT - 7); t = 0.4 + (vnoise(x / 10, y / 3, 5) - 0.5) * 0.18; if (pan < 2 || pan > 55) t += 0.12; if (pj > 4 && pj < 48 && pan > 5 && pan < 52) { t -= 0.1; if (pan === 6 || pj === 5) t -= 0.15; if (pan === 51 || pj === 47) t += 0.12; } if (y === CT + 7) t = 0.15; }
      F.p(x, y, rc(R.wood, t, x, y));
    }
    // passadeira de tecido com franja dourada
    for (let y = CT; y < CT + 40; y++) for (let x = 92; x < 148; x++) { if (y > CT + 34 && (x % 4) > 1) continue; F.p(x, y, y > CT + 32 ? R.gold[3] : rc(R.magic, 0.38 + (x === 92 || x === 147 ? 0.3 : 0) + (y < CT + 7 ? 0.12 : 0), x, y)); }
    F.ellipse(120, CT + 18, 7, 7, (i, j, dx, dy, d) => d > 0.7 ? R.gold[4] : (d > 0.35 ? null : R.gold[3]));
    // mãos enluvadas
    [[96, CT - 4], [138, CT - 4]].forEach(([hx, hy]) => { Hn.ellipse(hx, hy, 6, 4, (i, j, dx, dy) => rc(R.cloth, 0.5 - dx * 0.2 - dy * 0.25, i, j)); Hn.p(hx + 2, hy - 1, R.gold[5]); Hn.p(hx - 1, hy - 2, R.gold[4]); });
    // bola de cristal, balança, moedas, crânio com vela
    F.rect(66, CT - 3, 14, 4, (i, j) => rc(R.gold, 0.5 - (j - CT + 3) * 0.1, i, j)); F.ellipse(73, CT - 11, 8, 8, (i, j, dx, dy, d) => rc(R.crystal, 0.62 - dy * 0.25 - d * 0.25 + (dx < -0.3 && dy < -0.3 ? 0.35 : 0), i, j));
    F.rect(166, CT - 22, 2, 22, R.gold[3]); F.rect(156, CT - 22, 22, 1, R.gold[4]); F.line(156, CT - 22, 154, CT - 12, R.gold[2]); F.line(156, CT - 22, 160, CT - 12, R.gold[2]); F.line(178, CT - 22, 176, CT - 14, R.gold[2]); F.line(178, CT - 22, 182, CT - 14, R.gold[2]); F.rect(152, CT - 12, 10, 2, R.gold[4]); F.rect(174, CT - 14, 10, 2, R.gold[4]); F.rect(162, CT - 1, 10, 2, R.gold[2]);
    for (let n = 0; n < 9; n++) F.ellipse(196 + (n % 4) * 4 - (n > 3 ? 2 : 0), CT - 1 - Math.floor(n / 4) * 2, 3, 1.5, (i, j, dx, dy) => rc(R.gold, 0.75 - dy * 0.3, i, j));
    F.ellipse(30, CT - 4, 6, 5.5, (i, j, dx, dy) => rc(R.bone, 0.75 - dx * 0.2 - dy * 0.3, i, j)); F.p(28, CT - 4, R.bone[0]); F.p(31, CT - 4, R.bone[0]); F.rect(29, CT - 14, 3, 6, (i, j) => rc(R.bone, 0.85, i, j)); F.rect(26, CT - 9, 9, 2, hex('#e6e0cc'));
    // placa de "fechado" pendurada na vara da cortina + pano sobre o balcão
    [[96, 32, 96, 70], [144, 32, 144, 70]].forEach(([x0, y0, x1, y1]) => Sg.line(x0, y0, x1, y1, R.wood[2]));
    for (let y = 70; y < 100; y++) for (let x = 84; x < 156; x++) { const e = (x < 86 || x > 153 || y < 72 || y > 97); const jag = (y > 97 && hash(x >> 1, 3) < 0.35) || ((x === 84 || x === 155) && hash(y >> 1, 4) < 0.3); if (jag) continue; Sg.p(x, y, rc(R.wood, e ? 0.3 : 0.5 + (y % 6 === 0 ? -0.15 : 0) + (vnoise(x / 6, y / 2, 3) - 0.5) * 0.2, x, y)); }
    Sg.ellipse(120, 85, 8, 8, (i, j, dx, dy) => dx > 0.25 && Math.hypot(dx - 0.45, dy + 0.1) < 0.75 ? null : rc(R.bone, 0.85 - dy * 0.2, i, j));
    for (let y = CT - 18; y < CT + 8; y++) for (let x = 56; x < 190; x++) { const sag = Math.sin((x - 56) / 134 * Math.PI) * 4; if (y < CT - 14 + sag * 0 - (Math.abs(x - 123) < 50 ? 0 : 3)) continue; Sg.p(x, y, rc(R.cloth, 0.5 + Math.sin(x * 0.4) * 0.12 - (y - CT + 18) * 0.008, x, y)); }
    S.flush(); F.flush(); M.flush(); Hn.flush(); Sg.flush(); bg = S.c; fg = F.c; mc = M.c; hc = Hn.c; sign = Sg.c;
  }
  function resize(vh) { if (vh === VH && bg) return; VH = vh; build(); }

  function update() {
    tick++;
    if (open && tick % 7 === 0) parts.emit({ x: 139 + Math.random() * 2, y: 115, vx: (Math.random() - 0.3) * 0.2, vy: -0.35, life: 90, col: Math.random() < 0.5 ? '#6c6274' : '#8d8496', drag: 0.995 });
    if (tick % 11 === 0) parts.emit({ x: 30 + Math.random() * 2, y: CT - 20, vx: (Math.random() - 0.5) * 0.15, vy: -0.25, life: 80, col: '#5a5363' });
    if (tick % 16 === 0) parts.emit({ x: 66 + Math.random() * 14, y: CT - 16 + Math.random() * 10, vy: -0.1, life: 18, col: '#efffff', fade: false });
    parts.update();
  }

  function render(ctx, L, VHh) {
    ctx.drawImage(bg, 0, 0);
    if (open) ctx.drawImage(mc, 0, 0);
    ctx.drawImage(fg, 0, 0);
    if (open) ctx.drawImage(hc, 0, 0); else ctx.drawImage(sign, 0, 0);
    L.clear(open ? [0.15, 0.14, 0.2] : [0.1, 0.1, 0.15]);
    const fl = 1 + Math.sin(tick * 0.27) * 0.06 + Math.sin(tick * 0.71) * 0.05;
    L.add(36, 52, 110, LC.green, 1.0 * fl); L.add(206, 48, 100, LC.warm, 0.9 * fl);
    L.add(73, CT - 12, 60, LC.cyan, 0.8 + Math.sin(tick / 15) * 0.15);
    L.add(30, CT - 18, 50, LC.candle, 0.9 * fl);
    if (open) { L.add(120, 120, 70, LC.violet, 0.35); L.add(118, 110, 40, LC.candle, 0.9 * fl); } else L.add(120, 85, 60, LC.moon, 0.6);
    L.add(120, CT + 30, 140, LC.warm, 0.25);
    const im = ctx.getImageData(0, 0, W, VHh); L.apply(im, im); ctx.putImageData(im, 0, 0);
    // lampiões pendurados (emissivos)
    [[36, 52, '#7ae495', R.cursed], [206, 48, '#ffc043', R.fire]].forEach(([lx, ly, c, ramp], n) => {
      ctx.fillStyle = '#262a36'; ctx.fillRect(lx, 0, 1, ly - 8); ctx.fillRect(lx - 4, ly - 8, 9, 2); ctx.fillRect(lx - 4, ly + 6, 9, 2);
      ctx.fillStyle = '#3e4455'; ctx.fillRect(lx - 4, ly - 6, 1, 12); ctx.fillRect(lx + 4, ly - 6, 1, 12);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(22, c), lx - 22, ly - 22); ctx.restore();
      flame(ctx, lx, ly + 4, tick, 0.9, ramp, n);
    });
    flame(ctx, 30, CT - 14, tick, 0.7, R.fire, 4);
    // olhos que brilham atrás da máscara
    const blink = (tick % 220) < 6;
    if (open && !blink) { ctx.fillStyle = '#ffd23a'; ctx.fillRect(114, 106, 3, 1); ctx.fillRect(123, 106, 3, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(6, '#f6cf4a'), 109, 100); ctx.drawImage(glow(6, '#f6cf4a'), 118, 100); ctx.restore(); }
    // brasa do cachimbo
    if (open) { ctx.fillStyle = (tick >> 4) & 1 ? '#ff8a3d' : '#ffc043'; ctx.fillRect(138, 117, 2, 1); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(14, '#21a7bd'), 59, CT - 25); ctx.restore();
    parts.draw(ctx);
  }
  return { resize, update, render, setOpen: v => open = !!v, get open() { return open; } };
})();
