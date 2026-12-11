// =====================================================================
// Sprites v1: herói modular, materiais, variantes por bioma, NPCs que
// andam, corvos, armas rotacionadas (animação de golpe) e molduras de UI.
// =====================================================================
'use strict';
defRamp('iceS', ['#0a1424', '#13233a', '#1d3552', '#2a4c6e', '#3d6a8f', '#5a8fb3', '#86b8d6', '#c0e4f5']);
defRamp('basalt', ['#0d0909', '#181111', '#241818', '#322121', '#432b29', '#573632', '#6e4640']);
defRamp('voidS', ['#07050d', '#100b1c', '#19122c', '#241a3e', '#312452', '#433268', '#5a4782']);
defRamp('fungS', ['#0b0910', '#15111c', '#201a2a', '#2c2438', '#3a2f4a', '#4c3d5e', '#625078']);
defRamp('sunkS', ['#06100f', '#0c1c1b', '#132a28', '#1c3b38', '#264e4a', '#33645e', '#467e76']);
defRamp('bloodS', ['#0e0607', '#1a0b0d', '#281114', '#37181b', '#482125', '#5c2b2f', '#73393b']);
defRamp('brass', ['#120c06', '#22170b', '#352411', '#4d3518', '#694a20', '#8a632b', '#b08438', '#d8ad55']);
defRamp('eclS', ['#060507', '#0d0b10', '#16131a', '#211c25', '#2d2731', '#3b3440', '#4d4553']);

// ---------- herói modular ----------
const HP_ = { k: '#170f1a', A: '#fe0201', B: '#fe0202', C: '#fe0203', D: '#fe0204', H: '#fe0205', P: '#fe0101', Q: '#fe0102', E: '#fe0301' };
const BODY_BACK = {
  m: ['....................', '....................', '....................', '....................', '....................', '....................', '....................', '....................', '....................',
    '..kkGkddddddkGkk....', '.kSHSkcrrrrckSHSk...', '.ksSSkCrrrrCksSsk...', '.kdsskCCrCCCkssdk...', '..kkkCCCrCCCCkkk....', '..kSkCCCCrCCCkSk....', '..kskcCCCCrCCksk....', '..kGkcCCCCCCckGk....', '...kkcCCCCCCckk.....', '....kcCCCCCCCck.....', '....kccCCCCCcck.....', '....kcccccccccck....'],
  f: ['....................', '....................', '....................', '....................', '....................', '....................', '....................', '....................', '....................',
    '...kGkddddddkGk.....', '..kSHkcrrrrckSHk....', '..ksSkCrrrrCksSk....', '..kdskCCrCCCksdk....', '..kkkCCCrCCCCkkk....', '..kSkCCCCrCCCkSk....', '..kskcCCCCrCCksk....', '..kGkcCCCCCCckGk....', '...kkcCCCCCCCck.....', '...kcCCCCCCCCCck....', '...kccCCCCCCCcck....', '...kcccccccccccck...']
};
const LEGS_A = ['....kLLLk..kLLLk....', '....kLlLk..kLlLk....', '....kllk....kllk....', '.....kk......kk.....'];
const LEGS_B = ['.....kLLLkkLLLk.....', '.....kLlLkkllk......', '......kllk.kk.......', '.......kk...........'];
const LEGS_C = ['.....kLLLkkLLLk.....', '......kllkLlLk......', '.......kk.kllk......', '...........kk.......'];
const FPal = { k: '#170f1a', M: '#8790a6', m: '#5c6478', W: '#d5dbe8', D: '#363c4d', C: '#99232a', c: '#5e121b', G: '#f6cf4a', B: '#5c3720', T: '#c43c36', t: '#8c1f2a', L: '#4a2c1a', l: '#2b1a10', P: '#fe0101', Q: '#fe0102', E: '#fe0301', w: '#ffffff', R: '#e4674f', o: '#8f523a' };
const FACE = ['....................', '....................', '......kkkkkkkk......', '.....kPPPPPPPPk.....', '....kPPPPPPPPPPk....', '....kPPPPPPPPPQk....', '....kPPPPPPPPPQk....', '....kPEEPPPPEEQk....', '....kPEwPPPPEwQk....', '....kPPPPPPPPPQk....', '....kPRPPooPPRQk....', '.....kQPPPPPPQk.....', '......kkQQQQkk......'];
const BODY_FRONT = {
  m: ['...kkMMkkGGkkMMkk...', '..kMWMMkDGGDkMMWMk..', '..kMMMkMWMMMMkMMMk..', '..kCkPkMWMMMMmkPkCk.', '..kCkPkMMMMMMmkPkCk.', '..kCkkkBBGGBBBkkkCk.', '..kCCkTTTTTTTTkCCk..', '..kcCkTtTTTTtTkCck..', '...kckTtkkkktTkck...', '....kkLLk..kLLkk....', '.....kLLk..kLLk.....', '.....kLlk..kLlk.....', '....kllLk..kLllk....', '....kkkkk..kkkkk....'],
  f: ['....kkMkkGGkkMkk....', '...kMWMkDGGDkMWMk...', '...kMMkMWMMMMkMMk...', '..kCkPkMWMMMMmkPkCk.', '..kCkPkMMMMMMmkPkCk.', '..kCkkkBBGGBBBkkkCk.', '..kCkTTTTTTTTTTkCk..', '..kckTtTTTTTTtTkck..', '..kkTtTTTTTTTTtTkk..', '...kkkkkkkkkkkkkk...', '.....kLLk..kLLk.....', '.....kLlk..kLlk.....', '....kllLk..kLllk....', '....kkkkk..kkkkk....']
};
// cabelos gerados: mechas radiais, brilho em arco e 5 tons (A claro, B médio, C escuro, D sombra, H brilho)
const HAIR_FRONT = {
  spiky: [
    '..k..kBkkCk.kBk.k...',
    '.kAkkHHkACAkBCBkCkk.',
    '.kAAkAHHHAHBCCCBkBDk',
    '.kBABAAAAHHCCBBBACk.',
    '.kAABBABBBBBBDBBDCk.',
    'kAABkBCBBQCDDQCDCDCk',
    '.kACkQCQD.QQD.QkCCDk',
    '.kBCk.Q.Q...Q..kCDk.',
    '..kCk..........kDk..'
],
  short: [
    '.....kkBABAABkk.....',
    '....kHHAACABCCBk....',
    '...kAAHHHAHCCCCCk...',
    '..kHBAAAAHHCCBBBBk..',
    '..kAABAABBBCBCBCDk..',
    '..kAACQABCCQCCCDDk..',
    '..kBBQ.CDQQ.DQQDDk..',
    '..kCB..QQ...Q..CDk..',
    '...kB..........Dk...'
],
  swept: [
    '....kkAAAAAABkk.....',
    '...kAHHHABCABBBk....',
    '..kHHAAAAHAHBBBBk...',
    '..kAHABBBBHBBBBCCk..',
    '..kABAABCCCABBCDCk..',
    '..kBABABBCDCQQQkDCk.',
    '..kAABBDBCQQ....kDk.',
    '..kBBQQQQQ.....kDk..',
    '...kC..........Dk...'
],
  curly: [
    '...kkAAkAACkABkkk...',
    '..kHAABAABBBBBBADk..',
    '.kAAAAABAABBCABBBCk.',
    '.kAAAAAACBBABCBBBCk.',
    'kHAABABABBBBBBCBCBCk',
    'kAAAADQABCCBDQBCCCDk',
    'kBAACQ.CQQCQQ.CDDBDk',
    'kABAk..Q..Q...QkCDDk',
    'kBBCk..........kCCDk',
    '.kBBk..........kCDk.',
    '..kCk..........kDk..'
],
  long: [
    '.....kkBABAABkk.....',
    '....kHHAACABCCBk....',
    '...kAAHHHAHCCCCBk...',
    '..kABAAAAHHCCBBBBk..',
    '..kAABABBBBCBCBBDk..',
    '..kAAADQQQQQDBCDCk..',
    '..kBADQ.....QQQDCk..',
    '..kBBQ.........CCk..',
    '.kHAA..........DCDk.',
    '.kAAB..........DCDk.',
    '.kAAB..........CDDk.',
    '.kACBk........kCCDk.',
    '.kCBACk......kDCDDk.',
    '.kCBBk........kDDDk.',
    '.kDBBk........kDDDk.',
    '..kACk........kDDk..',
    '..kCk..........kDk..'
],
  pony: [
    '.....kkAAAAABkk.....',
    '....kAHHHABCAABk.kk.',
    '...kAAAAAAHAHBABkCCk',
    '..kAAAABBBBHBBBBCDDk',
    '..kBABBABCCCBBBBDkCC',
    '..kABBQBBBDDQCBDCkBD',
    '..kAAQ.QQQQQ.QCDkkCD',
    '..kBA.........QDkkDD',
    '...kD..........k.kCD',
    '....k............kDk'
],
  braid: [
    '.....kkBBABAAkk.....',
    '....kHHHAACABCCk....',
    '...kABAHHHAHCCCCk...',
    '..kAABAAAAHHCCBBBk..',
    '..kAAABABBBBBBCBCk..',
    '..kAAABQQQQQDDBBDk..',
    '..kABBQ.....QQQCDCk.',
    '..kACQ.........kCCk.',
    '..kBk..........kDCDk',
    '...k...........kBBDk',
    '...............kDDk.',
    '..............kBBDk.',
    '..............kDDk..',
    '..............kCCDk.',
    '..............kDDk..',
    '...............kDk..',
    '...............kDk..'
],
  bob: [
    '.....kkBABAABkk.....',
    '....kHHAACABCCBk....',
    '...kAAHHHAHCCCCCk...',
    '..kHBAAAAHHCCBBBBk..',
    '..kHABAABBBBBCBCDk..',
    '..kAABBBBCCCDBCDCk..',
    '..kBBQCQDQQDQCQDDk..',
    '..kBB.Q.Q..Q.Q.CCk..',
    '..kAB..........DDk..',
    '..kBBA........CDDk..',
    '...kCC........DDk...'
]
};
const HEAD_BACK = {
  spiky: [
    '.kAkkBkkAkkBk.',
    '.kHAkABkBCkCCk',
    'kABHHHHHCBBBDk',
    '.kAAABHHABCCk.',
    'kAABACBCBBBDDk',
    '.kBAACBCBDCCk.',
    '.PBBBBBCBDCDP.',
    '.kBBkCBDDkDDk.',
    '..kCkkCDkkDk..',
    '...k.QPPQ.k...'
],
  short: [
    '...kkBBABkk...',
    '..kHAAABBCBk..',
    '.kAHAHHHCBBBk.',
    '.kAAABHHABCCk.',
    '.kABABBCBBCDk.',
    '.kBAACBCBDCCk.',
    '.PBAABBCBDCDP.',
    '.kBBCBBDCBDDk.',
    '..kBDCCDDCDk..',
    '...kkQPPQkk...'
],
  swept: [
    '...kBBBABkk...',
    '..kHAAABBCBk..',
    '.kAHAHHHCBBBk.',
    '.kAAABHHABCCk.',
    '.kABABBCBBCDk.',
    '.kBAACBCBDCCk.',
    '.PBAABBCBDCDP.',
    '.kBBCBBDCBDDk.',
    '..kBDCCDDDkk..',
    '...kkQPPQk....'
],
  curly: [
    '..kAkAAABkDk..',
    '.kAAAACABBBCk.',
    'kHBAAABCBABBDk',
    'kAAAAABACBBBCk',
    'kHAABABBBCBCCk',
    'kAAABCBABBDBDk',
    'kBABBACBBBCDDk',
    'kBCABBBCCCCBDk',
    '.kBCCBCCDCCDk.',
    '..kCkQPPQkDk..'
],
  long: [
    '...kkBBABkk...',
    '..kHAAABBCBk..',
    '.kAHAHHHCBBBk.',
    '.kAAABHHABCCk.',
    '.kHBABBCBBBDk.',
    '.kBAACBCBCCCk.',
    '.kBAABACBDCDk.',
    '.kAACBACBBDDk.',
    '.kAACBBCCBDDk.',
    '.kAACBBDCCDDk.',
    '.kBCCBBDCCCDk.',
    '..kCBCBDCDCk..',
    '..kDCkCDDkDk..',
    '...kDkkDk.k...'
],
  pony: [
    '...kkBBABkk...',
    '..kHAAABBCBk..',
    '.kAHAHHHCBBBk.',
    '.kAAABHHABCCk.',
    '.kHBABBCBBBDk.',
    '.kBAACDDBCCCk.',
    '.PBAABDDBDCDP.',
    '.kBACBACBBDDk.',
    '..kBDBBCCCDk..',
    '...kkBBDCkk...',
    '....kCBDDk....',
    '.....kBDk.....',
    '.....kBDk.....',
    '.....kDk......'
],
  braid: [
    '...kkBBABkk...',
    '..kHAAABBCBk..',
    '.kAHAHHHCBBBk.',
    '.kAAABHHABCCk.',
    '.kHBABBCBBBDk.',
    '.kBAABBCBCCCk.',
    '.PBAABACBDCCP.',
    '.kBABBACBBDDk.',
    '..kBCBBCBCDk..',
    '...kkAACDkk...',
    '....kDCBCk....',
    '.....kBDk.....',
    '....kCCBCk....',
    '.....kBDk.....',
    '.....kDCk.....',
    '.....kDDk.....',
    '.....kDk......'
],
  bob: [
    '...kkBBABkk...',
    '..kHAAABBCBk..',
    '.kAHAHHHCBBBk.',
    '.kAAABHHABCCk.',
    '.kABABBCBBCDk.',
    '.kBAACBCBDCCk.',
    '.kBAABBCBDCDk.',
    '.kABCBBDCBDDk.',
    '.kBBDCCDDCDDk.',
    '..kkkQPPQkkk..'
]
};

function composeSprite(w, h, layers) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  layers.forEach(([s, ox, oy]) => x.drawImage(s.cv, ox, oy));
  const d = x.getImageData(0, 0, w, h).data, px = [];
  for (let i = 0; i < w * h; i++) px.push(d[i * 4 + 3] > 0 ? [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]] : null);
  const s = { w, h, px }; s.cv = toCanvas(s, false); s.cvf = toCanvas(s, true); s.white = toCanvas(s, false, [255, 255, 255]); return s;
}
function lookMap(look) {
  const sk = HERO_LOOK.skins[look.skin], hr = HERO_LOOK.hairs[look.hair], ey = HERO_LOOK.eyes[look.eyes];
  const mix = (a, b, k) => '#' + [0, 1, 2].map(i => Math.round(hex(a)[i] + (hex(b)[i] - hex(a)[i]) * k).toString(16).padStart(2, '0')).join('');
  return { '#fe0101': sk[2], '#fe0102': sk[3], '#fe0201': hr[1], '#fe0202': hr[2], '#fe0203': hr[3], '#fe0204': mix(hr[3], '#120a14', 0.45), '#fe0205': mix(hr[1], '#ffffff', 0.5), '#fe0301': ey[1] };
}
// ---------- trajes: troca de paleta + acessório de cabeça + passe de acabamento ----------
const OUT_KEYS = { metal: ['#d5dbe8', '#8790a6', '#5c6478', '#363c4d'], cape: ['#d4493f', '#99232a', '#5e121b'], gold: ['#f6cf4a', '#a86d14'], tunic: ['#c43c36', '#8c1f2a'], belt: ['#5c3720'], legs: ['#4a2c1a', '#2b1a10'] };
function outfitMap(sk) { const m = {}; if (!sk || !sk.o) return m; if (sk.pale) { m['#fe0101'] = sk.pale[0]; m['#fe0102'] = sk.pale[1]; } for (const k in OUT_KEYS) { const v = [].concat(sk.o[k] || []); OUT_KEYS[k].forEach((h, i) => { if (v[i]) m[h] = v[i]; }); } return m; }
const OUTLINE = [23, 15, 26];
function editSprite(s, fn) {
  const px = s.px.slice(), w = s.w, h = s.h, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? undefined : px[y * w + x];
  const set = (x, y, c) => { if (x < 0 || y < 0 || x >= w || y >= h) return; px[y * w + x] = typeof c === 'string' ? hex(c) : c; };
  fn(set, at, w, h);
  const out = { w, h, px }; out.cv = toCanvas(out, false); out.cvf = toCanvas(out, true); out.white = toCanvas(out, false, [255, 255, 255]); return out;
}
const isOut = c => c && c[0] === OUTLINE[0] && c[1] === OUTLINE[1] && c[2] === OUTLINE[2];
const shadeC = (c, k) => c.map(v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255));
// contorno novo em volta de pixels acrescentados + luz de borda (cima/esquerda) e sombra (baixo/direita)
function finishPass(set, at, w, h, front) {
  const src = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) src.push(at(x, y));
  const g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? null : src[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = g(x, y);
    if (!c) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const n = g(x + a, y + b); return n && !isOut(n); })) set(x, y, OUTLINE); continue; }
    if (isOut(c)) continue;
    const up = g(x, y - 1), dn = g(x, y + 1), lf = g(x - 1, y), rt = g(x + 1, y);
    let k = 0; if (!up || isOut(up)) k += 0.16; if (!lf || isOut(lf)) k += 0.07; if (!dn || isOut(dn)) k -= 0.16; if (!rt || isOut(rt)) k -= 0.08;
    if (k) set(x, y, shadeC(c, k));
  }
}
function paintAcc(sk, set, at, front) {
  const a = sk && sk.acc; if (!a) return;
  const ramp = cs => cs.map(hex), K = OUTLINE;
  if (a === 'crown') {
    const G = ramp(['#fffbe0', '#f6cf4a', '#a86d14']);
    for (let x = 5; x <= 14; x++) { set(x, 1, G[1]); set(x, 2, G[2]); set(x, 3, K); }
    for (const x of [5, 8, 11, 14]) { set(x, 0, G[0]); }
    set(7, 2, '#e4674f'); set(9, 2, '#55d8e3'); set(10, 2, '#55d8e3'); set(12, 2, '#e4674f');
  } else if (a === 'horns') {
    const H = ramp(sk.horn);
    const horn = [[4, 5, 2], [4, 4, 1], [3, 4, 2], [3, 3, 1], [2, 3, 2], [2, 2, 1], [2, 1, 0], [1, 1, 1], [1, 0, 0]];
    horn.forEach(([x, y, i]) => { set(x, y, H[i]); set(19 - x, y, H[Math.min(2, i + 1)]); });
    if (sk.eye && front) { set(6, 8, sk.eye); set(7, 8, sk.eye); set(12, 8, sk.eye); set(13, 8, sk.eye); }
  } else if (a === 'helm') {
    const M = ramp(sk.o.metal);
    for (let y = 1; y <= (front ? 12 : 10); y++) for (let x = 4; x <= 15; x++) {
      const dx = (x - 9.5) / 6.4, dy = (y - 6.5) / 6.2; if (dx * dx + dy * dy > 1 && !(front && y > 8 && x >= 5 && x <= 14)) continue;
      const t = dx < -0.4 ? 0 : dx < 0.2 ? 1 : dx < 0.6 ? 2 : 3; set(x, y, M[y < 3 ? Math.max(0, t - 1) : t]);
    }
    if (front) { for (let x = 5; x <= 14; x++) set(x, 8, '#120c18'); set(7, 8, '#eef2fb'); set(12, 8, '#eef2fb'); for (let y = 9; y <= 11; y++) { set(9, y, M[0]); set(10, y, M[1]); } for (let x = 6; x <= 13; x += 2) set(x, 10, M[3]); }
    else for (let y = 3; y <= 9; y++) set(9, y, M[0]);
    const pl = hex(sk.plume), pd = shadeC(pl, -0.4); [[9, 0], [10, 0], [11, 0], [12, 1], [13, 1], [14, 2]].forEach(([x, y], i) => { set(x, y, i % 2 ? pd : pl); });
  } else if (a === 'hood' || a === 'shade' || a === 'skull') {
    const C = ramp(sk.o.cape), D = shadeC(C[2], -0.35);
    const H = front ? 13 : 11;
    for (let y = 0; y <= H; y++) for (let x = 2; x <= 17; x++) {
      const dx = (x - 9.5) / 7.2, dy = (y - 6) / 6.6, inHood = dx * dx + dy * dy <= 1 || (y >= 8 && y <= H && ((x >= 3 && x <= 5) || (x >= 14 && x <= 16)));
      if (!inHood) continue;
      const open = front && y >= 5 && y <= 11 && x >= 5 && x <= 14 && !((y === 5 || y === 11) && (x === 5 || x === 14));
      if (open) {
        if (a === 'shade') set(x, y, (x === 6 || x === 7 || x === 12 || x === 13) && y === 8 ? sk.eye : y === 5 ? D : '#120c18');
        else if (a === 'skull') { const sock = (x === 6 || x === 7 || x === 12 || x === 13) && (y === 7 || y === 8); set(x, y, sock ? ((x === 7 || x === 12) && y === 8 ? sk.eye : '#120c18') : (x >= 9 && x <= 10 && y === 9) ? '#433a31' : y === 11 && x % 2 ? '#433a31' : y === 5 ? '#9a907a' : x < 8 ? '#fbf8ee' : '#c4bca3'); }
        else if (y === 5) set(x, y, D); // sombra do capuz na testa
        continue;
      }
      const t = dx < -0.45 ? 0 : dx < 0.35 ? 1 : 2; set(x, y, C[y < 2 && t > 0 ? t - 1 : t]);
    }
    if (front) { set(9, 0, C[0]); set(10, 0, C[0]); }
    if (sk.star) for (let y = 0; y <= H; y++) for (let x = 2; x <= 17; x++) { const c = at(x, y); if (c && !isOut(c) && hash(x, y, 77) < 0.07 && !(front && y >= 5 && y <= 11 && x >= 5 && x <= 14)) set(x, y, sk.star); }
  } else if (a === 'feather' || a === 'wizard' || a === 'tricorn' || a === 'beak') {
    const Hh = ramp(sk.hat), tone = (x, y, w0, w1) => { const u = (x - w0) / Math.max(1, w1 - w0); return Hh[u < 0.3 ? 0 : u < 0.75 ? 1 : 2]; };
    const row = (y, x0, x1, c) => { for (let x = x0; x <= x1; x++) set(x, y, c || tone(x, y, x0, x1)); };
    if (a === 'feather') {
      row(1, 7, 12); row(2, 5, 14); row(3, 4, 15); row(4, 3, 15, Hh[2]); set(4, 2, K); set(15, 3, Hh[2]);
      const P = hex(sk.plume), Pd = shadeC(P, -0.35), Pl = shadeC(P, 0.35);
      [[13, 3, P], [14, 2, Pl], [15, 1, P], [16, 0, Pl], [15, 2, Pd], [16, 1, Pd], [17, 0, P]].forEach(([x, y, c]) => set(x, y, c));
    } else if (a === 'wizard') {
      row(4, 2, 17, Hh[2]); row(3, 5, 14); row(2, 6, 13); row(1, 8, 13); row(0, 10, 14); set(15, 0, Hh[1]); set(16, 1, Hh[2]); set(17, 1, Hh[1]);
      if (front) row(5, 4, 15, shadeC(Hh[2], -0.3));
      for (let x = 5; x <= 14; x++) set(x, 3, hex(sk.o.gold[0])); set(9, 3, hex(sk.o.gold[1]));
      [[8, 1], [12, 2], [10, 0], [7, 2]].forEach(([x, y]) => set(x, y, sk.star));
    } else if (a === 'tricorn') {
      row(1, 6, 13); row(2, 4, 15); set(2, 2, Hh[1]); set(3, 2, Hh[1]); set(16, 2, Hh[2]); set(17, 2, Hh[2]);
      row(3, 2, 17, Hh[2]); for (let x = 2; x <= 17; x++) if ((x + 1) % 3) set(x, 3, '#f6cf4a');
      row(4, 4, 15, shadeC(Hh[2], -0.3)); set(9, 1, '#fbf8ee'); set(10, 1, '#fbf8ee'); set(9, 2, '#c4bca3'); set(10, 2, '#c4bca3');
      if (front) { for (let x = 4; x <= 15; x++) if (at(x, 6)) set(x, 6, '#120c10'); set(6, 7, '#120c10'); set(7, 7, '#2a2430'); set(6, 8, '#2a2430'); set(7, 8, '#120c10'); }
    } else if (a === 'beak') {
      row(0, 6, 13); row(1, 6, 13); row(2, 6, 13); row(3, 5, 14, Hh[2]); row(4, 1, 18, Hh[2]); for (let x = 6; x <= 13; x++) set(x, 3, '#5c3720');
      if (front) {
        const Mk = ['#e8dcc0', '#c4b490', '#8a7a58'].map(hex);
        for (let y = 5; y <= 11; y++) for (let x = 5; x <= 14; x++) set(x, y, Mk[x < 8 ? 0 : x < 12 ? 1 : 2]);
        [[6, 7], [7, 7], [6, 8], [7, 8], [12, 7], [13, 7], [12, 8], [13, 8]].forEach(([x, y], i) => set(x, y, (i % 4) === 0 ? '#efffff' : '#55d8e3'));
        [[5, 7], [8, 7], [5, 8], [8, 8], [11, 7], [14, 7], [11, 8], [14, 8]].forEach(([x, y]) => set(x, y, '#2a1810'));
        const Bk = ['#d8c8a8', '#a8946a', '#6a5638'].map(hex);
        for (let y = 9; y <= 15; y++) { const half = y < 12 ? 2 : y < 14 ? 1 : 0; for (let x = 10 - half; x <= 9 + half + (y < 14 ? 1 : 0); x++) set(x, y, Bk[x <= 9 ? 0 : x === 10 ? 1 : 2]); }
        set(10, 16, Bk[2]);
      }
    }
  } else if (a === 'antlers') {
    const H = ramp(sk.horn);
    [[5, 4, 1], [4, 3, 1], [4, 2, 0], [3, 1, 0], [3, 0, 1], [5, 2, 1], [6, 1, 0], [2, 2, 1], [1, 1, 0], [2, 0, 2]].forEach(([x, y, i]) => { set(x, y, H[i]); set(19 - x, y, H[Math.min(2, i + 1)]); });
    const L = ['#b6f27a', '#6aa64c', '#3f6b35'].map(hex);
    for (let x = 5; x <= 14; x++) set(x, 3, L[(x * 7) % 3]); [6, 9, 12].forEach(x => set(x, 2, L[0]));
  } else if (a === 'halo') {
    const Gd = ['#fffbe0', '#ffe98f', '#dba223'].map(hex);
    for (let x = 6; x <= 13; x++) set(x, 0, Gd[x < 9 ? 0 : x < 12 ? 1 : 2]); set(5, 1, Gd[1]); set(14, 1, Gd[2]);
  } else if (a === 'collar') {
    const C = ramp(sk.o.cape), Mt = ramp(sk.o.metal);
    const left = front ? [[2, 8], [2, 9], [3, 9], [2, 10], [3, 10], [3, 11], [4, 11], [3, 12], [4, 12]] : [[2, 6], [2, 7], [3, 7], [3, 8], [2, 8]];
    left.forEach(([x, y], i) => { set(x, y, i % 3 === 0 ? Mt[1] : C[1]); set(19 - x, y, i % 3 === 0 ? Mt[2] : C[2]); });
    if (!front) for (let x = 4; x <= 15; x++) set(x, 9, C[2]);
    if (sk.eye && front) { set(6, 8, sk.eye); set(13, 8, sk.eye); }
  }
}
// detalhes do traje na frente (peito, ombros, túnica) e nas costas (capa)
function paintDetails(sk, set, at) {
  const on = (x, y, c) => { const p = at(x, y); if (p && !isOut(p)) set(x, y, c); };
  const det = (sk && sk.det) || [], o = sk && sk.o ? sk.o : { gold: ['#f6cf4a', '#a86d14'], cape: ['#d4493f', '#99232a', '#5e121b'], metal: ['#d5dbe8', '#8790a6', '#5c6478', '#363c4d'] };
  const gold = hex(o.gold[0]), goldD = hex(o.gold[1]);
  const has = k => det.includes(k);
  if (has('fur') || has('ermine')) { const F = has('ermine') ? ['#fbf8ee', '#d8d0e0'] : sk.fur; for (let x = 3; x <= 16; x++) for (let y = 13; y <= 14; y++) on(x, y, F[(x + y) % 2]); if (has('ermine')) [[5, 14], [9, 13], [13, 14], [16, 13]].forEach(([x, y]) => on(x, y, '#120c10')); }
  if (has('studs')) [[4, 14], [15, 14], [6, 13], [13, 13]].forEach(([x, y]) => on(x, y, gold));
  if (has('strap')) { for (let i = 0; i < 6; i++) on(7 + i, 14 + Math.floor(i * 0.8), '#3a2214'); on(10, 16, gold); }
  if (has('straps2')) for (let i = 0; i < 5; i++) { on(7 + i, 15 + Math.floor(i * 0.6), '#120c18'); on(12 - i, 15 + Math.floor(i * 0.6), '#120c18'); }
  if (has('beads')) for (let i = 0; i < 6; i++) on(7 + i, 14 + Math.floor(i * 0.7), i % 2 ? '#6b3f22' : '#d8a070');
  if (has('sash')) { const S = hex(sk.sash), Sd = shadeC(S, -0.35); for (let i = 0; i < 8; i++) { on(6 + i, 14 + Math.floor(i * 0.8), S); on(6 + i, 15 + Math.floor(i * 0.8), Sd); } }
  if (has('tabard')) { const C = hex(o.cape[1]); for (let y = 15; y <= 21; y++) { on(9, y, C); on(10, y, shadeC(C, -0.2)); } }
  if (has('buttons')) [[9, 15], [9, 17], [10, 19], [10, 21]].forEach(([x, y]) => on(x, y, gold));
  if (has('vials')) { on(8, 18, '#e4674f'); on(11, 18, '#7ae495'); on(12, 18, '#55d8e3'); }
  if (has('leaves')) [[4, 13, 0], [5, 14, 1], [14, 13, 0], [15, 14, 1], [7, 19, 1], [8, 20, 0], [12, 19, 0], [11, 21, 1]].forEach(([x, y, i]) => on(x, y, ['#b6f27a', '#4f9a35'][i]));
  if (has('frost')) { [[4, 13], [5, 13], [14, 13], [15, 13], [3, 14], [16, 14]].forEach(([x, y]) => on(x, y, '#efffff')); [[9, 15], [10, 15], [9, 17], [10, 17], [8, 16], [11, 16]].forEach(([x, y]) => on(x, y, '#efffff')); on(9, 16, '#55d8e3'); on(10, 16, '#55d8e3'); }
  if (has('cracks')) [[8, 15, 0], [9, 16, 1], [9, 17, 0], [12, 15, 1], [11, 16, 0], [7, 20, 1], [8, 20, 0], [12, 21, 1], [4, 14, 0], [15, 14, 1]].forEach(([x, y, i]) => on(x, y, ['#ffa52e', '#ffe98a'][i]));
  if (has('ribs')) { for (let x = 8; x <= 11; x++) { on(x, 15, '#e6e0cc'); on(x, 17, '#c4bca3'); } on(9, 16, '#9a907a'); on(10, 16, '#9a907a'); on(8, 16, '#120c10'); on(11, 16, '#120c10'); }
  if (has('sun')) { [[9, 15], [10, 15], [9, 16], [10, 16]].forEach(([x, y]) => on(x, y, '#fffbe0')); [[8, 14], [11, 14], [8, 17], [11, 17], [7, 16], [12, 15]].forEach(([x, y]) => on(x, y, gold)); }
  if (has('trim')) { const T = hex(sk.trim); for (let x = 6; x <= 13; x++) on(x, 19, T); for (let y = 16; y <= 20; y++) { on(3, y, T); on(17, y, T); } }
  if (has('jabot')) [[9, 14, 0], [10, 14, 0], [9, 15, 1], [10, 15, 0], [9, 16, 1], [10, 16, 1]].forEach(([x, y, i]) => on(x, y, ['#fbf8ee', '#c8c0d0'][i]));
  if (has('stars')) { const St = sk.star || '#ffe98f'; for (let y = 13; y <= 24; y++) for (let x = 2; x <= 17; x++) if (hash(x, y, 31) < 0.07) on(x, y, St); }
  if (has('runes')) [[8, 20], [11, 20], [9, 21], [10, 19]].forEach(([x, y]) => on(x, y, '#d6aeff'));
  // emblema central
  if (sk && sk.id === 'knight') { on(10, 15, gold); on(10, 16, gold); on(9, 16, gold); on(11, 16, gold); on(10, 17, gold); }
  else if (sk && sk.id === 'royal') { on(9, 15, '#e4674f'); on(10, 15, '#efffff'); on(11, 15, '#e4674f'); }
  else if (sk && sk.eye && ['inferno', 'necro', 'shadow', 'void'].includes(sk.id)) { const e = hex(sk.eye); on(10, 15, e); on(10, 16, shadeC(e, -0.3)); }
  else if (!has('sun') && !has('jabot') && !has('ribs')) on(10, 16, gold);
}
// costas: emblema bordado na capa + estrelas
const EMB = { cross: ['.x.', 'xxx', '.x.', '.x.'], sun: ['x.x', '.x.', 'x.x'], skull: ['xxx', 'x.x', '.x.'], flame: ['.x.', 'xx.', 'xxx'], leaf: ['.x.', 'xxx', 'xx.', 'x..'], star: ['.x.', 'xxx', '.x.'], crown: ['x.x.x', 'xxxxx'], flake: ['x.x', '.x.', 'x.x'], note: ['.xx', '.x.', 'xx.'], bat: ['x...x', 'xx.xx', '.xxx.'] };
function paintBack(sk, set, at) {
  if (!sk) return;
  const on = (x, y, c) => { const p = at(x, y); if (p && !isOut(p)) set(x, y, c); };
  const gold = hex(sk.o ? sk.o.gold[0] : '#f6cf4a');
  const e = EMB[sk.emb]; if (e) e.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'x') on(10 - (r.length >> 1) + i - 1, 13 + j, gold); }));
  if ((sk.det || []).includes('stars')) for (let y = 10; y <= 21; y++) for (let x = 3; x <= 15; x++) if (hash(x, y, 41) < 0.06) on(x, y, sk.star || '#ffe98f');
  if ((sk.det || []).includes('trim')) for (let x = 4; x <= 14; x++) on(x, 20, hex(sk.trim));
}
function buildHero(look) {
  const st = HERO_LOOK.styles[look.style][0], g = look.gender, sk = skinDef(look.outfit || 'base'), map = Object.assign(lookMap(look), outfitMap(sk));
  const head = spr(HP_, HEAD_BACK[st]);
  const back = legs => { const body = spr(heroPal, BODY_BACK[g].concat(legs)); return editSprite(recolor(composeSprite(20, 25, [[body, 0, 0], [head, 3, 0]]), map), (set, at, w, h) => { paintBack(sk, set, at); paintAcc(sk, set, at, false); finishPass(set, at, w, h, false); }); };
  const faceRows = FACE.slice(); if (g === 'f') faceRows[6] = '....kPkkPPPPkkQk....';
  const blinkRows = faceRows.slice(); blinkRows[7] = '....kPPPPPPPPPQk....'; blinkRows[8] = '....kPkkPPPPkkQk....';
  const fr = rows => editSprite(recolor(composeSprite(20, 27, [[spr(FPal, rows.concat(BODY_FRONT[g])), 0, 0], [spr(HP_, HAIR_FRONT[st]), 0, 0]]), map), (set, at, w, h) => { paintDetails(sk, set, at); paintAcc(sk, set, at, true); finishPass(set, at, w, h, true); });
  return { A: back(LEGS_A), B: back(LEGS_B), C: back(LEGS_C), front: fr(faceRows), blink: fr(blinkRows) };
}

// ---------- aliados (de costas, 16x20) com mais detalhe ----------
// luz de borda em cima/esquerda e sombra embaixo/direita, como no herói
function rimSprite(s, outHex) {
  const O = hex(outHex), isO = c => c && c[0] === O[0] && c[1] === O[1] && c[2] === O[2];
  return editSprite(s, (set, at, w, h) => {
    const src = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) src.push(at(x, y));
    const g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? null : src[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = g(x, y); if (!c || isO(c)) continue;
      const up = g(x, y - 1), dn = g(x, y + 1), lf = g(x - 1, y), rt = g(x + 1, y);
      let k = 0; if (!up || isO(up)) k += 0.14; if (!lf || isO(lf)) k += 0.06; if (!dn || isO(dn)) k -= 0.14; if (!rt || isO(rt)) k -= 0.08;
      if (k) set(x, y, shadeC(c, k));
    }
  });
}
// aliados 18x24 com sombreamento por material (frente e costas)
SP.archerF = spr({ a: '#6aa64c', b: '#92c862', c: '#4c8540', d: '#24482a', e: '#356536', f: '#f6cf4a', g: '#060806', h: '#8a5428', i: '#eae4d2', j: '#efe6cf', l: '#b9773a', m: '#c43c36', n: '#f2c49a', o: '#d99a70', p: '#985c32', q: '#734424', r: '#d8ffb8', s: '#522f19', t: '#3f6f33', u: '#2e5528', v: '#1d3a1f', w: '#5a3519', x: '#6e5034', y: '#523a26', z: '#173019', A: '#a8684a', B: '#36261a', C: '#0c180e', D: '#331d10', E: '#1e150e', F: '#2e1a0c', G: '#33231a', H: '#1f1510', I: '#120c10' }, [
  '.....IIIaII.......',
  '....IbcacacI..I...',
  '...IacdeeeeeIIfI..',
  '...IeggggggeIIhI..',
  '..IieggggggccIjlI.',
  '.ImimgnnnogcdIjllI',
  '.IppqgroorgcaIjhhI',
  '..IsatuuuuucIIjIhh',
  '...IcuvfuvvcIIjIhh',
  '..IacccaaccecIjIhh',
  '.IaceaeeedeeecjIhw',
  '.IdeqcxxxyededjIhw',
  '.IaccqyyyyezdnAIhw',
  '.IceecqyyydaeAjIhw',
  '.IeeeexqsBeeedjIhw',
  'IaeeddyyyqdzeddIhw',
  'IcedpqsffsssezzIhw',
  'IcezsqxxxxycezCIhw',
  'IeeosDyyyyBezzclwI',
  'IaccceBBBBEdaddhFI',
  'ccezdzzIIIIIezCwI.',
  'IIIIIGGIIGHIIIhI..',
  '....IGHIIHHI.IfI..',
  '...IGHHIIHHHI.I...'
]);
SP.archer = spr({ a: '#6aa64c', b: '#4c8540', c: '#92c862', d: '#356536', e: '#173019', f: '#24482a', g: '#eae4d2', h: '#c43c36', i: '#5c3720', j: '#f6cf4a', l: '#b9773a', m: '#734424', n: '#522f19', o: '#dba05c', p: '#efe6cf', q: '#331d10', r: '#8a5428', s: '#f2c49a', t: '#d99a70', u: '#0c180e', v: '#33231a', w: '#1f1510', x: '#120c10' }, [
  '.....xxxaxbx......',
  '....xcbabadx......',
  '...xaadbbbddx.....',
  '...xbbdbbddex.....',
  '..xbbbdbfgfgbx....',
  '.xxcabddhihaex....',
  'xjxbaddfibidax....',
  'xlxxabdfmmndx.....',
  'opxxabdemmndx.....',
  'lpxadddannqbdx....',
  'rpadmabdmnqdddx...',
  'xpdbbmdennqddex...',
  'xpabbbmnnnqffax...',
  'xstbdbbdmqqaddx...',
  'xpbddbdfnmqddex...',
  'xadddbefqnnfdffx..',
  'xbddfdadbbdfdeex..',
  'lbdfabddddfffeux..',
  'lddfbdfddfffeebx..',
  'rabfddfeexeebffx..',
  'drdeffuxxxxxdeuux.',
  'xjxxxvvxxvwxxxxx..',
  '.x..xvwxxwwx......',
  '...xvwwxxwwwx.....'
]);
SP.archerRF = spr({ a: '#82552e', b: '#f89a80', c: '#e8665a', d: '#c43c3e', e: '#8f2230', f: '#a8763e', g: '#5e3a20', h: '#f2c49a', i: '#d99a70', j: '#f6cf4a', l: '#2a1810', m: '#8a5428', n: '#3a2214', o: '#efe6cf', p: '#b9773a', q: '#c4645a', r: '#5a3519', s: '#b9c1d2', t: '#8790a6', u: '#bb7a44', v: '#734424', w: '#985c32', x: '#5c6478', y: '#522f19', z: '#331d10', A: '#a8684a', B: '#1a0f08', C: '#6a1622', D: '#99232a', E: '#2e1a0c', F: '#3f0e18', G: '#33231a', H: '#1f1510', I: '#120c10' }, [
  '......IIII........',
  '....IIaaaaIIII....',
  '...IbbcbbbcccdI...',
  '...IddedddeeIeI...',
  '...IffgaaaaaaI.I..',
  '...IaahhhigagIIjI.',
  '...IaglhilgggIImII',
  '....IghiiinIgIIopm',
  '....IIgqqgIIIaIomr',
  '..IIccdddddeIgIomr',
  '.IstuvwwvwvvtxIorr',
  '.IuwvyvyzvyvvvIoIm',
  '.IvvvyvyvyzvyziAIm',
  '.IhhvzvvzvzvhiIoIr',
  '.IhivzvzvyzyiiIomr',
  '.IiiyzvyyyBziAIomr',
  '.IyiyyzjzzzzIzIomr',
  '..IICDCCCCCCIIIorE',
  '...ICCFCCCFFI.IrII',
  '..ICFFFFFFFFFIIjI.',
  '...IIGGIIGGII..I..',
  '....IGHIIGHI......',
  '....IGHIIHHI......',
  '...IGHHIIHHHI.....'
]);
SP.archerR = spr({ a: '#82552e', b: '#f89a80', c: '#e8665a', d: '#c43c3e', e: '#8f2230', f: '#a8763e', g: '#5e3a20', h: '#f6cf4a', i: '#3a2214', j: '#b9773a', l: '#dba05c', m: '#efe6cf', n: '#b9c1d2', o: '#8790a6', p: '#985c32', q: '#734424', r: '#5c6478', s: '#bb7a44', t: '#522f19', u: '#331d10', v: '#f2c49a', w: '#d99a70', x: '#a8684a', y: '#8a5428', z: '#1a0f08', A: '#6a1622', B: '#3f0e18', C: '#1f0710', D: '#33231a', E: '#1f1510', F: '#120c10' }, [
  '......FFFF........',
  '....FFaaaaFF......',
  '...FbbccbccdF.....',
  '...FddedddeedF....',
  '...FffaaafaaFeF...',
  '...FaagaaaggFFeF..',
  '.F.FaagggaggF.F...',
  'FhF.FgiggaiF......',
  'FjF.FFiigiFF......',
  'lmFFcddeddeeFF....',
  'jmnopppppqqqorF...',
  'jmspqqqqqqqtqtF...',
  'jmqtqqqqqqttuuF...',
  'jmvvqqqqtqqtvwF...',
  'jmvwqqqqqtttwxF...',
  'ymwwqttttuuuwxF...',
  'jmtwttuhtuuzFuF...',
  'ymFFAAAAAAABFF....',
  'FyFFAABBAABBF.....',
  'FhFABBBBBBCBBF....',
  '.F.FFDDFFDEFF.....',
  '....FDEFFEEF......',
  '....FDEFFEEF......',
  '...FDEEFFEEEF.....'
]);
SP.archerBF = spr({ a: '#ffffff', b: '#9af5ff', c: '#7dacff', d: '#4a82e6', e: '#2e5ac0', f: '#b8d6ff', g: '#1f3a8a', h: '#ffe98f', i: '#f6cf4a', j: '#dba223', l: '#b9773a', m: '#070a18', n: '#f2c49a', o: '#d99a70', p: '#1b2a5a', q: '#c4645a', r: '#d6dceb', s: '#f4f6fb', t: '#a9b3c6', u: '#8a5428', v: '#142458', w: '#0a1230', x: '#33231a', y: '#1f1510', z: '#0f0a08', A: '#120c10' }, [
  '.AAA..AAAAAA......',
  'AabbAAcccddeA.....',
  'AbbbAfgehbegdA....',
  'AbbbAdiijiijeA....',
  'AiliAhmmmmmmhA....',
  '.AiAAhnmnnmniA....',
  '.AlAAiopoopoiA....',
  '.AlAAidoqqociA....',
  '.AlAAieeeeegjA....',
  '.AlAfdrsrrrtcdA...',
  '.AlAcddrtrtdeeA...',
  '.AlAcddeitdgegA...',
  '.AldeddgjiegeegA..',
  '.AunndegrjegeggA..',
  '.AuooeggttgvggvA..',
  '.AudeiijbbijjgvA..',
  '.AdeecedrrdedgggA.',
  '.AdeedgertegevgvA.',
  '.AdeeeggrteggvvvA.',
  'AcdedeggrtgegvvveA',
  'AddgggvwrtvgvgvvvA',
  'AeevrrrrtttttgwwtA',
  '.AuAAxxxAAxxyAAAA.',
  '..A.AyyyAAyyzA....'
]);
SP.archerB = spr({ a: '#7dacff', b: '#b8d6ff', c: '#4a82e6', d: '#2e5ac0', e: '#ffffff', f: '#9af5ff', g: '#dba223', h: '#8a5428', i: '#b9773a', j: '#1f3a8a', l: '#142458', m: '#d99a70', n: '#5a3519', o: '#a8684a', p: '#f6cf4a', q: '#0a1230', r: '#d6dceb', s: '#a9b3c6', t: '#33231a', u: '#1f1510', v: '#0f0a08', w: '#120c10' }, [
  '......wwwwww..www.',
  '.....waabacdwweffw',
  '....wbdcacddawfffw',
  '....wadcacdddwfffw',
  '....wadcccdddwghgw',
  '....wcddccdcdwwgw.',
  '....wcdddcdcdwwiw.',
  '....wcdddcjcdwwhw.',
  '....wcdddcdcdwwhw.',
  '...wbccddjddccwhw.',
  '...waccjdjddddwhw.',
  '...waccjjldddjwhw.',
  '..wacccjjldjdjlhw.',
  '..wdccdjjljjjmmnw.',
  '..wdddjljljlloonw.',
  '..wdjppgjlpggdjnw.',
  '.wcddadcjlcdcjjdw.',
  '.wcddcjdjldjdlllw.',
  '.wcdddjjjljjjlllw.',
  'wbcdddjjlqjdjllldw',
  'wccjjllljdljljlllw',
  'wddlrrrrsssssjqqsw',
  '.wwwwtttwwttuwwnw.',
  '....wuuvwwuuvw.w..'
]);

// ---------- materiais ----------
const MAT_SHAPES = {
  ore: ['............', '....kkk.....', '...kAABkk...', '..kABBBBBk..', '.kABBAABCCk.', '.kBBBBBBBCk.', 'kABBBBCBBCCk', 'kBBBBCCBBCCk', 'kBBCCBBBCCCk', '.kCCCCCCCCk.', '..kkkkkkkk..', '............'],
  ingot: ['............', '............', '............', '...kkkkkk...', '..kAAAAAAk..', '.kAABBBBBCk.', 'kkkkkkkkkkCk', 'kBBBBBBBBkCk', 'kBBBBBBBBkk.', 'kkkkkkkkkk..', '............', '............'],
  log: ['............', '............', '..kkkkkkkkk.', '.kBBBBBBBkAk', 'kBBCBBBBkACAk', 'kBBBBBCBkAAk.', 'kCBBBBBBkkk..', '.kkkkkkkk....', '............', '............', '............', '............'],
  orb: ['....kkkk....', '..kkBBBBkk..', '.kBAABBBBCk.', '.kBABBBBBCk.', 'kBBBBBBBBCCk', 'kBBBBBBBCCCk', 'kBBBBBBCCCCk', 'kBBBBBCCCCCk', '.kBBCCCCCCk.', '.kkCCCCCCkk.', '...kkkkkk...', '............'],
  vial: ['....kkkk....', '....kCCk....', '....kAAk....', '...kkAAkk...', '..kABBBBBk..', '.kABBBBBBBk.', '.kABBBBBBCk.', '.kBBBBBBCCk.', '.kBBBBBCCCk.', '..kCCCCCCk..', '...kkkkkk...', '............'],
  gem: ['............', '...kkkkkk...', '..kAABBBBk..', '.kAABBBBBCk.', 'kkkkkkkkkkkk', 'kABBBBBBBCCk', '.kABBBBBCCk.', '..kBBBBCCk..', '...kBBCCk...', '....kCCk....', '.....kk.....', '............'],
  shard: ['.......kk...', '......kAk...', '.....kABk...', '....kABBk...', '...kABBCk...', '..kABBCk....', '..kABBCk....', '.kABBCk.....', '.kABCCk.....', 'kABCCk......', 'kBCCk.......', 'kkkk........'],
  crown: ['............', '.k...kk...k.', 'kAk.kAAk.kAk', 'kABkkBBkkBCk', 'kABBBBBBBBCk', 'kBBBBBBBBBCk', 'kBkBBkBBkBCk', 'kBBBBBBBBCCk', 'kkkkkkkkkkkk', '............', '............', '............'],
  idol: ['....kkkk....', '...kAABBk...', '...kAkkBk...', '...kBBBCk...', '....kBCk....', '..kkABBCkk..', '.kABBBBBCCk.', '..kkBBBCkk..', '...kBBBCk...', '..kABBBBCk..', '.kkkkkkkkkk.', '............']
};
const TINTS = {
  stone: ['#c3cad8', '#8892a8', '#4a5566'], rust: ['#e4a07a', '#b5653a', '#6b3520'], wood: ['#c98c4f', '#8a5a32', '#4a2c1a'], gold: ['#fffbe0', '#f6cf4a', '#a86d14'],
  coal: ['#6b5f7a', '#33294a', '#150f22'], cyan: ['#e8ffff', '#55d8e3', '#127085'], silver: ['#ffffff', '#c3cad8', '#6b7380'], ice: ['#efffff', '#8fd8ff', '#2a6ab0'],
  honey: ['#fff2b0', '#e8a030', '#8a4a10'], fire: ['#fff2b0', '#ff8a3d', '#a8320a'], obsid: ['#b47bff', '#3b1d63', '#120826'], astral: ['#f6ecff', '#a96ef0', '#3b1563'], mythic: ['#ccfbf1', '#2dd4bf', '#0f766e']
};
Object.keys(MATS).forEach(k => { const m = MATS[k], t = TINTS[m.tint]; SP['m_' + k] = spr({ k: '#120c10', A: t[0], B: t[1], C: t[2] }, MAT_SHAPES[m.ico]); });

// ---------- variantes de inimigos por bioma ----------
const BIOME_RECOLOR = {
  moss: {},
  mine: { bone: ['#d8c8a8', '#b8a68a', '#7a6a52'], slime: ['#f6cf4a', '#d8a24a', '#a86d14', '#6e430c'], bat: ['#7a5a3a', '#4a3020', '#a07a50'], eye: '#ffb030' },
  ice: { bone: ['#efffff', '#bfe6ff', '#6fa8d8'], slime: ['#d8f4ff', '#8fd8ff', '#4a9ad8', '#2a6ab0'], bat: ['#3a5a8a', '#1f3a63', '#6f9ad8'], eye: '#8ff2ff' },
  lava: { bone: ['#8a6a5a', '#5a4a44', '#2e2522'], slime: ['#ffc043', '#ff8a3d', '#d4540c', '#8f2a08'], bat: ['#6a1f1a', '#3a0e0c', '#a8320a'], eye: '#ffa52e' },
  void: { bone: ['#f3e8ff', '#c9b2ea', '#6a4c9a'], slime: ['#d6aeff', '#a96ef0', '#7b3cc7', '#4d1f8a'], bat: ['#2c1152', '#150826', '#4d1f8a'], eye: '#d6aeff' },
  fungus: { bone: ['#e8e0c8', '#b8a890', '#6f5f50'], slime: ['#e8a8ff', '#c070f0', '#8a3cc0', '#5a1f8a'], bat: ['#5a3a6a', '#2e1a3a', '#8a5aa0'], eye: '#c6ff6a', robe: ['#2f4a3a', '#1a2a20', '#4f7a3a'] },
  sunken: { bone: ['#d8f0e8', '#9ac8c0', '#5a8a86'], slime: ['#9ff0e0', '#4ad0c0', '#1f9a8a', '#0f5a52'], bat: ['#2a5a6a', '#123a44', '#4a8a9a'], eye: '#4dffd2', robe: ['#1f4a52', '#0f2a30', '#2f7a82'] },
  blood: { bone: ['#f0d8d0', '#c09a90', '#7a5048'], slime: ['#ff8a8a', '#e04a4a', '#a81f2a', '#5e0f16'], bat: ['#5e121b', '#2a0608', '#99232a'], eye: '#ff3b3b', robe: ['#5e121b', '#2a0608', '#99232a'] },
  clock: { bone: ['#f0e0b0', '#c8a860', '#806030'], slime: ['#ffe08a', '#e0b040', '#a87a14', '#5e430c'], bat: ['#5a4a30', '#2e2618', '#8a7a50'], eye: '#4deeea', robe: ['#4a3a20', '#2b2010', '#7a6030'] },
  eclipse: { bone: ['#fff4d0', '#d8c080', '#8a7040'], slime: ['#ffd86a', '#f0a020', '#a05a10', '#3a1a08'], bat: ['#1a1018', '#08040a', '#3a2a30'], eye: '#ffd23a', robe: ['#140c10', '#08040a', '#3a2a1a'] }
};
// aranha (salta) e fogo-fátuo (conjurador)
const spiderPal = { k: '#120a14', B: '#4a2c5a', b: '#2c1838', H: '#7a4c8a', E: '#ff4433' };
SP.spider = spr(spiderPal, ['....k......k....', '...kHk....kHk...', '..kBk.kkkk.kBk..', '.kBk.kHHHBk.kBk.', 'kbk.kHBBBBbk.kbk', 'k..kkBEBBEBkk..k', '..kBkBBBBBBkBk..', '.kbk.kbBBbk.kbk.', 'kbk...kkkk...kbk', 'k..............k']);
SP.spider2 = spr(spiderPal, ['................', '..kk........kk..', '.kHk.kkkk.kHk...', 'kBk.kHHHBk.kBk..', 'kbkkHBBBBbkkbk..', '.k.kBEBBEBBk.k..', '..kBkBBBBBBkBk..', '..kbkkbBBbkkbk..', '.kbk..kkkk..kbk.', '.kk..........kk.']);
const wispPal = { k: '#0b1d0e', A: '#bff07d', B: '#7bd04a', C: '#45a83a', D: '#257a2a', W: '#effccf' };
SP.wisp = spr(wispPal, ['....kkkk....', '..kkAWWAkk..', '.kAWWWWWAAk.', '.kAWkWWkABk.', 'kAWWkWWkABBk', 'kAWWWWWWABBk', 'kBAWkkkWABCk', '.kBAAAAABCk.', '.kCBkBBkCDk.', '..kDk.kDk...', '...k...k....']);
SP.wisp2 = spr(wispPal, ['....kkkk....', '..kkAWWAkk..', '.kAWWWWWAAk.', '.kAWkWWkABk.', 'kAWWkWWkABBk', 'kAWWWWWWABBk', 'kBAWWkWWABCk', '.kBAAAAABCk.', '..kCBkBkCk..', '..kDk.kDk...', '.k.....k....']);
SP.biome = {};
Object.keys(BIOME_RECOLOR).forEach(b => {
  const R_ = BIOME_RECOLOR[b];
  const bone = R_.bone ? { '#f1ecdc': R_.bone[0], '#c4bca3': R_.bone[1], '#8a806b': R_.bone[2] } : {};
  const sl = R_.slime ? { '#bff07d': R_.slime[0], '#7bd04a': R_.slime[1], '#45a83a': R_.slime[2], '#257a2a': R_.slime[3] } : {};
  const bt = R_.bat ? { '#7a4c8a': R_.bat[2], '#4a2c5a': R_.bat[0], '#2c1838': R_.bat[1] } : {};
  const eye = R_.eye ? { '#ff4433': R_.eye, '#7affb0': R_.eye } : {};
  SP.biome[b] = {
    skel: recolor(SP.skel, Object.assign({}, bone, eye)), skel2: recolor(SP.skel2, Object.assign({}, bone, eye)),
    slime: recolor(SP.slime, sl), slimeS: recolor(SP.slimeS, sl), bat1: recolor(SP.bat1, bt), bat2: recolor(SP.bat2, bt),
    boss: recolor(SP.boss, Object.assign({}, bone, eye, b === 'ice' ? { '#3b1d4a': '#1f3a63', '#22102c': '#0f2047', '#5c2d70': '#3174eb' } : b === 'lava' ? { '#3b1d4a': '#6a1f1a', '#22102c': '#3a0e0c', '#5c2d70': '#a8320a' } : b === 'mine' ? { '#3b1d4a': '#4a3020', '#22102c': '#2b1a10', '#5c2d70': '#7c4c2b' } : b === 'void' ? { '#3b1d4a': '#150826', '#22102c': '#06020c', '#5c2d70': '#2c1152' } : R_.robe ? { '#3b1d4a': R_.robe[0], '#22102c': R_.robe[1], '#5c2d70': R_.robe[2] } : {})),
    spider: recolor(SP.spider, Object.assign({}, bt, eye)), spider2: recolor(SP.spider2, Object.assign({}, bt, eye)), wisp: recolor(SP.wisp, sl), wisp2: recolor(SP.wisp2, sl),
    eye: R_.eye || '#ff4433'
  };
});

// ---------- NPCs andando ----------
const VIL_ROWS = ['...kkkk...', '..kHHHhk..', '.kHHHhhhk.', '.khSSSShk.', '.kSeSSeSk.', '.kSSSSSsk.', '..ksSSsk..', '.kTTTTTTk.', 'kTkTTTtkTk', 'kSkTTTtkSk', 'kkkBBBBkkk', '..kTTttk..'];
SP.vilW = spr(vilPal, VIL_ROWS.concat(['..kLkkLk..', '.kLk..kLk.', '.kbk...kb.', '.kk....kk.']));
SP.vilW2 = spr(vilPal, VIL_ROWS.concat(['..kLkkLk..', '..kLkLk...', '..kbkbk...', '..kk.kk...']));
const VMAPS = { vil2: { '#804827': '#ebaf30', '#5a3520': '#b87616', '#3e6a8a': '#8c3a3a', '#2a4a63': '#5e2222' }, vil3: { '#804827': '#34354a', '#5a3520': '#1f1f2e', '#3e6a8a': '#4f7a3a', '#2a4a63': '#2f4a22', '#e9b07e': '#a7693f', '#c98557': '#7c4a2a' }, vil4: { '#804827': '#d43f2c', '#5a3520': '#911f1b', '#3e6a8a': '#6a2bb0', '#2a4a63': '#3b1563' } };
SP.walkers = [[SP.vilW, SP.vilW2, SP.vil]];
Object.keys(VMAPS).forEach(k => SP.walkers.push([recolor(SP.vilW, VMAPS[k]), recolor(SP.vilW2, VMAPS[k]), recolor(SP.vil, VMAPS[k])]));

// ---------- corvos, fogueira, barraca ----------
SP.crow1 = spr({ k: '#0d0a0e', g: '#2c2236' }, ['k.....k', 'gk...kg', '.gkkkg.', '...k...']);
SP.crow2 = spr({ k: '#0d0a0e', g: '#2c2236' }, ['.......', 'kkgkgkk', '...k...', '.......']);

// ---------- armas rotacionadas (nearest-neighbor, pivô na empunhadura) ----------
// armas 14x14 redesenhadas (mais tons, brilho, empunhadura enrolada)
const WPal = { k: '#140d12', '1': '#ffffff', W: '#e3e9f5', w: '#a9b3c6', m: '#6c7690', n: '#3d4457', Y: '#fff2a8', G: '#f6cf4a', g: '#c48a1c', h: '#7a4a10', B: '#b0713e', b: '#74431f', d: '#3f220e', R: '#ff7a63', r: '#d0303f', q: '#6e1424', C: '#9af5ff', c: '#36b8d8', e: '#155f7a', P: '#e6b3ff', p: '#a052e0', u: '#521f8f', V: '#b6f27a', v: '#56b03c', x: '#245c1f', S: '#f2ead4', O: '#ffd36b', o: '#f07a1f', L: '#e8d8b0', l: '#a8925e', E: '#7affb0', N: '#1f7d47', M: '#0b2a1a', z: '#1c1a24' };
SP.icoSword = spr(WPal, [
  '...........kk.',
  '..........kWWk',
  '.........kWwmk',
  '........kWwmk.',
  '.......kWwmk..',
  '......kWwmk...',
  '..kk.kWwmk....',
  '.kgGkWwmk.....',
  '..kgGwmk......',
  '.kkbRGk.......',
  'kYbBbggk......',
  'kGGbkkgk......',
  '.kGgk.k.......',
  '..kk..........'
]);
SP.icoDagger = spr(WPal, [
  '..............',
  '..k........kk.',
  '.kgk.....kkPpk',
  '..kgkk..kPPpuk',
  '...kPukkPpuuk.',
  '....kPuPpukk..',
  '...kGkPpuk....',
  '...kgnpuuk....',
  '...kngnkk.....',
  '..knzngGk.....',
  '.kuunkkk......',
  '..kuk.........',
  '...k..........',
  '..............'
]);
SP.icoStaff = spr(WPal, [
  '.........kkk..',
  '........kCCCk.',
  '.......kC1Ccck',
  '......kGCcccek',
  '......kGccceek',
  '.......kgceek.',
  '......kBbGkGk.',
  '.....kBgkk.k..',
  '....kBbk......',
  '...kBgk.......',
  '..kBbk........',
  '.kbdk.........',
  'kbdk..........',
  '.kk...........'
]);
SP.icoHammer = spr(WPal, [
  '......kkkk....',
  '.....kWWWGk...',
  '....kWWWwwGk..',
  '....kGWwwcmGk.',
  '.....kGwcCcmGk',
  '......kGmcmnnk',
  '......kBGmnnnk',
  '.....kBbkGnnnk',
  '....kBbk.kGnk.',
  '...kBbk...kk..',
  '..kBbk........',
  'kkBbk.........',
  'GGbk..........',
  'kggk..........'
]);
SP.icoBow = spr(WPal, [
  '........kkk...',
  '.......kgGYk..',
  '.....kkBbkSk..',
  '....kBGkkkLk..',
  '...kBbk..kSk..',
  '..kBbk...kSk..',
  '.kdrqGk..kLk..',
  '.kdrqgk..kSk..',
  '..kBbk...kSk..',
  '...kBbk..kLk..',
  '....kBGkkkSk..',
  '.....kkBbkSk..',
  '.......kgGYk..',
  '........kkk...'
]);
SP.icoSpear = spr(WPal, [
  '............k.',
  '.........kkkwk',
  '........kWWwk.',
  '.......kkWwmk.',
  '......kGWwmmk.',
  '.......kGmkk..',
  '......kGbgk...',
  '.....kBbkRrk..',
  '....kGbkkqrqk.',
  '...kBbk..kkk..',
  '..kBbk........',
  '.kBbk.........',
  'kBbk..........',
  '.kk...........'
]);
SP.icoAxe = spr(WPal, [
  '..............',
  '.......kkkkk..',
  '......kWWWWWk.',
  '.....kWwwwwwk.',
  '....kWwmwnnGgk',
  '....kWwmnnBbk.',
  '....kWknnBbk..',
  '.....k.kBbmk..',
  '......kBbkknk.',
  '.....kBbk..k..',
  '....kBbk......',
  '...kBbk.......',
  '..kBbk........',
  '.kggk.........'
]);
SP.icoScythe = spr(WPal, [
  '....kkkkkkk...',
  '..kknnmmmmGk..',
  '.kmmwwwwwwgk..',
  'kwWWWW1WWWpk..',
  'kWkkkkkkBbk...',
  'kwk...kBbk....',
  '.k...kBbk.....',
  '....kGbBk.....',
  '...kbgkkbk....',
  '..kbBk..k.....',
  '.kbBk.........',
  'kbBk..........',
  '.kk...........',
  '..............'
]);
SP.icoCrossbow = spr(WPal, [
  '.......k......',
  '......kGk.....',
  '......kSWk....',
  '.....kSkwk.k..',
  '.k..krSkkwkwk.',
  'kbkkrbbbbbbW1k',
  'kbbBBBBBBBnkk.',
  'kddbbbbcbbnk..',
  'kdbkknkkkmk...',
  '.kk.knSkknk...',
  '.....kSkmk....',
  '......kSwk....',
  '......kGk.....',
  '.......k......'
]);
SP.icoTome = spr(WPal, [
  '..............',
  '..kkkkkkkkkk..',
  '.kqdRRRRRRRRk.',
  '.kqdGgrrrgGLk.',
  '.kqdgrrGrrglk.',
  '.kqdrrGOGqrLk.',
  '.kqdrgo1ogrgGk',
  '.kqdrrGOGrrLgk',
  '.kqdrrqGrrrlk.',
  '.kqdgqrrrrgLk.',
  '.kqdGgrrrgGlk.',
  '.kqdlLlLlLlLk.',
  '..kkkkkkckkk..',
  '.......kek....'
]);
SP.icoEclipse = spr(WPal, [
  '...........kk.',
  '..........kEEk',
  '.........kENMk',
  '........kENMk.',
  '.......kENMk..',
  '......kENMk...',
  '..kk.kENMk....',
  '.kupkENMk.....',
  '..kupNMk......',
  '.kknEpk.......',
  'kPnznuuk......',
  'kppnkkuk......',
  '.kpuk.k.......',
  '..kk..........'
]);
const WGRIP = {'icoSword': [3, 10], 'icoEclipse': [3, 10], 'icoDagger': [4, 9], 'icoStaff': [3, 10], 'icoHammer': [3, 11], 'icoBow': [6, 7], 'icoSpear': [4, 10], 'icoAxe': [4, 11], 'icoScythe': [2, 10], 'icoCrossbow': [2, 7], 'icoTome': [6, 8]};
SP.rot = {};
function rotSet(name, grip = [2, 10], steps = 24) {
  const s = SP[name], Rr = 15, out = [];
  for (let k = 0; k < steps; k++) {
    const a = k / steps * Math.PI * 2 + Math.PI / 4; // 0 => aponta para a direita
    const c = document.createElement('canvas'); c.width = c.height = Rr * 2 + 1; const x = c.getContext('2d'); const im = x.createImageData(c.width, c.height);
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let dy = -Rr; dy <= Rr; dy++) for (let dx = -Rr; dx <= Rr; dx++) {
      const sx = Math.round(grip[0] + ca * dx + sa * dy), sy = Math.round(grip[1] - sa * dx + ca * dy);
      if (sx < 0 || sy < 0 || sx >= s.w || sy >= s.h) continue; const col = s.px[sy * s.w + sx]; if (!col) continue;
      const i = ((dy + Rr) * c.width + dx + Rr) * 4; im.data[i] = col[0]; im.data[i + 1] = col[1]; im.data[i + 2] = col[2]; im.data[i + 3] = 255;
    }
    x.putImageData(im, 0, 0); out.push(c);
  }
  SP.rot[name] = out;
}
Object.keys(WGRIP).forEach(n => rotSet(n, WGRIP[n]));
// materiais por letra da paleta WPal (metal W w m n · acabamento Y G g h · madeira B b d · gema R r q · orbe C c e)
const WMAT = {
  iron: { W: '#c9ccd4', w: '#8d93a1', m: '#5c6170', n: '#383b47' }, dark: { W: '#a99cc8', w: '#6e6391', m: '#483f66', n: '#2a2440' },
  frost: { W: '#f0fdff', w: '#9af5ff', m: '#36b8d8', n: '#155f7a' }, gold: { W: '#fff7c8', w: '#fff2a8', m: '#f6cf4a', n: '#c48a1c' },
  blood: { W: '#ffc2b3', w: '#ff7a63', m: '#d0303f', n: '#6e1424' }, void: { W: '#f1d6ff', w: '#c58cf0', m: '#7b3cc4', n: '#3c1470' },
  bronze: { Y: '#efcf9c', G: '#c4935e', g: '#8f6036', h: '#5a3a1e' }, silver: { Y: '#ffffff', G: '#dfe4ee', g: '#9ea7bb', h: '#5d657a' },
  black: { Y: '#8a7c9c', G: '#55496a', g: '#372e46', h: '#1f1828' },
  darkwood: { B: '#6e4a36', b: '#4a3022', d: '#2a1a10' }, palewood: { B: '#dcbc8c', b: '#a9875a', d: '#6a5232' },
  dull: { R: '#b0b8c8', r: '#727b92', q: '#40465a' }, sapphire: { R: '#9af5ff', r: '#36b8d8', q: '#155f7a' }, amethyst: { R: '#e6b3ff', r: '#a052e0', q: '#521f8f' },
  emerald: { R: '#b6f27a', r: '#56b03c', q: '#245c1f' }, moss: { C: '#c8f59a', c: '#6cbf4a', e: '#2f6e26' }, voidorb: { C: '#f1d6ff', c: '#b06ef0', e: '#4a1a8a' }
};
function weaponIcon(key) {
  const base = WEAPONS[key.split(':')[0]].ico, map = {};
  (WCAT[key].mat || '').split(/\s+/).filter(Boolean).forEach(m => { const M = WMAT[m]; for (const l in M) map[WPal[l]] = M[l]; });
  const name = 'w_' + key.replace(':', '_'); SP[name] = recolor(SP[base], map); rotSet(name, WGRIP[base]); return name;
}
Object.keys(WCAT).forEach(weaponIcon);
// desenha a arma com ângulo (rad, 0 = direita) com pivô em (x,y)
function drawWeapon(ctx, name, x, y, ang) {
  const set = SP.rot[name]; if (!set) return; const n = set.length;
  let k = Math.round(((ang % (Math.PI * 2)) + Math.PI * 2) / (Math.PI * 2) * n) % n;
  ctx.drawImage(set[k], Math.round(x - 15), Math.round(y - 15));
}

// ---------- molduras de UI em pixel art (9-slice, bordas irregulares) ----------
const FRAMES = {};
function makeFrame(name, o) {
  const N = 18, S = o.slice || 6, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); const im = x.createImageData(N, N);
  const put = (i, j, col, a = 255) => { const k = (j * N + i) * 4; im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = a; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = Math.min(i, j, N - 1 - i, N - 1 - j), cx = Math.min(i, N - 1 - i), cy = Math.min(j, N - 1 - j);
    if (cx + cy < 2) continue; // cantos chanfrados
    if (d === 0 && hash(i, j, o.seed || 3) < 0.18 && cx > 2 && cy > 2) continue; // lascas na borda
    if (d === 0 || (cx + cy === 2)) { put(i, j, hex('#0b0807')); continue; }
    if (d < S - 1) {
      const top = j < N / 2 && cy <= cx, left = i < N / 2 && cx < cy;
      let t = o.t + (top ? 0.22 : left ? 0.1 : (j > N / 2 && cy <= cx) ? -0.18 : -0.06) + (hash(i >> 1, j >> 1, 5) - 0.5) * 0.14;
      if (d === 1) t += 0.12; if (o.rivet && cx === 2 && cy === 2) { put(i, j, hex('#f6cf4a')); continue; }
      put(i, j, rc(o.ramp, t, i, j)); continue;
    }
    if (d === S - 1) { put(i, j, hex(o.inner || '#0b0807')); continue; }
    put(i, j, hex(o.fill), o.alpha == null ? 255 : o.alpha);
  }
  x.putImageData(im, 0, 0); FRAMES[name] = c.toDataURL();
  document.documentElement.style.setProperty('--fr-' + name, `url(${FRAMES[name]})`);
}
makeFrame('wood', { ramp: R.wood, t: 0.5, fill: '#17111a', alpha: 245, rivet: 1 });
makeFrame('stone', { ramp: R.stone, t: 0.55, fill: '#0d0a12', alpha: 225, slice: 5 });
makeFrame('moss', { ramp: R.stoneG, t: 0.55, fill: '#070b0b', alpha: 220, slice: 5, seed: 9 });
makeFrame('violet', { ramp: R.magic, t: 0.45, fill: '#140a24', alpha: 240, slice: 5, seed: 4 });
makeFrame('gold', { ramp: R.gold, t: 0.5, fill: '#1a1408', alpha: 245, slice: 5, seed: 6 });
makeFrame('cursed', { ramp: R.cursed, t: 0.45, fill: '#0b1a12', alpha: 245, slice: 5, seed: 8 });
makeFrame('paper', { ramp: R.bone, t: 0.6, fill: '#efe6d8', alpha: 255, slice: 4, inner: '#c4bca3', seed: 2 });

// molduras por bioma (cartões de andar) e ícones de UI em pixel
makeFrame('b_moss', { ramp: R.stoneG, t: 0.5, fill: '#0a100e', alpha: 238, slice: 5, seed: 11 });
makeFrame('b_mine', { ramp: R.wood, t: 0.45, fill: '#140d09', alpha: 238, slice: 5, seed: 12, rivet: 1 });
makeFrame('b_ice', { ramp: R.iceS, t: 0.55, fill: '#08101c', alpha: 238, slice: 5, seed: 13 });
makeFrame('b_lava', { ramp: R.basalt, t: 0.6, fill: '#120909', alpha: 238, slice: 5, seed: 14 });
makeFrame('b_void', { ramp: R.voidS, t: 0.6, fill: '#09060f', alpha: 238, slice: 5, seed: 15 });
makeFrame('dark', { ramp: R.cloth, t: 0.55, fill: '#0b0810', alpha: 235, slice: 5, seed: 16 });
const starPal = { k: '#2a1606', Y: '#fff2b0', G: '#f6cf4a', g: '#a86d14' };
SP.star = spr(starPal, ['...k...', '..kYk..', 'kkkGkkk', 'kYGGGgk', '.kGGgk.', '.kGkGk.', 'kgk.kgk']);
SP.starE = recolor(SP.star, { '#fff2b0': '#4a3f55', '#f6cf4a': '#30273e', '#a86d14': '#1d1624' });
SP.lock = spr({ k: '#0b0807', m: '#8790a6', G: '#f6cf4a', g: '#a86d14' }, ['..kkkk..', '.kmmmmk.', '.km..mk.', '.km..mk.', 'kkkkkkkk', 'kGGGGGgk', 'kGGkkGgk', 'kGGkkGgk', 'kGGGGGgk', 'kkkkkkkk']);
SP.torch = spr({ k: '#140b07', W: '#a06637', w: '#5c3720', F: '#ffc043', f: '#ff8a3d', Y: '#fff2b0' }, ['....k....', '...kfk...', '..kfFfk..', '..kFYFk..', '..kfFfk..', '...kkk...', '..kWWwk..', '...kWk...', '...kWk...', '...kwk...', '...kkk...']);
SP.torchE = recolor(SP.torch, { '#ffc043': '#3a3040', '#ff8a3d': '#2a2230', '#fff2b0': '#4a3f55' });

// miniaturas de bioma para os cartões de andar: arco da porta + chefe
const BIO_THUMB = { moss: [R.stoneG, R.stoneG, '#7affb0'], mine: [R.rock, R.earth, '#ffc043'], ice: [R.iceS, R.iceS, '#8ff2ff'], lava: [R.basalt, R.basalt, '#ff8a3d'], void: [R.voidS, R.voidS, '#d6aeff'] };
SP.thumb = {};
for (const b in BIO_THUMB) {
  const [wr, fr, gc] = BIO_THUMB[b], w = 40, h = 30, S = new Surf(w, h), cx = 20;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let t;
    if (y < 18) { const row = y >> 2, xx = x + (row & 1 ? 3 : 0), lx = xx % 6, ly = y % 4; t = lx === 0 || ly === 0 ? 0.08 : 0.42 + (hash(xx / 6 | 0, row, 7) - 0.5) * 0.3 + (ly === 1 ? 0.15 : 0); S.p(x, y, rc(wr, t - (y < 3 ? 0.2 : 0), x, y)); }
    else { const lx = x % 7, ly = (y - 18) % 5; t = lx === 0 || ly === 0 ? 0.12 : 0.55 + (hash(x / 7 | 0, (y - 18) / 5 | 0, 9) - 0.5) * 0.25 - (y - 18) * 0.015; S.p(x, y, rc(fr, t, x, y)); }
    if (b === 'lava' && y >= 18 && Math.abs(fbm(x / 6, y / 4, 3) - 0.5) < 0.03) S.p(x, y, hex('#ff8a3d'));
    if (b === 'void' && y < 18 && hash(x, y, 3) < 0.03) S.p(x, y, hex('#d6aeff'));
    if (b === 'moss' && fbm(x / 5, y / 4, 6) > 0.62) S.p(x, y, rc(R.moss, 0.45, x, y));
  }
  for (let y = 4; y < 19; y++) for (let x = cx - 9; x <= cx + 9; x++) { const dx = x - cx, dy = y - 11; if (y < 11 ? dx * dx + dy * dy * 1.3 < 81 : Math.abs(dx) < 9) S.p(x, y, hex('#050405')); }
  // brilho da porta
  for (let y = 12; y < 19; y++) for (let x = cx - 7; x <= cx + 7; x++) if (hash(x, y, 2) < 0.12 + (y - 12) * 0.03) S.p(x, y, hex(gc), 0.35);
  // tochas
  for (const tx of [cx - 14, cx + 14]) { S.p(tx, 9, hex('#ffc043')); S.p(tx, 8, hex('#fff2b0')); S.p(tx, 10, hex('#5c3720')); S.p(tx, 11, hex('#5c3720')); }
  S.flush();
  const boss = SP.biome[b].boss, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.drawImage(S.c, 0, 0); x.globalAlpha = 0.45; x.fillStyle = '#000'; x.fillRect(cx - 8, 26, 16, 2); x.globalAlpha = 1;
  x.drawImage(boss.cv, Math.round(cx - boss.w / 2), Math.round(27 - boss.h));
  const d = x.getImageData(0, 0, w, h); x.fillStyle = '#0b0807'; x.fillRect(0, 0, 1, 1); x.fillRect(w - 1, 0, 1, 1); x.fillRect(0, h - 1, 1, 1); x.fillRect(w - 1, h - 1, 1, 1);
  SP.thumb[b] = SP['thumb_' + b] = { w, h, cv: c };
  const lc = document.createElement('canvas'); lc.width = w; lc.height = h; const lx2 = lc.getContext('2d');
  for (let i = 0; i < d.data.length; i += 4) { const g = (d.data[i] * 0.3 + d.data[i + 1] * 0.5 + d.data[i + 2] * 0.2) * 0.35; d.data[i] = g; d.data[i + 1] = g; d.data[i + 2] = g * 1.2; }
  lx2.putImageData(d, 0, 0); SP.thumb[b + '_l'] = SP['thumb_' + b + '_l'] = { w, h, cv: lc };
}
// joystick e botões de ação em pixel
function ringSpr(r, ramp, fill, th) {
  const n = r * 2 + 2, S = new Surf(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - r - 0.5, dy = y - r - 0.5, d = Math.hypot(dx, dy); if (d > r) continue; if (d > r - 1) S.p(x, y, hex('#0b0807')); else if (d > r - 1 - th) S.p(x, y, rc(ramp, 0.55 - dy / r * 0.3 + (hash(x >> 1, y >> 1, 4) - 0.5) * 0.12, x, y)); else if (fill) S.p(x, y, hex(fill[0]), fill[1]); }
  S.flush(); return { w: n, h: n, cv: S.c };
}
SP.joyBase = ringSpr(22, R.stone, ['#0d0a12', 0.45], 2);
SP.joyKnob = ringSpr(9, R.gold, ['#a86d14', 1], 3);
SP.dashIco = spr({ k: '#0b0807', W: '#e6f6ff', c: '#8ff2ff', b: '#21a7bd' }, ['............', '.k....k.....', 'kWk..kWk....', '.kWk..kWk...', '..kck..kck..', '...kbk..kbk.', '..kck..kck..', '.kWk..kWk...', 'kWk..kWk....', '.k....k.....', '............']);
