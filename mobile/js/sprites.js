// =====================================================================
// Sprites desenhados à mão (texto -> pixels). Contorno escuro colorido,
// 4–6 tons por material, luz vindo de cima-esquerda.
// =====================================================================
'use strict';

const SP = {};

// ---------- HERÓI (cavaleiro, visto de costas, subindo a dungeon) ----------
const heroPal = { k: '#170f1a', S: '#8790a6', s: '#5c6478', H: '#d5dbe8', d: '#363c4d', C: '#99232a', c: '#5e121b', r: '#d4493f', G: '#f6cf4a', g: '#a86d14', L: '#4a2c1a', l: '#2b1a10', W: '#eef2fb', w: '#9aa3b8' };
SP.heroA = spr(heroPal, [
  '.......kkk..........',
  '......krrrk.........',
  '......krcrk......kk.',
  '.....kkkcrkk....kWk.',
  '....ksSHHSSsk...kWk.',
  '...ksSHHSSSSsk..kWk.',
  '...kSSHSSSSSsk..kwk.',
  '...kdsSSSSSsdk..kWk.',
  '....kdssssssdk..kwk.',
  '..kkGkddddddkGkkkWk.',
  '.kSHSkcrrrrckSHSkwk.',
  '.ksSSkCrrrrCksSskWk.',
  '.kdsskCCrCCCkssdkwk.',
  '..kkkCCCrCCCCkkkGGGk',
  '..kSkCCCCrCCCkSkkgk.',
  '..kskcCCCCrCCksSSk..',
  '..kGkcCCCCCCckkSk...',
  '...kkcCCCCCCck.kk...',
  '....kcCCCCCCCck.....',
  '....kccCCCCCcck.....',
  '....kcccccccccck....',
  '....kLLLk..kLLLk....',
  '....kLlLk..kLlLk....',
  '....kllk....kllk....',
  '.....kk......kk.....'
]);
SP.heroB = spr(heroPal, [
  '.......kkk..........',
  '......krrrk.........',
  '......krcrk......kk.',
  '.....kkkcrkk....kWk.',
  '....ksSHHSSsk...kWk.',
  '...ksSHHSSSSsk..kWk.',
  '...kSSHSSSSSsk..kwk.',
  '...kdsSSSSSsdk..kWk.',
  '....kdssssssdk..kwk.',
  '..kkGkddddddkGkkkWk.',
  '.kSHSkcrrrrckSHSkwk.',
  '.ksSSkCrrrrCksSskWk.',
  '.kdsskCCrCCCkssdkwk.',
  '..kkkCCCrCCCCkkkGGGk',
  '..kSkCCCCrCCCkSkkgk.',
  '..kskcCCCCrCCksSSk..',
  '..kGkcCCCCCCckkSk...',
  '...kkcCCCCCCck.kk...',
  '....kcCCCCCCCck.....',
  '....kccCCCCCcck.....',
  '....kcccccccccck....',
  '.....kLLLkkLLLk.....',
  '.....kLlLkkllk......',
  '......kllk.kk.......',
  '.......kk...........'
]);

// ---------- ARQUEIRA MERCENÁRIA (de costas) ----------
const archPal = { k: '#10140f', G: '#3f6b35', g: '#28472a', h: '#6f9a4a', B: '#7c4c2b', b: '#4a2c1a', S: '#e9b07e', F: '#c8c0a6', A: '#b9c1d2', D: '#2a1c14', R: '#a06637' };
SP.archer = spr(archPal, [
  '......kkkk......',
  '.....khGGgk.....',
  '....khGGGGgk....',
  '....kGGGGGgk..k.',
  '....kgGGGggk.kR.',
  '.....kggggk.kR..',
  '...kkhGGGGgkkR..',
  '..kGkhGGGBkkRk..',
  '..kgkGGGBGgkRk..',
  '..kSkGGBGGgkRk..',
  '..kkkGBGGGgkR...',
  '....kBGGGGgk.R..',
  '...kbbbbbbbbkkR.',
  '....kgGGGGgk..k.',
  '....kgGGGGgk....',
  '....kggGGggk....',
  '....kDDkkDDk....',
  '....kDbk.kDbk...',
  '....kbbk..kbbk..',
  '.....kk....kk...'
]);

// ---------- ESQUELETO ----------
const skelPal = { k: '#1b1512', B: '#c4bca3', b: '#8a806b', H: '#f1ecdc', D: '#4a3f35', E: '#ff4433', w: '#a3a9b4', W: '#dfe3ea', r: '#6a3a22' };
SP.skel = spr(skelPal, [
  '.....kkkkk.....',
  '....kHHHBBk....',
  '...kHHBBBBbk...',
  '...kBkkBkkbk...',
  '...kBkEBkEbk...',
  '...kbBBkBBbk...',
  '....kbkBkbk....',
  '....kBkBkBk...k',
  '.....kkkkk...kW',
  '...kk.kBk.kk.kW',
  '..kBbkHBBkbBkWk',
  '..kbkkBkBkkbkWk',
  '..kBkkHBBkkBkwk',
  '..kbk.kBk.kbkkk',
  '..kk.kkBkk.kkrk',
  '....kBkkkBk.k..',
  '....kBk.kBk....',
  '....kbk.kbk....',
  '...kkBk.kBkk...',
  '...kbbk.kbbk...'
]);
SP.skel2 = spr(skelPal, [
  '.....kkkkk.....',
  '....kHHHBBk....',
  '...kHHBBBBbk...',
  '...kBkkBkkbk...',
  '...kBkEBkEbk...',
  '...kbBBkBBbk...',
  '....kbkBkbk....',
  '....kBkBkBk...k',
  '.....kkkkk...kW',
  '...kk.kBk.kk.kW',
  '..kBbkHBBkbBkWk',
  '..kbkkBkBkkbkWk',
  '..kBkkHBBkkBkwk',
  '..kbk.kBk.kbkkk',
  '..kk.kkBkk.kkrk',
  '....kBkkkBk.k..',
  '...kBk...kBk...',
  '...kbk...kbk...',
  '..kkBk...kBkk..',
  '..kbbk...kbbk..'
]);

// ---------- SLIME ----------
const slimePal = { k: '#0b1d0e', A: '#bff07d', B: '#7bd04a', C: '#45a83a', D: '#257a2a', W: '#effccf', e: '#0b1d0e' };
SP.slime = spr(slimePal, [
  '......kkkk......',
  '....kkABBBkk....',
  '...kAWABBBBCk...',
  '..kAWABBBBBBCk..',
  '..kABBBBBBBBCk..',
  '.kABBekBBekBBCk.',
  '.kBBBekBBekBBCk.',
  '.kBBBBBBBBBBCCk.',
  '.kCBBBBkkBBBCDk.',
  '.kCCBBBBBBBCCDk.',
  '..kDCCCCCCCCDk..',
  '...kkkkkkkkkk...'
]);
SP.slimeS = spr(slimePal, [
  '................',
  '................',
  '.....kkkkkk.....',
  '...kkABBBBBkk...',
  '..kAWABBBBBBCk..',
  '.kAWABBBBBBBBCk.',
  '.kABBekBBBekBCk.',
  'kBBBBekBBBekBBCk',
  'kCBBBBBkkBBBBCDk',
  'kCCBBBBBBBBBCCDk',
  '.kDDCCCCCCCCDDk.',
  '..kkkkkkkkkkkk..'
]);

// ---------- MORCEGO ----------
const batPal = { k: '#120a14', B: '#4a2c5a', b: '#2c1838', H: '#7a4c8a', E: '#ffd23a', F: '#e6dcef' };
SP.bat1 = spr(batPal, [
  'kk............kk',
  'kHk..........kHk',
  'kBHk..k..k..kHBk',
  '.kBBkkBkkBkkBBk.',
  '.kbBBBBEBEBBBbk.',
  '..kbbkBBBBkbbk..',
  '...k..kFkFk..k..',
  '.......kkk......'
]);
SP.bat2 = spr(batPal, [
  '................',
  '......k..k......',
  '....kkBkkBkk....',
  '..kkHBBEBEBHkk..',
  '.kHBBbBBBBbBBHk.',
  'kHBbk.kFkFk.kbBHk',
  'kBk...........kBk',
  'kk.............kk'
]);

// ---------- CHEFE: REI OSSUDO ----------
const bossPal = { k: '#140f0d', B: '#c4bca3', b: '#8a806b', H: '#f1ecdc', E: '#7affb0', G: '#f6cf4a', g: '#a86d14', C: '#3b1d4a', c: '#22102c', P: '#5c2d70', W: '#d7dde8', w: '#8790a6', D: '#2b2420' };
SP.boss = spr(bossPal, [
  '..........k.k.k...........',
  '.........kGkGkGk..........',
  '.........kGGGGGk..........',
  '........kgGgGgGgk.........',
  '.......kHHHBBBBbbk........',
  '......kHHBBBBBBBbbk.......',
  '......kBkkkBBkkkbbk.......',
  '......kBkEEkBkEEkbk.......',
  '......kbBkkBBBkkBbk.......',
  '.......kbBBBkBBBbk........',
  '.......kBkBkBkBkBk........',
  '........kkkkkkkkk.........',
  '....kkkPPkBBBBkPPkkk......',
  '...kCPPPPkHBBbkPPPPCk.....',
  '..kCPHBbPkBkkBkPbBHPCk....',
  '..kCPBkbkHBBBBbkbkBPCk..kk',
  '..kCkBkbkBkBBkBkbkBkCk.kWk',
  '..kCkBbbkHBBBBbkbbBkCkkWk.',
  '..kCkkBkkBkBBkBkkBkkCkWk..',
  '..kCk.kkkHBBBBbkkk.kCWk...',
  '..kCk..kkBkBBkBkk..kWk....',
  '..kCk...kkGGGGkk..kWGk....',
  '..kCPk..kPPPPPPk.kgGGk....',
  '..kccCk.kCPPPPCk.kBkk.....',
  '..kcccCkkCCPPCCkkBbk......',
  '...kcccCCCCCCCCCCck.......',
  '....kccccCCCCCcccck.......',
  '.....kkBBkkkkkkBBk........',
  '......kBbk....kBbk........',
  '.....kkbbk....kbbkk.......',
  '.....kDDDk....kDDDk.......'
]);

// ---------- BAÚS ----------
const chestPal = { k: '#140b07', W: '#a06637', w: '#7c4c2b', d: '#422617', G: '#f6cf4a', g: '#a86d14', L: '#ffe98f', D: '#1f0f08' };
SP.chest = spr(chestPal, [
  '..kkkkkkkkkkkk..',
  '.kWWWWWWWWWWWWk.',
  'kWwwwwwwwwwwwwWk',
  'kGgggggggggggggk',
  'kWwwwwwkkwwwwwwk',
  'kGGGGGkLGkGGGGGk',
  'kWwwwwwkGkwwwwwk',
  'kwwwwwwwkwwwwwdk',
  'kwwwwwwwwwwwwwdk',
  'kGgggggggggggggk',
  'kwddddddddddddddk',
  '.kkkkkkkkkkkkkk.'
]);
SP.chestOpen = spr(chestPal, [
  '..kkkkkkkkkkkk..',
  '.kWwwwwwwwwwwWk.',
  '.kGggggggggggGk.',
  '..kkkkkkkkkkkk..',
  'kkDDDDDDDDDDDDkk',
  'kGDDLLDDDDLLDDGk',
  'kWwwwwwkkwwwwwwk',
  'kwwwwwwkGkwwwwwk',
  'kwwwwwwwkwwwwwdk',
  'kGgggggggggggggk',
  'kwddddddddddddddk',
  '.kkkkkkkkkkkkkk.'
]);

// ---------- NPC ALDEÃO (base; recolorido para variedade) ----------
const vilPal = { k: '#140c0c', h: '#5a3520', H: '#804827', S: '#e9b07e', s: '#c98557', e: '#1a1010', T: '#3e6a8a', t: '#2a4a63', B: '#5c3720', b: '#3a2216', L: '#2e2430' };
SP.vil = spr(vilPal, [
  '...kkkk...',
  '..kHHHhk..',
  '.kHHHhhhk.',
  '.khSSSShk.',
  '.kSeSSeSk.',
  '.kSSSSSsk.',
  '..ksSSsk..',
  '.kTTTTTTk.',
  'kTkTTTtkTk',
  'kSkTTTtkSk',
  'kkkBBBBkkk',
  '..kTTttk..',
  '..kLkkLk..',
  '..kLk.kLk.',
  '..kbk.kbk.',
  '..kk...kk.'
]);
SP.vil2 = recolor(SP.vil, { '#804827': '#ebaf30', '#5a3520': '#b87616', '#3e6a8a': '#8c3a3a', '#2a4a63': '#5e2222' });
SP.vil3 = recolor(SP.vil, { '#804827': '#34354a', '#5a3520': '#1f1f2e', '#3e6a8a': '#4f7a3a', '#2a4a63': '#2f4a22', '#e9b07e': '#a7693f', '#c98557': '#7c4a2a' });
SP.smith = recolor(SP.vil, { '#804827': '#2b1a10', '#5a3520': '#1a100a', '#3e6a8a': '#6b4a35', '#2a4a63': '#4a3020', '#e9b07e': '#d49a6a' });
SP.miner = recolor(SP.vil, { '#804827': '#f6cf4a', '#5a3520': '#a86d14', '#3e6a8a': '#5a5f72', '#2a4a63': '#3a3e4c' });

// ---------- ÍCONES DE ITENS (12x12) ----------
const icoPal = { k: '#120c10', W: '#eef2fb', w: '#9aa3b8', G: '#f6cf4a', g: '#a86d14', B: '#7c4c2b', b: '#422617', P: '#c084fc', p: '#6b21a8', C: '#55d8e3', c: '#127085', R: '#e4674f', r: '#99232a', V: '#7bd04a', v: '#257a2a', S: '#c4bca3', s: '#6c6252', D: '#3e4455', O: '#ffc043', o: '#d4540c', Y: '#fff2b0', E: '#7affb0', N: '#1f7d47' };
SP.icoSword = spr(icoPal, ['..........kk', '.........kWk', '........kWwk', '.......kWwk.', '......kWwk..', '.....kWwk...', '.kk.kWwk....', '.kGkWwk.....', '..kGwk......', '..kbGGk.....', '.kbk.kGk....', '.kk...kk....']);
SP.icoDagger = spr(icoPal, ['.......kk...', '......kPk...', '.....kPpk...', '....kPpk..kk', '...kPpk..kPk', '.kkPpk..kPpk', '.kGkk..kPpk.', '..kGk.kPpk..', '.kbk.kkpk...', '.kk.kGkk....', '...kbkGk....', '...kk.kk....']);
SP.icoStaff = spr(icoPal, ['........kkk.', '.......kCCck', '......kCWCck', '.......kCck.', '......kBkk..', '.....kBk....', '....kBk.....', '...kBk......', '..kBk.......', '.kBk........', 'kbk.........', 'kk..........']);
SP.icoHammer = spr(icoPal, ['....kkkkk...', '...kWWwwDk..', '..kWwwwwDk..', '..kwwwwDDk..', '...kkBkkk...', '.....kBk....', '....kBk.....', '...kBk......', '..kBk.......', '.kbk........', 'kGk.........', 'kk..........']);
SP.icoBow = spr(icoPal, ['...kkk......', '..kVVkk.....', '.kVk..kk....', '.kVk...kk...', 'kVk.....kk..', 'kGk......kRk', 'kVk.....kk..', '.kVk...kk...', '.kVk..kk....', '..kVVkk.....', '...kkk......', '............']);
SP.icoSpear = spr(icoPal, ['.........kk.', '........kWWk', '.......kWwWk', '......kRwkk.', '.....kBRk...', '....kBk.....', '...kBk......', '..kBk.......', '.kBk........', 'kBk.........', 'kbk.........', 'kk..........']);
SP.icoAxe = spr(icoPal, ['.....kkkk...', '....kWWWWk..', '...kWwwwWWk.', '...kwkkBkWWk', '....k.kBkWk.', '.....kBkkk..', '....kBk.....', '...kBk......', '..kBk.......', '.kBk........', 'kbk.........', 'kk..........']);
SP.icoScythe = spr(icoPal, ['..kkkkkk....', '.kWWWWWWkk..', 'kWwkkkkkWWk.', 'kwk....kBkk.', '.k....kBk...', '.....kBk....', '....kBk.....', '...kBk......', '..kPk.......', '.kBk........', 'kbk.........', 'kk..........']);
SP.icoCrossbow = spr(icoPal, ['............', '..kk........', '..kVk.......', '...kVk......', 'kkkkkVkkkkk.', 'kBBBBBBBBWWk', 'kbbbbBbbbkk.', '..k.kVk.....', '....kVk.....', '...kVk......', '...kk.......', '............']);
SP.icoTome = spr(icoPal, ['............', '..kkkkkkkk..', '.kRRRRRRRRk.', '.kRGGRRrRRk.', '.kRGOGRrRRk.', '.kRGGRRrRRk.', '.kRRRRRrRRk.', '.kSSSSSSSSk.', '.kRRRRRRRRk.', '..kkkkkkkk..', '............', '............']);
SP.icoScroll = spr(icoPal, ['..kkkkkkkk..', '.kSSSSSSSSk.', 'kSkkkkkkkkSk', '.kYYYYYYYYk.', '.kYsYsssYYk.', '.kYYYYYYYYk.', '.kYssYssYYk.', '.kYYYYYYYYk.', '.kYsssYrRYk.', 'kSkkkkkkkkSk', '.kSSSSSSSSk.', '..kkkkkkkk..']);
SP.icoPotion = spr(icoPal, ['....kkkk....', '....kBBk....', '....kSSk....', '...kkSSkk...', '..kWEEEEEk..', '.kWEEEEEEEk.', '.kEEEEEENEk.', '.kEEEENNNEk.', '.kNEENNNNNk.', '..kNNNNNNk..', '...kkkkkk...', '............']);
SP.icoKey = spr(icoPal, ['...kkkk.....', '..kGGGGk....', '.kGgkkGGk...', '.kGk..kGk...', '.kGgkkGGk...', '..kGGGGk....', '...kGGk.....', '...kGgk.....', '...kGGkk....', '...kGgGk....', '...kGGk.....', '....kk......']);
SP.icoCore = spr(icoPal, ['....kkkk....', '..kkOOOokk..', '.kOYYOOoook.', '.kOYOOOooook', 'kOOOOooooook', 'kOOOooooooRk', 'kOOooooooRRk', 'kooooooRRRrk', '.koooRRRrrk.', '.kkRRrrrrkk.', '...kkkkkk...', '............']);
SP.icoGem = spr(icoPal, ['............', '...kkkkkk...', '..kWCCCCck..', '.kWCCCCCCck.', 'kkkkkkkkkkkk', 'kCWCCCCCccck', '.kCCCCCCcck.', '..kCCCCcck..', '...kCCcck...', '....kcck....', '.....kk.....', '............']);
SP.icoSkull = spr(icoPal, ['...kkkkkk...', '..kSSSSSSk..', '.kSSSSSSSsk.', '.kSkkSSkksk.', '.kSkEkSkEsk.', '.kSSSkkSSsk.', '..kSSkkSsk..', '..ksSSSSsk..', '...kSkSkk...', '...kkkkk....', '............', '............']);
SP.icoEclipse = spr(icoPal, ['..........kk', '.........kEk', '........kENk', '.......kENk.', '......kENk..', '.....kENk...', '.kk.kENk....', '.kPkENk.....', '..kPNk......', '..kpPPk.....', '.kpk.kPk....', '.kk...kk....']);

// ---------- ÍCONES DE RECURSO (9x9) ----------
SP.coin = spr({ k: '#3a2006', G: '#f6cf4a', g: '#a86d14', Y: '#fffbe0', o: '#dba223' }, ['..kkkkk..', '.kGGYGGk.', 'kGYGGGGok', 'kGGgggGok', 'kGGgGGGok', 'kGGgggGok', 'kGGGGGook', '.kooooook', '..kkkkk..']);
SP.crystal = spr({ k: '#05202b', W: '#efffff', C: '#55d8e3', c: '#21a7bd', d: '#127085' }, ['....k....', '...kWk...', '..kWCck..', '..kWCck..', '.kWCCcdk.', '.kCCccdk.', '.kCCcddk.', '..kccdk..', '...kkk...']);
SP.shadow = spr({ k: '#071a10', E: '#7ae495', e: '#36b061', d: '#155433', W: '#d4ffe0' }, ['..kkkkk..', '.kdeeedk.', 'kdeWEEedk', 'kdeEkkedk', 'kdeEkEedk', 'kdeEEEedk', 'kddeeeddk', '.kdddddk.', '..kkkkk..']);

// ---------- ÍCONES DA NAVEGAÇÃO (14x14) ----------
const navPal = { k: '#0d0a0e', S: '#aab4bd', s: '#647283', d: '#36404f', R: '#c43c36', G: '#f6cf4a', B: '#bfb59c', b: '#6c6252', E: '#7affb0', C: '#41354f', c: '#231c2e', W: '#fbf8ee', H: '#8790a6' };
SP.navBase = spr(navPal, ['.kk.kk..kk.kk.', '.kSkSk..kSkSk.', '.kSSSk..kSSSk.', '.ksSsk..ksSsk.', '.kSSSkkkkSSSk.', '.kSSkSSSSkSSk.', '.kSsSSRRSSsSk.', '.kSSSRRRRSSSk.', '.ksSSRkkRSSsk.', '.kSSSRkkRSSSk.', '.kSsSkkkkSsSk.', '.kddddddddddk.', '.kkkkkkkkkkkk.', '..............']);
SP.navDungeon = spr(navPal, ['....kkkkkk....', '...kWBBBBBk...', '..kWBBBBBBbk..', '..kBkkBBkkbk..', '..kBkEkBkEbk..', '..kBBkkBkkbk..', '..kbBBBkBBbk..', '...kbBkkBbk...', '...kBkBkBkk...', '....kkkkkk....', '.k..........k.', 'kSk........kSk', '.kSk......kSk.', '..kk......kk..']);
const navChestPal = { k: '#120c10', W: '#c4864a', w: '#7c4c2b', d: '#422617', G: '#f6cf4a', g: '#a86d14', Y: '#fffbe0', S: '#c3cad8', s: '#5c6478', R: '#e4674f', C: '#55d8e3' };
SP.navShop = spr(navChestPal, ['...kkkkkkkk...', '..kWWWWWWWWk..', '.kWwwwwwwwwWk.', '.kSkkkkkkkkSk.', 'kGYGRgGYGCgGGk', 'kgGGGgGYGGgGgk', 'kSSSSSSSSSSSSk', 'kWWWWkkkkWWWWk', 'kwwwwkGYkwwwwk', 'kSwwwkGgkwwwSk', 'kWwwwwkkwwwwWk', 'kwwwwwwwwwwwwk', 'kSddddddddddSk', 'kkkkkkkkkkkkkk']);
SP.icoBrush = spr(icoPal, ['.........kk.', '........kBBk', '.......kBBk.', '......kBbk..', '.....kBbk...', '....kWwk....', '...kwWk.....', '..kSSSk.....', '.kSSSk......', 'kRRSk.......', 'kRRk........', '.kk.........']);
SP.icoLock = spr(icoPal, ['....kkkk....', '...kwwwwk...', '..kwk..kwk..', '..kwk..kwk..', '.kkkkkkkkkk.', '.kGGGGGGGGk.', '.kGWWWWWWGk.', '.kGGGkkGGGk.', '.kGGGkkGGgk.', '.kGGGGkGGgk.', '.kgggggggk..', '..kkkkkkkk..']);
SP.icoGear = spr(icoPal, ['....kkkk....', '.kk.kWwk.kk.', '.kWkkWwkkwk.', '..kWWWWwwk..', 'kkkWWkkwwkkk', 'kWWWk..kwwwk', 'kWWwk..kwwDk', 'kkkwwkkwDkkk', '..kwwwwDDk..', '.kwkkwDkkDk.', '.kk.kDDk.kk.', '....kkkk....']);
SP.navHero = spr(navPal, ['......kk......', '.....kRRk.....', '....kkRRkk....', '...kSSSSSSk...', '..kSWSSSSSsk..', '..kSWSSSSSsk..', '..kSkkkkkksk..', '..kSkGkkGksk..', '..kSkkkkkksk..', '..ksSSkkSSsk..', '...ksSSSSsk...', '..kdkkkkkkdk..', '.kddddddddddk.', '..............']);
SP.navMarket = spr(navPal, ['.....kkkk.....', '....kCCCCk....', '...kCCCCCCk...', '..kCCkkkkCCk..', '..kCkWWWWkCk..', '..kCkWkkWkCk..', '..kCkEkkEkCk..', '..kCkWWWWkCk..', '..kCCkWWkCCk..', '.kCCCCkkCCCCk.', '.kCcCCCCCCcCk.', 'kCcCCCCCCCCcCk', 'kccccccccccccck', '.kkkkkkkkkkkk.']);
