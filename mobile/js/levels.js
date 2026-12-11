// =====================================================================
// TELA 2 (hub) — A DESCIDA: a entrada da dungeon (uma caveira esculpida
// na encosta) e uma escadaria sinuosa de 100 patamares que atravessa os
// 10 biomas. Só fica aceso até o andar liberado; o resto é breu.
// =====================================================================
'use strict';

// caveira da entrada: pixel art editada à mão (96x112), desenhada exatamente como está, por cima da luz
const SKULL_ENTRY = spr({ A: '#090612', B: '#794d65', C: '#a47e6d', D: '#c5b698', E: '#589256', F: '#305e34', G: '#1a3820', H: '#e3dac2', I: '#4f2e4e', J: '#6c5c36', K: '#4a3c23', L: '#2b2316', M: '#24b875', N: '#51ffd3', O: '#caffff', P: '#ffffff', Q: '#6ac28b', R: '#a9e6b8', S: '#23534a', T: '#3f8b69' }, [
  '................................................................................................',
  '.......................................AAAAAAAAAAAAAAAAAA.......................................',
  '......................................ABBCCCCCCCCCCCCCCCCA......................................',
  '..................................AAAACBBCCCCCCCCCCCCCCBCCAAAA..................................',
  '................................AABCCCCBBBCCCCCCCCCCCCCBBCCCCCAAA...............................',
  '.............................AAABBBCCCCCBBBCCCCCCCCCCCCDDCCCCEFFFAA.............................',
  '...........................AACDDDBBCCCCCCBBBBCCCCCCCCCCDDDCCCBFGFFCAA...........................',
  '.........................AACCCDDDDDCCCCCCCBBBBDDDDDCCCCDDCDDCEFFFFFECAA....AAA..................',
  '.......................AACCCCCDDDDDDCCCCCCCBBBDDDDDDCCCCDCDEEFFFGFFFEFEAA..AFFA.................',
  '......................ACCCCCCCDDDDDDDCCCCCCCCBDDDDDDHCCCCDEGFGGFFFFGFFFEFAAFAAA.................',
  '.....................ACCCCCCCCBBBBBHHCCCCHHCCCHHHHHHHHHHHHDIGCCFFGFFFFGFFFFA....................',
  '....................ACCCCCCCBBBBBBHHHHCCHHHHCCCHHHHHHHHHHHHBIBBGGGFFGFFFFGFFAA..................',
  '...................ACCCCCCCCBBBCCCHHHHHHHHHHCCCCHHCCCCCCCCCCCBBCCBGGBFFGFFFFGFAA................',
  '..................ACCCCCCCCCBBCCCHHHHHHHHHHHHHCCHHHCCCCCCCCCCCCBBBBBCGGFFGGFFFFGA...............',
  '.................ACCCCCDDCCCCCCCCHHHHHHHHHHHHHHHHHHHHHHHCCCCCCCBBBCCCBBGGIGFFGFFFAA.............',
  '................ACCCCCDDDCCCCCCHHHHHHHHHHHHHHHHHHHHHHHHHHHCCCCCCBBCCCCCIGEIGFFFFGFFA............',
  '...............ACCCCCCDDBCCCCCCHHHHCCHHHHHHHHHHHHHHHHHHHHHHCCCCCCCCCBBBBIGEFFFGFFFFA............',
  '.............AACCCCCCCBBBCCCCHHHHHHCCCHHHHHHHHHHHHHHHHHHHHHCCCCCCCCBBBBBBBBGGFFFFGFFA...........',
  '.............ACCCCCCCBBBCCCCCHHHHHHHCCCHHHHHHHHHHHHHHHHHHHHCCCCCBBBBBBCBBBCBGFFGFFGGA...........',
  '...........AACCCCCCCCBBBCCCHHHHHHHHHHCCCHHHHHHHHHHHHHHHHHHHCCCCCBBBBCCCCCBBBBGFFFGIIBA..........',
  '...........ACCCCCCCCCDDDDCHHHHHHHHHHHHCCCHHHHHHHHHHHHHHHHHCCCCCCCCCCCCCCCCBBBGGGGBCBBA..........',
  '..........ACCCCCCCDDDDDDDDHHHHHHHHHHHHHCCHHHHHHHHHHHHHHHHCCCCCCCCCCCCCCCCCCBBBGFBCCCBBA.........',
  '..........ACCCCCCCDDDDBDDDHHHHHHHHHHHHCCBHHHHHHHHHHHHHHHHCCCCCCCCCCCCCCCCCCBBCBFGCCCBBA.........',
  '.........ACCCCCCCDDDBBBDDDHHHHHHHHHHCCBBBHHHHHHHHHHHHHHHHHCCCCCCCCCCCCCCCCCBBCCGFCCBBBBA........',
  '.........ACCCCCCDDDDBBBDDDHHHHHHHHHHCBBBBCCHHHHHHHHHHHHHHHCCCCCCCCCCCBCCCCCCCCGFEFEBBBBA........',
  '........ACCCCCCCDDDBBCCDDDHHHHHHHHHCBBBBCCCCHHHHHHHHHHHHHHHCCCCCCCCCBBBCCCCCCCFFGFFBBBBBA.......',
  '........ACCCCCCDDDDCCCCDDDHHHHHHHCCCBBBCCCCHHHHHHHHHHHHHHHHCCCCCCCCBBBCCCCCCCFFBBGGBBBBBA.......',
  '.......ACCCCCCDDDDDCCCCDDDHHHHCCCCCBBHHHHHHHHHHHHHHHHHHHHHHCCCCCCCBBBCCCCCCCFFBCCIIBBBBBA.......',
  '.......ACCCCCCCDDDDDCCDDDDHHHCCCCCCHHHHHHHHHHHHHHHHHHHHHHHCCCCCCCCBBCCCCCCCCFGCCCBBBBBBBA.......',
  '.......ACCCCCCCDDDDDDDDDDDHHCCCHHHHHHCCHHHHHHHHHHHHHHHHHHHCCCCCCCCCCCCCCCDDFGBCCBBBBCCBBA.......',
  '......ABCCCCCCCCDDDDDDDDDDCCCCHHHHHHHCCHHHHHHHHHHHHHHHHHHCCCCCCCCCCCCCCCEFEGFCCCBBBBCCBBBA......',
  '......ABBCCCCCCCCDDDDDDDCCCCCHHHHHHHHHHHHHHHHHCCCHHHHHBBBCCCCCCCCCCCCCCEFGGBFGCCCCBBCCBBBA......',
  '.....AEFEBCCCCCDDCDDDDCCCJJBHHHHHHHHHHHHHHHHHCCCCCCHCCBBBCCCCCCCCCCCCCCBGGCCBFFCCCBBCCBBBBA.....',
  '....AFFFFEFCCCCDDCCDDDCJKIBHHHHHHHHHHHHHHHHHCCCCBBCCCBBBHHCCCCCCCCCCCCCCBIBCCBGFBBCCCCBBBBA.....',
  '....AFFGFFFFCCDDDJJKKKJIBCHHHHHHHHHHHHHHHHHHCCCCBBCCCBBHHHHCCCCCCCCCCCCCCBBCCCBFGBCCCBBBBBA.....',
  '....AGFFFFGBCCJKKKKLBBBCDHHHHHHHHHHHHHHHHHHHHCCCBBBCCCCHHHHCCCCCCCCCCCCCCCCCCCCBFFBBBBBBBBA.....',
  '..AAJKGGGGICJKKKLKKLBCCDDDHHHHHHHHHHHHHHHHHHHHCCBBBCCCCCHHCCCCCCCCCCCCCCCCCCCCCCBGFBBBBBBBA.....',
  '..AKKLJKKKJKJLKKLLLICCDDDHHHHHHHHHHHHHHHHHHHHHHHBBBBCCCCCCCCCCCCCCCCCBBBBBBCCCCCCBFGBBBBBBA.....',
  '..ALKKLKKKLKKKLLIBBCCDDDCCHHHHHHHHHHHHHHHHHHHHHHBBBCCBCCCCCCCCCCCCCBBBBBBBBBCCCCCCBFFCCBBBA.....',
  '...ALLLLLLLLKKICDDDDDDDCCCHHHHHHHHHHHCCCCCHHHHCCCCCBBBBBCCCCCCCCCCBBBBCCCBBBBCCCCCBBBFFCBBA.....',
  '...AEFEFEFILLLKCDDDDDDDDCCHHHHHHHHHHHCCCCCCHHHCCCCCCBBBBBBCCCCCCCCBBCCCCCCCBBCCCCBBBBBGFBBA.....',
  '...AFFFFGGFBBBBJKCDDDDDDDHHHHHHHHHHHHHCCCCCCCHHCCCCCCCBBBBBCCCCCCCCCCCCCCCCCCCCCBBBBBBBIGFBAA...',
  '...AGGGGGBBCCCCCCJLCDDDDDDHJJDHHHHHHHHHHHHCCCCHHCCCCCCCCBBBCCCCCCCCCCCCCCCCCCCCCBBCCCBBBEFEFA...',
  '...ABBBBBCCCCCCCDCCJKKJLJKKCDHHHHHHHHHHHHHCCCHHHHHCCCCCCCBBBCCCCCCCCCCCCCCCCCCCCBBCCBBBBGGFFA...',
  '...ACCCCCCBBCCCCCDDCCCCCCCDHHHHHHHHHHHHCCCHHHHHHHHHHHHCCCCBBBBCCCCCCCCCCCDDCCCCBBBCCBBCCIGGGA...',
  '...ACCCCCCBBBCCCDDDDDDDDDDHHHHHHHHHHHCCCCHHHHHHHHHHHHHHCCCCBBBBCCCCCCCCCDDDCCCBBBBCCBBCCCIIIA...',
  '...ACCCCCCCBBBIIIDDDDDDDDDHHCCCCCCCCCCCCCCHHHCCCCCHHHHCCCCCBBBBBBCCCCCCDDCCCCCBBIIBBBBCCCBBBA...',
  '...ACCCCCCCCBBIIIDDDDDDDDDCCCCCCCCCCCCCCCCCHHCCCCCHHHHCCCCCBBBBBBBCCCCCDCCCCBBBBIIBBBCCCBBBBA...',
  '...ACBBCCCCCBBIIIDCCCDDDDCCCCCCCBBBIICCCCCCCCCCHHHHHHCCCCCCIIIIBBBCCCCCCCCDBBBBBIIBBCCBBBBBBA...',
  '...ACCBCCCCCBBIIIDCCCCCDCCCCCCCCCBBIIIBBCCCCCCHHHHHHCCCCCCCIIIIIBCCCCCCCCDDDBBBBIIBBCCCBBBBBA...',
  '....ACCCCCCCBBIICCDDDDDCCCCCDDCCCBBBIIIBBCCCCCHHHHHCCCCCCBBBBBCCCCCCCCCCDDDDDCCCIIBBBCCCCIIBA...',
  '.....ACCCCCCBIIICCDDDDCCCCCCDDCCCCBBIIIBBCCCCCHHHHHCCCCCCBBBBBCCCCCCCCCDDDDDDCCCIIIBBBCCCIIBA...',
  '.....ACCCCCCIIICCCCAAAAAAAAAAAAAAAABBCCCCCCCCCIIIICCCCCCCCCBBAAAAAAAAAAAAAAAACCCCIIIBBBBBBBA....',
  '.....ACCCCCIIICCBBAAAAAAAAAAAAAAAAABBCCCCCCBBBIIIIBBBCCCCCCBBAAAAAAAAAAAAAAAAABBCIIIIBBBBBA.....',
  '.....ABBBBICIICBBBAAAAAAAAAAAAAAAAAABBCCCCBBBBCCCCBBBBCCCCBBAAAAAAAAAAAAAAAAAABBBBIIIIBBBBA.....',
  '.....ABBBBICICCBAAAAAAAAAAAAAAAAAAAAABBCCBBBBCCCCCCBBBBCCBBAAAAAAAAAAAAAAAAAAAAABBBBIIBBBBA.....',
  '.....ABBBBIICCAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBCDCCCCBBBBBBBAAAAAAAAAAAAAAAAAAAAAAAACCIIBBBBA.....',
  '.....ABBBBIICCAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBDDDCCCCBBBBBAAAAAAAAAAAAAAAAAAAAAAAAACCIIBBBBA.....',
  '.....ABBBBIICCAAAAAAAAAAAAAAAAAAAAAAAAAABBBBDDDDCCCCCBBAAAAAAAAAAAAAAAAAAAAAAAAAAACCIIBBBBA.....',
  '.....ABBBIIICCAAAAAAAAAAAMNNNMAAAAAAAAAAABBBDDDDCCCCCIIAAAAAAAAAAAMNNNMAAAAAAAAAAACCIIIBBBA.....',
  '.....ABBIIIICCAAAAAAAAAAMOPPPOMAAAAAAAAAABBBDDDDCCCCCIIAAAAAAAAAAMOPPPOMAAAAAAAAAACCIIIIBBA.....',
  '.....AIIIIIIDDAAAAAAAAAANOAAAONAAAAAAAAAABBBDDDDBCCCCIIAAAAAAAAAANOAAAONAAAAAAAAAACCIIIIIIA.....',
  '.....AIIIIIIDDAAAAAAAAAANOAAAONAAAAAAAAAABBBDDDDBBCCCIIAAAAAAAAAANOAAAONAAAAAAAAAACCIIIIIIA.....',
  '.....AIIIIIBDDAAAAAAAAAANOAAAONAAAAAAAAAABBBDDDDBBCCCBBAAAAAAAAAANOAAAONAAAAAAAAAACCBIIIIIA.....',
  '.....AIIIIBBDDAAAAAAAAAAMOOOOOMAAAAAAAAAABBDDDDDBBCCCCBAAAAAAAAAAMOOOOOMAAAAAAAAAACCBBIIIIA.....',
  '......AIICCCDDAAAAAAAAAAAMNNNMAAAAAAAAAAACCCDDDDDDDCCCCAAAAAAAAAAAMNNNMAAAAAAAAAAACCBBBIIA......',
  '......AIICCCDDAAAAAAAAAAAAAAAAAAAAAAAAAAACCCDDDDDDDCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAACCBBBIIA......',
  '.......ACCCCDDDAAAAAAAAAAAAAAAAAAAAAAAAAACCDDDDDDDDCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAACCBBBBA.......',
  '.......ACCCCDDDDAAAAAAAAAAAAAAAAAAAAAAABBCCDDDAAAADDDCCAAAAAAAAAAAAAAAAAAAAAAAAABBCCBBBBA.......',
  '.......ACCCCHHDDAAAAAAAAAAAAAAAAAAAAAABBCCDDDAAAAAADDDDAAAAAAAAAAAAAAAAAAAAAAAAADDCCBBBBA.......',
  '......ACCCCHHHHDDAAAAAAAAAAAAAAAAAAAABBCCCDDDAAAAAADDDDBBAAAAAAAAAAAAAAAAAAAAAAADDCCCBBBBA......',
  '.....ACCCCCHHDHHHCCAAAAAAAAAAAAAAAACCDDCCDDDAAAAAAAADDDCCCCABAAAAAAAAAAAAAAAACCHHHCCCCCBBBA.....',
  '.....ACCCCHHDDHHHHCBBAAAAAAAAAAAABBCDDDCCDDDAAAAAAAAADDCCCCCBBCAAAAAAAAAAAACCCHHHHCCCCCCBBA.....',
  '.....ACCCCHHDDDHHHHHHHHHHHHACCDDDDDDDDDDDDDAAAAAAAAAABBCCCCCCCCCCCCCCCCCCCCCCCHHHCCCCCQQQQA.....',
  '.....ACCRRHJCDDDHHHHHHHHHHHCCCDDDDDDDDDDDDDAAAAAAAAAABBCCCCCCCCCCCCCCCCCCCCCCHHHCCCCRRQQQJA.....',
  '.....ARRRRJBDDDDHHHHHHHHHHCCCCDDDDDDDDDDDDAAAAAAAAAAAABCCCCCCCCCCCCCCCCCCCCCCHHHCCRRRJJLJSA.....',
  '.....ARRQJBDDDDDDBBBBBBCCCCCBBBBBBBCDDDDDAAAAAAAAAAAAAADDBBBCCCCCBBBBBBBBBBBBBBBRRRRJKKKLTA.....',
  '.....AQQJSDDDDDDDBBBBBCCCCCCBBBBBBBCCCDDDAAAAAAAAAAAAAADDBBBBBCBBBBBBBBBBBBBBBBBRRJKKLKLLTA.....',
  '......AQKSDDDDDDDCCCCCCCCCCCCBBBBBCCCCCDDAAAAAAAAAAAAAADDBBBBBBBBBBBBCCCCCCCCCCRRJLKKKLSTA......',
  '......AQKKJSDDDDDCCCCCCCCCCCCCCCBCCCCCCDDAAAAAAAAAAAAAADDBBBBBBBBBBCCCCCCCCCCCRJKKKLLLSTTA......',
  '.......ALKKSQQQRRRRRRRRQQQDDCCCCCCCCCDDDDAAAAAAAAAAAAAADDCCBBBBBBCCCCDDRRRRRRRJKLKKLSSTTA.......',
  '........ALKSTQQQRRRRRRRQQQDDDCCCCCCCDDDDDAAAAAAAAAAAAAADDCCCBBBBCCCCCDDRRRRRRRKKKLLSTTTA........',
  '........AKLKSTQQQQQQJKJBCCCDDDCCCCCCDDDDDDAAAAAAAAAAAADDDCCCCBBBCCCRQQQQQQQQJKLLLSSTTTA.........',
  '........AKKLJSQQQJJLSBBCCCCCDDDCCCDDDDDDDDDAAAAAAAAAADDDCCCCCBBBCCRRQQQQQQQJEEFETQTTTA..........',
  '.........AKKLSJKJSIIIIIIICCCCDDDDDDDDDDDCDDDAAAAAAAADDDDCCCBBBBBRRRQQQQIIIEFFGFFEQQAA...........',
  '..........AKKJATTIIIIIIITTICCCDDDDDDDDDCCCDDDABBBBADDDCCCBBBBBBBRRQQQIIIIIFGFFGGTAA.............',
  '..........AKKKJAAIIIIITTIIIICCCDDDDDDDDCCCDDDDBBBBDDDDCCCBBBBBCCTTIIIIIITEFFGGIAA...............',
  '...........AEEFA.AIIITTTTIIIICCCCDDDDDDDCCCCDDDBBDDDCCCCCCBBBBCCTIIIIITTEFFGIIA.................',
  '...........AFFGFA.AIIIITTTIIIIIICDDDDDDDDCCCCCDDDDDCCCCCCCBBBBBBIIIIIITTFFGIIA..................',
  '............AAGKKA.AIIITTTQIIIIICCDDDDDDDDCCCCCDDDDCCCCCCCCBBBBBIIIIITTEGGGIA...................',
  '..............AKKKA.AITTTTQQIIICCCCDDDDDDDDCCCCCDDCCCCCCCCCBBBBBIIIITTTEEFIA....................',
  '...............AKKKAKSTTTTCCDDCCCCDDDDDCCDDDDCCCBBCCCCCCCCDBBBBBDDCCCTTFFGTA....................',
  '................AEEFLKSTTCCCDDDDCDDDDDDCCCDDDDCCBBCCCCCCCDDBBBBBCCCCCCTGFFA.....................',
  '.................AAGKLJTQQCCDDDDDDDDDDDCCCDDDDCCBBCCCCCCCDDBBBBBCCRRCCCFFFA.....................',
  '...................AKKLTQQIBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBIQFGFA.....................',
  '....................AAASTTIBBBBBIICCCCCCCCCCCCCCCCCCCCCCCCCCCIIIBBBBBITFFFA.....................',
  '.......................ATAIIIBBBCCCCCIICCCIIIICCCIIIICCCIICCCCCCBBBIITEFFA......................',
  '........................AAIIIIIICCIIICCIIICCCCIIICCCCIIICCIIICCCIIIIIIFGFA......................',
  '.........................AQQDDAIDDDADDDDADDBDDDADDDDDDADDDDADDDDIADDQQFFFA......................',
  '.........................ARRDDARHDDAHHDDAHHBDDDAHHHDDDAHHDDAHHBDRAHHRRGFGA......................',
  '.........................ARRDDARHDDAHHDDAHHBDDDAHHHDDDAHHDDAHHBDRAHHRRAFFA......................',
  '.........................AQQDBAQHDBAHHDBAHHBDDBAHHHDDBAHHDBAHHBDQAHHQQAAA.......................',
  '.........................AQQDBAQHDBAAHDBAHHHDDBAHHHDDBAHHDBAHHBDQAHHQQA.........................',
  '.........................ACCDBACHDBAAADBAHHHDDBAHHHCDBAHHDBAHHHDCAHHCCA.........................',
  '.........................ACCDBACDDBA.ADBADDDDDBADDDCDBADDDBADDDDCADDCCA.........................',
  '..........................ACCBACDCBA..ABADDDCCBADDDCCBADDCBADDDCCACCCA..........................',
  '...........................AAAACDCBA...AADDDCCBADDDCCBADDCBADDDCCAAAA...........................',
  '...............................ADCA......ADDCCBAADDCCBAACCAAADDCA...............................',
  '................................AA.......ACCCCAA.ADCCAA.AA...ADA................................',
  '................................AA........AAAA.A.ACCA.........A.................................',
  '..................................................AA............................................',
  '................................................................................................'
]);
const Levels = (() => {
  const W = 240, TOP = 260, SPN = 40, HDR = 44, BAND = SPN * 10, BS = BAND + HDR, N = 100, H = TOP + 10 * BS + 70, GY = 118;
  const BW = { moss: R.stoneG, mine: R.rock, fungus: R.fungS, ice: R.iceS, sunken: R.sunkS, lava: R.basalt, blood: R.bloodS, clock: R.brass, void: R.voidS, eclipse: R.eclS };
  const BTL = { moss: LC.fire, mine: LC.fire, fungus: LC.green, ice: LC.cyan, sunken: LC.cyan, lava: LC.fire, blood: [1, 0.42, 0.3], clock: LC.cyan, void: LC.violet, eclipse: LC.gold };
  const BFL = { moss: R.fire, mine: R.fire, fungus: R.cursed, ice: R.crystal, sunken: R.crystal, lava: R.fire, blood: R.fire, clock: R.crystal, void: R.magic, eclipse: R.gold };
  const EMC = { lava: [1.4, 0.6, 0.2], fungus: [0.6, 1.3, 0.3], eclipse: [1.2, 0.95, 0.4], void: [0.9, 0.6, 1.4], ice: [0.5, 1.1, 1.3], mine: [0.5, 1.1, 1.3], sunken: [0.4, 1.2, 1.1], clock: [0.5, 1.1, 1.3], blood: [1.3, 0.3, 0.25], moss: [0.5, 1.2, 0.5] };
  const PX = y => y < TOP ? 120 : 120 + (52 + 10 * Math.sin(y / 470)) * Math.sin((y - TOP) * Math.PI * 2 / (SPN * 4.6));
  const nodes = [];
  for (let i = 0; i < N; i++) { const y = TOP + Math.floor(i / 10) * BS + HDR + (i % 10) * SPN + SPN / 2, x = Math.round(PX(y)); nodes.push({ x, y, side: x < 120 ? -1 : 1, boss: (i + 1) % 10 === 0, b: FLOORS[i].biome }); }
  nodes.forEach(n => { n.tx = n.x + n.side * (n.boss ? 23 : 17); n.ty = n.y - 3; if (n.side === 0) n.side = 1; });
  let bg = null, emI = null, emC = null, tick = 0, sel = 1;
  const motes = [];

  // ---------- a caveira da entrada: relevo esculpido (mapa de altura + luz) ----------
  function drawSkull(S, E, ground) {
    // formato de caveira "de adesivo": cúpula, lados retos, órbitas grandes, maçãs marcadas, maxila estreita e dentes
    const cx = 120, X0 = 52, Y0 = 72, SW = 136, SH = 146, mat = new Uint8Array(SW * SH);
    const TOPY = 80, HH = 112, HW = 44, BOT = TOPY + HH;
    const at = (x, y) => (x < 0 || y < 0 || x >= SW || y >= SH) ? -1 : y * SW + x;
    const mAt = (x, y) => { const k = at(x - X0, y - Y0); return k < 0 ? 0 : mat[k]; };
    const setM = (x, y, m) => { const k = at(x - X0, y - Y0); if (k >= 0) mat[k] = m; };
    const PROF = [[0, 0.40], [0.04, 0.62], [0.09, 0.80], [0.16, 0.90], [0.25, 0.97], [0.36, 1], [0.56, 1], [0.70, 0.98], [0.76, 0.92], [0.80, 0.74], [0.83, 0.64], [0.90, 0.58], [1, 0.52]];
    const hwAt = v => { for (let q = 1; q < PROF.length; q++) if (v <= PROF[q][0]) { const [v0, w0] = PROF[q - 1], [v1, w1] = PROF[q]; return w0 + (w1 - w0) * (v - v0) / (v1 - v0); } return PROF[PROF.length - 1][1]; };
    const SKP = ['#160c1a', '#33203d', '#55365a', '#7d5161', '#a37066', '#bf9d82', '#d6c3a0', '#ece0c2'].map(hex), OUTL = hex('#0a0610');
    const tone = v => SKP[clamp(Math.round(v * 7), 0, 7)];
    // órbitas: retângulos arredondados, mais baixos do lado do nariz (cara fechada)
    const EY = TOPY + Math.round(HH * 0.585), EXo = 20, ERX = 14, ERY = 12.5;
    const sockQ = (x, y, sd) => { const ex = cx + sd * EXo, inner = (ex - x) * sd, ey = EY + inner * 0.16 - 1, dx = Math.abs(x - ex) / ERX, dy = Math.abs(y - ey) / ERY; return Math.pow(dx, 2.6) + Math.pow(dy, 2.6) + (fbm(x / 3, y / 3, 15 + sd) - 0.5) * 0.35; };
    const NY0 = TOPY + Math.round(HH * 0.645), NY1 = TOPY + Math.round(HH * 0.835);
    const noseHalf = y => { const k = (y - NY0) / (NY1 - NY0); if (k < 0 || k > 1) return -1; return k < 0.78 ? 1 + k * 9 : 8 - (k - 0.78) * 30; };
    const TY0 = TOPY + Math.round(HH * 0.905);
    const TEETH = [], toothAt = {};
    { let x = cx - 30, i = 0; while (x < cx + 30) { const r = k => hash(i, k, 77), w = 3 + Math.floor(r(1) * 4), gap = r(2) < 0.3 ? 2 : 1;
      const t = { x0: x, w, top: TY0 + 1 + (r(3) < 0.35 ? 1 : 0), bot: BOT - 2 + Math.round((r(4) - 0.35) * 6), miss: r(5) < 0.1, chip: r(6) < 0.3 ? (r(7) < 0.5 ? -1 : 1) : 0, lean: r(8) < 0.3 ? (r(9) < 0.5 ? -1 : 1) : 0, sh: (r(10) - 0.5) * 0.2 };
      if (Math.abs(x - cx) < 3 && t.miss) t.miss = false;
      TEETH.push(t); for (let q = 0; q < w; q++) toothAt[x + q] = t; x += w + gap; i++; } }
    // 1) silhueta
    for (let y = TOPY; y <= BOT; y++) {
      const v = (y - TOPY) / HH;
      for (let x = cx - HW - 2; x <= cx + HW + 2; x++) {
        const sd = x < cx ? -1 : 1, hw = HW * hwAt(v) * (1 + (fbm(v * 10, sd * 3, 21) - 0.5) * 0.07) - (hash(Math.floor(v * 22), sd, 9) < 0.14 && v < 0.8 ? 1 : 0);
        if (Math.abs(x - cx + 0.5) <= hw) setM(x, y, 1);
      }
    }
    // 2) cavidades e dentes
    for (let y = TOPY; y <= BOT; y++) for (let x = cx - HW; x <= cx + HW; x++) {
      if (mAt(x, y) !== 1) continue;
      for (const sd of [-1, 1]) { const q = sockQ(x, y, sd); if (q < 1) setM(x, y, 2); }
      const nh = noseHalf(y); if (nh > 0 && Math.abs(x - cx + 0.5) < nh && !(y > NY1 - 4 && Math.abs(x - cx + 0.5) < 1)) setM(x, y, 5);
      if (y >= TY0) setM(x, y, 3);
    }
    // 3) boca/entrada abaixo dos dentes, com moldura de pedra
    const OY0 = BOT + 1, OY1 = 213, ow = y => 19 + (y - OY0) * 0.25;
    for (let y = OY0 - 1; y <= OY1 + 1; y++) for (let x = cx - 32; x <= cx + 32; x++) { const d = Math.abs(x - cx + 0.5), w = ow(y); if (d < w && y >= OY0) setM(x, y, 4); else if (d < w + 5 && !mAt(x, y)) setM(x, y, 6); }
    TEETH.forEach(t => { if (t.miss) return; for (let y = BOT + 1; y <= t.bot; y++) for (let x = t.x0; x < t.x0 + t.w; x++) if (mAt(x, y) === 4) setM(x, y, 3); });
    // dentes de baixo (pontas para cima), alguns faltando
    let tx = cx - 18; while (tx < cx + 17) { const w = 4 + Math.floor(hash(tx, 4, 41) * 2); if (hash(tx, 5, 41) > 0.18) { const t0 = 206 - Math.floor(hash(tx, 6, 41) * 3); for (let y = t0; y <= OY1; y++) for (let x = tx; x < tx + w; x++) { if (y === t0 && (x === tx || x === tx + w - 1)) continue; setM(x, y, 7); } } tx += w + 1; }
    // 4) pintura
    const L = [-0.55, -0.62, 0.56];
    for (let y = TOPY - 1; y <= OY1 + 2; y++) for (let x = cx - HW - 6; x <= cx + HW + 6; x++) {
      const m = mAt(x, y); if (!m || m === 1 || m === 2 || m === 3 || m === 5) continue;
      const near = v => mAt(x - 1, y) === v || mAt(x + 1, y) === v || mAt(x, y - 1) === v || mAt(x, y + 1) === v;
      const mot = fbm((x >> 1) / 2.4, (y >> 1) / 2.4, 41), blot = fbm(x / 9, y / 8, 43);
      if (m === 4) { const yy = y - OY0; let c = yy < 5 ? '#050407' : '#020203'; if (yy > 8) { const st = (yy - 8) % 4; if (st === 0) c = '#16202a'; else if (st === 1) c = '#0c1218'; } S.p(x, y, near(6) || near(1) ? SKP[0] : hex(c)); continue; }
      if (m === 6) { S.p(x, y, near(0) ? OUTL : rc(R.stone, 0.32 + (hash(x >> 1, y >> 1, 5) - 0.5) * 0.18 + ((y - OY0) % 5 === 0 || (x + (((y - OY0) / 5 | 0) & 1) * 3) % 6 === 0 ? -0.18 : 0), x, y)); continue; }
      if (m === 2 || m === 5) { S.p(x, y, near(1) || near(3) ? SKP[1] : hex('#05030a')); continue; }
      if (near(0)) { S.p(x, y, OUTL); continue; }
      if (m === 7) { const tx2 = x - cx; S.p(x, y, near(4) && y > 208 ? SKP[2] : tone(0.62 + (mot - 0.5) * 0.3 - (y > 210 ? 0.15 : 0) - (hash(tx2 >> 2, 1, 3) - 0.5) * 0.1)); continue; }
      const v = (y - TOPY) / HH, hw = HW * hwAt(Math.min(1, v)), uu = (x - cx + 0.5) / hw, dome = Math.sqrt(Math.max(0, 1 - uu * uu));
      if (m === 3) {
        // fileira de dentes: colunas com vão escuro, ponta arredondada
        const tt = toothAt[x];
        if (y === TY0 || (tt && y < tt.top)) { S.p(x, y, SKP[y === TY0 ? 2 : 1]); continue; }
        if (!tt || tt.miss) { S.p(x, y, y > BOT - 3 ? hex('#05030a') : SKP[y > TY0 + 3 ? 0 : 1]); continue; }
        const half = tt.w / 2, lx = x - tt.x0, rel = lx - (tt.lean ? Math.round((y - tt.top) / 5) * tt.lean : 0);
        let bot = tt.bot; if (tt.chip && (tt.chip < 0 ? lx < half : lx >= half)) bot -= 2 + (lx === (tt.chip < 0 ? 0 : tt.w - 1) ? 1 : 0);
        if (y > bot || rel < 0 || rel >= tt.w) { S.p(x, y, y > BOT ? hex('#05030a') : SKP[0]); continue; }
        if (y === bot && (lx === 0 || lx === tt.w - 1) && tt.w > 3) { S.p(x, y, SKP[1]); continue; }
        const edge = rel === 0 ? 0.13 : rel === tt.w - 1 ? -0.17 : 0;
        S.p(x, y, tone(0.56 + tt.sh + dome * 0.18 + edge - (y - tt.top) * 0.018 - (y > BOT ? 0.08 : 0) + (mot - 0.5) * 0.22)); continue;
      }
      let t = 0.36 + dome * 0.36 - uu * 0.12 - v * 0.08;
      if (v < 0.34 && uu > -0.7 && uu < 0.35) t += 0.1 * (1 - v / 0.34);
      if (uu * uu > 0.72) t -= 0.25 * (uu * uu - 0.72) / 0.28;
      if (v > 0.30 && v < 0.52 && Math.abs(uu) > 0.68) t -= 0.12;
      // sombra ao redor das órbitas, arcada da sobrancelha
      for (const sd of [-1, 1]) { const q = sockQ(x, y, sd); if (q < 2.3) { const above = y < EY - ERY + 2; t -= (above ? 0.08 : 0.26) * (2.3 - q) / 1.3; if (above && q > 1.6) t += 0.14; } }
      // maçãs do rosto (luz) e o vão escuro embaixo delas
      if (v > 0.70 && v < 0.775 && Math.abs(uu) > 0.42 && Math.abs(uu) < 0.92) t += 0.14;
      if (v >= 0.775 && v < 0.84 && Math.abs(uu) > 0.5) t -= 0.22;
      // nariz e maxila
      { const nh = noseHalf(y); if (nh > 0 && Math.abs(x - cx + 0.5) < nh + 3) t -= 0.12; }
      if (v > 0.84 && v < 0.905) { t = 0.44 + dome * 0.22 - uu * 0.08; if (Math.abs(x - cx + 0.5) < 1) t -= 0.18; }
      t = t * 0.95 + 0.2 + (mot - 0.5) * 0.5 - (blot > 0.6 ? (blot - 0.6) * 1.7 : 0);
      S.p(x, y, tone(t));
    }
    // musgo escorrendo e raízes abraçando o crânio
    // (sem musgo escorrendo: o osso fica limpo, como na referência)
    const root = (x, y, a, len, w, sd) => { for (let k = 0; k < len; k++) { for (let q = 0; q < w; q++) { S.p(x + q * 0.7, y + q * 0.7, rc(R.wood, 0.22 + (w - q) * 0.12, x | 0, y | 0)); } S.p(x - 1, y + w, OUTC); x += Math.cos(a); y += Math.sin(a); a += (hash(k, len, sd) - 0.5) * 0.45; if (k % 12 === 11 && w > 1) root(x, y, a + (hash(k, 3, sd) < 0.5 ? 0.8 : -0.8), len * 0.45, w - 1, sd + 1); } };
    root(62, 208, -1.1, 30, 3, 61); root(180, 208, -2.0, 28, 3, 71);
    // entulho e lápides na base
    for (let n = 0; n < 18; n++) { const x = 58 + hash(n, 1, 90) * 124, y = 204 + hash(n, 2, 90) * 12, rx = 2 + hash(n, 3, 90) * 4; if (Math.abs(x - cx) < 26 && y < 214) continue; S.ellipse(x, y, rx * 1.2, rx * 0.8, (i, j, dx, dy) => rc(hash(n, 4, 90) < 0.3 ? R.bone : R.stone, 0.55 - dx * 0.2 - dy * 0.3, i, j)); }
    // braseiros de pedra empilhada
    [[cx - 58, 198], [cx + 58, 198]].forEach(([bx, by], n) => {
      for (let b = 0; b < 3; b++) { const w = 12 - b * 2 + Math.floor(hash(b, n, 3) * 2), h = 5, y0 = by - (b + 1) * 5, x0 = bx - (w >> 1) + Math.round((hash(b, n, 4) - 0.5) * 2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue; S.p(x0 + i, y0 + j, j === h - 1 || i === w - 1 ? rc(R.stone, 0.18, i, j) : rc(R.stone, 0.62 - i / w * 0.3 + (j === 0 ? 0.18 : 0) + (hash(x0 + i, y0 + j, 5) - 0.5) * 0.12, x0 + i, y0 + j)); } }
      S.ellipse(bx, by - 17, 8, 3.5, (i, j, dx, dy) => rc(R.metal, 0.55 - dy * 0.3 - dx * 0.2, i, j)); S.ellipse(bx, by - 18, 6, 1.6, hex('#1a2a20'));
      for (let k = -1; k <= 1; k += 2) S.p(bx + k * 8, by - 19, rc(R.metal, 0.7, k, 0));
    });
  }
  const OUTC = hex('#0b0807');

  function build() {
    const S = new Surf(W, H), em = [], rnd = (() => { let a = 7; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
    const E = (x, y, b) => { x |= 0; y |= 0; if (x >= 0 && x < W && y >= 0 && y < H) em.push(y * W + x, b); };
    const BI = BIOMES.map(b => b.id), bix = id => BI.indexOf(id);
    const arc = new Float32Array(H), dX = new Float32Array(H);
    for (let y = 0; y < H; y++) { dX[y] = PX(y + 0.5) - PX(y - 0.5); arc[y] = (y ? arc[y - 1] : 0) + Math.sqrt(1 + dX[y] * dX[y]); }
    const ground = x => GY + Math.round(fbm(x / 40, 1, 3) * 8 - 4);
    const ridge = x => 84 + Math.round(fbm(x / 34, 2, 5) * 26);
    const soilEnd = x => TOP - 22 + Math.round(fbm(x / 16, 3, 2) * 14);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const gy = ground(x);
      // ---- céu, montanhas, chão ----
      if (y < gy) {
        if (y > ridge(x)) { const t = 0.12 + (y - ridge(x)) * 0.004 + (hash(x >> 2, y >> 2, 4) - 0.5) * 0.04; S.p(x, y, rc(R.voidS, t, x, y)); continue; }
        const k = y / gy; let c = [lerp(8, 44, k), lerp(10, 34, k), lerp(28, 70, k)];
        if (hash(x, y, 9) < 0.006 && y < 80) c = hash(x, y, 2) < 0.5 ? [230, 230, 255] : [150, 160, 220];
        S.p(x, y, c.map(Math.round)); continue;
      }
      const dx = x - PX(y), sl = dX[y], nrm = Math.sqrt(1 + sl * sl), perp = Math.abs(dx) / nrm, s = arc[y] + dx * sl / nrm;
      const se = soilEnd(x), inSoil = y < se;
      const bi = inSoil ? 0 : clamp(Math.floor((y - TOP + 6 + (fbm(x / 18, y / 14, 4) - 0.5) * 26) / BS), 0, 9), B = BI[bi], wall = inSoil ? R.earth : BW[B];
      const tw = 22 + fbm(x / 9, y / 9, 6) * 10;
      if (y >= gy + 60 || y >= TOP - 60) {
        if (perp < 8 && y > gy + 50) {
          const loc = ((s % 6) + 6) % 6; let t = 0.6 + (hash(Math.floor(s / 6), 1, 5) - 0.5) * 0.12;
          if (loc < 1) t += 0.22; else if (loc >= 5) t -= 0.32; t -= perp / 8 * 0.14; if (perp > 6.5) t -= 0.18; if (hash(x, y, 3) < 0.04) t -= 0.12;
          S.p(x, y, rc(inSoil ? R.stone : BW[B], t, x, y)); continue;
        }
        if (perp < 10 && y > gy + 50) { S.p(x, y, rc(wall, 0.1, x, y)); continue; }
        if (perp < tw && y > gy + 40) {
          let t = 0.3 + (fbm(x / 7, y / 5, 3) - 0.5) * 0.3 - (perp - 10) / tw * 0.12; if (hash(x, y, 7) < 0.03) t += 0.2;
          let ramp = wall;
          if (B === 'moss' && fbm(x / 9, y / 7, 12) > 0.6) { ramp = R.moss; t = 0.25 + hash(x, y) * 0.2; }
          if (B === 'fungus' && fbm(x / 9, y / 7, 12) > 0.62) { ramp = R.shroom; t = 0.18; }
          if (B === 'blood' && fbm(x / 12, y / 8, 14) > 0.66) { ramp = R.crimson; t = 0.12; }
          if (B === 'sunken' && fbm(x / 14, y / 8, 14) > 0.64) { ramp = R.crystal; t = 0.16 + (Math.sin(x * 0.7 + y) > 0.8 ? 0.25 : 0); }
          if (B === 'void' && hash(x, y, 8) < 0.04) { S.p(x, y, hex('#030206')); continue; }
          S.p(x, y, rc(ramp, t, x, y)); continue;
        }
      }
      // ---- rocha / terra ----
      let ramp = wall, t;
      if (inSoil) { t = 0.42 + (fbm(x / 6, y / 4, 8) - 0.5) * 0.4 - (y - gy) * 0.0016; if (y < gy + 2) { ramp = R.moss; t = 0.55 - (y - gy) * 0.2; } else if (hash(x >> 1, y >> 1, 5) < 0.03) { ramp = R.stone; t = 0.5; } }
      else {
        const c = fbm(x / 11, y / 8, 61 + bi), c2 = fbm(x / 11 + 0.14, y / 8 + 0.18, 61 + bi);
        t = 0.24 + (c - c2) * 5 + (c - 0.5) * 0.3 - (bi * 0.006);
        if (perp < tw + 2 && perp >= tw && y > gy + 40) t += 0.25;
        if (B === 'moss' && fbm(x / 7, y / 6, 9) > 0.64) { ramp = R.moss; t = 0.3; }
        else if (B === 'fungus' && fbm(x / 7, y / 6, 9) > 0.66) { ramp = R.shroom; t = 0.25; }
        else if (B === 'ice' && fbm(x / 7, y / 6, 9) > 0.58) { ramp = R.bone; t = 0.7 + hash(x, y) * 0.2; }
        else if (B === 'lava' && Math.abs(fbm(x / 16, y / 11, 5) - 0.5) < 0.006) { S.p(x, y, rc(R.fire, 0.45, x, y)); E(x, y, bi); continue; }
        else if (B === 'eclipse' && Math.abs(fbm(x / 14, y / 9, 5) - 0.5) < 0.01) { S.p(x, y, rc(R.gold, 0.6, x, y)); if (hash(x, y) < 0.5) E(x, y, bi); continue; }
        else if (B === 'void') { t = 0.08 + t * 0.3; if (hash(x, y, 5) < 0.008) { S.p(x, y, hex(hash(x, y, 6) < 0.6 ? '#d6aeff' : '#ffffff')); E(x, y, bi); continue; } }
        else if (B === 'clock') { const lx = x % 22, ly = y % 18; if (lx < 1 || ly < 1) t = 0.1; else { t = 0.36 + (ly < 2 ? 0.14 : 0) + (hash(x / 22 | 0, y / 18 | 0, 3) - 0.5) * 0.1; if ((lx === 3 || lx === 18) && (ly === 3 || ly === 14)) t = 0.8; } }
        else if (B === 'blood' && fbm(x / 10, y / 8, 9) > 0.66) { ramp = R.crimson; t = 0.16; }
        else if (B === 'sunken' && fbm(x / 7, y / 6, 9) > 0.65) { ramp = R.moss; t = 0.28; }
      }
      S.p(x, y, rc(ramp, t, x, y));
    }
    // ---- entrada: lua, árvores, caveira, braseiros ----
    S.ellipse(196, 34, 10, 10, (i, j, dx, dy, d) => rc(R.bone, 0.95 - d * 0.25 - (hash(i >> 1, j >> 1, 3) < 0.15 ? 0.15 : 0), i, j));
    const tree = (x0, h, dir) => { const gy = ground(x0); for (let j = 0; j < h; j++) { const w = j < h * 0.4 ? 2 : 1; for (let q = 0; q < w; q++) S.p(x0 + q + Math.round(Math.sin(j / 5) * 1.2), gy - j, rc(R.wood, 0.2 + q * 0.12, x0, j)); } const br = (x, y, a, l) => { for (let k = 0; k < l; k++) { S.p(x, y, rc(R.wood, 0.25, x | 0, y | 0)); x += Math.cos(a); y += Math.sin(a); a += (hash(k, l, x0) - 0.5) * 0.5; if (k === (l >> 1) && l > 5) br(x, y, a - 0.7 * dir, l * 0.55); } }; br(x0 + 1, gy - h * 0.6, -1.9 + dir * 0.6, 14); br(x0 + 1, gy - h * 0.8, -1.3 + dir * 0.7, 12); br(x0, gy - h, -1.6, 8); };
    tree(22, 34, 1); tree(212, 28, -1); tree(46, 16, 1);
    drawSkull(S, E, ground);
    // ---- decoração por biome ----
    const wallSpot = (bi, pad = 34) => { for (let k = 0; k < 40; k++) { const y = TOP + bi * BS + HDR + rnd() * (BAND - 24), x = 10 + rnd() * 220; if (Math.abs(x - PX(y)) > pad) return [Math.round(x), Math.round(y)]; } return [10, TOP + bi * BAND]; };
    const crystal = (cx2, by, n, sd, ramp, bi) => { for (let k = 0; k < n; k++) { const h = 6 + hash(k, sd, 1) * 10, w = 1.5 + hash(k, sd, 2) * 2, ox = (k - n / 2) * 3 + hash(k, sd, 3) * 2, lean = (hash(k, sd, 4) - 0.5) * 0.6; for (let j = 0; j < h; j++) { const ww = w * (j > h - 4 ? (h - j) / 4 : 1); for (let i = -ww; i <= ww; i++) { const x = cx2 + ox + i + lean * (h - j), y = by - j; S.p(x, y, rc(ramp, 0.45 + (i < 0 ? 0.25 : -0.1) + (j > h - 3 ? 0.3 : 0), x | 0, y | 0)); if (j > h - 3) E(x, y, bi); } } } };
    BI.forEach((B, bi) => {
      const y0 = TOP + bi * BS + HDR;
      if (B === 'moss') { const root = (x, y, a, len, w) => { for (let k = 0; k < len; k++) { for (let q = 0; q < w; q++) S.p(x + q * 0.6, y + q, rc(R.wood, 0.25 + q * 0.12, x | 0, y | 0)); x += Math.cos(a); y += Math.sin(a); a += (hash(k, len, 3) - 0.5) * 0.35; if (k % 14 === 13 && w > 1) root(x, y, a + 0.7, len * 0.5, w - 1); } }; for (let n = 0; n < 5; n++) root(n % 2 ? 2 : 238, y0 - 30 + n * 80, n % 2 ? 0.5 : 2.6, 40 + rnd() * 30, 3); for (let n = 0; n < 4; n++) { const [x, y] = wallSpot(bi); S.ellipse(x, y, 4, 3, (i, j, dx, dy) => rc(R.bone, 0.85 - dy * 0.3, i, j)); S.p(x - 2, y, hex('#120c10')); S.p(x + 1, y, hex('#120c10')); } }
      if (B === 'mine') { for (let n = 0; n < 6; n++) { const [x, y] = wallSpot(bi); crystal(x, y, 4, n + 20, R.crystal, bi); } for (let n = 0; n < 4; n++) { const y = y0 + 40 + n * 90, x = PX(y); for (const s2 of [-1, 1]) { const px = Math.round(x + s2 * 22); S.rect(px - 1, y - 22, 3, 24, (i) => rc(R.wood, i === px - 1 ? 0.55 : 0.32, i, 0)); } S.rect(Math.round(x - 24), y - 24, 49, 3, (i, j) => rc(R.wood, 0.6 - (j - y + 24) * 0.12, i, j)); } }
      if (B === 'fungus') for (let n = 0; n < 9; n++) { const [x, y] = wallSpot(bi, 30), h = 6 + Math.floor(rnd() * 8), r = 4 + Math.floor(rnd() * 5), cap = n % 3 ? R.shroom : R.crystal; for (let j = 0; j < h; j++) S.p(x, y - j, rc(R.bone, 0.5, x, j)), S.p(x + 1, y - j, rc(R.bone, 0.35, x, j)); S.ellipse(x, y - h, r, r * 0.6, (i, j, dx, dy) => rc(cap, 0.65 - dy * 0.35 - dx * 0.15, i, j)); for (let q = 0; q < 3; q++) { const sx = x - r + 2 + q * r * 0.7, sy = y - h - 1 + (q % 2); S.p(sx, sy, hex('#f1ecdc')); E(sx, sy, bi); } }
      if (B === 'ice') for (let n = 0; n < 8; n++) { const [x, y] = wallSpot(bi); crystal(x, y, 5, n + 40, R.crystal, bi); }
      if (B === 'sunken') { for (let n = 0; n < 4; n++) { const [x, y] = wallSpot(bi, 40), rx = 10 + rnd() * 10; S.ellipse(x, y, rx + 2, rx * 0.4 + 1, (i, j, dx, dy, d) => d > 0.8 ? rc(R.sunkS, 0.6 - dy * 0.3, i, j) : (E(i, j, bi), rc(R.crystal, 0.2 + (Math.sin(i * 0.8 + j * 1.3) > 0.85 ? 0.3 : 0), i, j))); } for (let n = 0; n < 10; n++) { let [x, y] = wallSpot(bi, 26); for (let j = 0; j < 14; j++) { S.p(x, y - j, rc(R.moss, 0.45, x, j)); x += Math.sin(j / 3 + n) * 0.5; } } }
      if (B === 'lava') for (let n = 0; n < 3; n++) { const [x, y] = wallSpot(bi, 44), rx = 14 + rnd() * 8; S.ellipse(x, y, rx + 3, rx * 0.4 + 2, (i, j, dx, dy, d) => d > 0.75 ? rc(R.basalt, 0.55 - dy * 0.3, i, j) : (E(i, j, bi), rc(R.fire, 0.45 + fbm(i / 4, j / 3, 2) * 0.4, i, j))); }
      if (B === 'blood') { for (let n = 0; n < 7; n++) { const x = Math.round(10 + rnd() * 220), y = Math.round(y0 + rnd() * (BAND - 20)), l = 10 + rnd() * 26; if (Math.abs(x - PX(y + l / 2)) < 30) continue; for (let j = 0; j < l; j++) S.p(x, y + j, j % 2 ? R.metal[1] : R.metal[4]); S.ellipse(x, y + l + 2, 3, 2, (i, j, dx, dy) => rc(R.metal, 0.5 - dy * 0.3, i, j)); } for (let n = 0; n < 4; n++) { const [x, y] = wallSpot(bi); for (let k = 0; k < 9; k++) S.ellipse(x + (k % 3 - 1) * 3, y - Math.floor(k / 3) * 2, 2, 1.5, (i, j) => rc(R.bone, 0.6 + hash(i, j) * 0.3, i, j)); } }
      if (B === 'clock') for (let n = 0; n < 6; n++) { const [x, y] = wallSpot(bi, 36), r = 5 + Math.floor(rnd() * 8); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + n; for (let q = r; q < r + 3; q++) S.p(x + Math.cos(a) * q, y + Math.sin(a) * q, rc(R.brass, 0.6, k, q)); } S.ellipse(x, y, r, r, (i, j, dx, dy, d) => d < 0.35 ? (E(i, j, bi), hex('#4deeea')) : rc(R.brass, 0.55 - dy * 0.25 - dx * 0.15, i, j)); }
      if (B === 'void') for (let n = 0; n < 6; n++) { const [x, y] = wallSpot(bi, 30), r = 3 + rnd() * 5; S.ellipse(x, y, r * 1.3, r, (i, j, dx, dy) => rc(R.voidS, 0.6 - dy * 0.35 - dx * 0.2, i, j)); S.ellipse(x, y + r, r, 2, (i, j) => (E(i, j, bi), hex('#a96ef0'))); }
      if (B === 'eclipse') for (let n = 0; n < 5; n++) { const [x, y] = wallSpot(bi, 34), h = 14 + Math.floor(rnd() * 14); for (let j = 0; j < h; j++) for (let i = -3; i <= 3; i++) S.p(x + i, y - j, rc(j % 7 === 3 ? R.gold : R.eclS, 0.6 - i * 0.08 + (j === h - 1 ? 0.2 : 0), x + i, j)); S.p(x, y - h - 1, hex('#ffd23a')); E(x, y - h - 1, bi); }
    });
    // ---- patamares, tochas, portais dos chefes ----
    nodes.forEach((n, i) => {
      const ramp = BW[n.b], rx = n.boss ? 18 : 13, ry = n.boss ? 8 : 6, bi = Math.floor(i / 10);
      if (n.boss) {
        const ax = n.x, ay = n.y - 10;
        S.rect(ax - 15, ay - 22, 31, 24, (i2, j) => { const dx = Math.abs(i2 - ax); const top = ay - 14 - Math.sqrt(Math.max(0, 121 - dx * dx)) * 0.7; if (j < top - 3 || dx > 15) return null; if (dx < 10 && j >= top) return hex('#030204'); return rc(ramp, 0.7 - (i2 - ax) / 30 - (j < top ? -0.1 : 0) + (hash(i2 >> 1, j >> 1, 4) - 0.5) * 0.15, i2, j); });
        S.ellipse(ax, ay - 27, 4, 3.5, (i2, j, dx, dy) => rc(R.bone, 0.85 - dy * 0.25, i2, j)); S.rect(ax - 2, ay - 25, 2, 2, hex('#120c10')); S.rect(ax + 1, ay - 25, 2, 2, hex('#120c10')); S.rect(ax - 2, ay - 23, 5, 2, (i2, j) => rc(R.bone, 0.6, i2, j));
        n.sig = [ax, ay - 8];
      }
      S.ellipse(n.x, n.y + 4, rx, ry, (i2, j, dx, dy) => dy > 0.2 ? rc(ramp, 0.18 - dy * 0.1, i2, j) : null);
      S.ellipse(n.x, n.y + 1, rx, ry, (i2, j, dx, dy, d) => rc(n.boss ? R.stone : ramp, (d > 0.82 ? (dy < 0 ? 0.88 : 0.4) : 0.62 - dy * 0.15 - dx * 0.12) + ((i2 + j) % 5 === 0 ? -0.06 : 0), i2, j));
      if (n.boss) for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; S.p(n.x + Math.cos(a) * (rx - 4), n.y + 1 + Math.sin(a) * (ry - 2.5), rc(R.gold, 0.4, k, 0)); }
      const tx = n.tx, ty = n.ty; S.rect(tx, ty, 2, 9, (i2) => rc(R.wood, i2 === tx ? 0.45 : 0.25, i2, 0)); S.rect(tx - 1, ty - 1, 4, 2, (i2) => rc(R.metal, 0.5, i2, 0)); S.ellipse(tx + 1, ty + 9, 3, 1.5, (i2, j) => rc(ramp, 0.3, i2, j));
    });
    S.flush(); bg = S.c;
    const pairs = []; for (let k = 0; k < em.length; k += 2) pairs.push([em[k], em[k + 1]]); pairs.sort((a, b) => a[0] - b[0]);
    emI = new Int32Array(pairs.map(p => p[0])); emC = new Uint8Array(pairs.map(p => p[1]));
  }
  const lowerIdx = v => { let lo = 0, hi = emI.length; while (lo < hi) { const m = (lo + hi) >> 1; if (emI[m] < v) lo = m + 1; else hi = m; } return lo; };

  function render(ctx, L, VH, sy) {
    if (!bg) build();
    tick++;
    const y0 = clamp(Math.round(sy), 0, H - VH), un = G.floors.unlocked, fr = nodes[un - 1], frY = fr.y;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bg, 0, y0, W, VH, 0, 0, W, VH);
    // ---- luz ----
    L.clearGrad(y => { const wy = y + y0; if (wy < GY + 10) return [0.6, 0.62, 0.9]; if (wy < TOP) return [lerp(0.45, 0.16, (wy - GY) / (TOP - GY)), lerp(0.45, 0.15, (wy - GY) / (TOP - GY)), lerp(0.7, 0.18, (wy - GY) / (TOP - GY))]; const lit = clamp(1 - (wy - frY - 10) / 70, 0, 1), a = 0.045 + lit * 0.24; return [a, a * 0.95, a * 1.1]; });
    const fl = n => 1 + Math.sin(tick * 0.3 + n * 1.7) * 0.06 + Math.sin(tick * 0.77 + n) * 0.04;
    if (y0 < 260) { [[62, 178], [178, 178]].forEach(([x, y], n) => L.add(x, y - y0, 80, LC.green, 1.2 * fl(n))); L.add(196, 34 - y0, 60, [0.7, 0.75, 1], 0.6); L.add(112, 118 - y0, 78, [1, 0.88, 0.72], 0.55); L.add(120, 196 - y0, 50, LC.green, 0.5 + Math.sin(tick / 20) * 0.15); }
    let iA = 0, iB = -1; for (let i = 0; i < N; i++) { if (nodes[i].y < y0 - 60) iA = i + 1; if (nodes[i].y < y0 + VH + 60) iB = i; }
    for (let i = iA; i <= iB; i++) {
      const n = nodes[i], open = i < un;
      if (open) { L.add(n.tx + 1, n.ty - 6 - y0, n.boss ? 80 : 68, BTL[n.b], 1.2 * fl(i)); L.add(n.x, n.y - y0, 40, LC.warm, 0.4); if (n.boss) L.add(n.sig[0], n.sig[1] - y0, 46, hex(BOSSART[n.b].col).map(v => v / 255), 0.9 + Math.sin(tick / 14 + i) * 0.2); }
      if (i === un - 1) L.add(n.x, n.y - y0, 64, LC.gold, 0.9 + Math.sin(tick / 10) * 0.25);
      if (i + 1 === sel) L.add(n.x, n.y - y0, 30, LC.white, 0.5);
    }
    // emissivos de cenário (lava, cristais, cogumelos…) só onde já foi aceso
    const iS = lowerIdx(y0 * W), iE = lowerIdx((y0 + VH) * W), pulse = 0.8 + Math.sin(tick / 16) * 0.2;
    for (let k = iS; k < iE; k++) { const wi = emI[k], wy = (wi / W) | 0, li = wi - y0 * W; let kk = wy < TOP ? 1.2 : wy < frY + 30 ? pulse : 0.16; const c = wy < TOP ? [0.6, 1.4, 0.7] : EMC[BIOMES[emC[k]].id]; L.r[li] += c[0] * kk; L.g[li] += c[1] * kk; L.b[li] += c[2] * kk; }
    const im = ctx.getImageData(0, 0, W, VH); L.apply(im, im); ctx.putImageData(im, 0, 0);
    // ---- por cima da luz ----
    if (y0 < 200) ctx.drawImage(SKULL_ENTRY.cv, 72, 80 - y0);
    if (y0 < 260) { [[62, 178], [178, 178]].forEach(([x, y], n) => flame(ctx, x, y - y0 - 4, tick, 1.6, R.cursed, n + 3)); }
    for (let i = iA; i <= iB; i++) {
      const n = nodes[i], open = i < un, yy = n.y - y0;
      if (open) flame(ctx, n.tx + 1, n.ty - 1 - y0, tick, 0.9, BFL[n.b], i);
      if (n.boss) {
        const col = BOSSART[n.b].col, [sx, sy] = n.sig, cleared = G.floors.clears[i] > 0;
        if (open) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(8, col), sx - 8, sy - y0 - 8); ctx.restore(); }
        ctx.fillStyle = open ? (cleared ? '#fffbe0' : col) : '#2a2330';
        const by = Math.round(sy - y0 + (open && !cleared ? Math.sin(tick / 12) * 1.5 : 0));
        for (let k = 0; k < 4; k++) { ctx.fillRect(sx - k, by - 3 + k, 1 + k * 2, 1); ctx.fillRect(sx - k, by + 4 - k, 1 + k * 2, 1); }
        if (!open) { ctx.fillStyle = (tick >> 5) % 3 === 0 ? '#c43c36' : '#6e1a20'; ctx.fillRect(sx - 4, by - 11, 2, 1); ctx.fillRect(sx + 3, by - 11, 2, 1); }
      }
      if (i + 1 === sel) { const blink = (tick >> 3) & 1; ctx.fillStyle = blink ? '#ffe98f' : '#f6cf4a'; const rx = (n.boss ? 18 : 13) + 3, ry = (n.boss ? 8 : 6) + 2; for (let q = 0; q < 44; q++) { if ((q + (tick >> 2)) % 4 === 0) continue; const a = q / 44 * 6.283; ctx.fillRect(Math.round(n.x + Math.cos(a) * rx), Math.round(yy + 1 + Math.sin(a) * ry), 1, 1); } }
      if (i === un - 1) { const by = Math.round(yy - 26 - Math.abs(Math.sin(tick / 9)) * 5); ctx.fillStyle = '#ffe98f'; for (let k = 0; k < 4; k++) ctx.fillRect(n.x - 3 + k, by + k, 7 - k * 2, 1); for (let k = 0; k < 4; k++) ctx.fillRect(n.x - 3 + k, by - 4 + k, 7 - k * 2, 1); }
    }
    // névoa na fronteira do que ainda não foi aceso
    if (tick % 4 === 0 && motes.length < 70) motes.push({ x: Math.random() * W, y: frY + 20 + Math.random() * 140, vx: 0.1 + Math.random() * 0.2, life: 0, max: 160 + Math.random() * 120, r: 6 + Math.random() * 10 });
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i]; m.life++; m.x += m.vx; if (m.life > m.max) { motes.splice(i, 1); continue; }
      const a = Math.sin(m.life / m.max * Math.PI) * 0.5, yy = m.y - y0; if (yy < -20 || yy > VH + 20) continue;
      ctx.fillStyle = `rgba(20,16,26,${a})`; for (let j = -m.r * 0.5; j <= m.r * 0.5; j++) for (let q = -m.r; q <= m.r; q++) if ((q + j + (m.life >> 3)) % 2 === 0 && q * q / (m.r * m.r) + j * j / (m.r * m.r * 0.25) < 1) ctx.fillRect(Math.round(m.x + q) % W, Math.round(yy + j), 1, 1);
    }
  }

  return { H, TOP, nodes, render, get sel() { return sel; }, set sel(v) { sel = v; }, nodeY: i => nodes[i - 1].y, bandY: b => TOP + b * BS };
})();
