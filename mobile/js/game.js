// =====================================================================
// Pocket Bastion — dados do jogo, estado salvo e regras de economia.
// =====================================================================
'use strict';

const RARS = ['common', 'rare', 'epic', 'legend', 'mythic'];
const RINFO = {
  common: { n: 'Comum', c: '#aab4bd', m: 1, sh: 1 }, rare: { n: 'Raro', c: '#38bdf8', m: 1.45, sh: 2 }, epic: { n: 'Épico', c: '#c084fc', m: 2.1, sh: 4 },
  legend: { n: 'Lendário', c: '#fbbf24', m: 3.1, sh: 8 }, mythic: { n: 'Mítico', c: '#2dd4bf', m: 4.6, sh: 15 }
};
const ri = r => RARS.indexOf(r);

const MATS = {
  runa: { n: 'Pedra Rúnica', r: 'common', ico: 'ore', tint: 'stone', f: 1 },
  minerio: { n: 'Minério Bruto', r: 'common', ico: 'ore', tint: 'rust', f: 1 },
  madeira: { n: 'Madeira Antiga', r: 'rare', ico: 'log', tint: 'wood', f: 1 },
  ouroMin: { n: 'Minério Dourado', r: 'rare', ico: 'ore', tint: 'gold', f: 2 },
  carvao: { n: 'Carvão Abissal', r: 'rare', ico: 'ore', tint: 'coal', f: 2 },
  cristal: { n: 'Cristal Bruto', r: 'epic', ico: 'gem', tint: 'cyan', f: 2 },
  prata: { n: 'Prata Antiga', r: 'rare', ico: 'ingot', tint: 'silver', f: 3 },
  gelido: { n: 'Núcleo Gélido', r: 'epic', ico: 'orb', tint: 'ice', f: 3 },
  hidromel: { n: 'Hidromel Anão', r: 'epic', ico: 'vial', tint: 'honey', f: 3 },
  igneo: { n: 'Núcleo Ígneo', r: 'epic', ico: 'orb', tint: 'fire', f: 4 },
  obsidiana: { n: 'Obsidiana Viva', r: 'legend', ico: 'gem', tint: 'obsid', f: 4 },
  reliquia: { n: 'Relíquia Antiga', r: 'legend', ico: 'idol', tint: 'gold', f: 4 },
  astral: { n: 'Fragmento Astral', r: 'legend', ico: 'shard', tint: 'astral', f: 5 },
  essencia: { n: 'Essência Mítica', r: 'mythic', ico: 'vial', tint: 'mythic', f: 5 },
  coroa: { n: 'Coroa Caída', r: 'mythic', ico: 'crown', tint: 'gold', f: 5 }
};

// 10 biomas × 10 andares. O 10º de cada bioma tem um chefe único.
const BIOMES = [
  { id: 'moss', n: 'Catacumbas de Musgo', boss: 'Rei Ossudo', foes: ['skel', 'slime', 'bat', 'archer'] },
  { id: 'mine', n: 'Minas Rachadas', boss: 'Capataz Rachado', foes: ['skel', 'bat', 'spider', 'brute'] },
  { id: 'fungus', n: 'Pântano Fúngico', boss: 'Mãe-Esporo', foes: ['slime', 'spider', 'wisp', 'bat'] },
  { id: 'ice', n: 'Cripta Gelada', boss: 'Rainha Gélida', foes: ['skel', 'archer', 'wisp', 'bat'] },
  { id: 'sunken', n: 'Templo Afogado', boss: 'Hidra Afogada', foes: ['slime', 'archer', 'brute', 'spider'] },
  { id: 'lava', n: 'Forja Vulcânica', boss: 'Ferreiro Infernal', foes: ['brute', 'wisp', 'bat', 'skel'] },
  { id: 'blood', n: 'Ossuário Carmesim', boss: 'Conde Sanguíneo', foes: ['bat', 'skel', 'spider', 'brute'] },
  { id: 'clock', n: 'Fundição Arcana', boss: 'Colosso de Engrenagens', foes: ['archer', 'brute', 'wisp', 'spider'] },
  { id: 'void', n: 'Abismo Astral', boss: 'Arauto do Abismo', foes: ['wisp', 'bat', 'spider', 'slime'] },
  { id: 'eclipse', n: 'Trono do Eclipse', boss: 'O Eclipse', foes: ['skel', 'archer', 'brute', 'wisp', 'spider'] }
];
const TIER_AT = [1, 9, 19, 33, 51]; // andar em que cada tier de material começa a cair
const FLOORS = [];
for (let id = 1; id <= 100; id++) {
  const bi = Math.floor((id - 1) / 10), B = BIOMES[bi], isBoss = id % 10 === 0, t = (id - 1) / 99;
  const pow = Math.round(60 * Math.pow(1 + (id - 1) * 0.4, 1.95) * (isBoss ? 1.15 : 1));
  const lo = [62, 28, 8, 1.8, 0.2], hi = [8, 26, 36, 23, 7];
  let rates = lo.map((v, i) => v + (hi[i] - v) * t); if (isBoss) rates = rates.map((v, i) => v * [0.6, 0.9, 1.2, 1.6, 1.8][i]);
  const sum = rates.reduce((a, b) => a + b, 0); rates = rates.map(v => Math.round(v / sum * 1000) / 10);
  let tier = 1; TIER_AT.forEach((v, i) => { if (id >= v) tier = i + 1; });
  FLOORS.push({ id, bi, biome: B.id, n: B.n, isBoss, boss: isBoss ? B.boss : 'Guardião', pow, rates, tier, gold: Math.max(2, Math.round(5 * Math.pow(pow / 100, 0.85))),
    rooms: Math.min(7, 3 + Math.floor(id / 25) + (isBoss ? 1 : 0)), foes: B.foes });
}
// vida e dano crescem junto com o poder recomendado: com poder igual ao recomendado a luta é justa
FLOORS.forEach(f => { f.hp = f.pow / 62; f.dmg = f.pow / 50 * (f.id < 4 ? 0.7 + f.id * 0.1 : 1); f.mats = Object.keys(MATS).filter(k => MATS[k].f === f.tier); });
const tierFloor = tier => TIER_AT[Math.max(0, Math.min(4, tier - 1))];

const WEAPONS = {
  sword: { n: 'Espada Solar', ico: 'icoSword', skill: 'Lâmina Radiante', sd: 'Onda dourada que atravessa a sala e dá escudo de 20% do HP.', range: 20, cd: 26, mult: 1, crit: 0, melee: 1, scd: 420, cleave: 1, col: '#ffd54a' },
  dagger: { n: 'Adagas Sombrias', ico: 'icoDagger', skill: 'Corte Fantasma', sd: 'Teleporta atrás do inimigo mais forte: 3 críticos e sangramento.', range: 16, cd: 13, mult: 0.55, crit: 0.15, melee: 1, scd: 360, col: '#c96bff' },
  staff: { n: 'Cajado Astral', ico: 'icoStaff', skill: 'Tempestade Arcana', sd: 'Raios em até 5 alvos com dano em área.', range: 96, cd: 34, mult: 1.15, crit: 0, scd: 480, col: '#4deeea' },
  hammer: { n: 'Martelo Titânico', ico: 'icoHammer', skill: 'Terremoto Sísmico', sd: 'Esmaga o chão: dano em área e atordoa por 2s.', range: 22, cd: 46, mult: 1.9, crit: 0, melee: 1, aoe: 20, scd: 500, col: '#ff8a3d' },
  bow: { n: 'Arco das Valquírias', ico: 'icoBow', skill: 'Chuva de Flechas', sd: '12 flechas caem sobre os inimigos.', range: 110, cd: 22, mult: 0.75, crit: 0.05, scd: 420, col: '#64f58d' },
  spear: { n: 'Lança Dracônica', ico: 'icoSpear', skill: 'Investida do Dragão', sd: 'Avança em linha reta atravessando e ferindo todos no caminho.', range: 30, cd: 24, mult: 0.9, crit: 0.04, melee: 1, pierce: 1, scd: 400, col: '#ff7a4d' },
  axe: { n: 'Machado Berserker', ico: 'icoAxe', skill: 'Redemoinho', sd: 'Gira por 2s acertando tudo ao redor várias vezes.', range: 20, cd: 36, mult: 1.45, crit: 0.02, melee: 1, cleave: 1, scd: 460, col: '#e4674f' },
  scythe: { n: 'Foice Ceifadora', ico: 'icoScythe', skill: 'Colheita de Almas', sd: 'Corte em círculo enorme; cura 4% do HP por inimigo atingido.', range: 24, cd: 30, mult: 1.1, crit: 0.06, melee: 1, cleave: 1, scd: 480, col: '#a96ef0' },
  crossbow: { n: 'Besta Rúnica', ico: 'icoCrossbow', skill: 'Virote Perfurante', sd: 'Um virote que atravessa a fila inteira e empurra os inimigos.', range: 120, cd: 40, mult: 1.5, crit: 0.08, scd: 420, col: '#55d8e3' },
  tome: { n: 'Grimório das Brasas', ico: 'icoTome', skill: 'Chuva de Brasas', sd: 'Brasas caem sobre até 4 inimigos e queimam a área.', range: 90, cd: 30, mult: 0.95, crit: 0.03, scd: 460, col: '#ff8a3d' }
};
// Catálogo: cada arma existe em UMA raridade só (chave tipo:raridade). Repetidas viram estrelas.
// mat: materiais do ícone (metal, acabamento, madeira, gema, orbe) — cada arma tem visual próprio.
const WCAT = {
  'sword:common': { n: 'Espada de Ferro', mat: 'iron bronze dull' },
  'dagger:common': { n: 'Adaga Gasta', mat: 'iron bronze dull darkwood' },
  'bow:common': { n: 'Arco Curto', mat: 'palewood bronze dull' },
  'staff:common': { n: 'Cajado de Galho', mat: 'palewood bronze moss' },
  'spear:rare': { n: 'Lança da Guarda', mat: 'silver sapphire' },
  'axe:rare': { n: 'Machado do Lenhador', mat: 'darkwood bronze' },
  'crossbow:rare': { n: 'Besta de Caça', mat: 'darkwood bronze emerald' },
  'hammer:rare': { n: 'Marreta de Pedra', mat: 'iron palewood dull' },
  'tome:epic': { n: 'Grimório das Brasas', mat: '' },
  'scythe:epic': { n: 'Foice do Coveiro', mat: 'dark black darkwood emerald' },
  'dagger:epic': { n: 'Adagas Sombrias', mat: 'dark black amethyst' },
  'crossbow:epic': { n: 'Besta Rúnica', mat: 'frost silver sapphire' },
  'hammer:legend': { n: 'Martelo Titânico', mat: 'emerald' },
  'bow:legend': { n: 'Arco das Valquírias', mat: 'palewood silver sapphire' },
  'staff:legend': { n: 'Cajado Astral', mat: 'silver amethyst' },
  'axe:legend': { n: 'Machado Berserker', mat: 'blood black' },
  'sword:mythic': { n: 'Espada Solar', mat: 'gold' },
  'spear:mythic': { n: 'Lança Dracônica', mat: 'blood' },
  'scythe:mythic': { n: 'Foice Ceifadora', mat: 'void black amethyst voidorb' },
  'tome:mythic': { n: 'Grimório Estelar', mat: 'silver amethyst voidorb' }
};
const wCat = key => WCAT[key] || null;
const MERCS = {
  archer: { n: 'Arqueira do Musgo', spr: 'archer', role: 'Atiradora', skill: 'Saraivada', sd: '8 flechas no alvo mais forte.', cd: 60, mult: 0.5, scd: 540 },
  scout: { n: 'Batedora Rubra', spr: 'archerR', role: 'Rápida', skill: 'Rajada Tripla', sd: 'Tiros triplos por 4s.', cd: 34, mult: 0.32, scd: 480 },
  sentinel: { n: 'Sentinela Azul', spr: 'archerB', role: 'Curandeira', skill: 'Bênção', sd: 'Cura 35% do HP do herói.', cd: 70, mult: 0.36, scd: 600 }
};

const CASTLE = {
  stages: ['Ruínas', 'Acampamento', 'Torre Restaurada', 'Fortaleza', 'Castelo', 'Cidadela'],
  // requisitos para subir de estágio (nível 5, 10, 15, 20, 25)
  bt: [{ runa: 4, madeira: 1 }, { minerio: 8, madeira: 3 }, { ouroMin: 4, carvao: 3 }, { prata: 5, gelido: 2 }, { obsidiana: 2, reliquia: 2, astral: 1 }],
  cost: l => Math.round(90 * Math.pow(1.36, l - 1))
};

const ROOMS = [
  { id: 'tavern', n: 'Taverna', base: 3, cost0: 35, dig: 0, desc: 'Aventureiros bebem e pagam em ouro. Cada tier aumenta o teto do ouro offline.', bt: [{ runa: 5, madeira: 2 }, { prata: 4, hidromel: 2 }, { reliquia: 2, coroa: 1 }] },
  { id: 'shrine', n: 'Santuário', dig: 220, desc: 'Portal de invocação de armas e mercenários. Sobe de nível a cada invocação.' },
  { id: 'forge', n: 'Forja Rúnica', base: 8, cost0: 260, dig: 1400, desc: 'Funde minério em barras de ouro. Cada nível dá +0,5% de ATK ao herói, cada tier +5%.', bt: [{ minerio: 6, carvao: 2 }, { ouroMin: 5, igneo: 2 }, { obsidiana: 2, astral: 1 }] },
  { id: 'mine', n: 'Mina de Cristais', base: 6, cost0: 800, dig: 5500, crystals: 1, desc: 'Vagonetas levam ouro e Cristais de invocação ao elevador.', bt: [{ runa: 6, minerio: 4 }, { cristal: 3, gelido: 2 }, { obsidiana: 2, essencia: 1 }] },
  { id: 'alchemy', n: 'Alquimia', dig: 30000, needStage: 2, desc: 'Funde 5 materiais de uma raridade em 1 da raridade acima.' },
  // andares profundos: cada um só pode ser escavado depois do anterior
  { id: 'cellar', n: 'Adega Anã', base: 18, cost0: 2400, dig: 20000, need: 'mine', desc: 'Barris de hidromel envelhecem e são vendidos a peso de ouro.', bt: [{ madeira: 4, hidromel: 2 }, { prata: 4, hidromel: 3 }, { reliquia: 2, essencia: 1 }] },
  { id: 'mint', n: 'Casa da Moeda', base: 55, cost0: 9000, dig: 90000, need: 'cellar', desc: 'Uma prensa antiga cunha moedas sem parar.', bt: [{ ouroMin: 6, prata: 2 }, { ouroMin: 8, igneo: 2 }, { reliquia: 3, astral: 1 }] },
  { id: 'garden', n: 'Jardim Fúngico', base: 160, cost0: 35000, dig: 400000, need: 'mint', desc: 'Cogumelos luminosos raros, disputados por alquimistas de todo o reino.', bt: [{ madeira: 5, cristal: 2 }, { gelido: 3, cristal: 3 }, { astral: 2, essencia: 1 }] },
  { id: 'library', n: 'Biblioteca Arcana', base: 480, cost0: 140000, dig: 1800000, need: 'garden', desc: 'Magos pagam fortunas para copiar os grimórios perdidos.', bt: [{ runa: 8, cristal: 3 }, { gelido: 3, igneo: 3 }, { astral: 2, essencia: 2 }] },
  { id: 'hoard', n: 'Tesouro do Dragão', base: 1500, cost0: 600000, dig: 8000000, need: 'library', desc: 'Um dragão velho dorme sobre o ouro. Cada nível o convence a dividir um pouco mais.', bt: [{ obsidiana: 3, igneo: 3 }, { obsidiana: 4, reliquia: 3 }, { essencia: 3, astral: 3 }] }
];
const roomDef = id => ROOMS.find(r => r.id === id);

const HERO_LOOK = {
  skins: [['Clara', '#ffe6cf', '#f7c59f', '#cf8e67'], ['Média', '#fbd3af', '#e5a87a', '#b87449'], ['Bronzeada', '#eab07e', '#cb834d', '#98552d'], ['Morena', '#be7d52', '#965632', '#68361c'], ['Ébano', '#855339', '#5e3522', '#3e2013']],
  hairs: [['Castanho', '#b57143', '#804827', '#542a15'], ['Loiro', '#fff08a', '#ebaf30', '#b87616'], ['Ruivo', '#ff8559', '#d43f2c', '#911f1b'], ['Preto', '#5d6082', '#34354a', '#1f1f2e'], ['Prata', '#f2f7ff', '#b4c2db', '#7484a3'], ['Azul Arcano', '#7dd7ff', '#3174eb', '#1b429e']],
  eyes: [['Azul', '#33a8ff'], ['Esmeralda', '#3de071'], ['Castanho', '#945224'], ['Rubi', '#ff3b5f'], ['Dourado', '#ffd633']],
  styles: [['spiky', 'Espetado'], ['short', 'Clássico'], ['long', 'Longo'], ['pony', 'Rabo de cavalo'], ['swept', 'Repartido'], ['curly', 'Cacheado'], ['braid', 'Trança'], ['bob', 'Chanel']]
};

// trajes da loja (pagos com ouro). Poucos baratos, o resto bem caro.
const HERO_SKINS = [
  { id: 'base', n: 'Aventureiro', price: 0, d: 'Cota de ferro, capa rubra e muita vontade.', det: ['studs'] },
  { id: 'bard', n: 'Bardo Errante', price: 2500, d: 'Boina com pena, faixa vermelha e um repertório duvidoso.', acc: 'feather', hat: ['#f2c14e', '#c4862a', '#7a4a10'], plume: '#e4674f', det: ['sash'], sash: '#e4674f', emb: 'note', o: { metal: ['#e8d9a8', '#c9a862', '#8a6a32', '#4a3418'], cape: ['#7bd04a', '#3f9a35', '#1f5a22'], gold: ['#f6cf4a', '#a86d14'], tunic: ['#3f9a35', '#1f5a22'], belt: '#6b3f22', legs: ['#7a4a2a', '#4a2c1a'] } },
  { id: 'hunter', n: 'Caçador da Mata', price: 6000, d: 'Couro curtido, gola de pele e capuz de musgo.', acc: 'hood', det: ['strap', 'fur'], fur: ['#a8875e', '#6e5438'], emb: 'leaf', o: { metal: ['#d8a070', '#a06637', '#6b3f22', '#3a2214'], cape: ['#8ccf4a', '#4f7a2c', '#26401a'], gold: ['#e0b070', '#8a5a20'], tunic: ['#587a33', '#2d4527'], belt: '#2a1810', legs: ['#3a2a1a', '#21160d'] } },
  { id: 'monk', n: 'Peregrino Cinzento', price: 15000, d: 'Manto de lã, contas de oração e muita estrada.', acc: 'hood', det: ['beads'], o: { metal: ['#d8d0bc', '#a8a08c', '#787060', '#4a4438'], cape: ['#c8c0b0', '#8a8274', '#4a4438'], gold: ['#e8d9bf', '#9a907a'], tunic: ['#6c6252', '#433a31'], belt: '#8a5a32', legs: ['#433a31', '#211b17'] } },
  { id: 'pirate', n: 'Corsário Escarlate', price: 40000, d: 'Tricórnio, tapa-olho e casaca de botões dourados.', acc: 'tricorn', hat: ['#3a2a34', '#241a22', '#120c10'], det: ['buttons', 'sash'], sash: '#2a2a3a', emb: 'skull', o: { metal: ['#f2ead4', '#c4bca3', '#8a806b', '#433a31'], cape: ['#e4574a', '#99232a', '#4a0e16'], gold: ['#f6cf4a', '#a86d14'], tunic: ['#c43c36', '#6a1620'], belt: '#3a2214', legs: ['#2a2a3a', '#16161f'] } },
  { id: 'druid', n: 'Druida do Carvalho', price: 90000, d: 'Galhada viva, casca de árvore e folhas que nunca caem.', acc: 'antlers', horn: ['#e8d8b0', '#a8906a', '#6a5638'], det: ['leaves'], emb: 'leaf', o: { metal: ['#b8a070', '#8a6a42', '#5c4428', '#33241a'], cape: ['#7bd04a', '#3f6b35', '#1f3a20'], gold: ['#b6f27a', '#4f7a2c'], tunic: ['#5c4428', '#33241a'], belt: '#3f9a35', legs: ['#4a3a28', '#2a2016'] } },
  { id: 'knight', n: 'Cavaleiro de Prata', price: 180000, d: 'Elmo de viseira, tabardo real e rebites de ouro.', acc: 'helm', plume: '#3174eb', det: ['studs', 'tabard'], emb: 'cross', o: { metal: ['#ffffff', '#c3cad8', '#8790a6', '#3e4455'], cape: ['#6f9aff', '#2a4ab0', '#152a6a'], gold: ['#ffe98f', '#dba223'], tunic: ['#2a4ab0', '#152a6a'], belt: '#3e4455', legs: ['#5c6478', '#262a36'] } },
  { id: 'plague', n: 'Médico da Peste', price: 320000, d: 'Chapéu de abas largas, lentes de vidro e bico de couro.', acc: 'beak', hat: ['#3a3440', '#1f1b24', '#0e0c12'], det: ['buttons', 'vials'], o: { metal: ['#6a5a48', '#4a3e30', '#2e251c', '#16110c'], cape: ['#3a3440', '#1f1b24', '#0e0c12'], gold: ['#c4bca3', '#6c6252'], tunic: ['#2a2430', '#141016'], belt: '#5c3720', legs: ['#2e251c', '#16110c'] } },
  { id: 'shadow', n: 'Lâmina Sombria', price: 450000, d: 'Capuz sem rosto e tiras de couro. Só os olhos brilham.', acc: 'shade', eye: '#d6aeff', det: ['straps2', 'runes'], o: { metal: ['#6b5f7a', '#3a3046', '#241c2e', '#120c18'], cape: ['#a96ef0', '#4d1f8a', '#2c1152'], gold: ['#d6aeff', '#7b3cc7'], tunic: ['#2c2236', '#17121c'], belt: '#120c18', legs: ['#241c2e', '#120c18'] } },
  { id: 'frost', n: 'Guarda do Inverno', price: 900000, d: 'Gelo eterno, chifres de cristal e um floco no peito.', acc: 'horns', horn: ['#efffff', '#a8f5f5', '#55d8e3'], det: ['frost'], emb: 'flake', o: { metal: ['#efffff', '#a8f5f5', '#55d8e3', '#127085'], cape: ['#ffffff', '#bfe6ff', '#6fa8d8'], gold: ['#efffff', '#8fd8ff'], tunic: ['#3d6a8f', '#1d3552'], belt: '#1d3552', legs: ['#2a4c6e', '#13233a'] } },
  { id: 'paladin', n: 'Paladino Solar', price: 1500000, d: 'Auréola dourada e o sol bordado no peito.', acc: 'halo', det: ['sun', 'trim'], trim: '#f6cf4a', emb: 'sun', o: { metal: ['#ffffff', '#f2ead4', '#d0c4a0', '#8a7a52'], cape: ['#ffe98f', '#f6cf4a', '#a86d14'], gold: ['#fffbe0', '#f58a1f'], tunic: ['#f2ead4', '#b8ab86'], belt: '#a86d14', legs: ['#d0c4a0', '#8a7a52'] } },
  { id: 'inferno', n: 'Arauto Infernal', price: 2500000, d: 'Ferro negro rachado que ainda arde por dentro.', acc: 'horns', horn: ['#5a4a44', '#2e2522', '#140a0a'], eye: '#ffa52e', det: ['cracks'], emb: 'flame', o: { metal: ['#8a6a5a', '#4a2c28', '#2e1a18', '#140a0a'], cape: ['#ffc043', '#d4540c', '#8f2a08'], gold: ['#ffe98a', '#f58a1f'], tunic: ['#99232a', '#3f0e16'], belt: '#140a0a', legs: ['#2e1a18', '#140a0a'] } },
  { id: 'wizard', n: 'Arquimago Estelar', price: 3800000, d: 'Chapéu pontudo e um manto onde as estrelas se movem.', acc: 'wizard', hat: ['#5a8ef0', '#2a4ab0', '#121e5a'], star: '#ffe98f', det: ['stars', 'trim'], trim: '#ffe98f', emb: 'star', o: { metal: ['#7dacff', '#3a62c8', '#1f3a8a', '#0f1a4a'], cape: ['#6a4ac8', '#2c1a78', '#160c40'], gold: ['#ffe98f', '#dba223'], tunic: ['#2c1a78', '#160c40'], belt: '#dba223', legs: ['#1f3a8a', '#0f1a4a'] } },
  { id: 'royal', n: 'Rei Dourado', price: 6000000, d: 'Coroa de joias, arminho e armadura de ouro maciço.', acc: 'crown', det: ['ermine', 'buttons'], emb: 'crown', o: { metal: ['#fffbe0', '#f6cf4a', '#dba223', '#6e430c'], cape: ['#c084fc', '#7b3cc7', '#3b1563'], gold: ['#efffff', '#55d8e3'], tunic: ['#7b3cc7', '#3b1563'], belt: '#6e430c', legs: ['#4d1f8a', '#2c1152'] } },
  { id: 'vampire', n: 'Conde Carmesim', price: 9000000, d: 'Gola alta, pele de mármore e olhos de rubi.', acc: 'collar', pale: ['#f0e6f2', '#c8b8d0'], eye: '#ff3b5f', det: ['jabot', 'trim'], trim: '#c43c36', emb: 'bat', o: { metal: ['#4a3a4a', '#2a1e2a', '#1a121a', '#0c080c'], cape: ['#e4574a', '#8a1424', '#2a0410'], gold: ['#e8e8f0', '#8a8aa0'], tunic: ['#1a121a', '#0c080c'], belt: '#3a0a14', legs: ['#1a121a', '#0c080c'] } },
  { id: 'necro', n: 'Senhor dos Ossos', price: 12000000, d: 'Máscara de caveira, costelas à mostra e manto da cripta.', acc: 'skull', eye: '#7affb0', det: ['ribs'], emb: 'skull', o: { metal: ['#fbf8ee', '#c4bca3', '#9a907a', '#433a31'], cape: ['#36b061', '#155433', '#071a10'], gold: ['#7affb0', '#1f7d47'], tunic: ['#1f302d', '#0c1312'], belt: '#211b17', legs: ['#1f302d', '#0c1312'] } },
  { id: 'void', n: 'Andarilho do Vazio', price: 25000000, d: 'Veio de entre as estrelas. O capuz guarda uma galáxia.', acc: 'shade', eye: '#e6c8ff', star: '#f5ebff', det: ['stars', 'runes'], emb: 'star', o: { metal: ['#3a2a6a', '#1e1444', '#120c2a', '#06040e'], cape: ['#7b3cc7', '#2c1152', '#0a0418'], gold: ['#f5ebff', '#a96ef0'], tunic: ['#120c2a', '#06040e'], belt: '#2c1152', legs: ['#120c2a', '#06040e'] } }
];
const SKIN_TIERS = [['Comum', '#aab4bd', 1e4], ['Raro', '#38bdf8', 1e5], ['Épico', '#c084fc', 1e6], ['Lendário', '#fbbf24', 7e6], ['Mítico', '#2dd4bf', Infinity]];
const skinTier = p => SKIN_TIERS.findIndex(t => p < t[2]);
const skinDef = id => HERO_SKINS.find(s => s.id === id) || HERO_SKINS[0];

// ---------- estado ----------
const SAVE_KEY = 'pocketBastion.v1';
function freshState() {
  return {
    v: 1, gold: 60, crystals: 300, shadow: 0, scrolls: 0, tickets: 3, ticketAt: Date.now(),
    castle: { lvl: 1, stage: 0 },
    rooms: { tavern: { lvl: 1, tier: 0, dug: true, store: 0 }, shrine: { dug: false, xp: 0 }, forge: { lvl: 1, tier: 0, dug: false, store: 0 }, mine: { lvl: 1, tier: 0, dug: false, store: 0 }, alchemy: { dug: false }, cellar: { lvl: 1, tier: 0, dug: false, store: 0 }, mint: { lvl: 1, tier: 0, dug: false, store: 0 }, garden: { lvl: 1, tier: 0, dug: false, store: 0 }, library: { lvl: 1, tier: 0, dug: false, store: 0 }, hoard: { lvl: 1, tier: 0, dug: false, store: 0 } },
    hero: { gender: 'm', skin: 0, hair: 0, style: 0, eyes: 0, atk: 1, hp: 1, crit: 1, name: 'Herói', outfit: 'base' }, outfits: ['base'],
    weapons: { 'sword:common': { n: 1, st: 0 } }, cursed: [], equip: 'sword:common',
    mercs: { 'archer:common': { n: 1, st: 0 } }, merc: 'archer:common',
    mats: {}, floors: { unlocked: 1, clears: Array(100).fill(0), stars: Array(100).fill(0), pity: Array(100).fill(0) },
    pity: 50, buffs: [], pacts: [],
    market: null, lastSeen: Date.now(), stats: { summons: 0, bosses: 0 }, tutorial: 0
  };
}
let G;
function load() {
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) { G = Object.assign(freshState(), s); { const fr = freshState().rooms; for (const k in fr) if (!G.rooms[k]) G.rooms[k] = fr[k]; } ['clears', 'stars', 'pity'].forEach(k => { const a = G.floors[k] || []; G.floors[k] = Array.from({ length: 100 }, (_, i) => a[i] || 0); }); return true; } } } catch (e) { }
  G = freshState(); return false;
}
function save() { G.lastSeen = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { } }
function resetSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } G = freshState(); }

// ---------- economia ----------
const Eco = {
  castleMult() { return 1 + 0.06 * (G.castle.lvl - 1) + 0.25 * G.castle.stage; },
  pactMult() { return G.pacts.some(p => p.id === 'rat' && p.until > Date.now()) ? 0.9 : 1; },
  rate(id, lvl) { const d = roomDef(id), r = G.rooms[id]; if (!d.base || !r.dug) return 0; lvl = lvl || r.lvl; return Math.round(d.base * lvl * (1 + 0.6 * r.tier) * this.castleMult() * this.pactMult() * 10) / 10; },
  totalRate() { return ROOMS.filter(d => d.base).reduce((a, d) => a + this.rate(d.id), 0); },
  lockOf(d) { return (d.needStage && G.castle.stage < d.needStage) || (d.need && !G.rooms[d.need].dug); },
  lockTxt(d) { return d.need && !G.rooms[d.need].dug ? 'Escave antes: ' + roomDef(d.need).n : 'Requer ' + CASTLE.stages[d.needStage]; },
  cost(id) { const d = roomDef(id), r = G.rooms[id]; return Math.round(d.cost0 * Math.pow(1.16, r.lvl - 1)); },
  cap(id) { return Math.max(60, this.rate(id) * 90); },
  maxLvl(id) { return 25 * (G.rooms[id].tier + 1); },
  needsBt(id) { const r = G.rooms[id]; return r.lvl >= this.maxLvl(id) && r.tier < 3; },
  crystalRate() { const r = G.rooms.mine; return r.dug ? 0.012 * r.lvl * (1 + r.tier) : 0; },
  offlineCapH() { return 2 + G.rooms.tavern.tier * 2 + Math.floor(G.castle.stage / 2); },
  OFFLINE_EFF: 0.3,
  castleMax() { return 5 * (G.castle.stage + 1); },
  shrineLvl() { const t = [0, 10, 30, 60, 100, 160, 240, 340, 460, 600]; let l = 1; t.forEach((v, i) => { if (G.rooms.shrine.xp >= v) l = i + 1; }); return l; },
  summonRates() { const l = this.shrineLvl(), k = (l - 1) / 9, a = [85, 14, 1, 0, 0], b = [25, 35, 25, 12, 3]; return a.map((v, i) => Math.round((v + (b[i] - v) * k) * 10) / 10); },
  has(req) { return Object.keys(req).every(k => (G.mats[k] || 0) >= req[k]); },
  spend(req) { Object.keys(req).forEach(k => G.mats[k] -= req[k]); },
  addMat(k, n) { G.mats[k] = (G.mats[k] || 0) + n; },
  // herói
  heroCost(stat) { const l = G.hero[stat]; return Math.round({ atk: 80, hp: 70, crit: 300 }[stat] * Math.pow(stat === 'crit' ? 1.4 : 1.26, l - 1)); },
  weaponOf(key) {
    if (key && key.startsWith('c:')) { const c = G.cursed.find(x => x.id === key.slice(2)); if (c) return { type: c.type, rar: c.rar, st: 0, lv: c.lv || 1, cursed: c }; }
    const [type, rar] = (key || 'sword:common').split(':'); const w = G.weapons[key] || { st: 0 }; return { type, rar, st: w.st, lv: w.lv || 1 };
  },
  weaponMult(w) { return WEAPONS[w.type].mult * RINFO[w.rar].m * (1 + 0.15 * w.st) * (1 + 0.1 * ((w.lv || 1) - 1)); },
  WMAX: 40, MMAX: 40,
  weaponUpCost(w) { return Math.round(150 * Math.pow(1.27, (w.lv || 1) - 1) * (1 + ri(w.rar) * 0.5)); },
  weaponUp(key) { if (key.startsWith('c:')) { const c = G.cursed.find(x => x.id === key.slice(2)); if (c) c.lv = (c.lv || 1) + 1; } else G.weapons[key].lv = (G.weapons[key].lv || 1) + 1; },
  mercUpCost(m) { return Math.round(120 * Math.pow(1.27, m.lv - 1) * (1 + ri(m.rar) * 0.5)); },
  collection() { return Object.keys(G.weapons).length; },
  heroStats() {
    const h = G.hero, w = this.weaponOf(G.equip), W = WEAPONS[w.type], f = G.rooms.forge;
    let atk = (12 + 4 * h.atk) * (1 + 0.01 * this.collection()) * (1 + (f.dug ? 0.005 * f.lvl + 0.05 * f.tier : 0));
    let hp = 150 + 30 * h.hp, crit = Math.min(0.6, 0.04 + 0.01 * h.crit + W.crit);
    if (w.cursed) { atk *= 1 + (w.cursed.atk || 0); hp *= 1 + (w.cursed.hp || 0); crit += w.cursed.crit || 0; }
    if (G.buffs.some(b => b.id === 'fury' && b.runs > 0)) atk *= 1.3;
    if (G.pacts.some(p => p.id === 'blood' && p.until > Date.now())) { atk *= 1.25; hp *= 0.85; }
    const wm = this.weaponMult(w); const m = this.mercOf(G.merc);
    return { atk: Math.round(atk), hp: Math.round(hp), crit, wm, dmg: Math.round(atk * wm), w, W, m };
  },
  mercOf(key) { const [type, rar] = (key || 'archer:common').split(':'); const x = G.mercs[key] || { st: 0 }; return { type, rar, st: x.st, lv: x.lv || 1, M: MERCS[type] }; },
  mercDmg(m) { return Math.max(1, Math.round((4 + 2 * (m.lv - 1)) * m.M.mult * RINFO[m.rar].m * (1 + 0.15 * m.st))); },
  power() { const s = this.heroStats(); const W = s.W; const dps = s.dmg * (1 + s.crit) * (26 / W.cd) * (W.cleave ? 1.3 : 1) * (W.aoe ? 1.3 : 1); return Math.round(dps * 2.1 + s.hp * 0.12 + this.mercDmg(s.m) * 1.4 * (60 / s.m.M.cd)); },
  // invocação
  rollRar(rates) { let r = Math.random() * 100; for (let i = 0; i < 5; i++) { if (r < rates[i]) return RARS[i]; r -= rates[i]; } return 'common'; },
  rollWeapon(r) { const pool = Object.keys(WCAT).filter(k => k.endsWith(':' + r)); return pool[Math.floor(Math.random() * pool.length)]; },
  // converte armas antigas (mesmo tipo em várias raridades) para o catálogo, somando as cópias como estrelas
  migrateWeapons() {
    let ch = 0;
    for (const k of Object.keys(G.weapons)) {
      if (WCAT[k]) continue; const r = k.split(':')[1] || 'common', pool = Object.keys(WCAT).filter(x => x.endsWith(':' + r));
      const t = pool.find(x => !G.weapons[x]) || pool[0], o = G.weapons[k], d = G.weapons[t];
      if (d) { d.n += o.n; d.lv = Math.max(d.lv || 1, o.lv || 1); d.st = Math.min(5, Math.floor((d.n - 1) / 2)); } else G.weapons[t] = { n: o.n, st: Math.min(5, Math.floor((o.n - 1) / 2)), lv: o.lv || 1 };
      delete G.weapons[k]; if (G.equip === k) G.equip = t; ch++;
    }
    if (!Object.keys(G.weapons).length) G.weapons['sword:common'] = { n: 1, st: 0 };
    return ch;
  },
  addWeapon(key) { const w = G.weapons[key]; if (w) { w.n++; w.st = Math.min(5, Math.floor((w.n - 1) / 2)); return false; } G.weapons[key] = { n: 1, st: 0 }; return true; },
  addMerc(key) { const w = G.mercs[key]; if (w) { w.n++; w.st = Math.min(5, Math.floor((w.n - 1) / 2)); return false; } G.mercs[key] = { n: 1, st: 0 }; return true; },
  // drops
  dropMat(floor, rar) {
    let i = ri(rar);
    for (; i >= 0; i--) { const r = RARS[i]; let c = Object.keys(MATS).filter(k => MATS[k].r === r && MATS[k].f === floor.tier); if (!c.length) c = Object.keys(MATS).filter(k => MATS[k].r === r && MATS[k].f <= floor.tier); if (c.length) return { k: c[Math.floor(Math.random() * c.length)], r }; }
    return { k: floor.mats[0], r: MATS[floor.mats[0]].r };
  },
  qtyFor(r) { return { common: 3, rare: 2, epic: 1, legend: 1, mythic: 1 }[r]; }
};

// ---------- formatação ----------
const fmt = n => { n = Math.floor(n); return n < 1000 ? String(n) : n < 1e6 ? (n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'K' : n < 1e9 ? (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + 'M' : (n / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + 'B'; };
const dur = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(x).padStart(2, '0')}s`; };
