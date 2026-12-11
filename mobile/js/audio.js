// =====================================================================
// Pocket Bastion — som e vibração.
// Tudo é sintetizado na hora com Web Audio (nenhum arquivo de áudio):
// efeitos 8-bit, uma trilha chiptune por tela e vibração do aparelho.
// =====================================================================
'use strict';

const Sfx = (() => {
  const KEY = 'pb_audio';
  const cfg = Object.assign({ music: true, sfx: true, vib: true, mv: 0.6, sv: 0.8 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const saveCfg = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { } };
  const canVib = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  let ac = null, sfxBus, musBus, noiseBuf, want = null, mus = null, quietUntil = 0;
  let vm = 1, pm = 1, dl0 = 0; // volume, tom e atraso do efeito que está tocando
  const last = {};

  function init() {
    if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.connect(comp); musBus = ac.createGain(); musBus.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    fxIn = ac.createDelay(1); fxIn.delayTime.value = 0.31; const fb = ac.createGain(), wet = ac.createGain(); fb.gain.value = 0.3; wet.gain.value = 0.2; fxIn.connect(fb); fb.connect(fxIn); fxIn.connect(wet); wet.connect(musBus);
    applyVol(); if (want) startMusic();
  }
  function applyVol() { if (!ac) return; sfxBus.gain.value = cfg.sfx ? cfg.sv * 0.55 : 0; musBus.gain.value = cfg.music ? cfg.mv * 0.5 : 0; }
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => document.addEventListener(ev, init, true));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });

  // ---------- primitivas ----------
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(o) {
    const t0 = o.at !== undefined ? o.at : ac.currentTime + dl0 + (o.dl || 0), d = o.t || 0.1, bus = o.bus || sfxBus, mul = o.bus ? 1 : pm;
    const osc = ac.createOscillator(), g = ac.createGain(), v = (o.v === undefined ? 0.3 : o.v) * (o.bus ? 1 : vm);
    osc.type = o.type || 'square'; osc.frequency.setValueAtTime(o.f * mul, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2 * mul), t0 + d);
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 6; lg.gain.value = o.f * mul * 0.012; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + d + 0.02); }
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + (o.a || 0.004));
    if (o.hold) g.gain.setValueAtTime(v * 0.8, t0 + d * o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    let out = g; if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); out = f; }
    osc.connect(g); out.connect(bus); if (o.fx && fxIn) out.connect(fxIn); osc.start(t0); osc.stop(t0 + d + 0.03);
  }
  function noise(o) {
    const t0 = o.at !== undefined ? o.at : ac.currentTime + dl0 + (o.dl || 0), d = o.t || 0.1, bus = o.bus || sfxBus;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), v = (o.v === undefined ? 0.3 : o.v) * (o.bus ? 1 : vm);
    src.buffer = noiseBuf; src.loop = true; f.type = o.ft || 'lowpass'; f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f || 2000, t0); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + (o.a || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(f); f.connect(g); g.connect(bus); src.start(t0, Math.random() * 0.5); src.stop(t0 + d + 0.03);
  }
  const arp = (notes, step, o) => notes.forEach((m, i) => tone(Object.assign({ f: mf(m), dl: i * step }, o)));

  // ---------- efeitos ----------
  // gap: intervalo mínimo entre repetições (ms) · jit: variação aleatória de tom · q: segura a música (s)
  const LIB = {
    tap: { gap: 40, f: () => tone({ f: 900, f2: 700, t: 0.05, v: 0.12 }) },
    tab: { gap: 40, f: () => { tone({ type: 'triangle', f: 520, f2: 780, t: 0.07, v: 0.3 }); tone({ f: 1040, t: 0.05, v: 0.08, dl: 0.03 }); } },
    deny: { gap: 150, f: () => { tone({ f: 190, f2: 150, t: 0.1, v: 0.18 }); tone({ f: 150, f2: 120, t: 0.14, v: 0.18, dl: 0.11 }); } },
    swing: { gap: 45, jit: 0.15, f: () => noise({ ft: 'bandpass', f: 700, f2: 2600, t: 0.13, v: 0.4, q: 1.4 }) },
    heavy: { gap: 60, jit: 0.1, f: () => { noise({ ft: 'bandpass', f: 380, f2: 1400, t: 0.2, v: 0.45, q: 1.2 }); tone({ type: 'sine', f: 130, f2: 55, t: 0.2, v: 0.35, dl: 0.08 }); } },
    magic: { gap: 50, jit: 0.1, f: () => { tone({ type: 'triangle', f: 600, f2: 1300, t: 0.16, v: 0.22 }); tone({ type: 'sine', f: 1300, f2: 2100, t: 0.12, v: 0.12, dl: 0.04 }); } },
    bow: { gap: 50, jit: 0.1, f: () => { tone({ type: 'triangle', f: 320, f2: 160, t: 0.09, v: 0.3 }); noise({ ft: 'highpass', f: 3000, t: 0.08, v: 0.15, dl: 0.02 }); } },
    hit: { gap: 35, jit: 0.2, f: () => { tone({ f: 240, f2: 90, t: 0.07, v: 0.22 }); noise({ f: 3200, f2: 500, t: 0.06, v: 0.3 }); } },
    crit: { gap: 40, jit: 0.1, f: () => { tone({ f: 280, f2: 80, t: 0.1, v: 0.28 }); noise({ f: 5000, f2: 600, t: 0.09, v: 0.38 }); tone({ f: 1320, f2: 1760, t: 0.08, v: 0.12, dl: 0.02 }); } },
    kill: { gap: 30, jit: 0.15, f: () => { noise({ f: 2200, f2: 180, t: 0.26, v: 0.38 }); tone({ f: 330, f2: 60, t: 0.2, v: 0.16 }); } },
    killBig: { gap: 60, f: () => { noise({ f: 1600, f2: 90, t: 0.5, v: 0.5 }); tone({ type: 'sawtooth', f: 220, f2: 40, t: 0.45, v: 0.22, lp: 900 }); } },
    bossDie: { gap: 200, q: 1.6, f: () => { noise({ f: 2600, f2: 60, t: 1.4, v: 0.6 }); tone({ type: 'sawtooth', f: 240, f2: 30, t: 1.2, v: 0.3, lp: 1200 }); arp([60, 64, 67, 72, 76, 79, 84], 0.09, { type: 'square', t: 0.25, v: 0.12, dl: 0.6 }); } },
    hurt: { gap: 90, f: () => { tone({ type: 'sawtooth', f: 320, f2: 110, t: 0.17, v: 0.24, lp: 2400 }); noise({ f: 1800, f2: 300, t: 0.1, v: 0.25 }); } },
    dodge: { gap: 80, f: () => tone({ type: 'sine', f: 900, f2: 1700, t: 0.12, v: 0.2 }) },
    block: { gap: 70, f: () => { tone({ type: 'triangle', f: 1500, t: 0.09, v: 0.25 }); tone({ type: 'triangle', f: 2250, t: 0.16, v: 0.15, dl: 0.02 }); } },
    coin: { gap: 55, jit: 0.04, f: () => { tone({ f: 988, t: 0.06, v: 0.11 }); tone({ f: 1319, t: 0.16, v: 0.11, dl: 0.055 }); } },
    loot: { gap: 100, f: () => arp([72, 76, 79, 84], 0.05, { t: 0.12, v: 0.12 }) },
    dash: { gap: 60, f: () => noise({ ft: 'bandpass', f: 400, f2: 2200, t: 0.15, v: 0.38, q: 1.6 }) },
    skill: { gap: 100, f: () => { arp([60, 64, 67, 72], 0.035, { t: 0.1, v: 0.13 }); noise({ ft: 'bandpass', f: 600, f2: 4000, t: 0.3, v: 0.3, q: 1.2 }); } },
    skill2: { gap: 100, f: () => { arp([67, 71, 74, 79], 0.035, { type: 'triangle', t: 0.12, v: 0.25 }); noise({ ft: 'bandpass', f: 3000, f2: 700, t: 0.25, v: 0.2, q: 1.2 }); } },
    heal: { gap: 150, f: () => { tone({ type: 'sine', f: 523, f2: 1047, t: 0.3, v: 0.2 }); arp([76, 79, 84], 0.07, { type: 'triangle', t: 0.18, v: 0.16, dl: 0.08 }); } },
    clear: { gap: 300, f: () => arp([72, 76, 79, 84], 0.08, { type: 'square', t: 0.2, v: 0.12, hold: 0.5 }) },
    door: { gap: 300, f: () => { tone({ type: 'sine', f: 150, f2: 80, t: 0.35, v: 0.35 }); noise({ f: 700, f2: 150, t: 0.35, v: 0.25 }); } },
    chest: { gap: 300, q: 1.0, f: () => { noise({ f: 900, f2: 200, t: 0.12, v: 0.3 }); arp([67, 72, 76, 79, 84, 88], 0.07, { t: 0.22, v: 0.12, dl: 0.1 }); arp([91, 96], 0.08, { type: 'sine', t: 0.3, v: 0.12, dl: 0.55 }); } },
    roar: { gap: 400, f: () => { tone({ type: 'sawtooth', f: 150, f2: 55, t: 0.7, v: 0.35, lp: 900, vib: 1 }); noise({ f: 900, f2: 160, t: 0.6, v: 0.35 }); } },
    defeat: { gap: 500, q: 2.2, f: () => { arp([67, 66, 65, 64], 0.22, { t: 0.24, v: 0.14, hold: 0.6 }); tone({ type: 'triangle', f: mf(48), t: 1.0, v: 0.35, dl: 0.9, vib: 1 }); tone({ f: mf(60), t: 1.0, v: 0.1, dl: 0.9, vib: 1 }); } },
    victory: { gap: 500, q: 2.0, f: () => { [[72, 0], [72, 0.12], [72, 0.24], [77, 0.36], [81, 0.72], [84, 0.9]].forEach(([m, d], i) => tone({ f: mf(m), dl: d, t: i > 3 ? 0.5 : 0.11, v: 0.13, hold: 0.6, vib: i > 3 })); [[53, 0.36], [57, 0.72], [60, 0.9]].forEach(([m, d]) => tone({ type: 'triangle', f: mf(m), dl: d, t: 0.5, v: 0.32 })); } },
    pew: { gap: 110, jit: 0.15, f: () => tone({ f: 700, f2: 300, t: 0.07, v: 0.07 }) },
    spike: { gap: 80, f: () => { noise({ ft: 'highpass', f: 4200, t: 0.06, v: 0.3 }); tone({ f: 1900, f2: 900, t: 0.05, v: 0.1 }); } },
    fire: { gap: 120, f: () => { noise({ f: 400, f2: 1800, t: 0.45, v: 0.4 }); noise({ ft: 'highpass', f: 2500, t: 0.3, v: 0.08, dl: 0.05 }); } },
    dart: { gap: 80, f: () => { noise({ ft: 'bandpass', f: 2600, t: 0.06, v: 0.3, q: 2 }); tone({ type: 'triangle', f: 900, f2: 380, t: 0.09, v: 0.16 }); } },
    charge: { gap: 300, f: () => { tone({ type: 'sawtooth', f: 180, f2: 1400, t: 0.85, v: 0.12, a: 0.5, lp: 2500 }); tone({ type: 'sine', f: 360, f2: 2000, t: 0.85, v: 0.14, a: 0.5 }); noise({ ft: 'bandpass', f: 300, f2: 5000, t: 0.85, v: 0.18, a: 0.6, q: 2 }); } },
    burst: { gap: 300, f: () => { noise({ f: 6000, f2: 250, t: 0.7, v: 0.5 }); tone({ type: 'sine', f: 110, f2: 40, t: 0.4, v: 0.45 }); arp([60, 64, 67, 72], 0.0, { t: 0.5, v: 0.08, dl: 0.04 }); } },
    reveal: { gap: 40, f: () => { tone({ f: 784, t: 0.07, v: 0.11 }); tone({ type: 'triangle', f: 1568, t: 0.12, v: 0.12, dl: 0.03 }); } },
    legend: { gap: 400, q: 1.2, f: () => { arp([72, 76, 79, 84, 88, 91, 96], 0.06, { t: 0.3, v: 0.12 }); [72, 76, 79].forEach(m => tone({ type: 'triangle', f: mf(m), t: 1.1, v: 0.18, dl: 0.45, vib: 1 })); noise({ ft: 'highpass', f: 6000, t: 1.0, v: 0.1, dl: 0.45 }); } },
    upgrade: { gap: 120, f: () => { arp([67, 72, 79], 0.06, { t: 0.12, v: 0.12 }); tone({ type: 'sine', f: mf(91), t: 0.3, v: 0.12, dl: 0.18 }); } },
    dig: { gap: 300, f: () => { for (let i = 0; i < 3; i++) { noise({ f: 900, f2: 150, t: 0.12, v: 0.4, dl: i * 0.13 }); tone({ type: 'sine', f: 110, f2: 60, t: 0.1, v: 0.3, dl: i * 0.13 }); } arp([72, 79], 0.08, { t: 0.15, v: 0.1, dl: 0.42 }); } },
    buy: { gap: 150, f: () => { tone({ f: 988, t: 0.06, v: 0.11 }); tone({ f: 1319, t: 0.1, v: 0.11, dl: 0.055 }); arp([84, 88, 91], 0.06, { type: 'triangle', t: 0.2, v: 0.16, dl: 0.13 }); } },
    locked: { gap: 300, f: () => { tone({ type: 'triangle', f: 330, f2: 300, t: 0.08, v: 0.3 }); noise({ ft: 'bandpass', f: 2200, t: 0.07, v: 0.3, q: 2 }); tone({ type: 'triangle', f: 250, f2: 220, t: 0.1, v: 0.28, dl: 0.11 }); noise({ ft: 'bandpass', f: 1800, t: 0.08, v: 0.25, q: 2, dl: 0.11 }); tone({ f: 160, f2: 120, t: 0.14, v: 0.12, dl: 0.2 }); } },
    gate: { gap: 500, f: () => { for (let i = 0; i < 9; i++) noise({ ft: 'bandpass', f: 1500 + (i % 3) * 400, t: 0.05, v: 0.2, q: 3, dl: i * 0.07 }); tone({ type: 'sine', f: 90, f2: 140, t: 0.7, v: 0.25 }); tone({ type: 'triangle', f: 520, t: 0.15, v: 0.12, dl: 0.66 }); } },
    equip: { gap: 80, f: () => { noise({ ft: 'bandpass', f: 1400, f2: 2600, t: 0.1, v: 0.25, q: 1.2 }); tone({ type: 'triangle', f: 660, f2: 990, t: 0.08, v: 0.18, dl: 0.04 }); } }
  };
  // o: { v: volume 0..1, p: multiplicador de tom, dl: atraso em segundos }
  function play(name, o) {
    if (!ac || !cfg.sfx || ac.state !== 'running') return;
    const s = LIB[name]; if (!s) return; o = o || {};
    const now = performance.now(); if (s.gap && now - (last[name] || 0) < s.gap) return; last[name] = now;
    vm = o.v === undefined ? 1 : o.v; if (vm <= 0.02) return;
    pm = (o.p || 1) * (s.jit ? 1 + (Math.random() - 0.5) * s.jit : 1); dl0 = o.dl || 0;
    try { s.f(); } catch (e) { }
    if (s.q) quietUntil = Math.max(quietUntil, ac.currentTime + dl0 + s.q);
    vm = 1; pm = 1; dl0 = 0;
  }
  function buzz(p) { if (cfg.vib && canVib) try { navigator.vibrate(p); } catch (e) { } }

  // ---------- trilhas (sequenciador chiptune com seções) ----------
  // Cada música é uma sequência de seções. Melodia: um token por colcheia ('-' segura, '.' pausa).
  // Acordes por compasso ('Dm', 'C', 'A', 'Bb', 'B7'...). Estilos de baixo, arpejo, bateria e pad mudam por seção.
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const nm = t => { const m = /^([A-G])([#b]?)(\d)$/.exec(t); if (!m) return null; return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
  const QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7], m7: [0, 3, 7], dim: [0, 3, 6], sus: [0, 5, 7] };
  function chord(name) {
    const m = /^([A-G])([#b]?)(.*)$/.exec(name), semi = (NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, iv = QUAL[m[3]] || QUAL[''];
    const r = 57 + ((semi - 9 + 12) % 12); return { bass: 33 + ((semi - 9 + 12) % 12), tones: iv.map(v => r + v) };
  }
  const BASS = {
    none: [], half: [[0, 7], [8, 7]], folk: [[0, 3], [6, 1.5, 7], [8, 3], [14, 1.5, 12]], pulse: [0, 2, 4, 6, 8, 10, 12, 14].map(s => [s, 1.6]),
    walk: [[0, 3], [4, 3, 7], [8, 3, 12], [12, 3, 7]], gallop: [[0, 1.5], [3, 0.8], [4, 1.5], [8, 1.5], [11, 0.8], [12, 1.5]], drone: [[0, 15]], oct: [0, 2, 4, 6, 8, 10, 12, 14].map((s, k) => [s, 1.6, k % 2 ? 12 : 0])
  };
  const ARP = { none: null, up16: { ev: 1, seq: [0, 1, 2, 1] }, up8: { ev: 2, seq: [0, 1, 2, 1] }, broken: { ev: 2, seq: [0, 2, 1, 2] }, high: { ev: 2, seq: [2, 1, 0, 1], up: 24 }, stab: { stab: [2, 6, 10, 14] } };
  const DRUM = { // k bumbo · s caixa · h chimbal · t tambor
    none: {}, soft: { h: [4, 12] }, folk: { k: [0, 8], s: [4, 12], h: [2, 6, 10, 14] }, march: { k: [0, 6, 8], s: [4, 12, 15], h: [2, 6, 10, 14] },
    tense: { k: [0, 10], h: [2, 6, 10, 14], t: [14] }, drive: { k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14] },
    boss: { k: [0, 3, 8, 11], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14, 15] }, half: { k: [0], s: [8], h: [4, 12] }
  };
  const S = (o) => o; // seção
  const SONGS = {
    // Bastião: folk medieval em ré dórico, calmo e caloroso
    town: { bpm: 96, sections: [
      S({ ch: 'Dm C G Dm F C G A', bass: 'folk', arp: 'broken', drum: 'soft', pad: 1, lead: 'triangle', lv: 0.11,
        mel: 'A4 D5 - E5 F5 - E5 D5 | E5 - C5 - G4 - . . | B4 D5 - E5 G5 - F5 E5 | D5 - - - A4 - . . | C5 F5 - G5 A5 - G5 F5 | G5 - E5 - C5 D5 E5 - | D5 - B4 - G4 A4 B4 D5 | C#5 - - E5 A4 - - -' }),
      S({ ch: 'Dm C G Dm F C G A', bass: 'folk', arp: 'up8', drum: 'folk', pad: 0, lead: 'square', lv: 0.06, counter: 1,
        mel: 'A4 D5 - E5 F5 - E5 D5 | E5 - C5 - G4 - . . | B4 D5 - E5 G5 - F5 E5 | D5 - - - A4 - . . | C5 F5 - G5 A5 - G5 F5 | G5 - E5 - C5 D5 E5 - | D5 - B4 - G4 A4 B4 D5 | C#5 - - E5 A4 - E5 F5', fill: 1 }),
      S({ ch: 'Bb F C Dm Bb F Gm A', bass: 'walk', arp: 'up8', drum: 'march', pad: 1, lead: 'square', lv: 0.065, counter: 1,
        mel: 'D6 - C6 - A5 - F5 G5 | A5 - - G5 F5 - C5 - | E5 F5 G5 - A5 G5 E5 C5 | D5 - - - F5 - A5 - | Bb5 - A5 G5 F5 - D5 F5 | A5 - C6 - A5 G5 F5 - | G5 - Bb5 - A5 G5 F5 E5 | E5 - - - C#5 - E5 -', fill: 1 }),
      S({ ch: 'Dm Bb C A', bass: 'drone', arp: 'high', drum: 'none', pad: 1, lead: 'triangle', lv: 0.1,
        mel: 'A4 - - - . . . . | F4 - - - G4 - A4 - | C5 - - - E5 - G5 - | E5 - - - - - . .' }),
      S({ ch: 'Dm C G Dm F C G A', bass: 'folk', arp: 'broken', drum: 'folk', pad: 1, lead: 'square', lv: 0.06, counter: 1, up: 12,
        mel: 'A4 D5 - E5 F5 - E5 D5 | E5 - C5 - G4 - . . | B4 D5 - E5 G5 - F5 E5 | D5 - - - A4 - . . | C5 F5 - G5 A5 - G5 F5 | G5 - E5 - C5 D5 E5 - | D5 - B4 - G4 A4 B4 D5 | C#5 - - E5 A4 - - -' }),
      S({ ch: 'Bb F C Dm Bb F Gm A', bass: 'walk', arp: 'up16', drum: 'march', pad: 1, lead: 'square', lv: 0.065, counter: 1,
        mel: 'D6 - C6 - A5 - F5 G5 | A5 - - G5 F5 - C5 - | E5 F5 G5 - A5 G5 E5 C5 | D5 - - - F5 - A5 - | Bb5 - A5 G5 F5 - D5 F5 | A5 - C6 - A5 G5 F5 - | G5 - Bb5 - A5 G5 F5 E5 | D5 - - - - - . .', fill: 1 })
    ] },
    // Dungeon: lá menor, tenso, baixo pulsante e arpejos rápidos
    dungeon: { bpm: 104, sections: [
      S({ ch: 'Am Am F E', bass: 'drone', arp: 'none', drum: 'none', pad: 1, drip: 1, lead: 'triangle', lv: 0.08,
        mel: '. . . . . . . . | . . . . E5 - - - | . . . . . . . . | B4 - G#4 - E4 - - -' }),
      S({ ch: 'Am Am F E Am G F E', bass: 'pulse', arp: 'up16', drum: 'tense', pad: 0, lead: 'square', lv: 0.06,
        mel: 'E5 - - - . . A4 C5 | B4 - - - A4 - . . | C5 - - - D5 - E5 - | B4 - G#4 - E4 - . . | E5 - - - . . A5 G5 | F5 - E5 - D5 - . . | C5 - D5 - E5 - F5 - | G#5 - - - E5 - - -', fill: 1 }),
      S({ ch: 'Dm Am Dm E F G Am E', bass: 'oct', arp: 'up16', drum: 'drive', pad: 1, lead: 'square', lv: 0.065, counter: 1,
        mel: 'F5 F5 . F5 E5 - D5 - | E5 - C5 - A4 - . . | F5 F5 . A5 G5 - F5 - | E5 - - - G#5 - B5 - | A5 - G5 F5 E5 - C5 - | D5 - B4 - G4 - D5 - | C5 - E5 - A5 - - - | B5 - G#5 - E5 - D5 -', fill: 1 }),
      S({ ch: 'Am Am F E Am G F E', bass: 'pulse', arp: 'broken', drum: 'drive', pad: 1, lead: 'triangle', lv: 0.1, up: 12,
        mel: 'E5 - - - . . A4 C5 | B4 - - - A4 - . . | C5 - - - D5 - E5 - | B4 - G#4 - E4 - . . | E5 - - - . . A5 G5 | F5 - E5 - D5 - . . | C5 - D5 - E5 - F5 - | G#5 - - - E5 - - -' }),
      S({ ch: 'F G Em Am F G E E', bass: 'half', arp: 'high', drum: 'half', pad: 1, drip: 1, lead: 'triangle', lv: 0.1,
        mel: 'A4 - - - C5 - - - | B4 - - - D5 - - - | G4 - - - B4 - E5 - | C5 - - - . . . . | A4 - C5 - F5 - - - | G5 - F5 - D5 - - - | E5 - - - G#4 - - - | B4 - - - - - . .' }),
      S({ ch: 'Dm Am Dm E F G Am E', bass: 'oct', arp: 'up16', drum: 'drive', pad: 1, lead: 'square', lv: 0.065, counter: 1,
        mel: 'F5 F5 . F5 E5 - D5 - | E5 - C5 - A4 - . . | F5 F5 . A5 G5 - F5 - | E5 - - - G#5 - B5 - | A5 - G5 F5 E5 - C5 - | D5 - B4 - G4 - D5 - | C5 - E5 - A5 - - - | G#5 - - - - - . .', fill: 1 })
    ] },
    // Chefe: mi menor, rápido e agressivo
    boss: { bpm: 150, sections: [
      S({ ch: 'Em C D B', bass: 'gallop', arp: 'up16', drum: 'boss', lead: 'square', lv: 0.07,
        mel: 'E5 E5 G5 E5 B5 - A5 G5 | G5 - E5 - C5 - E5 G5 | F#5 F#5 A5 F#5 D6 - A5 F#5 | D#5 - F#5 - B5 - - -' }),
      S({ ch: 'Em C D B', bass: 'gallop', arp: 'up16', drum: 'boss', lead: 'square', lv: 0.07, counter: 1,
        mel: 'E5 E5 G5 E5 B5 - A5 G5 | G5 - E5 - C5 - E5 G5 | F#5 F#5 A5 F#5 D6 - A5 F#5 | B5 - A5 - G5 - F#5 -', fill: 1 }),
      S({ ch: 'Am Em C B Am Em C B', bass: 'oct', arp: 'up16', drum: 'drive', pad: 1, lead: 'square', lv: 0.07, counter: 1,
        mel: 'A5 - C6 - B5 A5 G5 - | G5 - E5 - B4 - E5 - | C6 - B5 A5 G5 - E5 - | F#5 - D#5 - B4 - F#5 - | A5 - C6 - E6 - D6 C6 | B5 - G5 - E5 - G5 B5 | C6 - B5 A5 G5 - A5 B5 | B5 - - - D#6 - F#6 -', fill: 1 }),
      S({ ch: 'Em Em C D', bass: 'drone', arp: 'stab', drum: 'half', pad: 1, lead: 'triangle', lv: 0.11,
        mel: 'E5 - - - - - - - | G5 - - - F#5 - - - | E5 - - - G5 - - - | A5 - - - B5 - - -', fill: 1 }),
      S({ ch: 'Em C D B', bass: 'gallop', arp: 'up16', drum: 'boss', pad: 1, lead: 'square', lv: 0.07, counter: 1, up: 12,
        mel: 'E5 E5 G5 E5 B5 - A5 G5 | G5 - E5 - C5 - E5 G5 | F#5 F#5 A5 F#5 D6 - A5 F#5 | D#5 - F#5 - B5 - - -', fill: 1 })
    ] }
  };
  // compila cada música em compassos prontos para tocar
  for (const k in SONGS) {
    const song = SONGS[k], bars = [];
    song.sections.forEach(sec => {
      const chs = sec.ch.split(/\s+/), mb = sec.mel.split('|').map(b => b.trim().split(/\s+/));
      const n = Math.max(chs.length, mb.length);
      for (let b = 0; b < n; b++) bars.push({ sec, ch: chord(chs[b % chs.length]), mel: (mb[b % mb.length] || []).map(t => t === '-' ? -1 : t === '.' ? 0 : nm(t) || 0), last: b === n - 1 });
    });
    song.bars = bars; song.mel = bars.flatMap(b => { const m = b.mel.slice(0, 8); while (m.length < 8) m.push(0); return m; });
  }
  let fxIn = null, posMem = {};
  function startMusic() {
    if (!ac || !want || !cfg.music) { if (mus) fadeOut(mus); mus = null; return; }
    if (mus && mus.name === want) return;
    if (mus) { posMem[mus.name] = mus.step; fadeOut(mus); }
    const song = SONGS[want], g = ac.createGain(), t = ac.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 1.2); g.connect(musBus);
    const back = posMem[want] || 0, start = back ? Math.floor(back / 16 / 8) * 16 * 8 : 0; // volta do começo da seção em que parou
    mus = { name: want, song, g, step: start, next: t + 0.1 };
  }
  function fadeOut(m) { const t = ac.currentTime; try { m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); setTimeout(() => m.g.disconnect(), 1500); } catch (e) { } }
  function playStep(m, s, t) {
    const song = m.song, sd = 60 / song.bpm / 4, i = s % 16, bi = Math.floor(s / 16) % song.bars.length, bar = song.bars[bi], sec = bar.sec, ch = bar.ch, B = m.g, up = sec.up || 0;
    // melodia (+ segunda voz)
    if (i % 2 === 0) {
      const k = bi * 8 + i / 2, L = song.mel.length, n = song.mel[k % L];
      if (n > 0) {
        let len = 1; while (song.mel[(k + len) % L] === -1 && len < 8) len++;
        const dur = len * sd * 2 * 0.95, f = mf(n + up);
        tone({ bus: B, at: t, f, type: sec.lead, t: dur, v: sec.lv * (sec.lead === 'triangle' ? 1 : 1), hold: 0.6, vib: len > 2, fx: 1 });
        if (sec.counter) { let c = ch.tones.map(x => x + 12).filter(x => x <= n - 3).pop(); if (c === undefined) c = ch.tones[0]; tone({ bus: B, at: t, f: mf(c + up), type: 'triangle', t: dur, v: 0.07, hold: 0.6 }); }
      }
    }
    // baixo
    for (const [st, len, add] of BASS[sec.bass]) if (st === i) tone({ bus: B, at: t, f: mf(ch.bass + (add || 0)), type: sec.bass === 'gallop' || sec.bass === 'oct' ? 'sawtooth' : 'triangle', t: sd * len, v: sec.bass === 'gallop' || sec.bass === 'oct' ? 0.17 : 0.26, hold: 0.5, lp: sec.bass === 'gallop' || sec.bass === 'oct' ? 650 : 0 });
    // arpejo
    const A = ARP[sec.arp];
    if (A && A.stab) { if (A.stab.includes(i)) ch.tones.forEach(x => tone({ bus: B, at: t, f: mf(x + 12), type: 'square', t: sd * 0.8, v: 0.025 })); }
    else if (A && i % A.ev === 0) { const j = A.seq[(i / A.ev) % A.seq.length]; tone({ bus: B, at: t, f: mf(ch.tones[j] + 12 + (A.up || 0)), type: A.ev === 1 ? 'square' : 'triangle', t: sd * A.ev * 0.9, v: A.ev === 1 ? 0.024 : 0.045 }); }
    // pad suave no começo do compasso
    if (sec.pad && i === 0) ch.tones.forEach(x => tone({ bus: B, at: t, f: mf(x), type: 'triangle', t: sd * 16, v: 0.03, a: 0.35, hold: 0.7 }));
    // gotas de água (dungeon)
    if (sec.drip && Math.random() < 0.07) tone({ bus: B, at: t, f: mf(ch.tones[Math.floor(Math.random() * 3)] + 24), type: 'sine', t: 0.35, v: 0.05, fx: 1 });
    // bateria (+ virada no fim da seção)
    const D = DRUM[sec.drum] || {}, fill = sec.fill && bar.last && i >= 12;
    if (D.k && D.k.includes(i)) tone({ bus: B, at: t, f: 130, f2: 42, type: 'sine', t: 0.16, v: 0.42 });
    if ((D.s && D.s.includes(i) && !fill) || fill) noise({ bus: B, at: t, f: fill ? 1400 + (i - 12) * 300 : 1800, ft: 'bandpass', q: 0.6, t: 0.11, v: fill ? 0.07 + (i - 12) * 0.02 : 0.1 });
    if (D.h && D.h.includes(i)) noise({ bus: B, at: t, f: 7000, ft: 'highpass', t: 0.035, v: 0.022 });
    if (D.t && D.t.includes(i)) tone({ bus: B, at: t, f: 160, f2: 90, type: 'sine', t: 0.18, v: 0.25 });
  }
  setInterval(() => {
    if (!ac || !mus || ac.state !== 'running') return;
    const sd = 60 / mus.song.bpm / 4;
    if (mus.next < ac.currentTime - 0.3) mus.next = ac.currentTime + 0.05; // voltou de segundo plano
    while (mus.next < ac.currentTime + 0.15) { if (mus.next >= quietUntil) playStep(mus, mus.step, mus.next); mus.next += sd; mus.step++; }
  }, 40);
  function music(name) { want = name || null; if (!ac) return; if (!want) { if (mus) { posMem[mus.name] = mus.step; fadeOut(mus); } mus = null; return; } startMusic(); }
  function set(k, v) { cfg[k] = v; saveCfg(); applyVol(); if (k === 'music') { if (v) startMusic(); else { if (mus) fadeOut(mus); mus = null; } } }
  return { play, buzz, music, set, cfg, canVib, get track() { return mus && mus.name; }, get ready() { return !!ac && ac.state === 'running'; } };
})();

// toque em botões, abas e cartas (fora dos controles de combate, que têm sons próprios)
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('button, .card, [data-sk], [data-ot]');
  if (!b || b.disabled || b.closest('#dctl')) return;
  Sfx.play(b.classList.contains('tab') ? 'tab' : 'tap');
}, true);
