// =====================================================================
// TELA 2 — DUNGEON: 3/4 de cima, controle manual (joystick, ataque,
// esquiva). Cada corrida gera uma sequência de 3–7 salas aleatórias
// (combate, emboscada, elite, tesouro, santuário) e termina num Guardião
// ou, a cada 10 andares, num chefe único com poderes próprios.
// =====================================================================
'use strict';

defRamp('clay', ['#1a0c08', '#341710', '#55261a', '#7a3a22', '#a0552f', '#c27a48', '#e0a670']);
const Dungeon = (() => {
  const W = 240, OY = 26, WALL_T = 40 + OY, WALL_F = 50 + OY, FLOOR = 114 + OY;
  const BIO = {
    moss: { wall: R.stoneG, floor: R.stoneG, amb: [0.17, 0.2, 0.21], beam: [0.45, 0.85, 0.6], flame: R.fire, tl: LC.fire, dust: '#9fe0b0' },
    mine: { wall: R.rock, floor: R.earth, amb: [0.2, 0.17, 0.15], beam: [1, 0.72, 0.4], flame: R.fire, tl: LC.fire, dust: '#c9a27a' },
    fungus: { wall: R.fungS, floor: R.fungS, amb: [0.16, 0.14, 0.2], beam: [0.7, 0.5, 1], flame: R.cursed, tl: LC.green, dust: '#c6ff6a' },
    ice: { wall: R.iceS, floor: R.iceS, amb: [0.17, 0.21, 0.3], beam: [0.5, 0.8, 1], flame: R.crystal, tl: LC.cyan, dust: '#d8f4ff' },
    sunken: { wall: R.sunkS, floor: R.sunkS, amb: [0.12, 0.19, 0.2], beam: [0.4, 0.9, 0.85], flame: R.crystal, tl: LC.cyan, dust: '#9ff0e0' },
    lava: { wall: R.basalt, floor: R.basalt, amb: [0.24, 0.14, 0.1], beam: [1, 0.45, 0.2], flame: R.fire, tl: LC.fire, dust: '#ffa52e' },
    blood: { wall: R.bloodS, floor: R.bloodS, amb: [0.22, 0.12, 0.13], beam: [1, 0.35, 0.3], flame: R.fire, tl: [1, 0.42, 0.3], dust: '#ff8a8a' },
    clock: { wall: R.brass, floor: R.metal, amb: [0.2, 0.17, 0.13], beam: [1, 0.8, 0.5], flame: R.crystal, tl: LC.cyan, dust: '#ffe08a' },
    void: { wall: R.voidS, floor: R.voidS, amb: [0.15, 0.12, 0.24], beam: [0.7, 0.45, 1], flame: R.magic, tl: LC.violet, dust: '#d6aeff' },
    eclipse: { wall: R.eclS, floor: R.eclS, amb: [0.15, 0.13, 0.12], beam: [1, 0.8, 0.4], flame: R.gold, tl: LC.gold, dust: '#ffd23a' }
  };
  let VH = 520, SV = 520, cam = 0, shape = 'hall', curType = null, bg = null, emis = [], tick = 0, biome = 'moss', F = FLOORS[0], seed = 1;
  const parts = new Particles(), texts = [], projs = [], eprojs = [], fx = [], timers = [], coins = [];
  let enemies = [], phase = 'idle', phaseT = 0, shake = 0, hitstop = 0, banner = null, fade = 0;
  let st = null, heroSpr = null, mercSpr = null, chest = null, mini = null, fount = null, skillWave = null, rain = null, runGold = 0;
  let lights = [], floating = [], obst = [], props = [], zones = [], torches = [], candles = [], doorX = 120, home = { x: 112, y: 300 };
  let run = null, room = null, traps = [], trapT = 0, doorLift = 0, lockFx = 0, lockCd = 0, hvx = 0, hvy = 0, lhx = 0, lhy = 0;
  const edgeL = [], edgeR = [];
  const hero = { x: 112, y: 300, hp: 1, max: 1, cd: 0, swing: 0, sw: 1, a0: 0, a1: 0, aim: -1.2, wang: -1.1, face: 1, walk: 0, flash: 0, shield: 0, alt: 0, bowT: 0, dir: -Math.PI / 2, dashT: 0, dashCd: 0, vx: 0, vy: 0, burn: 0, inv: 0, slow: 0 };
  const merc = { x: 146, y: 330, cd: 30, triple: 0, dmg: 10, M: MERCS.archer };
  const input = { x: 0, y: 0, atk: false, tap: false, auto: false };
  let skills = [{ cd: 0, max: 400 }, { cd: 120, max: 540 }];
  const DASH_CD = 50;
  const later = (t, fn) => timers.push({ t, fn });
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const say = (txt, col = '#ffe98f', big = false) => { banner = { txt, col, t: 0, x: hero.x, y: hero.y - 42, big }; };
  const isFloor = (x, y) => { y = Math.round(y); x = Math.round(x); return y >= FLOOR && y < VH && x >= edgeL[y] && x < edgeR[y]; };

  // =================== gerador da sala ===================
  function build() {
    const B = BIO[biome], rnd = mulberry(seed), RR = (a, b) => a + rnd() * (b - a), sd = seed % 997;
    // formato da sala: salão, arena redonda, câmaras ligadas por corredor, galeria com alcovas, salão com abismo
    const r0 = rnd();
    shape = !curType ? 'hall' : curType === 'boss' ? (r0 < 0.55 ? 'round' : 'hall') : r0 < 0.2 ? 'hall' : r0 < 0.4 ? 'round' : r0 < 0.66 ? 'split' : r0 < 0.83 ? 'gallery' : 'pit';
    VH = Math.round(SV + ({ hall: RR(80, 160), round: RR(110, 140), split: RR(220, 260), gallery: RR(190, 230), pit: RR(130, 170) })[shape]);
    const S = new Surf(W, VH), Gl = new Surf(W, VH);
    lights = []; floating = []; obst = []; props = []; zones = []; torches = []; candles = [];
    const ts = [14, 16, 18][Math.floor(rnd() * 3)], tint = RR(-0.06, 0.06), mossK = RR(0.55, 0.7);
    shapeEdges(rnd, sd);
    const fL = edgeL[FLOOR], fR = edgeR[FLOOR];
    doorX = clamp(Math.round(RR(84, 156)), fL + 26, fR - 26);
    { const hy = VH - 80; home = { x: Math.round((edgeL[hy] + edgeR[hy]) / 2 + RR(-12, 12)), y: hy }; }
    const brick = (x, y, s, bw, bh) => { const row = Math.floor(y / bh), xx = x + ((row & 1) ? bw / 2 : 0), col = Math.floor(xx / bw), lx = xx - col * bw, ly = y - row * bh; if (lx < 1 || ly < 1) return 0.05; let t = 0.42 + (hash(col, row, s) - 0.5) * 0.24; if (ly < 2) t += 0.2; else if (ly >= bh - 1) t -= 0.14; if (lx < 2) t += 0.06; return t + (hash(x, y, s + 1) - 0.5) * 0.1; };
    const rockT = (x, y, s) => { const c = fbm(x / 11, y / 8, s); return 0.4 + (c - fbm(x / 11 + 0.14, y / 8 + 0.18, s)) * 7 + (c - 0.5) * 0.4; };
    for (let y = 0; y < VH; y++) for (let x = 0; x < W; x++) {
      let ramp = B.wall, t;
      const side = y >= WALL_F && (x < edgeL[y] || x >= edgeR[y]);
      if (y < WALL_T) {
        t = 0.08 + hash(x, y) * 0.05;
        if ((biome === 'void' || biome === 'eclipse') && hash(x, y, 5) < 0.012) { S.p(x, y, hex(hash(x, y, 6) < 0.5 ? (biome === 'void' ? '#d6aeff' : '#ffd23a') : '#ffffff')); continue; }
        if (biome === 'lava' && fbm(x / 10, y / 5, 3 + sd) > 0.64) { S.p(x, y, rc(R.fire, 0.2 + hash(x, y) * 0.2, x, y)); continue; }
        if (biome === 'clock' && (x + (y >> 2) * 3) % 9 === 0) t = 0.25;
      } else if (y < WALL_F || side) {
        if (side && y >= FLOOR - 2) {
          let k = 0; for (let q = 1; q <= 11; q++) if (isFloor(x, y + q)) { k = q; break; }
          if (k) { // face da parede logo acima de um chão
            t = brick(x, y, 61 + sd, 14, 7) + 0.06 - (11 - k) * 0.012; if (k === 11) t = 0.84; else if (k === 10) t -= 0.12; if (k <= 2) t -= 0.18 * (3 - k);
            if (biome === 'moss' && fbm(x / 6, y / 5, 9 + sd) > 0.62) { ramp = R.moss; t = 0.25 + (k > 6 ? 0.15 : 0); }
            S.p(x, y, rc(ramp, t, x, y)); continue;
          }
          if (isFloor(x, y - 1)) { S.p(x, y, rc(ramp, 0.74, x, y)); continue; }
        }
        t = 0.5 + (hash(x >> 2, y >> 2, 3) - 0.5) * 0.2 + (hash(x, y, 4) - 0.5) * 0.1;
        if (y === WALL_F - 1 && !side) t = 0.82; if (y === WALL_T) t = 0.7;
        if (side) { if (x === edgeL[y] - 1) t = 0.82; else if (x === edgeR[y]) t = 0.3; else if (x === edgeL[y] - 2 || x === edgeR[y] + 1) t -= 0.15; else t -= 0.08; }
        if (biome === 'moss' && fbm(x / 6, y / 5, 9 + sd) > 0.62) { ramp = R.moss; t = 0.4; }
        if (biome === 'fungus' && fbm(x / 6, y / 5, 9 + sd) > 0.64) { ramp = R.shroom; t = 0.3; }
        if (biome === 'ice' && fbm(x / 6, y / 5, 9 + sd) > 0.5) { ramp = R.bone; t = 0.85 + hash(x, y) * 0.15; }
        if (biome === 'sunken' && fbm(x / 7, y / 4, 9 + sd) > 0.63) { ramp = R.moss; t = 0.35; }
      } else if (y < FLOOR) {
        if (biome === 'mine') t = rockT(x, y, 61 + sd) * 0.9 + 0.05;
        else if (biome === 'clock') { const lx = x % 20, ly = (y - WALL_F) % 16; t = lx < 1 || ly < 1 ? 0.12 : 0.5 + (ly < 2 ? 0.2 : 0) - lx * 0.006 + (hash(x / 20 | 0, ly, 3) - 0.5) * 0.06; if ((lx === 3 || lx === 16) && (ly === 3 || ly === 12)) t = 0.9; }
        else t = brick(x, y - WALL_F, 61 + sd, biome === 'ice' || biome === 'eclipse' ? 18 : 14, biome === 'ice' || biome === 'eclipse' ? 9 : 7) + 0.12 - (y - WALL_F) * 0.002;
        if (biome === 'moss' && fbm(x / 8, y / 6, 2 + sd) > 0.64) { ramp = R.moss; t = 0.3 + hash(x, y) * 0.3; }
        if (biome === 'ice' && Math.abs(fbm(x / 9, y / 30, 4) - 0.5) < 0.03) t += 0.3;
        if (biome === 'lava' && Math.abs(fbm(x / 12, y / 7, 5 + sd) - 0.5) < 0.014) { S.p(x, y, rc(R.fire, 0.4, x, y)); Gl.p(x, y, R.fire[4]); continue; }
        if (biome === 'eclipse' && (y - WALL_F) % 9 === 4 && hash(x >> 3, y, 2) < 0.5) { ramp = R.gold; t = 0.5; }
        if (y > FLOOR - 4) t -= (y - FLOOR + 4) * 0.06;
      } else {
        const tx = Math.floor((x - 16) / ts), ty = Math.floor((y - FLOOR) / ts), lx = (x - 16 + ts * 4) % ts, ly = (y - FLOOR) % ts;
        ramp = B.floor;
        if (biome === 'mine') t = 0.55 + (fbm(x / 7, y / 5, 3 + sd) - 0.5) * 0.6 + (hash(x, y) < 0.05 ? 0.25 : 0);
        else if (biome === 'fungus') { t = 0.45 + (fbm(x / 9, y / 7, 3 + sd) - 0.5) * 0.5; const m = fbm(x / 14, y / 10, 12 + sd); if (m > 0.62) { ramp = R.shroom; t = 0.15 + (m - 0.62) * 2; } else if (m < 0.35) { ramp = R.earth; t = 0.4 + hash(x, y) * 0.2; } }
        else {
          t = 0.6 + tint + (hash(tx, ty, 7 + sd) - 0.5) * 0.24;
          if (lx < 1 || ly < 1) t = 0.08; else { if (ly < 2) t += 0.15; if (lx < 2) t += 0.06; if (ly > ts - 2) t -= 0.12; if (lx > ts - 2) t -= 0.08; }
          t += (hash(x, y, 8) - 0.5) * 0.12;
          if (hash(tx, ty, 9 + sd) < 0.2 && Math.abs(lx - ly * 0.8 - 5) < 0.7) t -= 0.3;
          if (hash(tx, ty, 10 + sd) < 0.07 && lx > 2 && ly > 2) t -= 0.18;
          if (hash(tx, ty, 12 + sd) < 0.035) t = 0.06 + hash(x, y) * 0.1;
          if (biome === 'clock' && (lx === 2 || lx === ts - 3) && (ly === 2 || ly === ts - 3)) t = 0.95;
          if (biome === 'eclipse' && (lx < 1 || ly < 1) && hash(tx, ty, 4) < 0.45) { ramp = R.gold; t = 0.45; }
          if (biome === 'ice' && (lx + ly) % 11 === 0 && lx > 2 && ly > 2 && hash(tx, ty, 2) < 0.5) t += 0.3;
          if (biome === 'void' && hash(tx, ty, 11 + sd) < 0.1) { S.p(x, y, hash(x, y, 3) < 0.03 ? hex('#d6aeff') : hex('#05030a')); continue; }
        }
        if (biome === 'moss') { const m = fbm(x / 14, y / 10, 12 + sd); if (m > mossK) { ramp = R.moss; t = 0.25 + (m - mossK) * 2 + hash(x, y) * 0.15; } const dd = fbm(x / 20, y / 16, 13 + sd); if (dd > 0.7 && ramp !== R.moss) { ramp = R.earth; t = 0.5 + hash(x, y) * 0.3; } }
        if (biome === 'sunken' && fbm(x / 14, y / 10, 12 + sd) > 0.66) { ramp = R.moss; t = 0.25 + hash(x, y) * 0.2; }
        if (biome === 'blood' && fbm(x / 16, y / 11, 14 + sd) > 0.68) { ramp = R.crimson; t = 0.1 + hash(x, y) * 0.12; }
        if (biome === 'ice' && fbm(x / 16, y / 12, 12 + sd) > 0.64) { ramp = R.bone; t = 0.8 + hash(x, y) * 0.2; }
        if (biome === 'lava' && Math.abs(fbm(x / 30, y / 20, 14 + sd) - 0.5) < 0.006) { S.p(x, y, rc(R.fire, 0.3, x, y)); Gl.p(x, y, R.fire[4]); continue; }
        if (y < FLOOR + 6) t -= (FLOOR + 6 - y) * 0.05;
        const dl = x - edgeL[y], dr = edgeR[y] - 1 - x; if (dl < 6) t -= (6 - dl) * 0.05; if (dr < 6) t -= (6 - dr) * 0.05;
        if (y > FLOOR + 6) for (let q = 1; q <= 6; q++) if (!isFloor(x, y - q)) { t -= (7 - q) * 0.045; break; }
      }
      S.p(x, y, rc(ramp, t, x, y));
    }
    // porta e nichos
    S.ellipse(doorX, 72 + OY, 18, 14, hex('#020303')); S.rect(doorX - 18, 72 + OY, 36, 42, hex('#020303'));
    for (let j = 0; j < 46; j++) { const jl = Math.round(hash(j >> 1, 1, 4) * 2); S.p(doorX - 20 + jl, 68 + OY + j, rc(B.wall, 0.75, 0, j)); S.p(doorX + 19 - jl, 68 + OY + j, rc(B.wall, 0.35, 0, j)); }
    S.ellipse(doorX, 72 + OY, 20, 16, (i, j, dx, dy, d) => d > 0.85 && dy < 0 ? rc(B.wall, 0.7 - dx * 0.2, i, j) : null);
    const nx0 = []; for (let k = 0; k < 12 && nx0.length < 2 + (rnd() < 0.4 ? 1 : 0); k++) { const x = Math.round(RR(40, 200)); if (Math.abs(x - doorX) > 40 && x - 18 > fL && x + 18 < fR && nx0.every(q => Math.abs(q - x) > 38)) nx0.push(x); }
    nx0.forEach(nx => niche(S, B, nx));
    torches = [[Math.max(fL + 4, doorX - 32), 64 + OY], [Math.min(fR - 5, doorX + 32), 64 + OY]];
    if (rnd() < 0.5) {
      const cx = Math.round(RR(70, 170)), cy = Math.round(FLOOR + RR(30, 56));
      if (cx - 38 > edgeL[cy] && cx + 38 < edgeR[cy] && cx - 30 > edgeL[cy - 14] && cx + 30 < edgeR[cy - 14]) {
      S.ellipse(cx, cy, 34, 15, (i, j, dx, dy, d) => rc(B.wall, d > 0.85 ? 0.78 : 0.55 + (hash(i >> 2, j >> 2) - 0.5) * 0.15 - dy * 0.1, i, j));
      S.ellipse(cx, cy + 4, 34, 15, (i, j, dx, dy, d) => dy > 0.5 && d > 0.6 ? rc(B.wall, 0.3, i, j) : null);
      S.ellipse(cx, cy - 2, 20, 8, (i, j, dx, dy, d) => { if (d > 0.8) S.dark(i, j, 0.5); return null; });
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; candles.push([cx + Math.cos(a) * 30, cy + Math.sin(a) * 12]); }
    } }
    if (shape === 'pit') { // abismo no meio do salão
      const px = Math.round(RR(92, 148)), py = Math.round(FLOOR + (VH - FLOOR) * RR(0.4, 0.52)), pr = Math.round(RR(22, 28)), prx = pr + 4, pry = (pr + 4) / 1.6;
      S.ellipse(px, py, prx + 2, pry + 2, (i, j, dx, dy, d) => d > 0.86 ? rc(B.wall, 0.62 - dy * 0.3 + (hash(i >> 1, j, 3) - 0.5) * 0.2, i, j) : null);
      S.ellipse(px, py, prx, pry, (i, j, dx, dy, d) => { const dep = (dy + 1) / 2; if (dep < 0.42) return rc(B.wall, 0.42 - dep * 0.8 - (hash(i, j >> 1, 4) - 0.5) * 0.1 + ((j + 1) % 5 === 0 ? -0.1 : 0), i, j); return hash(i, j, 5) < 0.008 ? rc(biome === 'void' ? R.magic : R.crystal, 0.7, i, j) : hex(dep < 0.55 ? '#08060a' : '#020203'); });
      obst.push({ x: px, y: py, r: pr, pit: 1 });
    }
    const wide = y => edgeR[y] - edgeL[y] > 96;
    const free = (x, y, d) => obst.every(o => Math.hypot(o.x - x, (o.y - y) * 1.4) > d + o.r) && Math.hypot(x - home.x, y - home.y) > 46 && Math.abs(x - doorX) + Math.abs(y - FLOOR) > 50
      && isFloor(x - d * 0.45, y) && isFloor(x + d * 0.45, y) && isFloor(x, y - 12) && isFloor(x, y + 8) && wide(y) && wide(Math.min(VH - 1, y + 14)) && wide(Math.max(FLOOR, y - 14));
    const place = (n, d, fn) => { for (let k = 0, tries = 0; k < n && tries < 120; tries++) { const y = Math.round(RR(FLOOR + 40, VH - 110)), x = Math.round(RR(edgeL[y] + 14, edgeR[y] - 14)); if (!free(x, y, d)) continue; fn(x, y, k); k++; } };
    const spot = (y0, y1) => { for (let n = 0; n < 40; n++) { const y = Math.round(RR(y0, y1)), x = Math.round(RR(edgeL[y] + 6, edgeR[y] - 6)); if (isFloor(x, y) && free(x, y, 4)) return [x, y]; } return null; };
    if (biome !== 'fungus' && rnd() < 0.75) place(1 + Math.floor(rnd() * 3), 30, (x, y, k) => { obst.push({ x, y, r: 7 }); props.push({ x, y, cv: pillar(B, rnd() < 0.4, k) }); });
    if (biome === 'moss') {
      const root = (x, y, a, len, w) => { for (let k = 0; k < len; k++) { for (let q = 0; q < w; q++) S.p(x + q * 0.6, y + q, rc(R.wood, 0.25 + q * 0.12, x | 0, y | 0)); x += Math.cos(a); y += Math.sin(a); a += (hash(k, len, 3) - 0.5) * 0.35; if (k % 14 === 13 && w > 1) root(x, y, a + 0.7, len * 0.5, w - 1); } };
      const lft = rnd() < 0.5; root(lft ? 4 : 236, 60 + OY, lft ? 0.6 : 2.5, 60 + rnd() * 30, 3); root(edgeL[FLOOR + 100], FLOOR + RR(40, 200), 0.15, 40, 2);
    } else if (biome === 'mine') {
      const ry = Math.round(RR(FLOOR + 60, VH - 130)); for (let x = edgeL[ry]; x < edgeR[ry]; x++) { if (x % 6 === 0) S.rect(x, ry - 1, 2, 7, R.wood[2]); S.p(x, ry, R.metal[5]); S.p(x, ry + 5, R.metal[4]); }
      for (let n = 0; n < 3; n++) { const by = Math.round(FLOOR + RR(20, 220)), cx = n === 0 ? edgeL[by] + 8 : n === 1 ? edgeR[by] - 8 : RR(50, 190); crystal(S, cx, by, 4, n + sd); lights.push({ x: cx, y: by - 8, r: 46, c: LC.cyan, i: 0.85, pulse: 1 }); }
      place(2, 24, (x, y) => { obst.push({ x, y, r: 9 }); props.push({ x, y, cv: crate() }); });
    } else if (biome === 'fungus') {
      place(3 + Math.floor(rnd() * 2), 26, (x, y, k) => { obst.push({ x, y, r: 8 }); props.push({ x, y, cv: mushroom(k, rnd) }); lights.push({ x, y: y - 22, r: 40, c: k % 2 ? LC.violet : LC.green, i: 0.7, pulse: 1 }); });
      for (let n = 0; n < 14; n++) { const x = RR(24, 216), y = RR(FLOOR + 10, VH - 70); if (!isFloor(x, y)) continue; S.p(x, y, hex('#c6ff6a')); S.p(x, y - 1, hex('#7bd04a')); Gl.p(x, y, hex('#c6ff6a')); }
    } else if (biome === 'ice') {
      for (let x = 17; x < W - 17; x += 3 + Math.floor(hash(x, sd, 6) * 5)) { const h = 3 + Math.floor(hash(x, 1 + sd, 6) * 9); for (let j = 0; j < h; j++) { const w = Math.max(0, Math.round((1 - j / h) * 1.5)); for (let i = -w; i <= w; i++) S.p(x + i, FLOOR - 2 + j, rc(R.crystal, 0.75 - j / h * 0.3 + (i < 0 ? 0.15 : 0), x + i, j)); } }
      place(3, 20, (x, y, n) => { crystal(S, x, y, 5, n + sd + 4); obst.push({ x, y: y - 2, r: 7 }); lights.push({ x, y: y - 8, r: 50, c: LC.cyan, i: 0.8, pulse: 1 }); });
    } else if (biome === 'sunken') {
      place(2, 26, (x, y) => { const rx = Math.round(RR(16, 26)), ry = Math.round(rx * 0.45); S.ellipse(x, y, rx + 2, ry + 1, (i, j, dx, dy, d) => d > 0.85 ? rc(R.sunkS, 0.7 - dy * 0.3, i, j) : rc(R.crystal, 0.18 + (Math.sin(i * 0.8 + j * 1.3) > 0.85 ? 0.3 : 0), i, j)); zones.push({ x, y, rx, ry, kind: 'water', life: 1e9, t: 99 }); lights.push({ x, y, r: rx * 2.4, c: LC.cyan, i: 0.45, pulse: 1 }); });
      for (const sx of [edgeL[WALL_F + 10] + 4, edgeR[WALL_F + 10] - 4]) for (let k = 0; k < 3; k++) { let x = sx + (k - 1) * 3, y = WALL_F + 40; for (let j = 0; j < 30; j++) { S.p(x, y - j, rc(R.moss, 0.45, x, j)); x += Math.sin(j / 3 + k) * 0.5; } }
    } else if (biome === 'lava') {
      place(2, 30, (x, y) => {
        const rx = Math.round(RR(18, 28)), ry = Math.round(rx * 0.45);
        S.ellipse(x, y, rx + 3, ry + 2, (i, j, dx, dy, d) => d > 0.8 ? rc(R.basalt, 0.6 - dy * 0.3, i, j) : rc(R.fire, 0.45 + fbm(i / 4, j / 3, 2) * 0.4, i, j));
        Gl.ellipse(x, y, rx - 1, ry - 1, R.fire[4]);
        zones.push({ x, y, rx, ry, kind: 'lava', life: 1e9, t: 99 }); lights.push({ x, y: y - 4, r: rx * 3, c: LC.fire, i: 1.05, f: 0.12 });
      });
    } else if (biome === 'blood') {
      for (let n = 0; n < 3; n++) { const x = RR(40, 200), y = RR(FLOOR + 40, VH - 110); if (!isFloor(x - 12, y) || !isFloor(x + 12, y)) continue; S.ellipse(x, y, RR(8, 16), RR(3, 6), (i, j, dx, dy, d) => rc(R.crimson, 0.2 + (d < 0.4 && dy < 0 ? 0.25 : 0), i, j)); }
      for (let n = 0; n < 4; n++) { const x = Math.round(RR(30, 210)); for (let j = 0; j < 10 + n * 4; j++) if (j % 2 === 0) S.p(x, WALL_T + j, R.metal[3]); else S.p(x, WALL_T + j, R.metal[1]); }
      place(3, 20, (x, y) => { for (let k = 0; k < 9; k++) S.ellipse(x + (k % 3 - 1) * 3, y - Math.floor(k / 3) * 2, 2, 1.5, (i, j) => rc(R.bone, 0.6 + hash(i, j) * 0.3, i, j)); S.p(x, y - 7, hex('#f1ecdc')); });
    } else if (biome === 'clock') {
      for (let n = 0; n < 3; n++) gear(S, RR(30, 210), RR(WALL_T + 4, WALL_F + 30), RR(6, 12), n);
      place(2, 26, (x, y, k) => { obst.push({ x, y, r: 9 }); props.push({ x, y, cv: gearProp(k) }); lights.push({ x, y: y - 14, r: 30, c: LC.cyan, i: 0.6, pulse: 1 }); });
      for (const px of [edgeL[WALL_F + 20] + 6, edgeR[WALL_F + 20] - 6]) for (let y = WALL_F; y < FLOOR + 2; y++) { S.p(px, y, rc(R.metal, 0.6, px, y)); S.p(px + 1, y, rc(R.metal, 0.35, px, y)); if (y % 40 === 0) S.rect(px - 1, y, 4, 3, R.brass[5]); }
    } else if (biome === 'void') {
      for (let n = 0; n < 4; n++) { const q = spot(FLOOR + 60, VH - 140); if (q) floating.push({ x: q[0], y: q[1], r: RR(4, 8), ph: n * 1.7, ramp: R.voidS, c: LC.violet }); }
      for (let n = 0; n < 3; n++) { const q = spot(FLOOR + 40, VH - 120); if (!q) continue; const [x, y] = q; S.ellipse(x, y, RR(6, 12), RR(3, 5), (i, j) => hash(i, j, 5) < 0.04 ? hex('#d6aeff') : hex('#030206')); }
    } else if (biome === 'eclipse') {
      for (let n = 0; n < 5; n++) { const q = spot(FLOOR + 50, VH - 140); if (q) floating.push({ x: q[0], y: q[1], r: RR(2, 4), ph: n * 1.3, ramp: R.gold, c: LC.gold }); }
      S.ellipse(W / 2, 22, 14, 14, (i, j, dx, dy, d) => d > 0.85 ? rc(R.gold, 0.9, i, j) : hex('#000000'));
      for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, l = 17 + (k % 2) * 5; for (let r = 15; r < l; r++) { S.p(W / 2 + Math.cos(a) * r, 22 + Math.sin(a) * r, rc(R.gold, 0.9 - (r - 15) / 8, k, r)); Gl.p(W / 2 + Math.cos(a) * r, 22 + Math.sin(a) * r, hex('#ffc043')); } }
    }
    decorate(S, B, rnd, RR, place, spot);
    obst = obst.filter(o => o.r > 0);
    if (biome !== 'void' && biome !== 'eclipse') for (let n = 0; n < 5; n++) { const bx = RR(30, 205), by = RR(FLOOR + 30, VH - 100); if (!isFloor(bx, by) || !isFloor(bx + 8, by)) continue; for (let i = 0; i < 7; i++) S.p(bx + i, by + (i > 3 ? 1 : 0), R.bone[5]); S.p(bx - 1, by - 1, R.bone[6]); S.p(bx + 7, by + 2, R.bone[6]); }
    for (let n = 0; n < 22; n++) { const rx = RR(24, 216), ry = FLOOR + 10 + rnd() * (VH - FLOOR - 40), rr = 1.5 + rnd() * 2.5; if (!isFloor(rx, ry)) continue; S.ellipse(rx, ry, rr * 1.3, rr, (i, j, dx, dy) => rc(B.wall, 0.6 - dx * 0.25 - dy * 0.3, i, j)); }
    S.flush(); bg = S.c; emis = []; for (let i = 0; i < W * VH; i++) if (Gl.d[i * 4 + 3]) emis.push(i);
  }
  // =================== objetos espalhados pela sala ===================
  const OUTC = hex('#0b0807');
  function outl(P) {
    const { w, h, d } = P, o = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (d[(y * w + x) * 4 + 3]) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h && d[(Y * w + X) * 4 + 3]) { o.push([x, y]); break; } } }
    o.forEach(([x, y]) => P.p(x, y, OUTC));
  }
  const fin = P => { outl(P); P.flush(); return P.c; };
  const er = (P, x, y) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < P.w && y < P.h) P.d[(y * P.w + x) * 4 + 3] = 0; };
  function vaseP(rnd, k) {
    const P = new Surf(18, 24), r = rnd(), ramp = r < 0.55 ? R.clay : r < 0.8 ? R.bone : R.metal, bh = 6 + rnd() * 2.5, rx = 5 + rnd() * 1.6, cy = 19 - bh, band = Math.round(cy - bh * 0.35);
    P.ellipse(9, cy, rx, bh, (i, j, dx, dy, d) => { if (j === band || j === band + 3) return rc(ramp === R.clay ? R.gold : ramp, ramp === R.clay ? 0.45 - dx * 0.25 : 0.25, i, j); return rc(ramp, 0.62 - dx * 0.4 - dy * 0.12 - (d > 0.9 ? 0.12 : 0) + (hash(i, j, k) - 0.5) * 0.06, i, j); });
    const ny = Math.round(cy - bh) + 1; P.rect(7, ny - 3, 4, 4, (i, j) => rc(ramp, 0.5 - (i - 7) * 0.1, i, j)); P.ellipse(9, ny - 3, 3.2, 1.3, (i, j, dx, dy) => dy < 0 ? rc(ramp, 0.12, i, j) : rc(ramp, 0.78, i, j));
    if (rnd() < 0.4) { let x = 6 + rnd() * 6, y = band + 1; for (let q = 0; q < 5; q++) { P.p(x, y, rc(ramp, 0.1, 0, 0)); x += rnd() - 0.4; y += 1; } }
    if (rnd() < 0.3) P.ellipse(12, cy - 1, 2, 2.5, (i, j) => rc(ramp, 0.08, i, j)); // lasca
    return fin(P);
  }
  function statueP(rnd, B, k) {
    const P = new Surf(24, 50), ramp = biome === 'clock' ? R.metal : biome === 'eclipse' ? R.gold : rnd() < 0.5 ? R.stone : B.wall, base = 46, headless = rnd() < 0.3, armsUp = rnd() < 0.35;
    box(P, 2, base - 9, 20, 5, 4, ramp, k, false);
    for (let j = 0; j < 15; j++) { const hw = 4 + j * 0.28; for (let i = -hw; i <= hw; i++) P.p(12 + i, base - 10 - j, rc(ramp, 0.6 - i / hw * 0.34 + (Math.abs(i - 1.5) < 0.5 && j < 11 ? -0.14 : 0) + (Math.abs(i + 2) < 0.5 && j < 8 ? -0.1 : 0), 12 + i, j)); }
    P.ellipse(12, base - 29, 6.5, 6, (i, j, dx, dy) => rc(ramp, 0.68 - dx * 0.36 - dy * 0.12, i, j));
    for (const sx2 of [-1, 1]) P.ellipse(12 + sx2 * 6.2, base - 32, 3, 2.4, (i, j, dx, dy) => rc(ramp, 0.74 - dx * 0.3 - dy * 0.3, i, j));
    if (!headless) { P.ellipse(12, base - 39, 3.6, 4.2, (i, j, dx, dy) => rc(ramp, 0.72 - dx * 0.38 - dy * 0.1, i, j)); P.rect(10, base - 39, 5, 1, rc(ramp, 0.08, 0, 0)); P.p(12, base - 44, rc(ramp, 0.8, 0, 0)); }
    else P.ellipse(12, base - 35, 2.6, 1.4, (i, j) => rc(ramp, 0.25 + hash(i, j) * 0.3, i, j));
    if (armsUp) { for (let j = 0; j < 22; j++) { P.p(18, base - 30 - j * 0.6 - 2, rc(ramp, 0.85, 0, j)); P.p(19, base - 30 - j * 0.6 - 2, rc(ramp, 0.5, 0, j)); } }
    else { for (let j = 0; j < 19; j++) { P.p(12, base - 27 + j, rc(ramp, 0.9, 0, j)); P.p(13, base - 27 + j, rc(ramp, 0.42, 0, j)); } P.rect(9, base - 28, 7, 1, (i) => rc(ramp, 0.78 - (i - 9) * 0.06, i, 0)); P.ellipse(12.5, base - 29.5, 2, 1.3, (i, j, dx) => rc(ramp, 0.7 - dx * 0.3, i, j)); }
    if (biome === 'moss' || biome === 'sunken' || biome === 'fungus') for (let q = 0; q < 14; q++) { const x = 4 + Math.floor(hash(q, k, 3) * 16), y = base - 8 - Math.floor(hash(q, k, 4) * 34); if (P.g(x, y) && P.g(x, y)[3]) P.p(x, y, rc(R.moss, 0.4 + hash(q, k, 5) * 0.3, x, y)); }
    for (let q = 0, x = 8 + rnd() * 8, y = base - 30; q < 9; q++) { if (P.g(x, y) && P.g(x, y)[3]) P.p(x, y, rc(ramp, 0.1, 0, 0)); x += rnd() - 0.5; y += 1; }
    return fin(P);
  }
  function tableP(rnd, out) {
    const P = new Surf(30, 26), base = 22, ramp = rnd() < 0.6 ? R.wood : R.woodD;
    box(P, 2, base - 13, 26, 4, 7, ramp, 7);
    for (const lx of [3, 25]) P.rect(lx, base - 2, 2, 4, (i, j) => rc(ramp, 0.25, i, j));
    if (rnd() < 0.25) { for (let i = 2; i < 10; i++) er(P, i, base - 13 + Math.floor((i - 2) * 0.4)); } // canto quebrado (ignorado: p com null)
    const top = base - 11;
    let x = 4 + Math.floor(rnd() * 3);
    while (x < 24) { const r = rnd();
      if (r < 0.22) { P.rect(x, top - 3, 2, 4, (i, j) => rc(R.bone, j === 0 ? 0.95 : 0.75 - (i - x) * 0.2, i, j)); out.push([x + 1, top - 4]); x += 4; }
      else if (r < 0.42) { P.rect(x, top - 2, 3, 3, (i, j) => rc(R.metal, 0.6 - (i - x) * 0.15, i, j)); P.p(x + 3, top - 1, rc(R.metal, 0.4, 0, 0)); x += 5; }
      else if (r < 0.62) { const c = [R.red, R.crystal, R.slime, R.magic][Math.floor(rnd() * 4)]; P.rect(x, top - 1, 5, 2, (i, j) => rc(c, j ? 0.35 : 0.6, i, j)); P.rect(x, top, 5, 1, rc(R.bone, 0.8, 0, 0)); x += 6; }
      else if (r < 0.8) { P.ellipse(x + 2, top, 2.5, 1, (i, j, dx, dy) => rc(R.bone, 0.7 - dy * 0.3, i, j)); x += 6; }
      else x += 3; }
    return fin(P);
  }
  function shelfP(rnd) {
    const P = new Surf(24, 38), base = 34, top = base - 31, ramp = R.wood, cols = [R.red, R.crystal, R.slime, R.magic, R.wood, R.gold, R.cloth];
    P.rect(1, top, 22, 31, (i, j) => rc(ramp, i < 3 ? 0.5 - (i - 1) * 0.05 : i > 20 ? 0.28 : 0.1, i, j));
    P.rect(1, top - 2, 22, 2, (i, j) => rc(ramp, j ? 0.55 : 0.78, i, j));
    for (const sy of [top + 9, top + 19, base - 2]) {
      P.rect(3, sy, 18, 2, (i, j) => rc(ramp, j ? 0.35 : 0.62, i, j));
      let x = 4; while (x < 20) { if (rnd() < 0.18) { x += 2; continue; } const w = 1 + (rnd() < 0.5 ? 1 : 0), h = 5 + Math.floor(rnd() * 3), c = cols[Math.floor(rnd() * cols.length)]; if (x + w > 20) break; const lean = rnd() < 0.12 && x > 6; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.p(x + i + (lean ? Math.floor(j / 3) - 1 : 0), sy - 1 - j, rc(c, 0.55 - i * 0.18 + (j === h - 1 ? 0.15 : 0), x + i, j)); if (rnd() < 0.3) P.p(x, sy - 1 - Math.floor(h / 2), rc(R.gold, 0.6, 0, 0)); x += w + (rnd() < 0.3 ? 1 : 0); }
    }
    if (rnd() < 0.4) { P.ellipse(16, top + 6, 2, 2, (i, j, dx, dy) => rc(R.bone, 0.85 - dx * 0.3 - dy * 0.3, i, j)); P.p(15, top + 6, OUTC); P.p(17, top + 6, OUTC); }
    if (rnd() < 0.5) for (let q = 0; q < 6; q++) P.p(2 + q, top + q, rc(R.bone, 0.85, 0, 0)), P.p(2 + q, top + 2 * q, rc(R.bone, 0.7, 0, 0)); // teia
    return fin(P);
  }
  function barrelP(rnd, k) { const P = new Surf(16, 20); cyl(P, 2, 2, 12, 13, R.wood, [0.18, 0.82], k); if (rnd() < 0.4) P.ellipse(8, 5, 4, 1.4, (i, j) => rc(biome === 'lava' ? R.fire : R.slime, 0.5, i, j)); return fin(P); }
  function rockP(rnd, B) {
    const P = new Surf(26, 20), ramp = biome === 'ice' ? R.iceS : B.wall;
    const blobs = [[13, 13, 9, 6.5]]; if (rnd() < 0.7) blobs.push([6 + rnd() * 2, 15, 5, 3.6]); if (rnd() < 0.6) blobs.push([19 + rnd() * 2, 15.5, 4.5, 3.2]);
    blobs.forEach(([x, y, rx, ry], n) => P.ellipse(x, y, rx, ry, (i, j, dx, dy, d) => { let t = 0.66 - dx * 0.3 - dy * 0.4 - (d > 0.88 ? 0.12 : 0) + (fbm(i / 3, j / 3, n + 3) - 0.5) * 0.3; if (Math.abs(fbm(i / 5, j / 4, 9 + n) - 0.5) < 0.03) t = 0.12; if (dy < -0.4 && (biome === 'moss' || biome === 'sunken') && fbm(i / 4, j / 3, 5) > 0.5) return rc(R.moss, 0.45 + hash(i, j) * 0.2, i, j); if (biome === 'ice' && dy < -0.5) return rc(R.bone, 0.9, i, j); return rc(ramp, t, i, j); }));
    return fin(P);
  }
  function rackP(rnd) {
    const P = new Surf(26, 30), base = 26;
    for (const px of [3, 21]) P.rect(px, base - 17, 2, 18, (i, j) => rc(R.wood, i === px ? 0.55 : 0.3, i, j));
    for (const by of [base - 15, base - 6]) P.rect(2, by, 22, 2, (i, j) => rc(R.wood, j ? 0.3 : 0.62, i, j));
    let x = 6; while (x < 20) { const kind = rnd(), lean = (rnd() - 0.5) * 0.25;
      if (kind < 0.5) { for (let j = 0; j < 22; j++) P.p(x + j * lean, base - 1 - j, rc(R.wood, 0.5, x, j)); P.ellipse(x + 22 * lean, base - 24, 1.2, 2.5, (i, j, dx) => rc(R.metal, 0.75 - dx * 0.3, i, j)); }
      else if (kind < 0.8) { for (let j = 0; j < 16; j++) { P.p(x, base - 3 - j, rc(R.metal, 0.85, x, j)); P.p(x + 1, base - 3 - j, rc(R.metal, 0.45, x, j)); } P.rect(x - 2, base - 3, 6, 1, rc(R.gold, 0.5, 0, 0)); }
      else { for (let j = 0; j < 18; j++) P.p(x, base - 1 - j, rc(R.wood, 0.45, x, j)); P.ellipse(x + 2, base - 17, 2.5, 3, (i, j, dx) => rc(R.metal, 0.7 - dx * 0.3, i, j)); }
      x += 4 + Math.floor(rnd() * 2); }
    return fin(P);
  }
  function sarcoP(rnd, B, k) {
    const P = new Surf(32, 24), base = 20, ramp = biome === 'eclipse' ? R.gold : biome === 'blood' ? R.bloodS : rnd() < 0.5 ? R.stone : B.wall, open = rnd() < 0.3;
    box(P, 2, base - 15, 28, 6, 9, ramp, k, false);
    if (open) { P.rect(5, base - 13, 22, 5, (i, j) => j < 1 ? rc(ramp, 0.2, i, j) : hex('#050407')); for (let q = 0; q < 6; q++) P.p(9 + q * 2, base - 11 + (q % 2), rc(R.bone, 0.8, q, 0)); }
    else { P.rect(15, base - 14, 2, 7, (i, j) => rc(ramp, 0.95, i, j)); P.rect(11, base - 12, 10, 2, (i, j) => rc(ramp, j ? 0.55 : 0.95, i, j)); for (let i = 4; i < 28; i += 3) P.p(i, base - 15, rc(ramp, 0.4, i, 0)); }
    for (let i = 4; i < 28; i += 5) P.rect(i, base - 7, 2, 4, (ii, j) => rc(ramp, 0.2, ii, j));
    if (rnd() < 0.5) { for (let i = 0; i < 5; i++) for (let j = 0; j < 4 - i; j++) er(P, 28 - i, base - 15 + j); }
    if (biome === 'moss' || biome === 'sunken') for (let q = 0; q < 10; q++) P.p(3 + Math.floor(hash(q, k, 7) * 26), base - 15 + Math.floor(hash(q, k, 8) * 3), rc(R.moss, 0.5, q, k));
    return fin(P);
  }
  function candP(out) {
    const P = new Surf(16, 32), base = 29, ramp = R.metal;
    P.rect(4, base, 8, 1, (i) => rc(ramp, 0.5 - (i - 4) * 0.04, i, 0)); P.rect(5, base - 1, 6, 1, rc(ramp, 0.65, 0, 0));
    for (let j = 1; j < 21; j++) { P.p(7, base - j, rc(ramp, 0.75, 0, j)); P.p(8, base - j, rc(ramp, 0.35, 0, j)); }
    for (let i = 2; i <= 13; i++) P.p(i, base - 20 + (i > 4 && i < 11 ? 1 : 0), rc(ramp, 0.55, i, 0));
    for (const cx of [2, 7, 13]) { P.rect(cx, base - 24, 2, 4, (i, j) => rc(R.bone, j === 0 ? 0.95 : 0.7 - (i - cx) * 0.25, i, j)); P.p(cx + (cx === 13 ? -1 : 1), base - 20, rc(R.bone, 0.6, 0, 0)); out.push([cx + 1, base - 25]); }
    return fin(P);
  }
  // decalques no chão (desenhados direto no fundo)
  function corpse(S, x, y, rnd) {
    const fl = rnd() < 0.5 ? -1 : 1, P = (i, j, c) => S.p(x + i * fl, y + j, c), armored = rnd() < 0.55;
    S.ellipse(x, y + 1, 12, 4, (i, j, dx, dy, d) => { S.dark(i, j, 0.68 + d * 0.32); return null; });
    if (biome === 'blood' || rnd() < 0.3) S.ellipse(x - 2 * fl, y + 2, 7, 2.5, (i, j, dx, dy, d) => rc(R.red, 0.12 + (d < 0.5 ? 0.12 : 0), i, j));
    for (const [ax, ay] of [[-9, 2], [-9, -1]]) for (let i = 0; i < 6; i++) P(ax + i, ay + (i > 3 ? 0 : 0), rc(R.bone, 0.75 - i * 0.03, i, 0));
    if (armored) { for (let j = -3; j <= 2; j++) for (let i = -3; i <= 4; i++) if (i * i / 18 + j * j / 8 < 1) P(i, j, rc(R.metal, 0.6 - j * 0.12 - i * 0.03, i, j)); for (let i = -2; i <= 4; i++) P(i, 3, rc(R.red, 0.35, i, 0)); }
    else { for (let k = 0; k < 4; k++) for (let j = -2; j <= 2; j++) P(-2 + k * 2, j, rc(R.bone, j === 0 ? 0.5 : 0.85, k, j)); for (let i = -3; i <= 5; i++) P(i, 0, rc(R.bone, 0.7, i, 0)); }
    for (let j = -2; j <= 1; j++) for (let i = 0; i < 5; i++) if (i * i / 6 + j * j / 3 < 1.4) P(7 + i, j, armored ? rc(R.metal, 0.72 - j * 0.2, i, j) : rc(R.bone, 0.9 - j * 0.12, i, j));
    if (!armored) { P(8, -1, OUTC); P(10, -1, OUTC); P(9, 1, OUTC); } else P(8, 0, OUTC), P(9, 0, OUTC), P(10, 0, OUTC);
    for (let i = 0; i < 7; i++) P(3 + i, -3 - Math.floor(i * 0.4), rc(R.bone, 0.8, i, 0));
    if (rnd() < 0.6) { const sx2 = Math.round(rnd() * 6 - 2); for (let i = 0; i < 12; i++) P(-6 + sx2 + i, 5, rc(R.metal, i < 3 ? 0.3 : 0.75, i, 0)); P(-3 + sx2, 4, rc(R.gold, 0.5, 0, 0)); P(-3 + sx2, 6, rc(R.gold, 0.4, 0, 0)); }
  }
  function rubble(S, x, y, rnd, B) {
    for (let n = 0; n < 5 + rnd() * 4; n++) { const rx = 1.2 + rnd() * 2.6, ox = (rnd() - 0.5) * 16, oy = (rnd() - 0.5) * 6; S.ellipse(x + ox, y + oy, rx * 1.3, rx, (i, j, dx, dy) => rc(B.wall, 0.66 - dx * 0.25 - dy * 0.35, i, j)); }
    if (rnd() < 0.6) { const bx = Math.round(x + (rnd() - 0.5) * 10), by = Math.round(y - 2); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) S.p(bx + i, by + j, rc(B.wall, j === 0 ? 0.8 : 0.5 - i * 0.03, i, j)); }
  }
  function plant(S, x, y, rnd, k) {
    if (biome === 'ice') { crystal(S, x, y, 3, k); return; }
    if (biome === 'fungus') { for (let n = 0; n < 3 + rnd() * 3; n++) { const ox = x + (rnd() - 0.5) * 10, h = 2 + Math.floor(rnd() * 4), cr = 1.5 + rnd() * 2; for (let j = 0; j < h; j++) S.p(ox, y - j, rc(R.bone, 0.7, n, j)); S.ellipse(ox, y - h, cr, cr * 0.6, (i, j, dx, dy) => rc(n % 2 ? R.shroom : R.crystal, 0.65 - dy * 0.3 - dx * 0.2, i, j)); } return; }
    const ramp = biome === 'sunken' ? R.slime : R.moss, n = 6 + Math.floor(rnd() * 5);
    for (let q = 0; q < n; q++) { let a = -Math.PI / 2 + (q / (n - 1) - 0.5) * 2.6 + (rnd() - 0.5) * 0.3, px = x, py = y; const len = 5 + rnd() * 6; for (let j = 0; j < len; j++) { S.p(px, py, rc(ramp, 0.25 + j / len * 0.55, q, j)); if (j % 2 && j > 1) S.p(px + Math.cos(a + 1.4), py + Math.sin(a + 1.4), rc(ramp, 0.5, q, j)); px += Math.cos(a); py += Math.sin(a) * 0.8; a += (a < -Math.PI / 2 ? -0.08 : 0.08); } }
    if (rnd() < 0.4) S.p(x + 1, y - 4, rc(R.red, 0.6, 0, 0)), S.p(x - 3, y - 6, rc(R.gold, 0.7, 0, 0));
  }
  function cobweb(S, cx, cy, dir) {
    for (let q = 0; q < 5; q++) { const a = (q / 4) * Math.PI / 2; for (let r = 0; r < 16; r++) S.p(cx + Math.cos(a) * r * dir, cy + Math.sin(a) * r, rc(R.bone, 0.55, q, r), 0.6); }
    for (const rr of [5, 9, 13]) for (let q = 0; q <= 12; q++) { const a = (q / 12) * Math.PI / 2; S.p(cx + Math.cos(a) * rr * dir, cy + Math.sin(a) * rr * (0.9 + (q % 2) * 0.1), rc(R.bone, 0.5, q, rr), 0.5); }
  }
  const DECOR = {
    moss: ['vase', 'vase', 'statue', 'rock', 'sarco', 'cand', 'shelf'], mine: ['barrel', 'barrel', 'rock', 'rock', 'rack', 'table', 'crate'], fungus: ['vase', 'rock', 'rock', 'barrel', 'statue'],
    ice: ['statue', 'statue', 'vase', 'rock', 'sarco', 'cand'], sunken: ['vase', 'vase', 'statue', 'rock', 'sarco'], lava: ['barrel', 'rack', 'rack', 'rock', 'statue', 'table'],
    blood: ['sarco', 'sarco', 'cand', 'cand', 'vase', 'table', 'shelf'], clock: ['shelf', 'shelf', 'table', 'barrel', 'rack', 'cand'], void: ['statue', 'rock', 'vase', 'cand'], eclipse: ['statue', 'statue', 'vase', 'sarco', 'cand', 'shelf']
  };
  const DR = { vase: 4, statue: 8, rock: 8, sarco: 12, cand: 4, shelf: 10, table: 11, barrel: 6, rack: 10, crate: 9 };
  function decorate(S, B, rnd, RR, place, spot) {
    const list = DECOR[biome] || DECOR.moss, n = 4 + Math.floor(rnd() * 5);
    place(n, 20, (x, y, k) => {
      const kind = list[Math.floor(rnd() * list.length)], fl = [];
      const cv = kind === 'vase' ? vaseP(rnd, k) : kind === 'statue' ? statueP(rnd, B, k) : kind === 'rock' ? rockP(rnd, B) : kind === 'sarco' ? sarcoP(rnd, B, k) : kind === 'cand' ? candP(fl) : kind === 'shelf' ? shelfP(rnd) : kind === 'table' ? tableP(rnd, fl) : kind === 'barrel' ? barrelP(rnd, k) : kind === 'rack' ? rackP(rnd) : crate();
      obst.push({ x, y, r: DR[kind] }); props.push({ x, y, cv, sw: Math.max(6, cv.width * 0.4) });
      const ox = x - cv.width / 2, oy = y - cv.height + 4;
      fl.forEach(([fx, fy], q) => lights.push({ x: ox + fx, y: oy + fy - 2, r: kind === 'cand' ? 34 : 26, c: B.tl === LC.fire ? LC.candle : B.tl, i: 0.6, f: 0.12, flame: [ox + fx, oy + fy + 1, 0.42] }));
      if (kind === 'vase' && rnd() < 0.5) { const q = spot(y - 10, y + 10); if (q) for (let m = 0; m < 4; m++) S.ellipse(q[0] + (rnd() - 0.5) * 8, q[1] + (rnd() - 0.5) * 3, 1.5, 1, (i, j) => rc(R.clay, 0.5, i, j)); }
    });
    const flat = (cnt, fn) => { for (let k = 0; k < cnt; k++) { const q = spot(FLOOR + 30, VH - 90); if (q) fn(q[0], q[1], k); } };
    flat(Math.floor(rnd() * 2.6), (x, y) => corpse(S, x, y, rnd));
    flat(1 + Math.floor(rnd() * 3), (x, y) => rubble(S, x, y, rnd, B));
    if (!['lava', 'clock', 'void', 'eclipse', 'blood'].includes(biome)) flat(2 + Math.floor(rnd() * 3), (x, y, k) => plant(S, x, y, rnd, k));
    if (rnd() < 0.6) cobweb(S, edgeL[FLOOR] + 1, WALL_F + 1, 1);
    if (rnd() < 0.6) cobweb(S, edgeR[FLOOR] - 2, WALL_F + 1, -1);
  }
  function niche(S, B, nx) {
    S.ellipse(nx, 70 + OY, 15, 12, hex('#070a0a')); S.rect(nx - 15, 70 + OY, 30, 40, hex('#070a0a'));
    if (biome === 'mine') { S.rect(nx - 13, 72 + OY, 3, 38, (i) => rc(R.wood, 0.5, i, 0)); S.rect(nx + 10, 72 + OY, 3, 38, (i) => rc(R.wood, 0.35, i, 0)); S.rect(nx - 15, 68 + OY, 30, 4, (i, j) => rc(R.wood, 0.62 - (j - 68 - OY) * 0.1, i, j)); for (let k = 0; k < 4; k++) S.ellipse(nx - 6 + k * 4, 104 + OY - (k % 2) * 2, 3, 2, (i, j, dx, dy) => rc(R.gold, 0.6 - dy * 0.3, i, j)); }
    else if (biome === 'lava' || biome === 'blood') { S.ellipse(nx, 102 + OY, 9, 4, (i, j, dx, dy) => rc(R.metal, 0.4 - dy * 0.3, i, j)); S.rect(nx - 1, 104 + OY, 3, 6, R.metal[2]); lights.push({ x: nx, y: 96 + OY, r: 50, c: BIO[biome].tl, i: 1, f: 0.25, flame: [nx, 100 + OY, 1.3] }); }
    else if (biome === 'clock') { gear(S, nx, 88 + OY, 9, nx); lights.push({ x: nx, y: 88 + OY, r: 34, c: LC.cyan, i: 0.6, pulse: 1 }); }
    else {
      const sr = biome === 'ice' ? R.crystal : biome === 'void' ? R.magic : biome === 'eclipse' ? R.gold : biome === 'fungus' ? R.shroom : biome === 'sunken' ? R.sunkS : R.stoneG;
      for (let j = 0; j < 36; j++) { const half = 3 + j * 0.2 + (j < 9 ? 2 - Math.abs(j - 4) * 0.3 : 0); for (let i = -half; i <= half; i++) { let t = 0.45 - i / half * 0.25 + (Math.abs(Math.sin(i * 1.3)) < 0.2 ? -0.12 : 0); if (j < 9 && j > 3 && Math.abs(i) < 2.5) t = 0.06; S.p(nx + i, 70 + OY + j, rc(sr, t, nx + i | 0, j)); } }
      lights.push({ x: nx, y: 104 + OY, r: 30, c: BIO[biome].tl === LC.fire ? LC.candle : BIO[biome].tl, i: 0.6, f: 0.1, flame: [nx - 10, 105 + OY, 0.6], flame2: [nx + 10, 105 + OY, 0.6] });
    }
    S.rect(nx - 17, 106 + OY, 34, 4, (i, j) => rc(B.wall, j === 106 + OY ? 0.85 : 0.5, i, j));
  }
  function pillar(B, broken, k) {
    const P = new Surf(18, 46), base = 42, h = broken ? 20 + (k % 3) * 5 : 34;
    for (let i = 2; i < 16; i++) {
      const top = broken ? h - Math.round(hash(i >> 1, k, 9) * 6) : h, n = (i - 9) / 7;
      for (let j = 0; j < top; j++) { const t = 0.6 - n * 0.35 - Math.abs(n) * 0.1 + ((j % 9) === 0 ? -0.15 : 0) + (hash(i, j, k) - 0.5) * 0.08; P.p(i, base - j, rc(B.wall, t, i, j)); }
      if (broken) P.p(i, base - top, rc(B.wall, 0.82, i, 0));
    }
    if (!broken) for (let i = 0; i < 18; i++) for (let j = 0; j < 4; j++) P.p(i, base - h - j, rc(B.wall, j === 3 ? 0.85 : 0.55 - (i - 9) / 18 * 0.3, i, j));
    for (let i = 1; i < 17; i++) for (let j = 0; j < 3; j++) P.p(i, base - 2 + j, rc(B.wall, 0.5 - (i - 9) / 18 * 0.3 - j * 0.1, i, j));
    if (biome === 'moss' || biome === 'sunken') for (let j = 0; j < 12; j++) if (hash(j, k, 4) < 0.6) P.p(3 + Math.round(hash(j, k, 5) * 4), base - j - Math.round(hash(j, k, 6) * 10), rc(R.moss, 0.5, j, k));
    if (biome === 'ice') for (let i = 2; i < 16; i++) P.p(i, base - (broken ? 18 : h + 3), rc(R.bone, 0.9, i, 0));
    if (biome === 'eclipse') for (let j = 4; j < h; j += 9) for (let i = 2; i < 16; i++) P.p(i, base - j, rc(R.gold, 0.6, i, j));
    P.flush(); return P.c;
  }
  function crate() { const P = new Surf(18, 20); box(P, 0, 4, 18, 12, 6, R.wood, 3); P.flush(); return P.c; }
  function mushroom(k, rnd) {
    const P = new Surf(26, 34), cap = k % 2 ? R.shroom : R.crystal, h = 14 + Math.floor(rnd() * 8);
    for (let j = 0; j < h; j++) for (let i = -3; i <= 3; i++) P.p(13 + i, 32 - j, rc(R.bone, 0.55 - i * 0.08, i, j));
    P.ellipse(13, 32 - h, 12, 7, (i, j, dx, dy, d) => rc(cap, 0.6 - dy * 0.35 - dx * 0.2 - (d > 0.9 ? 0.2 : 0), i, j));
    P.ellipse(13, 34 - h, 11, 2, (i, j, dx, dy) => dy > 0 ? rc(cap, 0.15, i, j) : null);
    for (let n = 0; n < 4; n++) P.ellipse(6 + n * 5, 29 - h + (n % 2) * 2, 1.5, 1, hex('#f1ecdc'));
    P.flush(); return P.c;
  }
  function gear(S, cx, cy, r, sd2) {
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + sd2; for (let q = r; q < r + 3; q++) { S.p(cx + Math.cos(a) * q, cy + Math.sin(a) * q, rc(R.brass, 0.6, k, q)); S.p(cx + Math.cos(a + 0.08) * q, cy + Math.sin(a + 0.08) * q, rc(R.brass, 0.5, k, q)); } }
    S.ellipse(cx, cy, r, r, (i, j, dx, dy, d) => d < 0.35 ? rc(R.brass, 0.2, i, j) : rc(R.brass, 0.55 - dy * 0.25 - dx * 0.15, i, j));
  }
  function gearProp(k) { const P = new Surf(26, 30); gear(P, 13, 14, 8, k); P.rect(11, 24, 4, 6, (i, j) => rc(R.metal, 0.5, i, j)); P.flush(); return P.c; }
  function fountainProp() { const P = new Surf(30, 30); P.ellipse(15, 22, 14, 6, (i, j, dx, dy, d) => d > 0.8 ? rc(R.stone, 0.7 - dy * 0.3, i, j) : rc(R.crystal, 0.35 + (Math.sin(i + j) > 0.8 ? 0.3 : 0), i, j)); P.rect(13, 8, 4, 12, (i, j) => rc(R.stone, 0.6 - (i - 13) * 0.1, i, j)); P.ellipse(15, 8, 6, 3, (i, j, dx, dy) => rc(R.stone, 0.75 - dy * 0.3, i, j)); P.flush(); return P.c; }
  function crystal(S, cx, by, n, sd2) {
    for (let k = 0; k < n; k++) {
      const h = 6 + hash(k, sd2, 1) * 10, w = 2 + hash(k, sd2, 2) * 2, ox = (k - n / 2) * 3.2 + hash(k, sd2, 3) * 2, lean = (hash(k, sd2, 4) - 0.5) * 0.6;
      for (let j = 0; j < h; j++) { const ww = w * (j > h - 4 ? (h - j) / 4 : 1); for (let i = -ww; i <= ww; i++) { const x = cx + ox + i + lean * (h - j), y = by - j; S.p(x, y, rc(R.crystal, 0.45 + (i < 0 ? 0.25 : -0.1) + (j > h - 3 ? 0.3 : 0), x | 0, y | 0)); } }
    }
  }
  function shapeEdges(rnd, sd) {
    const RR = (a, b) => a + rnd() * (b - a), wl = y => Math.round(12 + fbm(y / 26, 1, sd) * 20), wr = y => W - Math.round(12 + fbm(y / 26, 2, sd) * 20);
    edgeL.length = 0; edgeR.length = 0; let f;
    if (shape === 'round') {
      const cy = (FLOOR - 16 + VH - 24) / 2, ry = (VH - 24 - FLOOR + 16) / 2, rx = RR(98, 108);
      f = y => { const q = (y - cy) / ry, h = Math.max(44, rx * Math.sqrt(Math.max(0, 1 - q * q))) - fbm(y / 9, 3, sd) * 6; return [Math.round(120 - h), Math.round(120 + h)]; };
    } else if (shape === 'split') {
      const yA = Math.round(FLOOR + RR(112, 142)), yB = Math.round(yA + RR(52, 80)), span = () => { const r = rnd(); return r < 0.5 ? 'full' : r < 0.75 ? 'left' : 'right'; }, sA = span(), sB = span();
      const rng = (s, y) => s === 'left' ? [wl(y), 158 + Math.round(fbm(y / 14, 5, sd) * 12)] : s === 'right' ? [82 - Math.round(fbm(y / 14, 6, sd) * 12), wr(y)] : [wl(y), wr(y)];
      const lo = Math.max(sA === 'right' ? 108 : 56, sB === 'right' ? 108 : 56), hi = Math.min(sA === 'left' ? 132 : 184, sB === 'left' ? 132 : 184), cx = Math.round(RR(lo, hi)), hw = Math.round(RR(20, 26));
      f = y => y < yA ? rng(sA, y) : y < yB ? [cx - hw + Math.round(fbm(y / 8, 7, sd) * 4), cx + hw - Math.round(fbm(y / 8, 8, sd) * 4)] : rng(sB, y);
    } else if (shape === 'gallery') {
      const top = FLOOR + RR(84, 104), bot = VH - RR(112, 130), al = [];
      for (let y = top + 26; y < bot - 56; y += RR(70, 96)) { const r = rnd(); al.push([y, y + RR(40, 56), r < 0.4 ? -1 : r < 0.8 ? 1 : 0]); }
      f = y => { if (y < top || y >= bot) return [wl(y), wr(y)]; let l = 120 - 44 - Math.round(fbm(y / 10, 9, sd) * 6), r = 120 + 44 + Math.round(fbm(y / 10, 10, sd) * 6); for (const [a, b, s2] of al) if (y >= a && y < b) { if (s2 <= 0) l = wl(y) + 4; if (s2 >= 0) r = wr(y) - 4; } return [l, r]; };
    } else f = y => [wl(y), wr(y)];
    for (let y = 0; y < VH; y++) { const [l, r] = f(Math.max(FLOOR, y)); edgeL[y] = l; edgeR[y] = r; }
  }
  function resize(vh) { if (vh === SV && bg) return; SV = vh; build(); }

  function solve(o, rad) {
    let yy = clamp(Math.round(o.y), 0, VH - 1);
    const inRow = y => o.x >= edgeL[y] + rad && o.x <= edgeR[y] - rad;
    if (yy >= FLOOR && !inRow(yy) && (o.x < edgeL[yy] + rad - 3 || o.x > edgeR[yy] - rad + 3)) { // bateu numa face de parede: volta na vertical e escorrega para a passagem
      const mid = (edgeL[yy] + edgeR[yy]) / 2;
      for (let q = 1; q <= 7; q++) { if (yy + q < VH && inRow(yy + q)) { o.y = yy + q; yy += q; break; } if (yy - q >= FLOOR && inRow(yy - q)) { o.y = yy - q; yy -= q; break; } }
      o.x += Math.sign(mid - o.x) * 0.9;
    }
    o.x = clamp(o.x, (edgeL[yy] || 16) + rad, (edgeR[yy] || 224) - rad);
    for (const b of obst) { const dx = o.x - b.x, dy = (o.y - b.y) * 1.6, d = Math.hypot(dx, dy) || 1, m = b.r + rad; if (d < m) { o.x = b.x + dx / d * m; o.y = b.y + dy / d * m / 1.6; } }
  }

  // =================== inimigos ===================
  const BS = () => SP.biome[biome] || SP.biome.moss;
  const TYPES = {
    skel: { hp: 70, sp: 0.5, dmg: 9, rise: 26, wind: 22, reach: 14, s: () => (tick >> 4) & 1 ? BS().skel2 : BS().skel },
    slime: { hp: 50, sp: 0.42, dmg: 7, rise: 20, wind: 20, reach: 14, s: () => (tick >> 3) % 4 === 0 ? BS().slimeS : BS().slime },
    bat: { hp: 34, sp: 0.8, dmg: 5, fly: true, rise: 30, wind: 16, reach: 14, s: () => (tick >> 2) & 1 ? BS().bat2 : BS().bat1 },
    archer: { hp: 46, sp: 0.42, dmg: 8, rise: 26, wind: 34, ranged: 80, s: () => BS().skel },
    spider: { hp: 40, sp: 0.85, dmg: 8, rise: 18, wind: 22, leap: 1, reach: 60, s: () => (tick >> 2) & 1 ? BS().spider2 : BS().spider },
    wisp: { hp: 42, sp: 0.35, dmg: 7, fly: true, rise: 30, wind: 36, ranged: 74, cast: 1, s: () => (tick >> 4) & 1 ? BS().wisp2 : BS().wisp },
    brute: { hp: 260, sp: 0.3, dmg: 16, rise: 40, wind: 38, reach: 22, slam: 28, big: 1, s: () => BS().boss },
    boss: { hp: 1150, sp: 0.26, dmg: 15, rise: 70, wind: 30, reach: 26, big: 1, boss: true, s: () => BOSSART[biome].f[(tick >> 4) & 1] }
  };
  function mk(type, x, y, k = 1) {
    const T = TYPES[type], hp = Math.round(T.hp * F.hp * k), s = T.s();
    return { type, T, x, y, hp, max: hp, dmg: Math.round(T.dmg * F.dmg), cd: 40 + Math.random() * 50, flash: 0, kb: 0, sq: 0, ph: Math.random() * 6, rise: 0, wind: 0, stun: 0, bleed: 0, rad: T.boss ? 14 : T.big ? 9 : 6, oy: Math.round(s.h * 0.45), alpha: 1 };
  }
  function spawnAt(type, k = 1, near) {
    const rnd = Math.random; let x, y, n = 0;
    do { x = near ? near.x + (rnd() - 0.5) * 80 : 36 + rnd() * 168; y = near ? near.y + (rnd() - 0.5) * 60 : FLOOR + 24 + rnd() * (VH - FLOOR - 120); n++; }
    while (n < 30 && (Math.hypot(x - hero.x, y - hero.y) < (near ? 34 : 70) || obst.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 10)));
    y = clamp(y, FLOOR + 14, VH - 70); const e = mk(type, x, y, k); solve(e, 6); enemies.push(e); return e;
  }
  const pick = () => F.foes[Math.floor(Math.random() * F.foes.length)];
  const aggr = v => v * Math.max(0.72, 1 - F.id * 0.004);
  function waveSize() { return clamp(3 + Math.floor(F.id / 12) + Math.floor(Math.random() * 2), 3, 7); }
  function spawnWave(near) { const n = waveSize(); for (let i = 0; i < n; i++) spawnAt(pick(), 1, near); }
  const alive = () => enemies.filter(e => !e.dead && e.rise >= e.T.rise);
  function nearest(px, py, max = 1e9) { let best = null, bd = max; for (const e of alive()) { const d = Math.hypot(e.x - px, e.y - py) - e.rad; if (d < bd) { bd = d; best = e; } } return best; }
  const strongest = () => alive().sort((a, b) => b.hp - a.hp)[0];
  const bossOf = () => enemies.find(e => !e.dead && (e.T.boss || e.guard));

  function dmgText(x, y, v, crit, col) { texts.push({ x, y, v: String(v) + (crit ? '!' : ''), t: 0, crit, col: col || (crit ? '#ffd23a' : '#fbf8ee'), vx: (Math.random() - 0.5) * 0.6 }); }
  function hit(e, v, crit, kb = 0) {
    if (!e || e.dead || e.alpha < 0.5) return;
    if (run && run.bless) v = Math.round(v * 1.2);
    e.hp -= v; e.flash = 4; e.sq = 5; Sfx.play(crit ? 'crit' : 'hit'); if (crit) Sfx.buzz(12); if (kb && !e.T.boss) e.kb = Math.max(e.kb, kb * (e.T.big ? 0.35 : 0.7) * (e.wind > 0 ? 0.45 : 1));
    if (e.wind > 0 && !e.T.big && ((crit && Math.random() < 0.55) || kb >= 7)) { e.wind = 0; e.cd = 34; }
    dmgText(e.x + (Math.random() - 0.5) * 8, e.y - e.oy * 2 - 4, v, crit);
    if (crit) { shake = Math.max(shake, 2.5); hitstop = Math.max(hitstop, 2); }
    if (e.T.boss || e.guard) { App.ui.dungeonBoss(true, Math.max(0, e.hp / e.max), e.name); if (e.T.boss && !e.enraged && e.hp < e.max / 2) { e.enraged = true; say('FÚRIA!', '#ff6b5a'); shake = 6; Sfx.play('roar'); Sfx.buzz(90); } }
    if (e.hp <= 0) kill(e);
  }
  function kill(e) {
    e.dead = true; hitstop = Math.max(hitstop, e.T.big ? 8 : 3);
    if (e.T.boss) { Sfx.play('bossDie'); Sfx.buzz([90, 50, 180]); } else { Sfx.play(e.T.big ? 'killBig' : 'kill'); if (e.T.big) Sfx.buzz(30); }
    const s = e.T.s(), ox = e.x - s.w / 2, oy = e.y - s.h;
    for (let i = 0; i < s.px.length; i += e.T.big ? 3 : 2) { const c = s.px[i]; if (!c) continue; const px = i % s.w, py = (i / s.w) | 0; parts.emit({ x: ox + px, y: oy + py, vx: (px - s.w / 2) * 0.09 + (Math.random() - 0.5) * 0.8, vy: -Math.random() * 2.2 - 0.3, g: 0.13, life: 22 + Math.random() * 22, col: `rgb(${c[0]},${c[1]},${c[2]})`, drag: 0.98, floor: e.y + (Math.random() - 0.5) * 8 }); }
    const n = e.T.boss ? 18 : e.T.big ? 8 : 3, gv = Math.max(1, Math.round(F.gold * (e.T.boss ? 8 : e.guard ? 4 : e.T.big ? 2 : 0.6)));
    for (let k = 0; k < n; k++) coins.push({ x: e.x, y: e.y - 6, vx: (Math.random() - 0.5) * 2.4, vy: -1.6 - Math.random() * 1.4, gy: e.y + (Math.random() - 0.5) * 10, t: 0, ph: k });
    runGold += gv; App.addGold(gv); Sfx.play('coin', { dl: 0.18 });
    if (e.T.boss || e.guard) {
      shake = 9; App.ui.dungeonBoss(false); eprojs.length = 0; zones = zones.filter(z => z.life > 1e8);
      enemies.forEach(o => { if (!o.dead && o !== e) { o.dead = true; parts.emit({ x: o.x, y: o.y - 8, vy: -1, life: 20, col: '#ffffff' }); } });
      dropChest(e.x, e.y);
    }
  }
  function damageHero(v, src, pierce) {
    if (phase === 'defeat' || phase === 'done' || phase === 'trans') return false;
    if (hero.dashT > 0) { texts.push({ x: hero.x, y: hero.y - 30, v: 'ESQUIVA', t: 0, col: '#8ff2ff', vx: 0 }); Sfx.play('dodge'); return false; }
    if (hero.inv > 0 && !pierce) return false;
    if (hero.shield > 0) { const a = Math.min(hero.shield, v); hero.shield -= a; v -= a; if (!v) { dmgText(hero.x, hero.y - 30, 'BLOQ', false, '#8ff2ff'); Sfx.play('block'); return false; } }
    hero.hp -= v; hero.flash = 4; if (!pierce) hero.inv = 20; Sfx.play('hurt'); Sfx.buzz(35); dmgText(hero.x, hero.y - 30, v, false, '#ff6b5a'); shake = Math.max(shake, 2);
    if (src) { const dx = hero.x - src.x, dy = hero.y - src.y, d = Math.hypot(dx, dy) || 1; hero.vx += dx / d * 2.2; hero.vy += dy / d * 2.2; }
    if (hero.hp <= 0) { hero.hp = 0; phase = 'defeat'; phaseT = 0; shake = 6; hitstop = 10; Sfx.music(null); Sfx.play('defeat'); Sfx.buzz([120, 60, 240]); App.ui.dungeonBoss(false); App.ui.dungeonHp(0, 0); }
    return true;
  }
  function dropChest(x, y) { chest = { x: clamp(x, 44, 196), y: clamp(y, FLOOR + 30, VH - 90) - 2, vy: -3.2, z: 20, open: false, t: 0 }; solve(chest, 9); phase = 'loot'; phaseT = 0; }

  // ---------- projéteis e zonas dos inimigos ----------
  function shoot(x, y, a, sp, dmg, kind, o = {}) { if (kind !== 'arrow' || !o.trap) Sfx.play('pew', { v: clamp(1 - Math.hypot(x - hero.x, y - hero.y) / 260, 0.25, 1) }); eprojs.push(Object.assign({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg, col: PROJ_COL[kind] || '#ffffff', kind, life: 240, r: kind === 'arrow' ? 2 : 3 }, o)); }
  function zone(x, y, rx, kind, life = 420, dmg = 0) { zones.push({ x, y, rx, ry: rx * 0.45, kind, life, t: 0, dmg }); }

  // ---------- poderes dos chefes ----------
  function startPattern(e) {
    const kit = BOSS_KIT[biome], [name, a1, a2] = kit.pats[e.pi++ % kit.pats.length].split(':');
    const p = e.pat = { name, a1, a2, t: 0, ang: Math.atan2(hero.y - e.y, hero.x - e.x) };
    if (name === 'rain') { p.spots = []; const n = +a1 + (e.enraged ? 2 : 0); for (let i = 0; i < n; i++) p.spots.push(i === 0 ? { x: hero.x, y: hero.y } : { x: clamp(hero.x + (Math.random() - 0.5) * 110, 30, 210), y: clamp(hero.y + (Math.random() - 0.5) * 80, FLOOR + 20, VH - 70) }); }
    if (name === 'pools') { p.spots = []; for (let i = 0; i < +a2; i++) p.spots.push(i === 0 ? { x: hero.x, y: hero.y } : { x: clamp(hero.x + (Math.random() - 0.5) * 100, 30, 210), y: clamp(hero.y + (Math.random() - 0.5) * 70, FLOOR + 20, VH - 70) }); }
    if (name === 'beams') { const H = BOSSART[biome].heads, s = BOSSART[biome]; p.src = H.map(([hx, hy]) => ({ x: e.x - s.w / 2 + hx, y: e.y - s.h + hy })); p.angs = p.src.map(q => Math.atan2(hero.y - 8 - q.y, hero.x - q.x)); }
    if (name === 'drain' || name === 'sweep') p.ang = Math.atan2(hero.y - 8 - (e.y - e.oy), hero.x - e.x) - (name === 'sweep' ? 1.2 : 0);
  }
  function runPattern(e) {
    const p = e.pat, cy = e.y - e.oy, rage = e.enraged ? 1.35 : 1; p.t++;
    const end = cd => { e.pat = null; e.patCd = Math.round(cd / rage); };
    switch (p.name) {
      case 'slam': if (p.t === 55) { shake = 8; fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, r: 64, col: BOSSART[biome].col }); for (let k = 0; k < 36; k++) { const a = k / 36 * 6.28; parts.emit({ x: e.x + Math.cos(a) * 10, y: e.y + Math.sin(a) * 4, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 0.9, life: 24, col: BOSSART[biome].col, drag: 0.95 }); } if (Math.hypot((hero.x - e.x) / 60, (hero.y - e.y) / 25) < 1) damageHero(Math.round(e.dmg * 1.8), e); if (p.a1 === 'fire') for (let k = 0; k < 3; k++) zone(e.x + Math.cos(k * 2.1) * 40, e.y + Math.sin(k * 2.1) * 18, 13, 'fire', 360, e.dmg * 0.25); } if (p.t > 70) end(90); break;
      case 'summon': if (p.t === 20) { const cap = 6 - alive().filter(o => !o.T.boss).length; for (let i = 0; i < Math.min(cap, +p.a2 + (e.enraged ? 1 : 0)); i++) { const m = spawnAt(p.a1, 0.7, { x: e.x, y: e.y + 20 }); m.min = 1; } say('Lacaios!', BOSSART[biome].col); } if (p.t > 50) end(110); break;
      case 'radial': if (p.t === 24 || (e.enraged && p.t === 44)) { const n = +p.a1, off = p.t > 30 ? Math.PI / n : 0, sp = p.a2 === 'spore' ? 0.9 : p.a2 === 'fire' || p.a2 === 'sun' ? 1.5 : 1.25; for (let k = 0; k < n; k++) shoot(e.x, cy, k / n * 6.283 + off, sp, Math.round(e.dmg * 0.7), p.a2, p.a2 === 'spore' ? { slow: 1 } : {}); } if (p.t > 64) end(90); break;
      case 'spiral': if (p.t > 20 && p.t < 170 && p.t % 5 === 0) { const arms = p.a1 === 'sun' ? 3 : 2; for (let k = 0; k < arms; k++) shoot(e.x, cy, p.t * 0.12 * (p.a1 === 'void' ? -1 : 1) + k * 6.283 / arms, 1.2, Math.round(e.dmg * 0.6), p.a1); } if (p.t > 185) end(80); break;
      case 'charge':
        if (p.t < 42) p.ang = lerpAng(p.ang, Math.atan2(hero.y - e.y, hero.x - e.x), 0.08);
        if (p.t >= 42 && p.t < 66) { const sp = 4.6; e.x += Math.cos(p.ang) * sp; e.y += Math.sin(p.ang) * sp * 0.8; e.y = clamp(e.y, FLOOR + 12, VH - 66); solve(e, 12); if (tick % 2 === 0) parts.emit({ x: e.x, y: e.y, vx: -Math.cos(p.ang), vy: -0.5, life: 14, col: '#8a806b' }); if (!p.hit && Math.hypot(hero.x - e.x, hero.y - e.y) < 22) { p.hit = 1; damageHero(Math.round(e.dmg * 1.6), e); shake = 5; } }
        if (p.t === 66) shake = 4; if (p.t > 80) end(70); break;
      case 'rain': if (p.t === 60) { p.spots.forEach(q => { const r = p.a2 === 'bomb' ? 18 : 13; fx.push({ k: 'ring', x: q.x, y: q.y, t: 0, r: r + 4, col: PROJ_COL[p.a2 === 'rock' ? 'bone' : p.a2 === 'meteor' ? 'fire' : p.a2 === 'bomb' ? 'bolt' : 'ice'] }); for (let k = 0; k < 10; k++) parts.emit({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, g: 0.12, life: 22, col: p.a2 === 'meteor' ? '#ffa52e' : p.a2 === 'ice' ? '#a8f5f5' : '#8a806b' }); if (Math.hypot((hero.x - q.x) / r, (hero.y - q.y) / (r * 0.5)) < 1) damageHero(Math.round(e.dmg * 1.3), q); if (p.a2 === 'meteor') zone(q.x, q.y, 10, 'fire', 240, e.dmg * 0.2); if (p.a2 === 'ice') zone(q.x, q.y, 12, 'ice', 300); }); shake = 6; } if (p.t > 76) end(90); break;
      case 'pools': if (p.t === 30) p.spots.forEach(q => zone(q.x, q.y, 22, p.a1, 480, e.dmg * 0.25)); if (p.t > 40) end(80); break;
      case 'blink': e.alpha = p.t < 20 ? 1 - p.t / 20 : p.t < 40 ? (p.t - 20) / 20 : 1; if (p.t === 20) { const a = Math.random() * 6.28; e.x = clamp(hero.x + Math.cos(a) * 60, 40, 200); e.y = clamp(hero.y + Math.sin(a) * 36, FLOOR + 30, VH - 70); solve(e, 12); } if (p.t === 42) for (let k = 0; k < 8; k++) shoot(e.x, cy, k / 8 * 6.283, 1.4, Math.round(e.dmg * 0.6), biome === 'blood' ? 'blood' : biome === 'ice' ? 'ice' : 'void'); if (p.t > 60) { e.alpha = 1; end(60); } break;
      case 'beams': if (p.t === 50) { p.src.forEach((q, i) => { if (beamHits(q.x, q.y, p.angs[i], 7)) damageHero(Math.round(e.dmg * 1.4), q); }); shake = 5; } if (p.t > 68) end(90); break;
      case 'sweep': if (p.t > 40 && p.t < 150) { p.ang += 0.022 * rage; if (tick % 3 === 0 && beamHits(e.x, cy, p.ang, 6)) damageHero(Math.round(e.dmg * 0.5), e, true); } if (p.t > 160) end(90); break;
      case 'drain': if (p.t >= 36 && p.t < 90 && p.t % 6 === 0 && beamHits(e.x, cy, p.ang, 6) && damageHero(Math.round(e.dmg * 0.4), e, true)) { const h = Math.round(e.max * 0.012); e.hp = Math.min(e.max, e.hp + h); dmgText(e.x, cy - 20, '+' + h, false, '#ff3b3b'); App.ui.dungeonBoss(true, e.hp / e.max, e.name); } if (p.t > 96) end(80); break;
      case 'homing': if (p.t > 16 && p.t % 12 === 0 && p.t <= 16 + 12 * (+p.a1)) shoot(e.x, cy, Math.random() * 6.28, 1.1, Math.round(e.dmg * 0.8), biome === 'eclipse' ? 'sun' : 'void', { home: 0.05, life: 260 }); if (p.t > 30 + 12 * (+p.a1)) end(80); break;
      default: end(60);
    }
  }
  const lerpAng = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  function beamHits(x, y, a, w) { const hx = hero.x - x, hy = hero.y - 10 - y, along = hx * Math.cos(a) + hy * Math.sin(a), perp = Math.abs(-hx * Math.sin(a) + hy * Math.cos(a)); return along > 0 && along < 260 && perp < w; }

  // =================== ataques do herói ===================
  function swing(a0, a1, n) { hero.a0 = a0; hero.a1 = a1; hero.swing = hero.sw = n; }
  const roll = (k = 1) => { const c = Math.random() < st.crit; return [Math.max(1, Math.round(st.dmg * k * (0.9 + Math.random() * 0.2) * (c ? 2.2 : 1))), c]; };
  const angD = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const canAct = () => phase === 'fight' || phase === 'door' || phase === 'loot';
  const ecy = e => e.y - e.oy;
  function tryAttack() {
    if (hero.cd > 0 || hero.dashT > 0 || !canAct()) return;
    const W2 = st.W, reach = W2.melee ? W2.range + 28 : 170, tg = nearest(hero.x, hero.y - 6, reach);
    if (tg) return attack(tg);
    const a = hero.dir, type = st.w.type; hero.cd = Math.round(W2.cd * 0.6); hero.aim = a;
    if (W2.melee) { swing(a - 1.4, a + 1, type === 'hammer' ? 14 : 9); later(3, () => fx.push({ k: 'slash', x: hero.x, y: hero.y - 12, a, t: 0, col: W2.col, r: 16 })); }
    else { const [v, c] = roll(), orb = type === 'staff' || type === 'tome'; if (type === 'bow' || type === 'crossbow') hero.bowT = 10; else swing(-1.9, -1.4, 10); projs.push({ k: orb ? 'orb' : 'arrow', fire: type === 'tome', x: hero.x + 3, y: hero.y - 16, dx: Math.cos(a), dy: Math.sin(a), sp: orb ? 2.8 : type === 'crossbow' ? 6 : 4.6, v, c, life: 70, aoe: orb ? (type === 'tome' ? 10 : 12) : 0 }); }
  }
  function attack(tg) {
    const W2 = st.W, type = st.w.type, a = Math.atan2(ecy(tg) - (hero.y - 12), tg.x - hero.x); hero.cd = W2.cd; hero.aim = a; hero.face = Math.cos(a) < 0 ? -1 : 1;
    Sfx.play(type === 'hammer' || type === 'axe' || type === 'scythe' ? 'heavy' : type === 'staff' || type === 'tome' ? 'magic' : type === 'bow' || type === 'crossbow' ? 'bow' : 'swing'); if (type === 'hammer') Sfx.buzz(14);
    if (type === 'sword') { swing(a - 1.5, a + 1.1, 10); later(4, () => { fx.push({ k: 'slash', x: hero.x, y: hero.y - 12, a, t: 0, col: W2.col, r: 18 }); alive().forEach(e => { if (Math.hypot(e.x - hero.x, ecy(e) - hero.y + 12) < W2.range + 16 + e.rad && angD(Math.atan2(ecy(e) - hero.y + 12, e.x - hero.x), a) < 1.3) { const [v, c] = roll(); hit(e, v, c, 3); } }); }); }
    else if (type === 'dagger') { hero.alt ^= 1; swing(a - 0.6, a + 0.3, 6); later(2, () => { if (Math.hypot(tg.x - hero.x, tg.y - hero.y) > W2.range + 28 + tg.rad) { fx.push({ k: 'stab', x: hero.x + Math.cos(a) * 14, y: hero.y - 12 + Math.sin(a) * 10, a, t: 0, col: W2.col }); return; } const [v, c] = roll(); hit(tg, v, c, 1); fx.push({ k: 'stab', x: tg.x, y: ecy(tg), a, t: 0, col: W2.col }); }); }
    else if (type === 'hammer') { swing(a - 2.5, a + 0.15, 16); later(12, () => { const ix = hero.x + Math.cos(a) * 16, iy = hero.y - 4 + Math.sin(a) * 12; shake = Math.max(shake, 3.5); hitstop = Math.max(hitstop, 2); fx.push({ k: 'ring', x: ix, y: iy, t: 0, r: W2.aoe + 6, col: '#ffc043' }); for (let k = 0; k < 14; k++) parts.emit({ x: ix + (Math.random() - 0.5) * 12, y: iy, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.8, g: 0.12, life: 22, col: '#8a806b' }); alive().forEach(e => { if (Math.hypot(e.x - ix, e.y - iy) < W2.aoe + 12 + e.rad) { const [v, c] = roll(); hit(e, v, c, 4); } }); }); }
    else if (type === 'staff') { swing(-1.9, -1.4, 10); later(5, () => { const [v, c] = roll(); projs.push({ k: 'orb', x: hero.x + 7, y: hero.y - 30, tx: tg, sp: 2.8, v, c, aoe: 12, life: 120 }); }); }
    else if (type === 'tome') { swing(-1.9, -1.4, 10); later(5, () => { const [v, c] = roll(); projs.push({ k: 'orb', fire: 1, x: hero.x + 7, y: hero.y - 26, tx: tg, sp: 2.6, v, c, aoe: 10, life: 120 }); }); }
    else if (type === 'spear') { swing(a - 0.25, a + 0.05, 8); later(3, () => { fx.push({ k: 'stab', x: hero.x + Math.cos(a) * 24, y: hero.y - 12 + Math.sin(a) * 16, a, t: 0, col: W2.col }); fx.push({ k: 'stab', x: hero.x + Math.cos(a) * 34, y: hero.y - 12 + Math.sin(a) * 22, a, t: 0, col: '#ffffff' }); alive().forEach(e => { if (inLine(e, a, W2.range + 18, 8)) { const [v, c] = roll(); hit(e, v, c, 3); } }); }); }
    else if (type === 'axe') { swing(a - 2.1, a + 1.4, 15); later(7, () => { fx.push({ k: 'slash', x: hero.x, y: hero.y - 12, a, t: 0, col: W2.col, r: 21 }); shake = Math.max(shake, 2.5); alive().forEach(e => { if (Math.hypot(e.x - hero.x, ecy(e) - hero.y + 12) < W2.range + 18 + e.rad && angD(Math.atan2(ecy(e) - hero.y + 12, e.x - hero.x), a) < 1.7) { const [v, c] = roll(); hit(e, v, c, 5); } }); }); }
    else if (type === 'scythe') { swing(a - 3, a + 3, 14); later(6, () => { fx.push({ k: 'ring', x: hero.x, y: hero.y - 6, t: 0, r: W2.range + 12, col: W2.col }); alive().forEach(e => { if (Math.hypot(e.x - hero.x, ecy(e) - hero.y + 12) < W2.range + 16 + e.rad) { const [v, c] = roll(); hit(e, v, c, 2); } }); }); }
    else if (type === 'crossbow') { hero.bowT = 14; later(8, () => { const [v, c] = roll(); projs.push({ k: 'arrow', x: hero.x + 3, y: hero.y - 16, tx: tg, sp: 6.2, v, c, life: 80 }); }); }
    else { hero.bowT = 12; later(6, () => { const [v, c] = roll(); projs.push({ k: 'arrow', x: hero.x + 3, y: hero.y - 16, tx: tg, sp: 4.8, v, c, life: 90 }); }); }
  }
  function weaponSkill() {
    const type = st.w.type, Wp = st.W;
    if (type === 'sword') { swing(-2.8, 0.7, 14); skillWave = { y: hero.y - 10, x: hero.x, hit: new Set() }; hero.shield = Math.round(hero.max * 0.2); shake = 4; }
    else if (type === 'dagger') {
      const tg = strongest(); if (!tg) return;
      fx.push({ k: 'ghost', x: hero.x, y: hero.y, t: 0 }); hero.x = tg.x + (tg.x < 120 ? 12 + tg.rad : -12 - tg.rad); hero.y = clamp(tg.y - 4, FLOOR + 24, VH - 70); solve(hero, 5); hero.inv = 30;
      for (let k = 0; k < 3; k++) later(4 + k * 6, () => { swing(-2.2 + k, -0.6 + k, 5); const [v] = roll(1.1); hit(tg, Math.round(v * 1.2), true, 1); fx.push({ k: 'stab', x: tg.x, y: ecy(tg), a: k * 2, t: 0, col: Wp.col }); });
      later(22, () => { if (!tg.dead) tg.bleed = 180; });
    } else if (type === 'staff') {
      const list = alive().slice(0, 5);
      list.forEach((e, k) => later(k * 6, () => { if (e.dead) return; fx.push({ k: 'bolt', x: e.x, y: ecy(e), t: 0, seed: Math.random() * 99 }); shake = Math.max(shake, 3); const [v] = roll(1.8); hit(e, v, true, 2); alive().forEach(o => { if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 18) hit(o, Math.round(v * 0.4), false, 1); }); }));
      swing(-1.8, -1.5, 30);
    } else if (type === 'hammer') {
      swing(-2.9, 0.6, 18);
      later(14, () => { shake = 10; hitstop = 6; fx.push({ k: 'quake', x: hero.x, y: hero.y - 2, t: 0 }); for (let k = 0; k < 40; k++) { const a = k / 40 * 6.28; parts.emit({ x: hero.x + Math.cos(a) * 14, y: hero.y + Math.sin(a) * 6, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 1 - 1, g: 0.1, life: 30, col: k % 2 ? '#8a806b' : '#ffc043' }); } alive().forEach(e => { if (Math.hypot(e.x - hero.x, e.y - hero.y) < 100) { const [v] = roll(1.6); hit(e, v, true, 5); e.stun = e.T.boss ? 50 : 120; e.wind = 0; } }); });
    } else if (type === 'spear') {
      const tg = strongest() || nearest(hero.x, hero.y), a = tg ? Math.atan2(tg.y - hero.y, tg.x - hero.x) : hero.dir, hitS = new Set(); hero.inv = 28; swing(a - 0.2, a, 20);
      for (let k = 0; k < 10; k++) later(k, () => { hero.x += Math.cos(a) * 7; hero.y += Math.sin(a) * 5.5; hero.y = clamp(hero.y, FLOOR + 22, VH - 66); solve(hero, 5); fx.push({ k: 'ghost', x: hero.x, y: hero.y, t: 6 }); parts.emit({ x: hero.x, y: hero.y - 8, vx: -Math.cos(a), vy: -0.4, life: 14, col: Wp.col }); alive().forEach(e => { if (!hitS.has(e) && Math.hypot(e.x - hero.x, e.y - hero.y) < 16 + e.rad) { hitS.add(e); const [v] = roll(1.8); hit(e, v, true, 6); } }); });
      later(10, () => { shake = Math.max(shake, 3); });
    } else if (type === 'axe') {
      for (let k = 0; k < 9; k++) later(k * 10, () => { swing(hero.wang, hero.wang + 6.28, 10); fx.push({ k: 'ring', x: hero.x, y: hero.y - 6, t: 0, r: 34, col: Wp.col }); alive().forEach(e => { if (Math.hypot(e.x - hero.x, e.y - hero.y) < 36 + e.rad) { const [v] = roll(0.55); hit(e, v, false, 3); } }); });
    } else if (type === 'scythe') {
      swing(-3.1, 3.1, 22); later(8, () => { shake = 6; fx.push({ k: 'ring', x: hero.x, y: hero.y - 4, t: 0, r: 64, col: Wp.col }); fx.push({ k: 'ring', x: hero.x, y: hero.y - 4, t: 4, r: 52, col: '#f5ebff' }); let n = 0; alive().forEach(e => { if (Math.hypot(e.x - hero.x, e.y - hero.y) < 66 + e.rad) { const [v] = roll(1.5); hit(e, v, true, 4); n++; } }); if (n) heal(Math.min(0.25, 0.04 * n)); });
    } else if (type === 'crossbow') {
      const tg = strongest() || nearest(hero.x, hero.y), a = tg ? Math.atan2(ecy(tg) - hero.y + 16, tg.x - hero.x) : hero.dir; hero.bowT = 20; hero.aim = a;
      later(10, () => { const [v] = roll(2.2); shake = 4; projs.push({ k: 'arrow', big: 1, x: hero.x + 3, y: hero.y - 16, dx: Math.cos(a), dy: Math.sin(a), sp: 7, v, c: true, life: 60, pierce: new Set() }); });
    } else if (type === 'tome') {
      alive().slice(0, 4).forEach((e, k) => { const sx2 = e.x, sy2 = e.y; for (let q = 0; q < 5; q++) later(k * 4 + q * 16, () => { fx.push({ k: 'ring', x: sx2, y: sy2, t: 0, r: 16, col: '#ff8a3d' }); for (let m = 0; m < 6; m++) parts.emit({ x: sx2 + (Math.random() - 0.5) * 20, y: sy2 - 30 - Math.random() * 20, vy: 2.4, life: 14, col: m % 2 ? '#ffc043' : '#ff8a3d' }); alive().forEach(o => { if (Math.hypot(o.x - sx2, (o.y - sy2) * 1.6) < 18 + o.rad) { const [v] = roll(0.45); hit(o, v, false, 0); } }); }); });
    } else rain = { t: 0, n: 0 };
  }
  // inimigo dentro de uma faixa reta à frente do herói
  function inLine(e, a, len, w) { const hx = e.x - hero.x, hy = ecy(e) - (hero.y - 12), along = hx * Math.cos(a) + hy * Math.sin(a), perp = Math.abs(-hx * Math.sin(a) + hy * Math.cos(a)); return along > 0 && along < len + e.rad && perp < w + e.rad; }
  function mercSkill() {
    const id = Object.keys(MERCS).find(k => MERCS[k] === merc.M);
    if (id === 'archer') { const tg = strongest(); for (let k = 0; k < 8; k++) later(k * 4, () => { const t = tg && !tg.dead ? tg : nearest(merc.x, merc.y); if (t) projs.push({ k: 'arrow', x: merc.x, y: merc.y - 16, tx: t, sp: 5, v: Math.max(1, Math.round(merc.dmg * 1.2)), c: false, m: 1, life: 90 }); }); }
    else if (id === 'scout') merc.triple = 240;
    else heal(Math.min(0.35, 0.1 + 0.006 * merc.lv));
  }
  function heal(k) { Sfx.play('heal'); const v = Math.round(hero.max * k); hero.hp = Math.min(hero.max, hero.hp + v); dmgText(hero.x, hero.y - 34, '+' + v, false, '#7ae495'); for (let q = 0; q < 24; q++) parts.emit({ x: hero.x + (Math.random() - 0.5) * 18, y: hero.y - Math.random() * 20, vy: -0.6 - Math.random() * 0.6, life: 36, col: q % 2 ? '#7ae495' : '#d4ffe0' }); fx.push({ k: 'ring', x: hero.x, y: hero.y, t: 0, r: 26, col: '#7ae495' }); }
  function useSkill(i) {
    const s = skills[i]; if (!s || s.cd > 0 || phase !== 'fight' || !alive().length) return false;
    s.cd = s.max; Sfx.play(i === 0 ? 'skill' : 'skill2'); Sfx.buzz(20); if (i === 0) weaponSkill(); else mercSkill(); return true;
  }
  function dash() {
    if (hero.dashCd > 0 || hero.dashT > 0 || !canAct()) return;
    const mv = Math.hypot(input.x, input.y), a = mv > 0.2 ? Math.atan2(input.y, input.x) : hero.dir;
    hero.dashT = 11; hero.dashCd = DASH_CD; Sfx.play('dash'); Sfx.buzz(8); hero.vx = Math.cos(a) * 3.4; hero.vy = Math.sin(a) * 3.4; hero.dir = a;
    for (let k = 0; k < 8; k++) parts.emit({ x: hero.x + (Math.random() - 0.5) * 8, y: hero.y, vx: -hero.vx * 0.2, vy: -Math.random() * 0.6, life: 16, col: '#8a806b' });
  }

  // =================== recompensas ===================
  function rewards(f, stars, sweep) {
    const fi = f.id - 1, first = G.floors.clears[fi] === 0 && !sweep;
    G.floors.clears[fi]++; G.floors.pity[fi]++;
    let chestR = first ? (f.isBoss ? 'legend' : 'epic') : Eco.rollRar(f.rates);
    let pity = false; if (G.floors.pity[fi] >= 10) { if (ri(chestR) < 3) chestR = 'legend'; G.floors.pity[fi] = 0; pity = true; }
    const items = (run && !sweep ? run.items : []).slice(), add = (k, n) => { Eco.addMat(k, n); const e = items.find(i => i.k === k); if (e) e.n += n; else items.push({ k, n, r: MATS[k].r }); };
    const m = Eco.dropMat(f, chestR); add(m.k, Eco.qtyFor(m.r) + (f.isBoss ? 1 : 0));
    for (let i = 0; i < 1 + stars; i++) { const d = Eco.dropMat(f, Eco.rollRar(f.rates)); add(d.k, 1); }
    const gold = Math.round(f.gold * 14 * (1 + 0.2 * stars) * (f.isBoss ? 2 : 1)); G.gold += gold;
    const sh = 1 + (Math.random() < 0.3 ? 1 : 0) + (f.isBoss ? 2 : 0) + (G.pacts.some(p => p.id === 'rat' && p.until > Date.now()) ? 1 : 0); G.shadow += sh;
    const scroll = Math.random() < (f.isBoss ? 0.5 : 0.08) ? 1 : 0; G.scrolls += scroll;
    G.stats.bosses++;
    if (stars > G.floors.stars[fi]) G.floors.stars[fi] = stars;
    let unlocked = 0; if (f.id === G.floors.unlocked && f.id < 100) { G.floors.unlocked = f.id + 1; unlocked = f.id + 1; }
    G.buffs.forEach(b => { if (b.runs) b.runs--; }); G.buffs = G.buffs.filter(b => !b.runs || b.runs > 0);
    return { chestR, items, gold: gold + (sweep ? 0 : runGold), sh, scroll, first, stars, unlocked, pity };
  }
  function sweep(fid) { const f = FLOORS[fid - 1]; run = null; return rewards(f, G.floors.stars[fid - 1], true); }

  // =================== corrida: salas em sequência ===================
  function planRun(f) {
    const n = f.rooms, list = ['fight']; let shr = 0, tre = 0;
    for (let i = 1; i < n - 1; i++) {
      const r = Math.random(); let t = r < 0.45 ? 'fight' : r < 0.65 ? 'ambush' : r < 0.82 ? 'elite' : r < 0.93 ? 'treasure' : 'shrine';
      if ((t === 'shrine' && shr++) || (t === 'treasure' && tre++)) t = 'fight';
      list.push(t);
    }
    list.push(f.isBoss ? 'boss' : 'guard');
    return { rooms: list, idx: 0, seeds: list.map(() => (Math.random() * 1e9) | 0), items: [], bless: 0 };
  }

  // ---------- armadilhas aleatórias (todas as salas, de todos os andares) ----------
  const TRAP_POOL = { moss: ['spikes', 'dart', 'saw'], mine: ['spikes', 'saw', 'dart'], fungus: ['spikes', 'fire', 'dart'], ice: ['spikes', 'dart', 'saw'], sunken: ['spikes', 'dart', 'saw'], lava: ['fire', 'fire', 'spikes'], blood: ['spikes', 'saw', 'fire'], clock: ['saw', 'saw', 'dart', 'spikes'], void: ['spikes', 'fire', 'dart'], eclipse: ['fire', 'saw', 'spikes', 'dart'] };
  const SPIKE_COL = { ice: ['#efffff', '#8fd8ff', '#2a6ab0'], void: ['#f0dcff', '#a96ef0', '#4d1f8a'], eclipse: ['#fffbe0', '#f6cf4a', '#a86d14'], blood: ['#ffd0c8', '#c43c36', '#5e121b'] };
  const FIRE_COL = { fungus: ['#efffc0', '#b6f27a', '#4f9a35', '#1f5a22'], void: ['#ffffff', '#d6aeff', '#a96ef0', '#4d1f8a'] };
  const TDMG = { spikes: 1.4, fire: 1.6, saw: 1.1, dart: 1.0 };
  const trapDmg = k => Math.max(1, Math.round(9 * F.dmg * TDMG[k]));
  function placeTraps(type) {
    traps = []; trapT = 0;
    const n = type === 'boss' ? 2 : type === 'shrine' ? 1 : clamp(1 + Math.floor(F.id / 25) + (Math.random() < 0.55 ? 1 : 0), 1, 4);
    const pool = TRAP_POOL[biome] || ['spikes', 'fire', 'saw', 'dart'], R2 = Math.random;
    for (let tries = 0; traps.length < n && tries < 120; tries++) {
      const k = pool[Math.floor(R2() * pool.length)];
      if (k === 'dart') {
        const y = Math.round(FLOOR + 44 + R2() * (VH - FLOOR - 150)); if (edgeR[y] - edgeL[y] < 90 || Math.abs(y - home.y) < 34) continue;
        if (traps.some(t => t.k === 'dart' && Math.abs(t.y - y) < 30)) continue;
        const side = R2() < 0.5 ? -1 : 1; traps.push({ k, side, x: side < 0 ? edgeL[y] + 2 : edgeR[y] - 3, y, per: 160 + Math.floor(R2() * 60), ph: Math.floor(R2() * 160) }); continue;
      }
      const w = k === 'saw' ? 26 + Math.floor(R2() * 26) : 8, x = Math.round(36 + w + R2() * (168 - w * 2)), y = Math.round(FLOOR + 36 + R2() * (VH - FLOOR - 150));
      if (!isFloor(x - w - 6, y) || !isFloor(x + w + 6, y) || !isFloor(x, y - 8) || !isFloor(x, y + 8)) continue;
      if (Math.hypot(x - home.x, y - home.y) < 60 + (k === 'saw' ? w * 0.6 : 0) || (Math.abs(x - doorX) < 30 && y < FLOOR + 50)) continue;
      let bad = false; for (let q = -w; q <= w; q += 6) if (obst.some(o => Math.hypot(o.x - x - q, (o.y - y) * 1.3) < o.r + 12)) { bad = true; break; }
      if (bad || zones.some(z => Math.hypot(z.x - x, z.y - y) < z.rx + w + 14) || traps.some(t => t.k !== 'dart' && Math.abs(t.x - x) < (t.w || 8) + w + 18 && Math.abs(t.y - y) < 26)) continue;
      if ((fount && Math.hypot(fount.x - x, fount.y - y) < 34) || (mini && Math.hypot(mini.x - x, mini.y - y) < 30)) continue;
      traps.push({ k, x, y, w, per: k === 'spikes' ? 150 + Math.floor(R2() * 40) : k === 'fire' ? 180 + Math.floor(R2() * 50) : 0, ph: Math.floor(R2() * 200), sp: 0.018 + R2() * 0.014, hitE: new Set() });
    }
  }
  // fase do ciclo: 0 parado · 1 aviso · 2 ativo · 3 recolhendo
  function trapState(t) {
    const c = (trapT + t.ph) % t.per;
    if (t.k === 'spikes') return c < t.per - 50 ? [0, c] : c < t.per - 26 ? [1, c] : c < t.per - 10 ? [2, c] : [3, c];
    if (t.k === 'fire') return c < t.per - 62 ? [0, c] : c < t.per - 38 ? [1, c] : [2, c];
    return [c >= t.per - 34 ? 1 : 0, c];
  }
  const trapVol = (x, y) => clamp(1.15 - Math.hypot(x - hero.x, y - hero.y) / 150, 0, 1);
  function updTraps() {
    if (!traps.length || !canAct()) return;
    trapT++; const armed = trapT > 70;
    for (const t of traps) {
      if (t.k === 'saw') {
        t.px = t.x + Math.sin(trapT * t.sp + t.ph) * t.w; t.rot = (t.rot || 0) + 0.35;
        if (tick % 5 === 0) parts.emit({ x: t.px + (Math.random() - 0.5) * 6, y: t.y - 1, vx: (Math.random() - 0.5) * 1.4, vy: -Math.random() * 1.2, life: 12, col: '#ffe98f' });
        if (!armed) continue;
        if (Math.abs(hero.x - t.px) < 9 && Math.abs(hero.y - t.y) < 6) damageHero(trapDmg('saw'), { x: t.px, y: t.y });
        for (const e of alive()) if (!e.T.fly && Math.abs(e.x - t.px) < 7 + e.rad * 0.5 && Math.abs(e.y - t.y) < 6 && !(e.sawCd > 0)) { e.sawCd = 30; hit(e, Math.round(st.dmg * 0.8), false, 3); }
        continue;
      }
      const [ph, c] = trapState(t);
      if (t.k === 'dart') {
        if (armed && c === t.per - 1) { shoot(t.x + t.side * -4, t.y - 10, t.side < 0 ? 0 : Math.PI, 2.8, trapDmg('dart'), 'arrow', { trap: 1 }); Sfx.play('dart', { v: Math.max(0.35, trapVol(t.x, t.y)) }); parts.emit({ x: t.x, y: t.y - 10, vx: -t.side, vy: 0, life: 10, col: '#9a907a' }); }
        continue;
      }
      if (ph === 0) t.hitE.clear();
      if (armed && t.k === 'spikes' && c === t.per - 26) Sfx.play('spike', { v: trapVol(t.x, t.y) });
      if (armed && t.k === 'fire' && c === t.per - 38) Sfx.play('fire', { v: trapVol(t.x, t.y) });
      if (t.k === 'fire' && ph === 1 && tick % 4 === 0) parts.emit({ x: t.x + (Math.random() - 0.5) * 8, y: t.y - 2, vx: (Math.random() - 0.5) * 0.4, vy: -0.6 - Math.random() * 0.6, life: 22, col: tick % 8 ? '#5a4a50' : (FIRE_COL[biome] || ['', '#ffc043'])[1] });
      if (t.k === 'fire' && ph === 2 && tick % 2 === 0) parts.emit({ x: t.x + (Math.random() - 0.5) * 8, y: t.y - 6 - Math.random() * 20, vx: (Math.random() - 0.5) * 0.8, vy: -1.2 - Math.random(), life: 18, col: (FIRE_COL[biome] || ['#fffbe8', '#ffc043', '#f58a1f'])[Math.floor(Math.random() * 3)] });
      if (ph !== 2 || !armed) continue;
      const rx = t.k === 'fire' ? 8 : 10, ry = 6;
      if (Math.abs(hero.x - t.x) < rx && Math.abs(hero.y - t.y) < ry) damageHero(trapDmg(t.k), { x: t.x, y: t.y + 1 });
      for (const e of alive()) if ((t.k === 'fire' || !e.T.fly) && !t.hitE.has(e) && Math.abs(e.x - t.x) < rx + e.rad * 0.5 && Math.abs(e.y - t.y) < ry) { t.hitE.add(e); hit(e, Math.round(st.dmg * 1.1), false, 2); }
    }
    for (const e of enemies) if (e.sawCd > 0) e.sawCd--;
  }
  // chão: placa dos espinhos, grade do fogo, trilho da serra, lançador de dardos
  function drawTrapFloor(ctx) {
    const P = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    for (const t of traps) {
      if (t.k === 'spikes') {
        P(t.x - 10, t.y - 5, '#120c18', 21, 11); P(t.x - 9, t.y - 4, '#3a3240', 19, 9); P(t.x - 9, t.y - 4, '#4e4456', 19, 1); P(t.x - 9, t.y + 4, '#241c2a', 19, 1);
        for (const [hx, hy] of [[-6, -2], [-1, -2], [4, -2], [-6, 2], [-1, 2], [4, 2]]) P(t.x + hx, t.y + hy - 1, '#05030a', 3, 2);
        const [ph] = trapState(t); if (ph === 1 && (tick >> 2) & 1) P(t.x - 10, t.y - 5, 'rgba(255,107,90,.25)', 21, 11);
      } else if (t.k === 'fire') {
        const [ph, c] = trapState(t), F2 = FIRE_COL[biome] || ['#fffbe8', '#ffc043', '#f58a1f', '#8f2a08'];
        P(t.x - 8, t.y - 4, '#120c18', 17, 9); P(t.x - 7, t.y - 3, ph === 1 ? F2[3] : '#1a1418', 15, 7);
        if (ph === 1) { const k = (c - (t.per - 62)) / 24; for (let i = -6; i <= 6; i += 2) if (Math.random() < 0.3 + k * 0.6) P(t.x + i, t.y - 2 + Math.floor(Math.random() * 5), F2[1 + (Math.random() < 0.5 ? 1 : 0)]); }
        else if ((tick + t.ph) % 40 < 3) P(t.x - 2 + ((t.ph * 7) % 5), t.y, F2[2]);
        for (let i = -6; i <= 6; i += 3) P(t.x + i, t.y - 3, '#5a5060', 1, 7); P(t.x - 7, t.y - 3, '#6c6070', 15, 1);
      } else if (t.k === 'saw') {
        P(t.x - t.w - 2, t.y - 1, '#05030a', t.w * 2 + 5, 3); P(t.x - t.w - 2, t.y + 2, '#4e4456', t.w * 2 + 5, 1); P(t.x - t.w - 3, t.y - 1, '#6c6070', 1, 3); P(t.x + t.w + 3, t.y - 1, '#6c6070', 1, 3);
      } else if (t.k === 'dart') {
        const [ph] = trapState(t), bx = t.side < 0 ? t.x : t.x - 5;
        P(bx - 1, t.y - 16, '#120c18', 7, 9); P(bx, t.y - 15, '#5c5468', 5, 7); P(bx, t.y - 15, '#7a7088', 5, 1);
        P(bx + (t.side < 0 ? 3 : 0), t.y - 12, ph === 1 && (tick >> 2) & 1 ? '#ff6b5a' : '#05030a', 2, 2);
        if (ph === 1) { ctx.fillStyle = (tick >> 2) & 1 ? 'rgba(255,107,90,.55)' : 'rgba(153,35,42,.55)'; const x0 = t.x, dir = -t.side; for (let r = 8; r < 230; r += 5) { const xx = x0 + dir * r; if (xx < 6 || xx > 234) break; ctx.fillRect(Math.round(xx), t.y - 10, 2, 1); } }
      }
    }
  }
  // partes altas (ordenadas com herói e inimigos): espinhos erguidos, coluna de fogo, lâmina da serra
  function trapDrawables(list, ctx) {
    for (const t of traps) {
      if (t.k === 'spikes') {
        const [ph, c] = trapState(t), h = ph === 0 ? 0 : ph === 1 ? 2 : ph === 2 ? Math.min(7, 2 + (c - (t.per - 26)) * 2) : Math.max(0, 7 - (c - (t.per - 10)));
        if (!h) continue; const C = SPIKE_COL[biome] || ['#eef2fb', '#9aa3b8', '#4a5266'];
        list.push({ y: t.y + 3, draw: () => { for (const [hx, hy] of [[-6, -2], [-1, -2], [4, -2], [-6, 2], [-1, 2], [4, 2]]) { const bx = t.x + hx, by = t.y + hy; for (let j = 0; j < h; j++) { const half = j < h - 2 ? 1 : 0; ctx.fillStyle = j === h - 1 ? C[0] : C[1]; ctx.fillRect(bx + 1 - half, by - j, 1 + half * 2, 1); ctx.fillStyle = C[2]; if (half) ctx.fillRect(bx + 2, by - j, 1, 1); } } } });
      } else if (t.k === 'fire') {
        const [ph, c] = trapState(t); if (ph !== 2) continue; const F2 = FIRE_COL[biome] || ['#fffbe8', '#ffc043', '#f58a1f', '#d4540c'], k = c - (t.per - 38), Hh = Math.min(28, 6 + k * 3) - (k > 32 ? (k - 32) * 4 : 0);
        list.push({ y: t.y + 2, draw: () => { for (let j = 0; j < Hh; j++) { const wv = Math.round(5 - j * 0.12 + Math.sin(j * 0.7 + tick * 0.6) * 1.5); for (let i = -wv; i <= wv; i++) { if (Math.random() < j / Hh * 0.55) continue; const e = Math.abs(i) / Math.max(1, wv); ctx.fillStyle = F2[e < 0.35 && j < Hh * 0.6 ? 0 : e < 0.7 ? 1 : j > Hh * 0.7 ? 3 : 2]; ctx.fillRect(t.x + i, t.y - 1 - j, 1, 1); } } } });
      } else if (t.k === 'saw' && t.px !== undefined) {
        list.push({ y: t.y + 1, draw: () => { const cx = Math.round(t.px), cy = t.y, Rr = 9, inS = (i, j) => { if (j > 0) return 0; const d = Math.hypot(i, j); if (d <= 7.2) return 1; if (d > 9.6) return 0; const a = Math.atan2(j, i) + t.rot, u = ((a % 0.6283) + 0.6283) % 0.6283; return u < 0.3 - (d - 7.2) * 0.1 ? 2 : 0; };
          for (let j = -Rr - 1; j <= 0; j++) for (let i = -Rr - 1; i <= Rr + 1; i++) { const m = inS(i, j); if (m) continue; if (inS(i - 1, j) || inS(i + 1, j) || inS(i, j - 1) || inS(i, j + 1)) { ctx.fillStyle = '#0b0810'; ctx.fillRect(cx + i, cy + j, 1, 1); } }
          for (let j = -Rr; j <= 0; j++) for (let i = -Rr; i <= Rr; i++) { const m = inS(i, j); if (!m) continue; const d = Math.hypot(i, j); let c;
            if (m === 2) c = d > 8.6 ? '#ffffff' : '#c3cad8';
            else if (d < 1.8) c = '#1a1620'; else if (d < 3) c = '#9aa3b8'; else if (d > 6.2) c = '#5c6478';
            else { let hole = false; for (let q = 0; q < 3; q++) { const a = t.rot * 0.6 + q * 2.094; if (Math.hypot(i - Math.cos(a) * 4.6, j - Math.sin(a) * 4.6) < 1.1) hole = true; } c = hole ? '#1a1620' : (i + j < -3 ? '#eef2fb' : i + j < 2 ? '#b8c0d0' : '#7a8296'); }
            ctx.fillStyle = c; ctx.fillRect(cx + i, cy + j, 1, 1); }
          ctx.fillStyle = '#05030a'; ctx.fillRect(cx - 10, cy + 1, 21, 1); } });
      }
    }
  }

  // ---------- grade da porta: fechada enquanto houver monstros ----------
  function drawGate(ctx) {
    const top = 72 + OY, lift = doorLift * (FLOOR - top + 16), sh = lockFx > 0 ? Math.round(Math.sin(lockFx * 1.7) * Math.min(2, lockFx / 8)) : 0;
    if (lift >= FLOOR - top + 15) return;
    const bot = FLOOR - lift, P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    for (let bx = -15; bx <= 13; bx += 5) {
      const x = doorX + bx + sh, edge = Math.abs(bx + 1) / 18, ty = Math.round(top - 14 * Math.sqrt(Math.max(0, 1 - edge * edge))) + 1;
      if (bot - ty < 2) continue;
      P(x - 1, ty, 4, bot - ty, '#0b0810'); P(x, ty, 2, bot - ty, '#5c5468'); P(x, ty, 1, bot - ty, '#8a8296');
      P(x - 1, bot, 4, 1, '#0b0810'); P(x, bot, 2, 2, '#8a8296'); P(x, bot + 2, 2, 1, '#5c5468'); // ponta
    }
    for (const cy of [top - 4, top + 12, top + 28]) { const y = cy - lift; if (y > bot - 3 || y < top - 12) continue; P(doorX - 17 + sh, y, 35, 3, '#0b0810'); P(doorX - 16 + sh, y, 33, 1, '#7a7088'); P(doorX - 16 + sh, y + 1, 33, 1, '#433c4c'); for (let bx = -15; bx <= 13; bx += 5) P(doorX + bx + sh, y, 2, 2, '#a8a0b4'); }
    if (lockFx > 0) { // cadeado
      const k = lockFx / 46, bob = Math.round(Math.sin((46 - lockFx) * 0.5) * 3 * k), x = doorX - 6 + sh, y = FLOOR - 15 - bob;
      P(x + 2, y - 6, 9, 8, '#0b0810'); P(x + 3, y - 5, 7, 6, '#9aa3b8'); P(x + 5, y - 3, 3, 4, '#0b0810');
      P(x, y, 13, 11, '#0b0810'); P(x + 1, y + 1, 11, 9, '#f6cf4a'); P(x + 1, y + 1, 11, 1, '#fffbe0'); P(x + 1, y + 8, 11, 2, '#a86d14');
      P(x + 5, y + 3, 3, 3, '#3a2410'); P(x + 6, y + 6, 1, 2, '#3a2410');
    }
  }
  function bumpDoor() {
    if (lockCd > 0 || Math.abs(hero.x - doorX) > 22 || hero.y > FLOOR + 30) return;
    lockCd = 70; lockFx = 46; shake = Math.max(shake, 1.5); hero.vy += 1.6;
    const n = enemies.filter(e => !e.dead).length;
    texts.push({ x: doorX, y: 72 + OY - 18, v: n > 0 ? `TRANCADA · ${n} ${n === 1 ? 'MONSTRO' : 'MONSTROS'}` : 'TRANCADA', t: 0, col: '#ff6b5a', vx: 0 });
    Sfx.play('locked'); Sfx.buzz([30, 40, 30]);
  }
  const ROOM_NAME = { fight: 'Sala', ambush: 'Emboscada!', elite: 'Elite', treasure: 'Tesouro', shrine: 'Santuário', boss: '', guard: 'Guardião' };
  function enterRoom(i, first) {
    run.idx = i; const type = run.rooms[i]; seed = run.seeds[i]; curType = type; build();
    enemies = []; projs.length = 0; eprojs.length = 0; fx.length = 0; timers.length = 0; coins.length = 0; chest = null; mini = null; fount = null; skillWave = null; rain = null;
    hero.x = home.x; hero.y = home.y; solve(hero, 6); hero.vx = hero.vy = 0; hero.dir = -Math.PI / 2; cam = clamp(hero.y - SV * 0.56, 0, Math.max(0, VH - SV));
    merc.x = hero.x + 24; merc.y = hero.y + 10;
    room = { type, waves: type === 'fight' ? 1 + (F.id >= 25 ? 1 : 0) + (Math.random() < 0.3 ? 1 : 0) : 1, t: 0, trig: type !== 'ambush' };
    phase = 'fight'; phaseT = 0;
    if (type === 'fight') { spawnWave(); room.waves--; }
    else if (type === 'elite') { spawnAt('brute', 1.2); for (let k = 0; k < 2; k++) spawnAt(pick()); }
    else if (type === 'guard') { const g = spawnAt('brute', 3); g.guard = 1; g.name = 'Guardião · ' + F.n.split(' ')[0]; g.x = doorX; g.y = FLOOR + 80; for (let k = 0; k < 2 + Math.floor(F.id / 30); k++) spawnAt(pick()); App.ui.dungeonBoss(true, 1, g.name); }
    else if (type === 'boss') { const b = mk('boss', W / 2, FLOOR + 96, BOSS_KIT[biome].hp); b.name = F.boss; b.pi = 0; b.patCd = 120; enemies.push(b); shake = 5; App.ui.dungeonBoss(true, 1, F.boss); }
    else if (type === 'treasure') { const q = openSpot(0.42); mini = { x: q[0], y: q[1], open: false, t: 0 }; if (Math.random() < 0.5) for (let k = 0; k < 2; k++) spawnAt(pick()); }
    else if (type === 'shrine') { const q = openSpot(0.45); fount = { x: q[0], y: q[1], used: false }; obst.push({ x: fount.x, y: fount.y, r: 10 }); }
    placeTraps(type); doorLift = 0; lockFx = 0; lockCd = 0; lhx = hero.x; lhy = hero.y; hvx = hvy = 0; Sfx.music(type === 'boss' ? 'boss' : 'dungeon'); if (type === 'boss') { Sfx.play('roar', { dl: 0.4 }); Sfx.buzz(80); }
    say(type === 'boss' ? F.boss : ROOM_NAME[type] + (type === 'fight' ? ` ${i + 1}/${run.rooms.length}` : ''), type === 'boss' ? BOSSART[biome].col : type === 'ambush' ? '#ff6b5a' : '#ffe98f', type === 'boss');
    App.ui.dungeonRoom(i, run.rooms, F);
  }
  // ponto aberto (fora de corredor e de obstáculo) perto de uma fração da altura da sala
  function openSpot(fy) {
    const y0 = Math.round(FLOOR + (VH - FLOOR) * fy);
    for (let d = 0; d < VH; d += 4) for (const y of [y0 - d, y0 + d]) { if (y < FLOOR + 30 || y > VH - 90) continue; if (edgeR[y] - edgeL[y] < 100) continue; const x = Math.round((edgeL[y] + edgeR[y]) / 2); if (obst.every(o => Math.hypot(o.x - x, (o.y - y) * 1.4) > o.r + 14)) return [x, y]; }
    return [W / 2, Math.round(VH * 0.5)];
  }
  function prep(fid) {
    F = FLOORS[(fid || 1) - 1]; biome = F.biome;
    st = Eco.heroStats(); heroSpr = buildHero(G.hero); merc.M = st.m.M; merc.lv = st.m.lv; merc.dmg = Eco.mercDmg(st.m); mercSpr = SP[merc.M.spr]; merc.triple = 0;
    hero.max = st.hp; hero.hp = st.hp; hero.shield = 0; hero.cd = 10; hero.swing = 0; hero.dashT = 0; hero.dashCd = 0; hero.inv = 0; hero.face = 1; hero.slow = 0;
    texts.length = 0; zones = []; runGold = 0; input.x = input.y = 0; input.atk = input.tap = false;
  }
  function start(fid) {
    prep(fid); run = planRun(F);
    skills = [{ cd: 60, max: st.W.scd }, { cd: 180, max: merc.M.scd }];
    App.ui.dungeonParty(heroSpr, mercSpr, st); enterRoom(0, true);
  }
  function idle(fid) { traps = []; const id = fid || G.floors.unlocked; F = FLOORS[id - 1]; if (biome !== F.biome || !bg) { biome = F.biome; seed = (Math.random() * 1e9) | 0; curType = null; build(); } phase = 'idle'; App.ui.dungeonBoss(false); }
  function flee() { if (canAct() || phase === 'trans') { phase = 'done'; App.ui.dungeonBoss(false); return { win: false, fled: true, F, gold: runGold, wave: run ? run.idx + 1 : 1, of: run ? run.rooms.length : 1 }; } return null; }
  function roomClear() {
    if (room.waves > 0) { room.t++; if (room.t > 50) { room.t = 0; room.waves--; spawnWave(); say('Mais inimigos!', '#ff6b5a'); } return; }
    if (run.idx >= run.rooms.length - 1) return; // a sala final termina com o baú
    phase = 'door'; phaseT = 0; Sfx.play('clear'); const v = Math.round(hero.max * 0.1); hero.hp = Math.min(hero.max, hero.hp + v); dmgText(hero.x, hero.y - 34, '+' + v, false, '#7ae495');
  }

  function update() {
    tick++;
    if (shake > 0) { shake *= 0.85; if (shake < 0.3) shake = 0; }
    if (banner && ++banner.t > 80) banner = null;
    if (hitstop > 0) { hitstop--; return; }
    parts.update(); parts.a.forEach(p => { if (p.floor && p.y > p.floor) { p.y = p.floor; p.vy *= -0.3; p.vx *= 0.6; } });
    texts.forEach(t => { t.t++; t.x += t.vx; t.y -= t.t < 8 ? 1.4 : 0.25; }); for (let i = texts.length - 1; i >= 0; i--) if (texts[i].t > 48) texts.splice(i, 1);
    fx.forEach(f => f.t++); for (let i = fx.length - 1; i >= 0; i--) if (fx[i].t > 30) fx.splice(i, 1);
    for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.t++; if (c.t < 26) { c.x += c.vx; c.y += c.vy; c.vy += 0.16; if (c.y > c.gy) { c.y = c.gy; c.vy *= -0.45; c.vx *= 0.7; } } else { const dx = hero.x - c.x, dy = hero.y - 12 - c.y, d = Math.hypot(dx, dy), sp = Math.min(6, (c.t - 26) * 0.3); if (d < 5) { coins.splice(i, 1); parts.emit({ x: hero.x, y: hero.y - 14, vy: -0.6, life: 10, col: '#fffbe0' }); continue; } c.x += dx / d * sp; c.y += dy / d * sp; } }
    if (tick % 7 === 0) parts.emit({ x: 10 + Math.random() * 220, y: cam + 20 + Math.random() * (SV - 40), vx: 0.15, vy: biome === 'lava' ? -0.25 : 0.08, life: 90, col: BIO[biome].dust, fade: true });
    if (phase === 'idle') return;
    if (phase === 'trans') { phaseT++; fade = phaseT < 20 ? phaseT / 20 : Math.max(0, 1 - (phaseT - 20) / 20); if (phaseT === 20) enterRoom(run.idx + 1, false), phase = 'trans', phaseT = 20; if (phaseT >= 40) { phase = 'fight'; fade = 0; } return; }
    for (let i = timers.length - 1; i >= 0; i--) if (--timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); }
    skills.forEach(s => { if (s.cd > 0) s.cd--; });
    if (hero.dashCd > 0) hero.dashCd--;
    App.ui.dungeonSkills(skills.concat([{ cd: hero.dashCd, max: DASH_CD }]));
    if (phase === 'fight') {
      if (!room.trig) { room.t++; if (hero.y < VH * 0.6 || room.t > 240) { room.trig = true; room.t = 0; spawnWave({ x: hero.x, y: hero.y }); spawnWave({ x: hero.x, y: hero.y - 40 }); enemies.length = Math.min(enemies.length, 7); shake = 4; } }
      else if (!enemies.some(e => !e.dead)) roomClear();
      if (phase === 'fight') bumpDoor();
    } else if (phase === 'door') {
      phaseT++; if (doorLift === 0) Sfx.play('gate'); doorLift = Math.min(1, doorLift + 1 / 36);
      if (Math.abs(hero.x - doorX) < 16 && hero.y < FLOOR + 26) { phase = 'trans'; phaseT = 0; Sfx.play('door'); }
    } else if (phase === 'loot') {
      phaseT++;
      if (chest) {
        chest.t++;
        if (chest.z > 0 || chest.vy < 0) { chest.z -= chest.vy; chest.vy += 0.35; if (chest.z <= 0) { chest.z = 0; chest.vy = chest.vy > 1.5 ? -chest.vy * 0.4 : 0; shake = 3; for (let k = 0; k < 8; k++) parts.emit({ x: chest.x + (Math.random() - 0.5) * 16, y: chest.y, vx: (Math.random() - 0.5) * 1.5, vy: -Math.random(), life: 18, col: '#8a806b' }); } }
        if (!chest.open && chest.t > 40 && (Math.hypot(hero.x - chest.x, hero.y - chest.y) < 22 || chest.t > 600)) openChest();
        if (chest.open && ++chest.ot === 100) { phase = 'done'; App.ui.dungeonEnd(chest.res); }
      }
    } else if (phase === 'defeat') { phaseT++; if (phaseT === 100) { phase = 'done'; App.ui.dungeonEnd({ win: false, F, gold: runGold, wave: run.idx + 1, of: run.rooms.length }); } }
    if (phase === 'defeat' || phase === 'done') return;

    // herói
    const W2 = st.W, mv = Math.min(1, Math.hypot(input.x, input.y));
    hero.walk = 0; if (hero.inv > 0) hero.inv--;
    hero.slow = 0; for (const z of zones) { if (z.t < 30) continue; const dx = (hero.x - z.x) / z.rx, dy = (hero.y - z.y) / z.ry; if (dx * dx + dy * dy < 1) { if (z.kind === 'ice' || z.kind === 'water') hero.slow = z.kind === 'ice' ? 0.5 : 0.35; else if (hero.dashT <= 0 && ++hero.burn % 20 === 0) { damageHero(Math.max(1, Math.round(z.kind === 'lava' ? hero.max * 0.03 : z.dmg || hero.max * 0.025)), null, true); parts.emit({ x: hero.x, y: hero.y - 6, vy: -0.8, life: 16, col: z.kind === 'poison' ? '#c6ff6a' : '#ffc043' }); } } }
    if (hero.dashT > 0) { hero.dashT--; hero.x += hero.vx; hero.y += hero.vy; if (tick % 3 === 0) fx.push({ k: 'ghost', x: hero.x, y: hero.y, t: 8 }); }
    else {
      if (mv > 0.15) { const a = Math.atan2(input.y, input.x), sp = 1.3 * mv * (hero.swing > 0 && W2.melee ? 0.45 : 1) * (1 - hero.slow); hero.x += Math.cos(a) * sp; hero.y += Math.sin(a) * sp; hero.dir = a; hero.walk = 1; if (Math.abs(input.x) > 0.2 && hero.swing <= 0) hero.face = input.x < 0 ? -1 : 1; }
      hero.x += hero.vx; hero.y += hero.vy; hero.vx *= 0.72; hero.vy *= 0.72;
    }
    hero.y = clamp(hero.y, phase === 'door' ? FLOOR + 6 : FLOOR + 22, VH - 66); solve(hero, 6);
    if (input.atk || input.tap) { tryAttack(); input.tap = false; }
    else if (input.auto && hero.cd <= 0 && nearest(hero.x, hero.y - 6, W2.melee ? W2.range + 28 : 170)) tryAttack();
    hero.cd--; if (hero.swing > 0) hero.swing--; if (hero.flash > 0) hero.flash--; if (hero.bowT > 0) hero.bowT--;
    if (hero.hp < hero.max) hero.hp = Math.min(hero.max, hero.hp + hero.max * 0.004 / 60);
    const near = nearest(hero.x, hero.y, 200); if (near && !W2.melee) hero.aim = Math.atan2(ecy(near) - hero.y + 12, near.x - hero.x);
    if (hero.swing > 0) { const k = 1 - hero.swing / hero.sw, e = 1 - (1 - k) * (1 - k); hero.wang = lerp(hero.a0, hero.a1, e); }
    else if (!W2.melee) hero.wang = lerp(hero.wang, st.w.type === 'staff' || st.w.type === 'tome' ? -1.75 : hero.aim, 0.25);
    else hero.wang = lerp(hero.wang, -1.1 + Math.sin(tick / 24) * 0.06, 0.2);
    // baú pequeno e fonte
    if (mini && !mini.open && Math.hypot(hero.x - mini.x, hero.y - mini.y) < 18) { mini.open = true; Sfx.play('loot'); Sfx.buzz(20); const g = Math.round(F.gold * 8); runGold += g; App.addGold(g); const d = Eco.dropMat(F, Eco.rollRar(F.rates)); Eco.addMat(d.k, 1); const it = run.items.find(i => i.k === d.k); if (it) it.n++; else run.items.push({ k: d.k, n: 1, r: d.r }); dmgText(mini.x, mini.y - 24, '+' + fmt(g), true, '#ffd23a'); texts.push({ x: mini.x, y: mini.y - 36, v: MATS[d.k].n.toUpperCase(), t: 0, col: RINFO[d.r].c, vx: 0 }); for (let k = 0; k < 30; k++) parts.emit({ x: mini.x, y: mini.y - 8, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.5, g: 0.08, life: 40, col: k % 2 ? '#ffd23a' : '#fff2b0' }); }
    if (fount && !fount.used && Math.hypot(hero.x - fount.x, hero.y - fount.y) < 24) { fount.used = true; heal(0.5); run.bless = 1; say('Bênção: dano +20', '#7ae495'); }
    App.ui.dungeonHp(hero.hp / hero.max, hero.shield / hero.max);
    // mercenário
    const ax = hero.x + (hero.face < 0 ? 24 : -24), ay = hero.y + 10; merc.x += (ax - merc.x) * 0.05; merc.y += (ay - merc.y) * 0.05; solve(merc, 5);
    if (merc.triple > 0) merc.triple--;
    const mt = nearest(merc.x, merc.y, 170);
    if (--merc.cd <= 0 && mt && phase === 'fight') { merc.cd = merc.triple ? merc.M.cd / 2 : merc.M.cd; const n = merc.triple ? 3 : 1; for (let k = 0; k < n; k++) projs.push({ k: 'arrow', x: merc.x + (k - 1) * 3, y: merc.y - 16, tx: mt, sp: 3.8 + k * 0.3, v: merc.dmg, c: false, m: 1, life: 90 }); }
    // inimigos
    hvx = hvx * 0.8 + (hero.x - lhx) * 0.2; hvy = hvy * 0.8 + (hero.y - lhy) * 0.2; lhx = hero.x; lhy = hero.y;
    const lead = f => [hero.x + clamp(hvx * f, -40, 40), hero.y + clamp(hvy * f, -40, 40)];
    let slotN = 0; const melee = enemies.filter(o => !o.dead && !o.T.ranged && !o.T.boss && o.rise >= o.T.rise);
    for (const e of enemies) {
      if (e.dead) continue;
      if (e.rise < e.T.rise) { e.rise++; if (e.rise % 4 === 0 && !e.T.fly) parts.emit({ x: e.x + (Math.random() - 0.5) * (e.T.big ? 30 : 12), y: e.y, vx: (Math.random() - 0.5), vy: -Math.random() * 1.2, g: 0.08, life: 18, col: e.T.boss ? BOSSART[biome].col : '#6c6252' }); if (e.T.boss && e.rise % 10 === 0) shake = Math.max(shake, 2); continue; }
      if (e.flash > 0) e.flash--; if (e.sq > 0) e.sq--;
      if (e.bleed > 0) { e.bleed--; if (e.bleed % 30 === 0) { hit(e, Math.max(1, Math.round(st.dmg * 0.25)), false); parts.emit({ x: e.x, y: e.y - 8, vy: 0.5, g: 0.1, life: 14, col: '#c43c36' }); } if (e.dead) continue; }
      const dx = hero.x - e.x, dy = hero.y - 6 - e.y, d = Math.hypot(dx, dy) || 1;
      if (e.kb > 0) { e.x -= dx / d * e.kb * 0.5; e.y -= dy / d * e.kb * 0.5; e.kb *= 0.6; if (e.kb < 0.3) e.kb = 0; }
      if (e.stun > 0) { e.stun--; continue; }
      if (e.T.boss) { if (e.pat) runPattern(e); else { if (--e.patCd <= 0) startPattern(e); else if (d > 30 && BOSS_KIT[biome].sp) { e.x += dx / d * BOSS_KIT[biome].sp; e.y += dy / d * BOSS_KIT[biome].sp; } else if (d <= 34 && --e.cd <= 0) { e.cd = 80; e.wind = e.T.wind; e.atkA = Math.atan2(dy, dx); } } }
      if (e.leapT > 0) { e.leapT--; e.x += e.lvx; e.y += e.lvy; if (e.leapT === 0) { shake = Math.max(shake, 2); for (let k = 0; k < 6; k++) parts.emit({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 2, vy: -Math.random(), life: 14, col: '#6c6252' }); if (Math.hypot(hero.x - e.x, hero.y - e.y) < 14) damageHero(e.dmg, e); e.cd = 70; } }
      else if (e.wind > 0) {
        if (!e.T.ranged && !e.T.leap && !e.T.boss && e.wind > e.T.wind * 0.4) { const ta = Math.atan2(hero.y - 6 - e.y, hero.x - e.x), df = Math.atan2(Math.sin(ta - e.atkA), Math.cos(ta - e.atkA)); e.atkA += clamp(df, -0.12, 0.12); }
        if (--e.wind === 0) {
          const a = e.atkA;
          if (e.T.ranged && !e.T.cast) { const t0 = Math.hypot(hero.x - e.x, hero.y - e.y) / 2.6, [px, py] = lead(t0 * 0.8), aa = Math.atan2(py - 12 - (e.y - 14), px - e.x); shoot(e.x, e.y - 14, aa, 2.6, e.dmg, 'arrow'); if (F.id >= 15 && Math.random() < 0.35) { shoot(e.x, e.y - 14, aa - 0.22, 2.6, e.dmg, 'arrow'); shoot(e.x, e.y - 14, aa + 0.22, 2.6, e.dmg, 'arrow'); } }
          else if (e.T.cast) shoot(e.x, e.y - 18, a, 1.05, e.dmg, 'orb', { home: 0.035, life: 220 });
          else if (e.T.leap) { e.leapT = 14; e.lvx = (e.tx - e.x) / 14; e.lvy = (e.ty - e.y) / 14; }
          else if (e.T.slam) { fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, r: e.T.slam + 6, col: '#ffc043' }); shake = Math.max(shake, 4); if (Math.hypot((hero.x - e.x) / e.T.slam, (hero.y - e.y) / (e.T.slam * 0.5)) < 1) damageHero(e.dmg, e); }
          else { const ld = Math.min(8, Math.max(0, Math.hypot(hero.x - e.x, hero.y - 6 - e.y) - e.T.reach * 0.6)); e.x += Math.cos(a) * ld; e.y += Math.sin(a) * ld * 0.8; fx.push({ k: 'claw', x: e.x + Math.cos(a) * (9 + e.rad), y: e.y - 6 + Math.sin(a) * 7, a, t: 0 }); const hx = hero.x - e.x, hy = hero.y - 6 - e.y; if (Math.hypot(hx, hy) < e.T.reach + 9 && angD(Math.atan2(hy, hx), a) < 1.25) damageHero(e.dmg, e); }
        }
      } else if (!e.T.boss) {
        const want = e.T.ranged || (e.T.leap ? 50 : e.T.reach); if (!e.T.ranged && e.cd > 0) e.cd--;
        if (e.T.ranged) { const sp = e.T.sp * (d < want - 20 ? -1 : d > want + 10 ? 1 : 0); e.x += dx / d * sp + Math.sin(tick / 40 + e.ph) * 0.2; e.y += dy / d * sp + (e.T.fly ? Math.sin(tick / 8 + e.ph) * 0.4 : 0); if (d < want + 40 && --e.cd <= 0) { e.cd = aggr(92 + Math.random() * 50); e.wind = e.T.wind; e.atkA = Math.atan2(hero.y - 12 - (e.y - 14), hero.x - e.x); } }
        else if (d > want) { let sp = e.T.sp * (1 + Math.min(0.35, F.id * 0.004)); if (e.type === 'slime') sp *= (tick + e.ph * 10) % 24 < 12 ? 1.8 : 0.2;
          let tx = dx, ty = dy; const mi = melee.indexOf(e);
          if (mi >= 0 && melee.length > 1 && d < 90 && d > want + 4) { const ang = (mi / melee.length) * Math.PI * 2 + tick * 0.004, r = want * 0.9; tx = hero.x + Math.cos(ang) * r - e.x; ty = hero.y - 6 + Math.sin(ang) * r * 0.7 - e.y; }
          const td = Math.hypot(tx, ty) || 1; e.x += tx / td * sp; e.y += ty / td * sp + (e.T.fly ? Math.sin(tick / 8 + e.ph) * 0.5 : 0); }
        else if (e.cd <= 0) { e.cd = aggr(48 + Math.random() * 26); e.wind = e.T.wind; e.atkA = Math.atan2(dy, dx); [e.tx, e.ty] = e.T.leap ? lead(14 + e.T.wind) : [hero.x, hero.y]; }
      }
      for (const o of enemies) if (o !== e && !o.dead) { const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy) || 1, m = e.rad + o.rad; if (od < m) { e.x += ox / od * 0.4; e.y += oy / od * 0.3; } }
      e.y = clamp(e.y, FLOOR + 10, VH - 66); if (!e.T.fly) solve(e, e.rad); else e.x = clamp(e.x, 24, 216);
    }
    // projéteis do herói
    for (let i = projs.length - 1; i >= 0; i--) {
      const p = projs[i]; if (--p.life <= 0) { projs.splice(i, 1); continue; }
      if (p.dx !== undefined) {
        p.x += p.dx * p.sp; p.y += p.dy * p.sp; p.a = Math.atan2(p.dy, p.dx);
        const t = alive().find(e => (!p.pierce || !p.pierce.has(e)) && Math.hypot(e.x - p.x, ecy(e) - p.y) < (p.big ? 10 : 8) + e.rad);
        if (t && p.pierce) { p.pierce.add(t); hit(t, p.v, p.c, 7); fx.push({ k: 'stab', x: t.x, y: ecy(t), a: p.a, t: 0, col: '#55d8e3' }); }
        else if (t) { hit(t, p.v, p.c, 2); if (p.aoe) splash(p, t); if (p.fire && !t.dead) t.bleed = Math.max(t.bleed, 90); projs.splice(i, 1); continue; }
        if (p.x < 8 || p.x > 232 || p.y < FLOOR - 10 || p.y > VH || obst.some(o => !o.pit && Math.hypot(o.x - p.x, (o.y - 10 - p.y) * 1.4) < o.r + 2)) { parts.emit({ x: p.x, y: p.y, vy: -0.5, life: 10, col: '#e6dcef' }); projs.splice(i, 1); continue; }
      } else {
        let t = p.tx; if (!t || t.dead) { t = p.tx = nearest(p.x, p.y); if (!t) { projs.splice(i, 1); continue; } }
        const dx = t.x - p.x, dy = ecy(t) - p.y, d = Math.hypot(dx, dy);
        if (d < 5 + t.rad * 0.5) { hit(t, p.v, p.c, p.m ? 0 : 2); if (p.aoe) splash(p, t); if (p.fire && !t.dead) t.bleed = Math.max(t.bleed, 90); projs.splice(i, 1); continue; }
        p.x += dx / d * p.sp; p.y += dy / d * p.sp; p.a = Math.atan2(dy, dx);
      }
      if (p.k === 'orb' && tick % 2 === 0) parts.emit({ x: p.x, y: p.y, life: 12, col: p.fire ? (tick % 4 ? '#ff8a3d' : '#ffc043') : '#4deeea' });
      if (p.big && tick % 1 === 0) parts.emit({ x: p.x, y: p.y, life: 10, col: '#55d8e3' });
    }
    // projéteis inimigos
    for (let i = eprojs.length - 1; i >= 0; i--) {
      const p = eprojs[i]; p.life--;
      if (p.home) { const a = Math.atan2(hero.y - 10 - p.y, hero.x - p.x), sp = Math.hypot(p.vx, p.vy); const cur = Math.atan2(p.vy, p.vx), na = lerpAng(cur, a, p.home); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp; }
      p.x += p.vx; p.y += p.vy;
      if (tick % 3 === 0) parts.emit({ x: p.x, y: p.y, life: 10, col: p.col });
      if (Math.hypot(hero.x - p.x, hero.y - 10 - p.y) < p.r + 5) { if (damageHero(p.dmg, p)) { if (p.slow) hero.vx *= 0.3; } if (hero.dashT <= 0) { eprojs.splice(i, 1); continue; } }
      if (p.life <= 0 || p.x < 6 || p.x > 234 || p.y < FLOOR - 16 || p.y > VH - 50 || (p.kind === 'arrow' && obst.some(o => !o.pit && Math.hypot(o.x - p.x, (o.y - 10 - p.y) * 1.4) < o.r + 1))) { eprojs.splice(i, 1); }
    }
    for (let i = zones.length - 1; i >= 0; i--) { const z = zones[i]; z.t++; if (--z.life <= 0) zones.splice(i, 1); else if (z.kind === 'poison' && tick % 9 === 0) parts.emit({ x: z.x + (Math.random() - 0.5) * z.rx * 1.6, y: z.y + (Math.random() - 0.5) * z.ry, vy: -0.4, life: 30, col: '#c6ff6a', fade: true }); }
    updTraps(); if (lockFx > 0) lockFx--; if (lockCd > 0) lockCd--;
    if (skillWave) { skillWave.y -= 4; for (const e of alive()) if (!skillWave.hit.has(e) && Math.abs(ecy(e) - skillWave.y) < 8 + e.rad) { skillWave.hit.add(e); const [v] = roll(2.4); hit(e, v, true, 6); } if (skillWave.y < FLOOR - 20) skillWave = null; }
    if (rain) { rain.t++; if (rain.t % 4 === 0 && rain.n < 12) { rain.n++; const al = alive(); const t = al[Math.floor(Math.random() * al.length)]; const x = t ? t.x + (Math.random() - 0.5) * 10 : 40 + Math.random() * 160, y = t ? t.y : 200; parts.emit({ x, y: y - 60, vy: 6, life: 10, col: '#e6dcef', fade: false, sz: 1, arrow: true }); later(9, () => { if (t && !t.dead) { const [v] = roll(0.9); hit(t, v, false, 1); } }); } if (rain.n >= 12) rain = null; }
  }
  function splash(p, t) { fx.push({ k: 'ring', x: t.x, y: t.y - 4, t: 0, r: p.aoe + 4, col: p.fire ? '#ff8a3d' : '#4deeea' }); alive().forEach(o => { if (o !== t && Math.hypot(o.x - t.x, o.y - t.y) < p.aoe + 6 + o.rad) hit(o, Math.round(p.v * 0.5), false, 1); }); }
  function openChest() {
    chest.open = true; chest.ot = 0; shake = 6; hitstop = 4; Sfx.play('chest'); Sfx.buzz([30, 40, 70]);
    const stars = hero.hp / hero.max >= 0.7 ? 3 : hero.hp / hero.max >= 0.4 ? 2 : 1;
    const res = rewards(F, stars, false); res.win = true; res.F = F; chest.res = res; chest.c = RINFO[res.chestR].c;
    for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, s = 0.8 + Math.random() * 2.4; parts.emit({ x: chest.x, y: chest.y - 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.2, g: 0.06, life: 40 + Math.random() * 30, col: k % 3 ? chest.c : '#ffffff', drag: 0.97 }); }
  }

  // =================== desenho ===================
  function render(ctx, L, VHh) {
    const B = BIO[biome];
    if (phase !== 'idle') { const camT = clamp(hero.y - VHh * 0.56, 0, Math.max(0, VH - VHh)); cam += (camT - cam) * 0.12; if (Math.abs(camT - cam) < 0.2) cam = camT; }
    const cy = Math.round(cam), sx = Math.round((Math.random() - 0.5) * shake), sy = Math.round((Math.random() - 0.5) * shake) - cy;
    const LA = (x, y, r, c, i) => L.add(x + sx, y + sy, r, c, i);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, VHh);
    ctx.setTransform(1, 0, 0, 1, sx, sy);
    ctx.drawImage(bg, 0, 0);
    // zonas
    zones.forEach(z => {
      if (z.kind === 'lava' || z.kind === 'water') return;
      const k = Math.min(1, z.t / 30), col = z.kind === 'fire' ? ['#ffc043', '#ff8a3d', '#d4540c'] : z.kind === 'poison' ? ['#c6ff6a', '#7bd04a', '#2f6a1a'] : ['#efffff', '#a8f5f5', '#55d8e3'];
      for (let j = -z.ry; j <= z.ry; j++) for (let i = -z.rx; i <= z.rx; i++) { const d = (i * i) / (z.rx * z.rx) + (j * j) / (z.ry * z.ry); if (d > 1) continue; if (z.t < 30) { if (d > 0.85 && (i + j + tick) % 3 === 0) { ctx.fillStyle = col[0]; ctx.fillRect(Math.round(z.x + i), Math.round(z.y + j), 1, 1); } continue; } if (hash(i, j + (tick >> 3), 3) > 0.55 * k + (z.life < 60 ? 0.4 : 0)) continue; ctx.fillStyle = col[d > 0.7 ? 2 : d > 0.3 ? 1 : 0]; ctx.fillRect(Math.round(z.x + i), Math.round(z.y + j), 1, 1); }
    });
    drawTrapFloor(ctx); drawGate(ctx);
    candles.forEach(([x, y]) => { ctx.fillStyle = biome === 'ice' ? '#a8f5f5' : '#e6e0cc'; ctx.fillRect(Math.round(x), Math.round(y) - 4, 2, 5); ctx.fillStyle = '#9a907a'; ctx.fillRect(Math.round(x) + 1, Math.round(y) - 4, 1, 5); });
    floating.forEach(f => { const y = f.y + Math.sin(tick / 30 + f.ph) * 3; shadowCtx(ctx, f.x, f.y + 14, f.r, 1.5, 0.35); for (let j = -f.r; j <= f.r * 0.6; j++) for (let i = -f.r; i <= f.r; i++) { if (i * i + j * j * 1.6 > f.r * f.r) continue; const c = rc(f.ramp, 0.65 - j / f.r * 0.3 - i / f.r * 0.15, i, j); ctx.fillStyle = `rgb(${c})`; ctx.fillRect(Math.round(f.x + i), Math.round(y + j), 1, 1); } });
    if (canAct() && st) { const a = hero.dir; ctx.fillStyle = 'rgba(255,233,143,.55)'; for (let k = 0; k < 3; k++) ctx.fillRect(Math.round(hero.x + Math.cos(a) * (11 + k * 2)), Math.round(hero.y + Math.sin(a) * (5 + k)), 1, 1); }
    // telegrafias
    enemies.forEach(e => {
      if (e.dead) return;
      if (e.wind > 0) {
        const k = 1 - e.wind / e.T.wind; ctx.fillStyle = k > 0.7 ? '#ff6b5a' : '#99232a';
        if (e.T.slam) { const r = e.T.slam; for (let q = 0; q < 48; q++) { if ((q + tick) % 3 === 0) continue; const a = q / 48 * 6.283; ctx.fillRect(Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * 0.5), 1, 1); ctx.fillRect(Math.round(e.x + Math.cos(a) * r * k), Math.round(e.y + Math.sin(a) * r * 0.5 * k), 1, 1); } }
        else if (e.T.ranged) { for (let r = 6; r < 120 * k; r += 3) ctx.fillRect(Math.round(e.x + Math.cos(e.atkA) * r), Math.round(e.y - 14 + Math.sin(e.atkA) * r), 1, 1); }
        else if (e.T.leap) { for (let q = 0; q < 20; q++) { const a = q / 20 * 6.283; ctx.fillRect(Math.round(e.tx + Math.cos(a) * 12 * k), Math.round(e.ty + Math.sin(a) * 6 * k), 1, 1); } }
        else { const r = (e.T.reach || 14) + 4, a0 = e.atkA; for (let q = -6; q <= 6; q++) { if ((q + tick) % 3 === 0) continue; const a = a0 + q * 0.17; for (let rr = 4; rr <= r * k; rr += 3) ctx.fillRect(Math.round(e.x + Math.cos(a) * rr), Math.round(e.y + Math.sin(a) * rr * 0.6), 1, 1); } }
      }
      const p = e.pat; if (!p) return;
      const blink = (tick >> 2) & 1, red = blink ? '#ff6b5a' : '#c43c36', cy = e.y - e.oy;
      if (p.name === 'slam' && p.t < 55) { const k = p.t / 55; ctx.fillStyle = red; for (let q = 0; q < 80; q++) { const a = q / 80 * 6.283; ctx.fillRect(Math.round(e.x + Math.cos(a) * 60), Math.round(e.y + Math.sin(a) * 25), 1, 1); if (q % 2 === 0) ctx.fillRect(Math.round(e.x + Math.cos(a) * 60 * k), Math.round(e.y + Math.sin(a) * 25 * k), 1, 1); } }
      if ((p.name === 'rain' && p.t < 60) || (p.name === 'pools' && p.t < 30)) { const r = p.name === 'pools' ? 22 : p.a2 === 'bomb' ? 18 : 13, k = p.t / (p.name === 'pools' ? 30 : 60); ctx.fillStyle = red; p.spots.forEach(q => { for (let n = 0; n < 32; n++) { const a = n / 32 * 6.283; ctx.fillRect(Math.round(q.x + Math.cos(a) * r), Math.round(q.y + Math.sin(a) * r * 0.5), 1, 1); if (n % 2) ctx.fillRect(Math.round(q.x + Math.cos(a) * r * k), Math.round(q.y + Math.sin(a) * r * 0.5 * k), 1, 1); } if (p.name === 'rain') { ctx.fillStyle = PROJ_COL[p.a2 === 'meteor' ? 'fire' : p.a2 === 'ice' ? 'ice' : 'bone']; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y - (1 - k) * 120) - 3, 3, 4); ctx.fillStyle = red; } }); }
      if (p.name === 'charge' && p.t < 42) { ctx.fillStyle = red; for (let r = 10; r < 150; r += 4) ctx.fillRect(Math.round(e.x + Math.cos(p.ang) * r), Math.round(e.y + Math.sin(p.ang) * r * 0.8), 2, 2); }
      if (p.name === 'beams') p.src.forEach((q, i) => { const on = p.t >= 50 && p.t < 64; ctx.fillStyle = on ? '#efffff' : red; for (let r = 4; r < 260; r += on ? 1 : 4) { const x = q.x + Math.cos(p.angs[i]) * r, y = q.y + Math.sin(p.angs[i]) * r; if (on) { ctx.fillStyle = '#4dffd2'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5); ctx.fillStyle = '#efffff'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } else ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } });
      if (p.name === 'sweep' || p.name === 'drain') { const on = p.name === 'sweep' ? p.t > 40 && p.t < 150 : p.t >= 36 && p.t < 90, c1 = p.name === 'drain' ? '#ff3b3b' : biome === 'eclipse' ? '#ffd23a' : '#4deeea'; for (let r = 6; r < 260; r += on ? 1 : 4) { const x = e.x + Math.cos(p.ang) * r, y = cy + Math.sin(p.ang) * r; if (on) { ctx.fillStyle = c1; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } else { ctx.fillStyle = red; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } } }
    });
    const list = [];
    props.forEach(p => list.push({ y: p.y, draw: () => { shadowCtx(ctx, p.x, p.y + 1, p.sw || 9, 2, 0.4); ctx.drawImage(p.cv, Math.round(p.x - p.cv.width / 2), Math.round(p.y - p.cv.height + 4)); } }));
    if (fount) list.push({ y: fount.y, draw: () => { const c = fountCv || (fountCv = fountainProp()); ctx.drawImage(c, Math.round(fount.x - 15), Math.round(fount.y - 26)); } });
    if (mini) list.push({ y: mini.y, draw: () => { shadowCtx(ctx, mini.x, mini.y, 8, 2, 0.5); const s = mini.open ? SP.chestOpen : SP.chest; ctx.drawImage(s.cv, Math.round(mini.x - 8), Math.round(mini.y - 12)); } });
    enemies.forEach(e => { if (!e.dead) list.push({ y: e.y, draw: () => drawEnemy(ctx, e) }); });
    list.push({ y: hero.y, draw: () => drawHero(ctx) });
    list.push({ y: merc.y, draw: () => { if (!mercSpr) return; shadowCtx(ctx, merc.x, merc.y, 6, 2); const bob = (tick >> 3) & 1; ctx.drawImage(merc.x > hero.x ? (mercSpr.cvf || mercSpr.cv) : mercSpr.cv, Math.round(merc.x - 9), Math.round(merc.y - 23 + bob)); if (merc.triple) { ctx.fillStyle = '#ffc043'; ctx.fillRect(Math.round(merc.x - 1), Math.round(merc.y - 24 - ((tick >> 2) & 1)), 2, 2); } } });
    if (chest) list.push({ y: chest.y, draw: () => { shadowCtx(ctx, chest.x, chest.y, 9 * (1 - Math.min(0.5, chest.z / 40)), 2, 0.5); const s = chest.open ? SP.chestOpen : SP.chest; const wob = !chest.open && chest.t > 40 ? Math.round(Math.sin(chest.t * 1.3) * 1) : 0; ctx.drawImage(s.cv, Math.round(chest.x - 8 + wob), Math.round(chest.y - 12 - chest.z)); } });
    trapDrawables(list, ctx);
    list.sort((a, b) => a.y - b.y).forEach(o => o.draw());
    ctx.fillStyle = '#e6dcef'; projs.forEach(p => { if (p.k !== 'arrow') return; ctx.fillStyle = p.big ? '#a8f5f5' : '#e6dcef'; for (let k = 0; k < (p.big ? 10 : 6); k++) ctx.fillRect(Math.round(p.x - Math.cos(p.a || 0) * k), Math.round(p.y - Math.sin(p.a || 0) * k), 1, 1); });

    // ---------- luz ----------
    L.clear(B.amb);
    const fl = 1 + Math.sin(tick * 0.3) * 0.05 + Math.sin(tick * 0.77) * 0.04;
    LA(hero.x, hero.y - 12, 112, LC.warm, (phase === 'defeat' ? 0.8 : 1.25) * fl);
    LA(merc.x, merc.y - 10, 50, LC.warm, 0.55);
    for (let k = 0; k < 6; k++) LA(10 + k * 22, 40 + OY + k * 30, 36 + k * 4, B.beam, 0.3);
    torches.forEach(([tx, ty], n) => LA(tx, ty, 70, B.tl, 1.05 * (1 + Math.sin(tick * 0.33 + n * 2) * 0.08)));
    candles.forEach(([x, y], n) => LA(x, y - 6, 24, B.tl === LC.fire ? LC.candle : B.tl, 0.55 + Math.sin(tick * 0.4 + n) * 0.1));
    lights.forEach(l => LA(l.x, l.y, l.r, l.c, l.i * (l.pulse ? 0.85 + Math.sin(tick / 20 + l.x) * 0.15 : 1) * (l.f ? 1 + Math.sin(tick * 0.3 + l.x) * l.f : 1)));
    floating.forEach(f => LA(f.x, f.y + Math.sin(tick / 30 + f.ph) * 3, 26, f.c, 0.5));
    if (phase === 'door') LA(doorX, FLOOR - 20, 70, LC.gold, 1.2 + Math.sin(tick / 8) * 0.2);
    enemies.forEach(e => { if (e.dead) return; if (e.T.boss) { const A = BOSSART[biome]; LA(e.x, e.y - A.h * 0.6, 70, hex(A.col).map(v => v / 255), 0.9); } else if (e.T.big) LA(e.x, e.y - 20, 40, LC.green, 0.4); if (e.type === 'slime' || e.type === 'wisp') LA(e.x, e.y - 8, 22, [0.5, 1, 0.4], 0.35); });
    zones.forEach(z => { if (z.kind === 'fire') LA(z.x, z.y, z.rx * 2.5, LC.fire, 0.8); else if (z.kind === 'poison') LA(z.x, z.y, z.rx * 2.2, LC.green, 0.5); else if (z.kind === 'ice') LA(z.x, z.y, z.rx * 2, LC.cyan, 0.5); });
    eprojs.forEach(p => LA(p.x, p.y, 18, hex(p.col).map(v => v / 255), 0.7));
    if (lockFx > 0) LA(doorX, FLOOR - 10, 40, [1, 0.35, 0.3], 0.9 * lockFx / 46);
    traps.forEach(t => { if (t.k === 'saw' && t.px !== undefined) LA(t.px, t.y - 6, 34, [0.9, 0.95, 1], 0.55); if (t.k === 'fire') { const [ph] = trapState(t), c = biome === 'fungus' ? LC.green : biome === 'void' ? LC.violet : LC.fire; if (ph === 2) LA(t.x, t.y - 12, 70, c, 1.2); else if (ph === 1) LA(t.x, t.y - 2, 30, c, 0.6); } else if (t.k === 'dart' && trapState(t)[0] === 1) LA(t.x, t.y - 12, 18, [1, 0.35, 0.3], 0.6); else if (t.k === 'saw' && t.px !== undefined) LA(t.px, t.y - 4, 22, LC.warm, 0.35); });
    if (skillWave) LA(skillWave.x, skillWave.y, 110, LC.gold, 1.4);
    fx.forEach(f => { if (f.k === 'bolt' && f.t < 10) LA(f.x, f.y, 90, LC.cyan, 1.6 * (1 - f.t / 10)); if (f.k === 'quake' && f.t < 14) LA(f.x, f.y, 120, LC.fire, 1.2 * (1 - f.t / 14)); });
    if (hero.shield > 0) LA(hero.x, hero.y - 12, 40, LC.gold, 0.5);
    if (fount) LA(fount.x, fount.y - 14, 60, fount.used ? LC.cyan : LC.green, 0.9);
    if (emis.length) { const k = 0.85 + Math.sin(tick / 14) * 0.25, c = biome === 'eclipse' ? [1.3, 1, 0.4] : biome === 'fungus' ? [0.6, 1.2, 0.3] : [1.3, 0.7, 0.3]; const o = cy * W, lim = W * VHh; for (const i0 of emis) { const i = i0 - o; if (i < 0 || i >= lim) continue; L.r[i] += c[0] * k; L.g[i] += c[1] * k; L.b[i] += c[2] * k; } }
    if (chest && chest.open) LA(chest.x, chest.y - 20, 120, hex(chest.c).map(v => v / 255 + 0.15), 1.3);
    projs.forEach(p => LA(p.x, p.y, p.k === 'orb' ? 30 : p.big ? 34 : 14, p.fire ? LC.fire : p.k === 'orb' || p.big ? LC.cyan : LC.white, p.k === 'orb' || p.big ? 0.9 : 0.4));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const im = ctx.getImageData(0, 0, W, VHh); L.apply(im, im); ctx.putImageData(im, 0, 0);
    ctx.setTransform(1, 0, 0, 1, sx, sy);

    // ---------- emissivos ----------
    lights.forEach((l, n) => { if (l.flame) flame(ctx, l.flame[0], l.flame[1], tick, l.flame[2], biome === 'lava' ? R.fire : B.flame, n + 40); if (l.flame2) flame(ctx, l.flame2[0], l.flame2[1], tick, l.flame2[2], B.flame, n + 50); });
    torches.forEach(([tx, ty], n) => { ctx.fillStyle = '#2b1a10'; ctx.fillRect(tx - 1, ty + 2, 3, 7); ctx.fillStyle = '#5c6478'; ctx.fillRect(tx - 2, ty + 1, 5, 2); flame(ctx, tx, ty, tick, 1.1, B.flame, 30 + n); });
    candles.forEach(([x, y], n) => flame(ctx, Math.round(x) + 1, Math.round(y) - 5, tick, 0.5, B.flame, n + 7));
    if (phase === 'door') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(22, '#ffc043'), doorX - 22, FLOOR - 44); ctx.restore(); const by = Math.round(FLOOR - 52 - Math.abs(Math.sin(tick / 9)) * 5); ctx.fillStyle = '#ffe98f'; for (let k = 0; k < 4; k++) ctx.fillRect(doorX - 3 + k, by + k, 7 - k * 2, 1); for (let k = 0; k < 4; k++) ctx.fillRect(doorX - 3 + k, by - 4 + k, 7 - k * 2, 1); }
    const eyeC = BS().eye;
    enemies.forEach(e => {
      if (e.dead || e.flash > 0 || e.rise < e.T.rise * 0.6) return;
      const s = e.T.s(), fl2 = !(e.x > hero.x), ox = Math.round(e.x - s.w / 2), oy = Math.round(e.y - s.h + (e.T.boss && BOSSART[biome].float ? Math.sin(tick / 20) * 2 - 4 : 0));
      if (e.T.boss) { const A = BOSSART[biome]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e.alpha; A.glow.forEach(([gx, gy, r, c]) => ctx.drawImage(glow(r + 2, c), ox + gx - r - 2, oy + gy - r - 2)); ctx.restore(); if (A.halo) { const [hx, hy, rx, ry] = A.halo; ctx.fillStyle = (tick >> 3) & 1 ? '#ffe98f' : '#d6aeff'; for (let q = 0; q < 40; q++) { const a = q / 40 * 6.283 + tick / 30; if (q % 3 === 0) continue; ctx.fillRect(Math.round(ox + hx + Math.cos(a) * rx), Math.round(oy + hy + Math.sin(a) * ry), 1, 1); } } }
      else if (e.type === 'skel' || e.type === 'archer') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(5, eyeC), ox + (fl2 ? s.w - 11 : 3), oy - 1); ctx.drawImage(glow(5, eyeC), ox + (fl2 ? s.w - 14 : 6), oy - 1); ctx.restore(); }
      else if (e.type === 'brute') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(7, eyeC), ox + 5, oy - 1); ctx.drawImage(glow(7, eyeC), ox + 10, oy - 1); ctx.restore(); }
      else if (e.type === 'wisp') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(9, '#bff07d'), Math.round(e.x - 9), oy - 6 + Math.round(Math.sin(tick / 6 + e.ph) * 2)); ctx.restore(); }
      if (e.wind > 0 && e.wind < 12) { ctx.fillStyle = (tick >> 1) & 1 ? '#ffffff' : '#ff6b5a'; ctx.fillRect(Math.round(e.x) - 1, oy - 7, 2, 4); ctx.fillRect(Math.round(e.x) - 1, oy - 2, 2, 1); }
      if (e.stun > 0) for (let k = 0; k < 3; k++) { const a = tick / 8 + k * 2.1; ctx.fillStyle = k ? '#ffe98f' : '#fffbe0'; ctx.fillRect(Math.round(e.x + Math.cos(a) * 6), Math.round(oy - 4 + Math.sin(a) * 2), 1, 1); }
    });
    eprojs.forEach(p => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(5, p.col), Math.round(p.x - 5), Math.round(p.y - 5)); ctx.restore(); ctx.fillStyle = p.kind === 'arrow' ? '#e6dcef' : '#ffffff'; if (p.kind === 'arrow') { const a = Math.atan2(p.vy, p.vx); for (let k = 0; k < 6; k++) ctx.fillRect(Math.round(p.x - Math.cos(a) * k), Math.round(p.y - Math.sin(a) * k), 1, 1); ctx.fillStyle = '#ff6b5a'; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); } else { ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 2, 3, 1); } });
    fx.forEach(f => drawFx(ctx, f));
    if (skillWave) { for (let i = -34; i <= 34; i++) { const y = skillWave.y + (i * i) / 70; const c = rc(R.gold, 1 - Math.abs(i) / 40, i, tick); ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(Math.round(skillWave.x + i), Math.round(y), 1, 3); } }
    if (hero.shield > 0) { ctx.fillStyle = (tick >> 2) & 1 ? '#ffe98f' : '#f6cf4a'; for (let k = 0; k < 20; k++) { if ((k + (tick >> 2)) % 3 === 0) continue; const a = k / 20 * 6.283; ctx.fillRect(Math.round(hero.x + Math.cos(a) * 13), Math.round(hero.y - 12 + Math.sin(a) * 16), 1, 1); } }
    projs.forEach(p => { if (p.k === 'orb') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(7, p.fire ? '#ff8a3d' : '#4deeea'), Math.round(p.x - 7), Math.round(p.y - 7)); ctx.restore(); ctx.fillStyle = p.fire ? '#fff2b0' : '#efffff'; ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 3, 3); } });
    if (mini && !mini.open) { const by = Math.round(mini.y - 24 - Math.abs(Math.sin(tick / 8)) * 4); ctx.fillStyle = '#ffe98f'; ctx.fillRect(Math.round(mini.x) - 2, by, 5, 1); ctx.fillRect(Math.round(mini.x) - 1, by + 1, 3, 1); ctx.fillRect(Math.round(mini.x), by + 2, 1, 1); }
    if (fount && !fount.used) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(12, '#7ae495'), Math.round(fount.x - 12), Math.round(fount.y - 30)); ctx.restore(); }
    if (chest && !chest.open && chest.t > 40) { const by = Math.round(chest.y - 26 - Math.abs(Math.sin(tick / 8)) * 4); ctx.fillStyle = '#ffe98f'; ctx.fillRect(Math.round(chest.x) - 2, by, 5, 1); ctx.fillRect(Math.round(chest.x) - 1, by + 1, 3, 1); ctx.fillRect(Math.round(chest.x), by + 2, 1, 1); }
    if (chest && chest.open) { const a = Math.min(1, chest.ot / 20); ctx.globalAlpha = 0.5 * a; ctx.fillStyle = chest.c; for (let x = -6; x <= 6; x++) { if ((x + tick) % 3 === 0) continue; ctx.fillRect(Math.round(chest.x + x), cy, 1, Math.max(0, Math.round(chest.y - 10 - cy))); } ctx.globalAlpha = 1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(26, chest.c), Math.round(chest.x - 26), Math.round(chest.y - 36)); ctx.restore(); }
    parts.a.forEach(p => { if (p.arrow) { ctx.fillStyle = '#e6dcef'; ctx.fillRect(Math.round(p.x), Math.round(p.y) - 6, 1, 6); ctx.fillStyle = '#7bd04a'; ctx.fillRect(Math.round(p.x), Math.round(p.y) - 7, 1, 1); } });
    parts.draw(ctx);
    coins.forEach(c => { const w = [3, 2, 1, 2][((tick >> 2) + c.ph) & 3]; ctx.fillStyle = '#a86d14'; ctx.fillRect(Math.round(c.x - w / 2), Math.round(c.y - 1), w, 3); ctx.fillStyle = '#ffe98f'; ctx.fillRect(Math.round(c.x - w / 2), Math.round(c.y - 1), Math.max(1, w - 1), 1); });
    texts.forEach(t => { const sc = t.crit || t.t < 4 ? 2 : 1; ptext(ctx, t.v, Math.round(t.x - ptextW(t.v, sc) / 2), Math.round(t.y), t.col, '#140c10', sc); });
    if (banner) { const a = banner.t < 8 ? banner.t / 8 : banner.t > 55 ? (80 - banner.t) / 25 : 1, sc = banner.big ? 2 : 1, w = ptextW(banner.txt, sc); ctx.globalAlpha = Math.max(0, a); ptext(ctx, banner.txt, Math.round(clamp(banner.x - w / 2, 4, W - 4 - w)), Math.round(Math.max(cy + 30, banner.y - Math.min(16, banner.t * 0.45))), banner.col, '#140c10', sc); ctx.globalAlpha = 1; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, VHh); }
  }
  let fountCv = null;
  function drawFx(ctx, f) {
    if (f.k === 'slash' && f.t < 9) { const k = f.t / 8; for (let i = 0; i < 16; i++) { const a = f.a - 1.3 + (i / 16) * 2.4 * Math.min(1, k * 2); if (i / 16 > k * 2) break; const r = f.r + (i % 2); ctx.fillStyle = i > 12 - k * 8 ? '#fffbe0' : f.col; if (k > 0.6 && i % 2) continue; ctx.fillRect(Math.round(f.x + Math.cos(a) * r), Math.round(f.y + Math.sin(a) * r * 0.8), 2, 1); } }
    else if (f.k === 'claw' && f.t < 8) { ctx.fillStyle = f.t < 3 ? '#ffffff' : '#e4674f'; for (let q = -1; q <= 1; q++) for (let i = -4; i <= 4; i++) ctx.fillRect(Math.round(f.x + Math.cos(f.a + 1.2) * i + Math.cos(f.a) * q * 3), Math.round(f.y + Math.sin(f.a + 1.2) * i + Math.sin(f.a) * q * 3), 1, 1); }
    else if (f.k === 'stab' && f.t < 6) { ctx.fillStyle = f.t < 3 ? '#ffffff' : f.col; for (let i = -4; i <= 4; i++) ctx.fillRect(Math.round(f.x + Math.cos(f.a + 0.8) * i), Math.round(f.y + Math.sin(f.a + 0.8) * i), 1, 1); }
    else if (f.k === 'ring' && f.t < 14) { const k = f.t / 14, r = f.r * (0.3 + k * 0.7); ctx.fillStyle = f.col; for (let q = 0; q < 40; q++) { if ((q + f.t) % (k > 0.5 ? 2 : 5) === 0) continue; const a = q / 40 * 6.283; ctx.fillRect(Math.round(f.x + Math.cos(a) * r), Math.round(f.y + Math.sin(a) * r * 0.4), 1, 1); } }
    else if (f.k === 'bolt' && f.t < 12) { let x = f.x, y = -4; ctx.fillStyle = f.t < 4 ? '#ffffff' : '#4deeea'; while (y < f.y) { const ny = y + 6, nx = f.x + (hash(y, f.seed | 0, 3) - 0.5) * 12 * (1 - y / f.y); for (let k = 0; k <= 6; k++) ctx.fillRect(Math.round(lerp(x, nx, k / 6)), Math.round(lerp(y, ny, k / 6)), f.t < 4 ? 2 : 1, 1); x = nx; y = ny; } }
    else if (f.k === 'quake' && f.t < 26) { const k = f.t / 26; ctx.fillStyle = k < 0.3 ? '#fffbe0' : '#ffc043'; for (let q = 0; q < 90; q++) { if ((q + f.t) % 3 === 0) continue; const a = q / 90 * 6.283; ctx.fillRect(Math.round(f.x + Math.cos(a) * 100 * k), Math.round(f.y + Math.sin(a) * 40 * k), 2, 1); } }
    else if (f.k === 'ghost' && f.t < 16 && heroSpr) { ctx.globalAlpha = 0.45 * (1 - f.t / 16); ctx.drawImage(heroSpr.A.white, Math.round(f.x - 10), Math.round(f.y - 25)); ctx.globalAlpha = 1; }
  }
  function drawHero(ctx) {
    if (!heroSpr) return;
    shadowCtx(ctx, hero.x, hero.y, 7, 2);
    const cyc = [heroSpr.A, heroSpr.B, heroSpr.A, heroSpr.C], s = hero.walk ? cyc[(tick >> 3) & 3] : heroSpr.A;
    const img = hero.flash > 0 ? s.white : (hero.face < 0 ? s.cvf : s.cv);
    if (phase === 'defeat' || (phase === 'done' && hero.hp <= 0)) { ctx.save(); ctx.translate(Math.round(hero.x), Math.round(hero.y - 4)); ctx.rotate(Math.PI / 2 * Math.min(1, phaseT / 14)); ctx.drawImage(img, -10, -21); ctx.restore(); return; }
    if (hero.inv > 0 && (tick >> 1) & 1 && hero.flash <= 0) ctx.globalAlpha = 0.5;
    const bob = hero.walk ? 0 : Math.round(Math.sin(tick / 20) * 0.6), lunge = hero.swing > hero.sw * 0.5 ? Math.round(Math.cos(hero.aim) * 1.5) : 0, squat = hero.dashT > 0 ? 2 : 0;
    const type = st ? st.w.type : 'sword', wk = st && !st.w.cursed ? 'w_' + type + '_' + st.w.rar : '', ico = wk && SP.rot[wk] ? wk : st && st.w.cursed && type === 'sword' ? 'icoEclipse' : WEAPONS[type].ico, hx = Math.round(hero.x + lunge), hy = Math.round(hero.y - 25 + bob + squat);
    const back = hero.wang < -1.9 || hero.wang > 1.6;
    if (back) drawWeapon(ctx, ico, hx + 6, hy + 13, hero.wang);
    ctx.drawImage(img, hx - 10, hy);
    if (!back) drawWeapon(ctx, ico, hx + 6, hy + 13, type === 'bow' || type === 'crossbow' ? hero.aim : hero.wang);
    if (type === 'dagger') drawWeapon(ctx, ico, hx - 6, hy + 14, Math.PI - (hero.alt && hero.swing > 0 ? hero.wang : -1.1));
    if ((type === 'bow' || type === 'crossbow') && hero.bowT > 0) { ctx.fillStyle = '#e6dcef'; const k = hero.bowT / 12; for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(hx + 6 + Math.cos(hero.aim) * (i - 4 * k)), Math.round(hy + 13 + Math.sin(hero.aim) * (i - 4 * k)), 1, 1); }
    if (type === 'staff' || type === 'tome') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(5, type === 'tome' ? '#ff8a3d' : '#4deeea'), Math.round(hx + 6 + Math.cos(hero.wang) * 11 - 5), Math.round(hy + 13 + Math.sin(hero.wang) * 11 - 5)); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  function drawEnemy(ctx, e) {
    const s = e.T.s(), rk = e.rise < e.T.rise ? e.rise / e.T.rise : 1, A = e.T.boss ? BOSSART[biome] : null;
    let bob = e.T.fly ? -10 + Math.round(Math.sin(tick / 6 + e.ph) * 2) - Math.round((1 - rk) * 60) : 0;
    if (A && A.float) bob = Math.round(Math.sin(tick / 20) * 2) - 4;
    if (e.leapT > 0) bob = -Math.round(Math.sin((14 - e.leapT) / 14 * Math.PI) * 14);
    shadowCtx(ctx, e.x, e.y, Math.max(1, (e.T.boss ? A.w * 0.4 : e.T.big ? 12 : e.T.fly ? 4 : 7) * (e.T.fly ? 1 : rk)), e.T.big ? 3 : 2);
    const img = e.flash > 0 ? s.white : (A ? s.cv : e.x > hero.x ? s.cv : s.cvf);
    let kx = 1, ky = 1; if (e.sq > 0) { const k = e.sq / 5; kx = 1 + (A ? 0.08 : 0.25) * k; ky = 1 - (A ? 0.06 : 0.2) * k; }
    if (e.type === 'slime' && e.rise >= e.T.rise) { const p = (tick + e.ph * 10) % 24; if (p < 3) { kx *= 1.15; ky *= 0.85; } else if (p < 12) { kx *= 0.9; ky *= 1.12; } }
    if (e.wind > 0) { const k = e.wind / e.T.wind; kx *= 1 - 0.08 * k; ky *= 1 + 0.1 * k; }
    if (e.pat && e.pat.t < 20 && !A.still) { kx *= 1.04; ky *= 0.97; }
    const w = Math.round(s.w * kx), h = Math.round(s.h * ky);
    const lx = e.wind > 0 && e.wind < 4 ? Math.round(Math.cos(e.atkA || 0) * 3) : 0;
    const vis = e.T.fly ? h : Math.max(1, Math.round(h * rk)), srcH = e.T.fly ? s.h : Math.max(1, Math.round(s.h * rk));
    if (e.alpha < 1) ctx.globalAlpha = Math.max(0, e.alpha);
    ctx.drawImage(img, 0, 0, s.w, srcH, Math.round(e.x - w / 2 + lx), Math.round(e.y - vis + bob), w, vis);
    if (e.type === 'archer' && rk >= 1) drawWeapon(ctx, 'icoBow', Math.round(e.x + (e.x > hero.x ? -4 : 4)), Math.round(e.y - 12 + bob), e.wind > 0 ? e.atkA : (e.x > hero.x ? Math.PI : 0));
    ctx.globalAlpha = 1;
    if (!e.T.boss && !e.guard && e.hp < e.max && rk >= 1) { const bw = e.T.big ? 22 : 14; ctx.fillStyle = '#140c10'; ctx.fillRect(Math.round(e.x - bw / 2) - 1, Math.round(e.y - h + bob - 5), bw + 2, 3); ctx.fillStyle = e.min ? '#d6aeff' : '#c43c36'; ctx.fillRect(Math.round(e.x - bw / 2), Math.round(e.y - h + bob - 4), Math.max(0, Math.round(bw * e.hp / e.max)), 1); }
  }

  return { resize, update, render, useSkill, dash, flee, start, idle, sweep, input, get traps() { return traps; }, get bg() { return bg; }, get shape() { return shape; }, get props() { return props; }, get phase() { return phase; }, get floor() { return F; }, get hero() { return hero; }, get foes() { return enemies.filter(e => !e.dead); }, get chest() { return chest; }, get room() { return run ? { idx: run.idx, n: run.rooms.length, type: room && room.type, door: doorX } : null; } };
})();
