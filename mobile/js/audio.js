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
    osc.connect(g); out.connect(bus); osc.start(t0); osc.stop(t0 + d + 0.03);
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

  // ---------- trilhas (sequenciador chiptune) ----------
  // cada compasso tem 16 semicolcheias; mel: uma nota por colcheia (0 pausa, -1 segura a anterior)
  // ch: por compasso [baixo, nota1, nota2, nota3]
  const TRACKS = {
    base: { bpm: 92, lead: 'square', lv: 0.07, arpEvery: 4, arpV: 0.05, arpType: 'triangle', bass: [0, 8], bv: 0.26, hat: [4, 12], hv: 0.025,
      ch: [[38, 62, 65, 69], [36, 60, 64, 67], [34, 58, 62, 65], [33, 57, 61, 64], [38, 62, 65, 69], [36, 60, 64, 67], [34, 58, 62, 65], [33, 57, 61, 64]],
      mel: [74, -1, 77, 76, 74, -1, 69, -1, 72, -1, 76, 74, 72, -1, 67, -1, 70, -1, 74, 72, 70, 74, 77, -1, 76, -1, 73, -1, 69, 0, 0, 0,
        81, -1, 79, 77, 76, -1, 74, -1, 79, -1, 77, 76, 72, -1, 76, -1, 77, -1, 74, -1, 70, 72, 74, 77, 76, -1, -1, 73, 74, -1, 0, 0] },
    dungeon: { bpm: 100, lead: 'square', lv: 0.06, arpEvery: 2, arpV: 0.028, arpType: 'square', bass: [0, 4, 8, 12], bv: 0.24, kick: [0, 8], hat: [2, 6, 10, 14], hv: 0.02,
      ch: [[33, 57, 60, 64], [33, 57, 60, 64], [29, 57, 60, 65], [28, 56, 59, 64], [33, 57, 60, 64], [26, 57, 62, 65], [28, 56, 59, 64], [33, 57, 60, 64]],
      mel: [76, -1, -1, -1, 72, -1, 71, -1, 69, -1, -1, -1, 0, 0, 0, 0, 77, -1, 76, -1, 72, -1, 69, -1, 71, -1, -1, 68, -1, -1, 0, 0,
        69, -1, 72, -1, 76, -1, 81, -1, 77, -1, -1, -1, 74, -1, 77, -1, 76, -1, 74, -1, 71, -1, 68, -1, 69, -1, -1, -1, 0, 0, 0, 0] },
    boss: { bpm: 146, lead: 'square', lv: 0.07, arpEvery: 2, arpV: 0.03, arpType: 'square', bass: [0, 2, 4, 6, 8, 10, 12, 14], bv: 0.22, bassType: 'sawtooth', kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], hv: 0.03,
      ch: [[28, 55, 59, 64], [24, 55, 60, 64], [26, 54, 57, 62], [23, 54, 59, 63]],
      mel: [76, 76, 79, 76, 83, -1, 81, 79, 79, -1, 76, -1, 72, -1, 76, 79, 78, 78, 81, 78, 86, -1, 81, 78, 75, -1, 78, -1, 83, -1, -1, -1] },
    shop: { bpm: 116, lead: 'square', lv: 0.06, arpEvery: 2, arpV: 0.035, arpType: 'triangle', bass: [0, 6, 8, 14], bv: 0.26, hat: [2, 6, 10, 14], hv: 0.025, snare: [4, 12], sv: 0.05,
      ch: [[31, 55, 59, 62], [28, 55, 59, 64], [24, 55, 60, 64], [26, 54, 57, 62]],
      mel: [79, -1, 83, 86, 83, -1, 79, -1, 76, -1, 79, 83, 79, -1, 76, -1, 72, 76, 79, 84, 83, -1, 79, -1, 78, -1, 81, -1, 74, -1, 0, 0] }
  };
  function startMusic() {
    if (!ac || !want || !cfg.music) { mus = null; return; }
    if (mus && mus.name === want) return;
    mus = { name: want, tr: TRACKS[want], step: 0, next: ac.currentTime + 0.08 };
  }
  function playStep(tr, s, t) {
    const sd = 60 / tr.bpm / 4, i = s % 16, bars = tr.ch.length, bar = Math.floor(s / 16) % bars, ch = tr.ch[bar], B = musBus;
    if (i % 2 === 0) {
      const k = bar * 8 + i / 2, n = tr.mel[k % tr.mel.length];
      if (n > 0) { let len = 1; while (tr.mel[(k + len) % tr.mel.length] === -1 && len < 8) len++; tone({ bus: B, at: t, f: mf(n), type: tr.lead, t: len * sd * 2 * 0.95, v: tr.lv, hold: 0.55, vib: len > 2 }); }
    }
    if (tr.bass.includes(i)) tone({ bus: B, at: t, f: mf(ch[0] + (tr.bassType && i % 4 === 2 ? 12 : 0)), type: tr.bassType || 'triangle', t: sd * (tr.bass.length > 4 ? 1.8 : 3.6), v: tr.bv, hold: 0.5, lp: tr.bassType ? 700 : 0 });
    if (i % tr.arpEvery === 0) { const j = (i / tr.arpEvery) % 3; tone({ bus: B, at: t, f: mf(ch[1 + j] + 12), type: tr.arpType, t: sd * 0.9, v: tr.arpV }); }
    if (tr.kick && tr.kick.includes(i)) tone({ bus: B, at: t, f: 130, f2: 42, type: 'sine', t: 0.16, v: 0.45 });
    if (tr.snare && tr.snare.includes(i)) noise({ bus: B, at: t, f: 1800, ft: 'bandpass', q: 0.6, t: 0.12, v: tr.sv || 0.12 });
    if (tr.hat && tr.hat.includes(i)) noise({ bus: B, at: t, f: 7000, ft: 'highpass', t: 0.035, v: tr.hv });
  }
  setInterval(() => {
    if (!ac || !mus || ac.state !== 'running') return;
    const tr = mus.tr, sd = 60 / tr.bpm / 4;
    if (mus.next < ac.currentTime - 0.3) mus.next = ac.currentTime + 0.05; // voltou de segundo plano
    while (mus.next < ac.currentTime + 0.15) { if (mus.next >= quietUntil) playStep(tr, mus.step, mus.next); mus.next += sd; mus.step++; }
  }, 40);
  function music(name) { want = name || null; if (!ac) return; if (!want) { mus = null; return; } startMusic(); }

  function set(k, v) { cfg[k] = v; saveCfg(); applyVol(); if (k === 'music') { if (v) startMusic(); else mus = null; } }
  return { play, buzz, music, set, cfg, canVib, get track() { return mus && mus.name; }, get ready() { return !!ac && ac.state === 'running'; } };
})();

// toque em botões, abas e cartas (fora dos controles de combate, que têm sons próprios)
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('button, .card, [data-sk], [data-ot]');
  if (!b || b.disabled || b.closest('#dctl')) return;
  Sfx.play(b.classList.contains('tab') ? 'tab' : 'tap');
}, true);
