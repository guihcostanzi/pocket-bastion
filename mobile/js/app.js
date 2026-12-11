// =====================================================================
// Casca do app: escala pixel-perfect, navegação, HUD, salas, castelo,
// invocação, herói, alquimia, mercado rotativo, ouro offline e save.
// =====================================================================
'use strict';
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const hadSave = load();
  const phone = $('#phone'), cv = $('#cv'), ctx = cv.getContext('2d', { willReadFrequently: true }), scroller = $('#scroller'), spacer = $('#spacer');
  const W = 240; let VH = 520, scale = 1.625, screen = 'base', speed = 1;
  const L = new Lighting(W, VH);
  const paint = (c, s) => { c.width = s.w; c.height = s.h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s.cv, 0, 0); return c; };
  const icon = (name) => { const c = document.createElement('canvas'); paint(c, typeof name === 'string' ? SP[name] : name); return c; };
  const ih = n => `<canvas data-ico="${n}"></canvas>`;
  const paintAll = root => root.querySelectorAll('canvas[data-ico]').forEach(c => { const s = SP[c.dataset.ico]; if (s) paint(c, s); });
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const stars = n => '★'.repeat(n) + `<i>${'★'.repeat(Math.max(0, 3 - n))}</i>`;
  const wStars = n => n ? '★'.repeat(n) : '';
  const mercIco = { archer: 'icoBow', scout: 'icoDagger', sentinel: 'icoPotion' };
  const BIOC = { moss: '#36b061', mine: '#dba223', ice: '#55d8e3', lava: '#ff8a3d', void: '#a96ef0' };
  const CNAMES = { sword: 'Lâmina do Eclipse', dagger: 'Presas da Viúva', staff: 'Cajado do Vazio', hammer: 'Malho do Juízo', bow: 'Arco Sangrento', spear: 'Lança da Agonia', axe: 'Machado do Carrasco', scythe: 'Foice da Peste', crossbow: 'Besta Funesta', tome: 'Grimório Profano' };
  const wIco = w => w.cursed ? (w.type === 'sword' ? 'icoEclipse' : WEAPONS[w.type].ico) : SP['w_' + w.type + '_' + w.rar] ? 'w_' + w.type + '_' + w.rar : WEAPONS[w.type].ico;
  const wName = w => w.cursed ? w.cursed.name : (wCat(w.type + ':' + w.rar) || WEAPONS[w.type]).n;

  // ---------- estado global exposto às cenas ----------
  let runLoot = 0;
  const App = window.App = {
    addGold(v) { G.gold += v; runLoot += v; const n = $('#lootN'); if (n) n.textContent = fmt(runLoot); },
    ui: {}
  };
  $$('canvas[data-ico]').forEach(c => { const s = SP[c.dataset.ico]; if (s) paint(c, s); });
  paint($('#lootIco'), SP.coin);

  // ---------- escala ----------
  function layout() {
    const pw = phone.clientWidth, ph = phone.clientHeight;
    scale = pw / W; VH = Math.ceil(ph / scale);
    cv.width = W; cv.height = VH; ctx.imageSmoothingEnabled = false;
    L.resize(W, VH); Dungeon.resize(VH); Market.resize(VH);
    spacer.style.height = (Base.WH * scale + 92) + 'px';
    placeLabels(); if (lvBuilt) lvLayout();
    const top = Math.round(Math.min(ph * 0.47, 262 * scale)) + 'px';
    $('.mpanel').style.top = top; $('.hpanel').style.top = top;
  }

  // ---------- rótulos das salas e do castelo ----------
  const upSvg = '<svg class="up" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1l5 6H8v4H4V7H1z" fill="#2a1606"/></svg>';
  const labels = {};
  function mkLabel(id) {
    const el = document.createElement('div'); el.className = 'rl'; spacer.appendChild(el);
    const b = document.createElement('button'); b.className = 'btn sm'; b.style.position = 'absolute'; spacer.appendChild(b);
    labels[id] = { el, b, sig: '' }; return labels[id];
  }
  function buildLabels() { mkLabel('castle'); Base.rooms.forEach(r => mkLabel(r.id)); refreshLabels(true); }
  function labelData(id) {
    if (id === 'castle') {
      const c = G.castle, cap = c.lvl >= Eco.castleMax(), last = c.stage >= 5 && cap;
      const need = cap && !last ? CASTLE.bt[c.stage] : null, cost = CASTLE.cost(c.lvl);
      return { chip: `<b>${CASTLE.stages[c.stage]} <span>Nv ${c.lvl}</span></b><span class="r">+${Math.round((Eco.castleMult() - 1) * 100)}% ouro</span>`, btn: last ? 'Completo' : need ? 'Evoluir' : `${upSvg}<span>${fmt(cost)}</span>`, cls: last ? 'dk' : need ? (Eco.has(need) ? 'g' : 'g no') : (G.gold >= cost ? '' : 'no'), act: 'castle' };
    }
    const d = roomDef(id), r = G.rooms[id];
    if (d.gate) return { btn: 'Descer à dungeon', cls: 'g', act: 'gate' };
    if (!r.dug) { const locked = Eco.lockOf(d); return { chip: `<b>${d.n}</b><span>${locked ? Eco.lockTxt(d) : 'Soterrada'}</span>`, btn: locked ? 'Bloqueada' : `Escavar · ${fmt(d.dig)}`, cls: locked ? 'dk no' : (G.gold >= d.dig ? '' : 'dk'), act: 'dig', col: 1 }; }
    if (id === 'shrine') return { chip: `<b>${d.n} <span>Portal Nv ${Eco.shrineLvl()}</span></b><span>Armas e mercenários</span>`, btn: 'Invocar', cls: 'v', act: 'summon' };
    if (id === 'alchemy') return { chip: `<b>${d.n}</b><span>Funde 5 → 1</span>`, btn: 'Fundir', cls: 'g', act: 'alch' };
    const bt = Eco.needsBt(id), cost = Eco.cost(id), maxed = r.tier >= 3 && r.lvl >= Eco.maxLvl(id);
    return { chip: `<b>${d.n} <span>Nv ${r.lvl}${r.tier ? ' · T' + r.tier : ''}</span></b><span class="r">+${fmt(Eco.rate(id))}/s${id === 'mine' ? ' · cristais' : ''}</span>`, btn: maxed ? 'Máx.' : bt ? 'Evoluir' : `${upSvg}<span>${fmt(cost)}</span>`, cls: maxed ? 'dk' : bt ? (Eco.has(d.bt[r.tier]) ? 'g' : 'g no') : (G.gold >= cost ? '' : 'no'), act: 'up' };
  }
  function refreshLabels(force) {
    Object.keys(labels).forEach(id => {
      const o = labels[id], d = labelData(id), sig = JSON.stringify(d);
      if (!force && sig === o.sig) return; o.sig = sig;
      o.el.innerHTML = d.chip ? `<div class="chip">${d.chip}</div>` : ''; o.el.style.display = d.chip ? '' : 'none';
      o.b.className = 'btn sm ' + d.cls; o.b.innerHTML = d.btn; o.b.dataset.act = d.act; o.b.dataset.id = id; o.col = d.col;
    });
    placeLabels();
  }
  function placeLabels() {
    Object.keys(labels).forEach(id => {
      const o = labels[id], el = o.el, b = o.b, s = scale;
      b.style.transform = ''; b.style.left = 'auto'; b.style.right = 'auto';
      if (id === 'castle') { el.style.left = (6 * s) + 'px'; el.style.top = (72 * s) + 'px'; b.style.right = (6 * s) + 'px'; b.style.top = (73 * s) + 'px'; return; }
      const r = Base.rooms.find(q => q.id === id), g = r.g;
      el.style.transform = '';
      if (id === 'gate') { b.style.left = (g.cx * s) + 'px'; b.style.transform = 'translateX(-50%)'; b.style.top = ((g.y1 - 34) * s) + 'px'; return; }
      if (o.col) { el.style.left = (g.cx * s) + 'px'; el.style.transform = 'translateX(-50%)'; el.style.top = ((g.y0 + 34) * s) + 'px'; b.style.left = (g.cx * s) + 'px'; b.style.transform = 'translateX(-50%)'; b.style.top = ((g.y0 + 66) * s) + 'px'; return; }
      el.style.left = ((g.x0 + 4) * s) + 'px'; el.style.top = ((g.y0 + 4) * s) + 'px';
      if (id === 'shrine') { b.style.left = (g.cx * s) + 'px'; b.style.transform = 'translateX(-50%)'; b.style.top = ((g.y1 - 24) * s) + 'px'; return; }
      b.style.right = ((W - g.x1 + 4) * s) + 'px'; b.style.top = ((g.y0 + 5) * s) + 'px';
    });
  }

  // ---------- navegação ----------
  function setScreen(s) {
    screen = s; if (!document.body.classList.contains('inrun')) Sfx.music('town'); // a mesma trilha em todas as telas; só a corrida na dungeon troca
    $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.tab === s));
    $$('.jump button').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === s));
    scroller.classList.toggle('hidden', s !== 'base');
    $('#ui-dungeon').classList.toggle('hidden', s !== 'dungeon');
    $('#ui-market').classList.toggle('hidden', s !== 'market');
    $('#ui-hero').classList.toggle('hidden', s !== 'hero');
    $('#ui-shop').classList.toggle('hidden', s !== 'shop');
    $('#rRate').classList.toggle('hidden', s !== 'base');
    { const h = $('#hint'); h.style.transition = s === 'base' ? '' : 'none'; h.style.opacity = s === 'base' && !scrolledOnce ? 1 : 0; if (s !== 'base') requestAnimationFrame(() => h.style.transition = ''); }
    closeAll();
    if (s === 'dungeon') { const p = Dungeon.phase; if (p === 'idle' || p === 'done') showFloors(); else dMode('run'); }
    else { $('#dsel').classList.add('hidden'); $('#dres').classList.add('hidden'); document.body.classList.remove('inrun'); }
    if (s === 'market') { const d = $('.tab[data-tab=market] .dot'); if (d) d.remove(); renderMarket(); }
    if (s === 'hero') renderHero();
    if (s === 'shop') { shopSel = G.hero.outfit || 'base'; renderShop(); }
    updGoal();
    try { history.replaceState(null, '', '#' + s); } catch (e) { }
  }
  $$('.tab').forEach(t => t.addEventListener('click', () => setScreen(t.dataset.tab)));
  $('.tabbar').addEventListener('transitionend', () => Skin.scan());
  // chips do topo: atalhos
  $('.res.gold').addEventListener('click', () => setScreen('base'));
  $('.res.cry').addEventListener('click', () => { setScreen('base'); openSummon(); });
  $('.res.sh').addEventListener('click', () => setScreen('market'));
  $$('.res').forEach(r => { r.setAttribute('role', 'button'); r.style.cursor = 'pointer'; });
  $$('.jump button').forEach(b => b.addEventListener('click', () => setScreen(b.dataset.go)));
  let hintT = 0, scrolledOnce = false;
  function flashHint(txt) { if (/insuficiente|Sem tochas|Faltam/.test(txt)) { Sfx.play('deny'); Sfx.buzz(25); } const h = $('#hint'); h.textContent = txt; h.style.opacity = 1; clearTimeout(hintT); hintT = setTimeout(() => h.style.opacity = 0, 2400); }
  function ping() { if (screen !== 'market' && !$('.tab[data-tab=market] .dot')) { const d = document.createElement('span'); d.className = 'dot'; $('.tab[data-tab=market]').appendChild(d); } }

  // ---------- objetivo atual ----------
  function goal() {
    const r = G.rooms;
    if (G.castle.lvl === 1) return ['Restaure o castelo', 'castle'];
    if (!r.shrine.dug) return [`Escave o Santuário · ${fmt(roomDef('shrine').dig)} ouro`, 'shrine'];
    if (!G.stats.summons) return ['Invoque no Santuário', 'shrine'];
    if (!G.floors.clears[0]) return ['Vença o Andar 1 da dungeon', 'gate'];
    if (!r.forge.dug) return [`Escave a Forja · ${fmt(roomDef('forge').dig)} ouro`, 'forge'];
    if (G.castle.stage < 1) return ['Leve o castelo ao Acampamento', 'castle'];
    if (!r.mine.dug) return [`Escave a Mina · ${fmt(roomDef('mine').dig)} ouro`, 'mine'];
    if (G.floors.unlocked < 10) return ['Derrote o Rei Ossudo (Andar 10)', 'gate'];
    if (!r.alchemy.dug && G.castle.stage >= 2) return ['Escave a Alquimia', 'alchemy'];
    const nx = ROOMS.find(q => q.need && !r[q.id].dug && r[q.need].dug); if (nx && G.gold >= nx.dig * 0.3) return [`Escave: ${nx.n} · ${fmt(nx.dig)} ouro`, nx.id];
    if (G.castle.stage < 5) return [`Rumo a: ${CASTLE.stages[G.castle.stage + 1]}`, 'castle'];
    return [`Desça a dungeon · Andar ${G.floors.unlocked}/100`, 'gate'];
  }
  let goalAct = null;
  function updGoal() { const el = $('#goal'); if (screen !== 'base') { el.classList.add('hidden'); return; } const [t, a] = goal(); goalAct = a; const h = `<b>Objetivo:</b> ${esc(t)}`; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = `<span>${h}</span>`; el.prepend(icon('icoScroll')); } el.classList.remove('hidden'); }
  $('#goal').addEventListener('click', () => goalAct === 'gate' ? setScreen('dungeon') : scrollToRoom(goalAct));
  function scrollToRoom(id) { const y = id === 'castle' ? 0 : (Base.rooms.find(r => r.id === id).y - 60) * scale; scroller.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }

  // ---------- base: rolagem e toques ----------
  scroller.addEventListener('scroll', () => { Base.setScroll(scroller.scrollTop / scale); if (!scrolledOnce && scroller.scrollTop > 40) { scrolledOnce = true; $('#hint').style.opacity = 0; } }, { passive: true });
  scroller.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) return act(b.dataset.act, b.dataset.id, true);
    const rect = cv.getBoundingClientRect(), wx = (e.clientX - rect.left) / scale, wy = (e.clientY - rect.top) / scale + scroller.scrollTop / scale;
    if (wy < Base.GROUND) return openCastle();
    const r = Base.roomAt(wx, wy); if (!r) return;
    const st = G.rooms[r.id];
    if (r.def.gate) return setScreen('dungeon');
    if (!st.dug) return openDig(r.id);
    if (r.def.base && st.store >= 1) { Base.collect(r); Sfx.play('coin'); Sfx.play('loot', { v: 0.6 }); Sfx.buzz(10); return; }
    act(r.id === 'shrine' ? 'summon' : r.id === 'alchemy' ? 'alch' : 'up', r.id, false);
  });
  function act(a, id, quick) {
    if (a === 'gate') return setScreen('dungeon');
    if (a === 'summon') return openSummon();
    if (a === 'alch') return openAlchemy();
    if (a === 'dig') return openDig(id);
    if (a === 'castle') { if (quick && G.castle.lvl < Eco.castleMax() && G.gold >= CASTLE.cost(G.castle.lvl)) return castleUp(); return openCastle(); }
    if (a === 'up') { if (quick && !Eco.needsBt(id) && G.gold >= Eco.cost(id)) return roomUp(id); return openRoom(id); }
  }

  // ---------- folhas ----------
  const scrim = $('#scrim'), sheet = $('#sheet');
  let sheetFor = null;
  function openSheet(html, key) { sheetFor = key || null; $('#sheetBody').innerHTML = html; paintAll($('#sheetBody')); sheet.classList.add('on'); scrim.classList.add('on'); }
  function closeAll() { sheet.classList.remove('on'); scrim.classList.remove('on'); $('#summon').classList.remove('on'); sheetFor = null; }
  scrim.addEventListener('click', closeAll);
  $$('[data-close]').forEach(b => b.addEventListener('click', closeAll));
  const matChip = (k, need) => { const have = G.mats[k] || 0, m = MATS[k]; return `<span class="mat${have < need ? ' lack' : ''}" style="--rc:${RINFO[m.r].c}">${ih('m_' + k)}${m.n} ${have}/${need}</span>`; };
  const whereFrom = req => { const miss = Object.keys(req).filter(k => (G.mats[k] || 0) < req[k]); if (!miss.length) return ''; const t = Math.max(...miss.map(k => MATS[k].f)), f = tierFloor(t); return `<p class="desc" style="margin-top:0">Caem a partir do Andar ${f} (${FLOORS[f - 1].n})${t > 1 ? ' ou via Alquimia/Mercado' : ''}.</p>`; };

  function openRoom(id) {
    const d = roomDef(id), r = G.rooms[id];
    if (!r.dug) return openDig(id);
    const bt = Eco.needsBt(id), maxed = r.tier >= 3 && r.lvl >= Eco.maxLvl(id), rate = Eco.rate(id), next = Eco.rate(id, r.lvl + 1);
    let extra = '';
    if (id === 'forge') extra = `<div class="stat"><span>Bônus de ATK do herói</span><b>+${(0.5 * r.lvl + 5 * r.tier).toFixed(1)}%</b></div>`;
    if (id === 'mine') extra = `<div class="stat"><span>Cristais</span><b>+${(Eco.crystalRate() * 60).toFixed(1)}/min</b></div>`;
    if (id === 'tavern') extra = `<div class="stat"><span>Ouro offline até</span><b>${Eco.offlineCapH()}h</b></div>`;
    let low;
    if (maxed) low = `<div class="acts" style="margin-top:14px"><button class="btn dk" disabled>Nível máximo</button></div>`;
    else if (bt) { const req = d.bt[r.tier]; low = `<div class="stat"><span>Evolução para Tier ${r.tier + 1}</span><span class="lv">visual novo + produção ×${(1 + 0.6 * (r.tier + 1)).toFixed(1)}</span></div><div class="mats">${Object.keys(req).map(k => matChip(k, req[k])).join('')}</div>${whereFrom(req)}<div class="acts"><button class="btn g" data-gate>Ir à dungeon</button><button class="btn" id="doBt" ${Eco.has(req) ? '' : 'disabled'}>Evoluir tier</button></div>`; }
    else { const lv0 = 25 * r.tier, k = (r.lvl - lv0) / 25; low = `<div class="lv" style="margin-top:10px">Evolução de tier no Nv ${Eco.maxLvl(id)}</div><div class="prog"><i style="width:${k * 100}%"></i></div><div class="acts" style="margin-top:14px"><button class="btn${G.gold >= Eco.cost(id) ? '' : ' no'}" id="doUp">${upSvg} Melhorar · ${fmt(Eco.cost(id))}</button></div>`; }
    openSheet(`<h3 id="shTitle">${d.n}</h3><div class="lv">Nível ${r.lvl} · Tier ${r.tier}</div><p class="desc">${d.desc}</p>
      <div class="stat"><span>Produção</span><span><b>+${fmt(rate)}/s</b>${!bt && !maxed ? `<span class="ar">→</span><b>+${fmt(next)}/s</b>` : ''}</span></div>
      <div class="stat"><span>Armazena até</span><span>${fmt(Eco.cap(id))}</span></div>${extra}${low}`, 'room:' + id);
    const up = $('#doUp'); if (up) up.addEventListener('click', () => { if (roomUp(id)) openRoom(id); });
    const b = $('#doBt'); if (b) b.addEventListener('click', () => { const req = d.bt[r.tier]; if (!Eco.has(req)) return; Eco.spend(req); r.tier++; Base.rebuildRoom(id); Base.upgradeFx(id, 'TIER ' + r.tier); Sfx.play('legend'); Sfx.buzz([30, 40, 60]); save(); refreshLabels(); openRoom(id); });
    const g = $('#sheetBody [data-gate]'); if (g) g.addEventListener('click', () => setScreen('dungeon'));
  }
  function roomUp(id) {
    const r = G.rooms[id], c = Eco.cost(id);
    if (Eco.needsBt(id)) { openRoom(id); return false; }
    if (G.gold < c) { flashHint('Ouro insuficiente'); return false; }
    G.gold -= c; r.lvl++; Base.upgradeFx(id, '+1'); Sfx.play('upgrade'); Sfx.buzz(15);
    if (id === 'tavern' && r.lvl % 6 === 0) Base.rebuildRoom(id);
    refreshLabels(); return true;
  }
  function openDig(id) {
    const d = roomDef(id), locked = Eco.lockOf(d);
    openSheet(`<h3 id="shTitle">${d.n}</h3><div class="lv">Sala soterrada</div><p class="desc">${d.desc}</p>
      ${locked ? `<div class="stat"><span>Requisito</span><b style="color:#e4674f">${Eco.lockTxt(d)}</b></div>` : ''}
      <div class="stat"><span>Custo da escavação</span><b style="color:var(--gold)">${fmt(d.dig)} ouro</b></div>
      <div class="acts" style="margin-top:14px"><button class="btn dk" data-close2>Agora não</button><button class="btn${G.gold >= d.dig ? '' : ' no'}" id="doDig" ${locked ? 'disabled' : ''}>Escavar</button></div>`, 'dig:' + id);
    $('[data-close2]').addEventListener('click', closeAll);
    $('#doDig').addEventListener('click', () => {
      if (locked) { flashHint(Eco.lockTxt(d)); return; }
      if (G.gold < d.dig) { flashHint('Ouro insuficiente'); return; }
      G.gold -= d.dig; G.rooms[id].dug = true; closeAll(); Base.digFx(id); Sfx.play('dig'); Sfx.buzz([25, 100, 25, 100, 25]); save(); refreshLabels();
      if (id === 'shrine') flashHint('Santuário aberto: toque em Invocar');
    });
  }
  function openCastle() {
    const c = G.castle, cap = c.lvl >= Eco.castleMax(), last = c.stage >= 5 && cap, need = cap && !last ? CASTLE.bt[c.stage] : null, cost = CASTLE.cost(c.lvl);
    let low;
    if (last) low = `<p class="desc">A Cidadela está completa. Todo o ouro rende +${Math.round((Eco.castleMult() - 1) * 100)}%.</p>`;
    else if (need) low = `<div class="stat"><span>Próximo estágio</span><b style="color:var(--gold)">${CASTLE.stages[c.stage + 1]}</b></div><div class="mats">${Object.keys(need).map(k => matChip(k, need[k])).join('')}</div>${whereFrom(need)}<div class="acts"><button class="btn g" data-gate>Ir à dungeon</button><button class="btn" id="doStage" ${Eco.has(need) ? '' : 'disabled'}>Reconstruir</button></div>`;
    else low = `<div class="lv" style="margin-top:6px">Rumo a ${CASTLE.stages[c.stage + 1] || ''}: ${c.lvl - 5 * c.stage}/5</div><div class="prog"><i style="width:${(c.lvl - 1 - 5 * c.stage) / 5 * 100 + 20}%"></i></div><div class="acts" style="margin-top:14px"><button class="btn${G.gold >= cost ? '' : ' no'}" id="doCastle">${upSvg} Restaurar · ${fmt(cost)}</button></div>`;
    openSheet(`<h3 id="shTitle">Castelo · ${CASTLE.stages[c.stage]}</h3><div class="lv">Nível ${c.lvl} · estágio ${c.stage + 1}/6</div>
      <p class="desc">Cada nível restaura um pedaço do castelo e aumenta todo o ouro. A cada 5 níveis, o castelo muda de estágio com materiais da dungeon.</p>
      <div class="stat"><span>Bônus de ouro</span><b>+${Math.round((Eco.castleMult() - 1) * 100)}%</b></div>
      <div class="stat"><span>Ouro offline até</span><span>${Eco.offlineCapH()}h</span></div>${low}`, 'castle');
    const b = $('#doCastle'); if (b) b.addEventListener('click', () => { if (castleUp()) openCastle(); });
    const s = $('#doStage'); if (s) s.addEventListener('click', () => { if (!Eco.has(need)) return; Eco.spend(need); c.stage++; c.lvl++; Base.rebuildSurface(); Base.castleFx(CASTLE.stages[c.stage]); Sfx.play('legend'); Sfx.buzz([40, 40, 80]); save(); refreshLabels(); openCastle(); });
    const g = $('#sheetBody [data-gate]'); if (g) g.addEventListener('click', () => setScreen('dungeon'));
  }
  function castleUp() {
    const c = G.castle, cost = CASTLE.cost(c.lvl);
    if (c.lvl >= Eco.castleMax()) { openCastle(); return false; }
    if (G.gold < cost) { flashHint('Ouro insuficiente'); return false; }
    G.gold -= cost; c.lvl++; Base.rebuildSurface(); Base.castleFx('NV ' + c.lvl); Sfx.play('upgrade'); Sfx.buzz(15); save(); refreshLabels(); return true;
  }

  // ---------- alquimia ----------
  function openAlchemy() {
    const rows = Object.keys(MATS).filter(k => (G.mats[k] || 0) > 0 && MATS[k].r !== 'mythic').sort((a, b) => ri(MATS[a].r) - ri(MATS[b].r));
    const html = rows.length ? rows.map(k => { const m = MATS[k], n = G.mats[k] || 0, nx = RARS[ri(m.r) + 1]; return `<div class="trn">${ih('m_' + k)}<div><b style="color:${RINFO[m.r].c}">${m.n} ×${n}</b><span>5 → 1 material ${RINFO[nx].n.toLowerCase()}</span></div><button class="btn g sm" data-fuse="${k}" ${n >= 5 ? '' : 'disabled'}>Fundir</button></div>`; }).join('') : '<p class="desc">Sem materiais. Eles caem dos baús da dungeon.</p>';
    openSheet(`<h3 id="shTitle">Alquimia</h3><div class="lv">Caldeirão de transmutação</div><p class="desc">Funde 5 materiais de uma raridade em 1 da raridade acima, sorteado entre os andares que você já alcançou.</p><div style="max-height:46vh;overflow:auto">${html}</div>`, 'alch');
    $$('#sheetBody [data-fuse]').forEach(b => b.addEventListener('click', () => fuse(b.dataset.fuse)));
  }
  function fuse(k) {
    if ((G.mats[k] || 0) < 5) return;
    const nx = RARS[ri(MATS[k].r) + 1], top = Math.min(5, Math.max(MATS[k].f + 1, FLOORS[G.floors.unlocked - 1].tier));
    let pool = Object.keys(MATS).filter(q => MATS[q].r === nx && MATS[q].f <= top); if (!pool.length) pool = Object.keys(MATS).filter(q => MATS[q].r === nx);
    const out = pool[Math.floor(Math.random() * pool.length)];
    G.mats[k] -= 5; Eco.addMat(out, 1); save(); Sfx.play('magic'); Sfx.play('upgrade', { dl: 0.15 });
    App.ui.toast({ rar: RINFO[nx], name: MATS[out].n, ico: 'm_' + out, extra: 'Transmutado de 5× ' + MATS[k].n });
    openAlchemy();
  }

  // ---------- invocação ----------
  let banner = 'weapons';
  const sm = { phase: 'idle', t: 0, res: [], best: 'common', shown: 0, parts: new Particles() };
  const scv = $('#scv'), sctx = scv.getContext('2d'); sctx.imageSmoothingEnabled = false;
  function summonMeta() {
    $('#portalLv').textContent = 'Portal Nv ' + Eco.shrineLvl();
    $('#pity').textContent = 'Épico+ garantido em ' + G.pity;
    $('#scrollN').textContent = G.scrolls ? G.scrolls + ' pergaminhos' : '';
    $('#rates').textContent = Eco.summonRates().map((v, i) => `${RINFO[RARS[i]].n} ${v}%`).join(' · ');
    const lab = (n, el) => { el.innerHTML = G.scrolls >= n ? `${ih('icoScroll')}${n}` : `${ih('crystal')}${n === 10 ? 900 : 100}`; paintAll(el); };
    lab(1, $('#c1')); lab(10, $('#c10'));
  }
  function openSummon() { closeAll(); if (!G.rooms.shrine.dug) return openDig('shrine'); summonMeta(); $('#summon').classList.add('on'); }
  $$('.banner button').forEach(b => b.addEventListener('click', () => { banner = b.dataset.bn; $$('.banner button').forEach(x => x.setAttribute('aria-selected', x === b)); $('#res10').innerHTML = ''; }));
  function summon(n) {
    if (sm.phase !== 'idle' && sm.phase !== 'done') return;
    if (G.scrolls >= n) G.scrolls -= n;
    else { const cost = n === 10 ? 900 : 100; if (G.crystals < cost) { flashHint('Cristais insuficientes: a Mina produz mais'); return; } G.crystals -= cost; }
    const rates = Eco.summonRates(); sm.res = [];
    for (let k = 0; k < n; k++) {
      let r = Eco.rollRar(rates); G.pity--;
      if (G.pity <= 0 && ri(r) < 2) r = 'epic';
      if (n === 10 && k === 9 && !sm.res.some(x => ri(x.r) >= 1) && r === 'common') r = 'rare';
      if (ri(r) >= 2) G.pity = 50;
      let it;
      if (banner === 'weapons') { const key = Eco.rollWeapon(r), t = key.split(':')[0], nw = Eco.addWeapon(key); it = { r, n: WCAT[key].n, ico: 'w_' + t + '_' + r, nw, st: G.weapons[key].st }; }
      else { const t = Object.keys(MERCS)[Math.floor(Math.random() * 3)], key = t + ':' + r, nw = Eco.addMerc(key); it = { r, n: MERCS[t].n, ico: MERCS[t].spr + 'F', nw, st: G.mercs[key].st }; }
      sm.res.push(it);
    }
    G.rooms.shrine.xp += n; G.stats.summons += n;
    sm.best = sm.res.reduce((a, b) => ri(b.r) > ri(a) ? b.r : a, 'common');
    sm.phase = 'charge'; sm.t = 0; sm.shown = 0; $('#res10').innerHTML = ''; Sfx.play('charge'); Sfx.buzz([10, 60, 10, 60, 10, 60, 10]);
    summonMeta(); save(); refreshLabels();
  }
  $('#sum1').addEventListener('click', () => summon(1)); $('#sum10').addEventListener('click', () => summon(10));
  function summonStep() {
    sm.t++; sm.parts.update();
    if (sm.phase === 'charge' && sm.t > 50) { sm.phase = 'burst'; sm.t = 0; Sfx.play('burst'); Sfx.buzz(ri(sm.best) >= 3 ? [60, 40, 60, 40, 200] : ri(sm.best) >= 2 ? [40, 40, 90] : 40); for (let k = 0; k < 60; k++) { const a = Math.random() * 6.28, s = 0.6 + Math.random() * 2; sm.parts.emit({ x: 60, y: 58, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 40, col: k % 2 ? RINFO[sm.best].c : '#fff', drag: 0.96 }); } }
    if (sm.phase === 'burst' && sm.t % 6 === 0 && sm.shown < sm.res.length) {
      const it = sm.res[sm.shown++]; Sfx.play('reveal', { p: Math.pow(2, ri(it.r) * 3 / 12 + (sm.shown - 1) * 0.5 / 12) }); if (ri(it.r) >= 3) Sfx.play('legend'); const d = document.createElement('div'); d.className = 'rc'; d.style.setProperty('--rc', RINFO[it.r].c); d.title = it.n + ' · ' + RINFO[it.r].n + (it.nw ? ' · nova' : ' · +estrela');
      d.appendChild(icon(it.ico)); d.insertAdjacentHTML('beforeend', it.nw ? '<span class="nw">NOVA</span>' : `<span class="nw" style="background:#f6cf4a">${it.st ? '★'.repeat(it.st) : '+1'}</span>`); $('#res10').appendChild(d);
      if (sm.shown === sm.res.length) { sm.phase = 'done'; sm.t = 0; }
    }
    if (sm.phase !== 'idle' && sm.phase !== 'charge' && sm.t % 3 === 0) sm.parts.emit({ x: 52 + Math.random() * 16, y: 90, vy: -0.8 - Math.random(), life: 40, col: RINFO[sm.best].c });
    if (sm.phase === 'idle' && sm.t % 5 === 0) { const a = Math.random() * 6.28; sm.parts.emit({ x: 60 + Math.cos(a) * 30, y: 58 + Math.sin(a) * 38, vx: -Math.cos(a) * 0.4, vy: -Math.sin(a) * 0.4, life: 50, col: '#d6aeff' }); }
  }
  function summonDraw() {
    const x = sctx, t = sm.t, T = performance.now() / 16;
    x.clearRect(0, 0, 120, 120);
    const sp = sm.phase === 'charge' ? 0.05 + t * 0.006 : 0.03;
    for (let k = 0; k < 64; k++) { const a = k / 64 * 6.283 + T * 0.01; if ((k + (T >> 3)) % 4 === 0) continue; x.fillStyle = k % 8 === 0 ? '#efffff' : '#55d8e3'; x.fillRect(Math.round(60 + Math.cos(a) * 52), Math.round(104 + Math.sin(a) * 9), 2, 1); }
    for (let k = 0; k < 120; k++) { const a = k / 120 * 6.283; const ox = Math.cos(a), oy = Math.sin(a); for (let w = 0; w < 5; w++) { const c = rc(R.stone, 0.55 - oy * 0.25 - ox * 0.1 + (((k / 6) | 0) & 1 ? 0 : -0.1) + (hash(k, w, 3) < 0.12 ? -0.25 : 0), k, w); x.fillStyle = `rgb(${c})`; x.fillRect(Math.round(60 + ox * (30 + w + (hash(k >> 2, 1, 9) < 0.25 && w > 3 ? -1 : 0))), Math.round(58 + oy * (40 + w)), 1, 1); } }
    for (let k = 0; k < 220; k++) { const a = k * 0.33 + T * sp * 3, rr = k / 220; const c = rc(sm.phase === 'idle' ? R.magic : sm.best === 'mythic' ? R.crystal : sm.best === 'legend' ? R.gold : R.magic, 1 - rr * 0.75, k, T >> 2); x.fillStyle = `rgb(${c})`; x.fillRect(Math.round(60 + Math.cos(a) * rr * 28), Math.round(58 + Math.sin(a) * rr * 37), 1, 1); }
    if (sm.phase === 'charge') { x.fillStyle = '#ffffff'; const r = t / 50 * 6; x.fillRect(60 - r / 2, 58 - r / 2, r, r); }
    if (sm.phase === 'burst' || sm.phase === 'done') {
      const col = RINFO[sm.best].c; x.globalAlpha = 0.55; x.fillStyle = col; for (let i = -10; i <= 10; i++) if ((i + (T | 0)) % 3) x.fillRect(60 + i, 0, 1, 120); x.globalAlpha = 1;
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + T * 0.02; x.fillStyle = col; for (let r = 14; r < 26; r += 2) x.fillRect(Math.round(60 + Math.cos(a) * r), Math.round(58 + Math.sin(a) * r), 1, 1); }
      const best = sm.res.find(i => i.r === sm.best); if (best) { const s = SP[best.ico]; const k = Math.min(3, 1 + (sm.phase === 'done' ? 3 : t / 8)); const w = s.w * k, h = s.h * k; x.drawImage(s.cv, Math.round(60 - w / 2), Math.round(58 - h / 2 + Math.sin(T / 10) * 2), Math.round(w), Math.round(h)); }
    }
    sm.parts.draw(x);
  }

  // ---------- herói ----------
  let htab = 'train', heroLookKey = '', heroImg = null;
  const heroSprites = () => { const k = JSON.stringify([G.hero.gender, G.hero.skin, G.hero.hair, G.hero.style, G.hero.eyes, G.hero.outfit]); if (k !== heroLookKey) { heroLookKey = k; heroImg = buildHero(G.hero); } return heroImg; };
  function renderHero() {
    const s = Eco.heroStats(); $('#hName').textContent = G.hero.name || 'Herói'; $('#hPow').textContent = fmt(Eco.power());
    const box = $('#hlist'), h = G.hero, LK = HERO_LOOK;
    if (htab === 'look') {
      const seg = (key, list, fn) => `<div class="seg">${list.map((v, i) => fn(v, i, h[key] === i || h[key] === v)).join('')}</div>`;
      box.innerHTML = `
        <div class="opt"><span>Nome</span><input class="nm" id="hNameIn" maxlength="14" value="${esc(h.name || 'Herói')}" aria-label="Nome do herói"></div>
        <div class="opt"><span>Corpo</span>${seg('gender', ['m', 'f'], (v, i, on) => `<button data-k="gender" data-v="${v}" aria-pressed="${on}">${v === 'm' ? 'Masculino' : 'Feminino'}</button>`)}</div>
        <div class="opt"><span>Pele</span>${seg('skin', LK.skins, (v, i, on) => `<button class="sw" data-k="skin" data-v="${i}" aria-pressed="${on}" aria-label="${v[0]}" style="background:${v[2]}"></button>`)}</div>
        <div class="opt"><span>Cabelo</span>${seg('style', LK.styles, (v, i, on) => `<button data-k="style" data-v="${i}" aria-pressed="${on}">${v[1]}</button>`)}</div>
        <div class="opt"><span>Cor do cabelo</span>${seg('hair', LK.hairs, (v, i, on) => `<button class="sw" data-k="hair" data-v="${i}" aria-pressed="${on}" aria-label="${v[0]}" style="background:${v[2]}"></button>`)}</div>
        <div class="opt"><span>Olhos</span>${seg('eyes', LK.eyes, (v, i, on) => `<button class="sw" data-k="eyes" data-v="${i}" aria-pressed="${on}" aria-label="${v[0]}" style="background:${v[1]}"></button>`)}</div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; h[k] = k === 'gender' ? b.dataset.v : +b.dataset.v; save(); renderHero(); }));
      $('#hNameIn').addEventListener('change', e => { h.name = e.target.value.trim().slice(0, 14) || 'Herói'; save(); $('#hName').textContent = h.name; });
    } else if (htab === 'train') {
      const row = (k, ico, nm, cur, nx) => `<div class="trn">${ih(ico)}<div><b>${nm} · Nv ${h[k]}</b><span>${cur} → ${nx}</span></div><button class="btn sm${G.gold >= Eco.heroCost(k) ? '' : ' no'}" data-tr="${k}">${upSvg}${fmt(Eco.heroCost(k))}</button></div>`;
      const ns = k => { h[k]++; const v = Eco.heroStats(); h[k]--; return v; };
      box.innerHTML = row('atk', 'icoSword', 'Ataque', s.atk, ns('atk').atk) + row('hp', 'icoPotion', 'Vida', s.hp, ns('hp').hp) + row('crit', 'icoKey', 'Crítico', Math.round(s.crit * 100) + '%', Math.round(ns('crit').crit * 100) + '%')
        + `<div class="sect">Arma equipada</div><div class="trn">${ih(wIco(s.w))}<div><b style="color:${RINFO[s.w.rar].c}">${esc(wName(s.w))} ${wStars(s.w.st)}</b><span>Dano ${fmt(s.dmg)} · habilidade: ${WEAPONS[s.w.type].skill}</span></div></div>
        <p class="desc">Bônus da Forja e da coleção (+1% ATK por arma diferente) já estão somados. ${G.buffs.some(b => b.id === 'fury') ? 'Tônico da Fúria ativo: +30% ATK.' : ''}</p>`;
      box.querySelectorAll('[data-tr]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.tr, c = Eco.heroCost(k); if (G.gold < c) { flashHint('Ouro insuficiente'); return; } G.gold -= c; h[k]++; Sfx.play('upgrade'); Sfx.buzz(12); save(); renderHero(); }));
    } else if (htab === 'weap') {
      const list = Object.keys(G.weapons).map(k => ({ key: k, w: Eco.weaponOf(k), n: G.weapons[k].n })).concat(G.cursed.map(c => ({ key: 'c:' + c.id, w: Eco.weaponOf('c:' + c.id), n: 1 })));
      list.sort((a, b) => ri(b.w.rar) - ri(a.w.rar) || (b.w.st - a.w.st));
      const cw = s.w, CW = WEAPONS[cw.type], wc = Eco.weaponUpCost(cw), wmax = cw.lv >= Eco.WMAX, nx = (() => { cw.lv++; const v = Math.round(s.atk * Eco.weaponMult(cw)); cw.lv--; return v; })();
      box.innerHTML = `<div class="eqbox" style="--rc:${cw.cursed ? '#7ae495' : RINFO[cw.rar].c}">${ih(wIco(cw))}<div><b>${esc(wName(cw))} <em>Nv ${cw.lv}</em></b><span class="rr">${RINFO[cw.rar].n} ${wStars(cw.st)} · dano ${fmt(s.dmg)}${wmax ? '' : ` → <i>${fmt(nx)}</i>`}</span><span class="spc">Especial: <b>${CW.skill}</b> · ${CW.sd}</span></div><button class="btn sm${G.gold >= wc && !wmax ? '' : ' no'}" id="wUp">${wmax ? 'Máx.' : upSvg + fmt(wc)}</button></div>
        <div class="sect">Arsenal</div><div class="wgrid">${list.map(o => { const W = WEAPONS[o.w.type]; return `<button class="wc" data-eq="${esc(o.key)}" aria-pressed="${G.equip === o.key}" style="--rc:${o.w.cursed ? '#7ae495' : RINFO[o.w.rar].c}">${ih(wIco(o.w))}<b>${esc(wName(o.w))}</b><span class="rr">${RINFO[o.w.rar].n} · Nv ${o.w.lv}${o.w.cursed ? ' · maldita' : ''} ${wStars(o.w.st)}</span><span class="st">${o.w.cursed ? esc(o.w.cursed.boon) : `Especial: ${W.skill}`}</span>${G.equip === o.key ? '<span class="eq">EQUIPADA</span>' : ''}</button>`; }).join('')}</div><p class="desc">Cada nível dá +10% de dano à arma e ao especial dela. Cada arma existe em uma raridade só; invocar de novo a mesma dá estrelas (+15% cada, até 5). Cada arma diferente dá +1% ATK.</p>`;
      box.querySelectorAll('[data-eq]').forEach(b => b.addEventListener('click', () => { G.equip = b.dataset.eq; save(); renderHero(); }));
      $('#wUp').addEventListener('click', () => { if (wmax) return; if (G.gold < wc) { flashHint('Ouro insuficiente'); return; } G.gold -= wc; Eco.weaponUp(G.equip); Sfx.play('upgrade'); Sfx.buzz(12); save(); renderHero(); });
    } else if (htab === 'merc') {
      const list = Object.keys(G.mercs).map(k => ({ key: k, m: Eco.mercOf(k), n: G.mercs[k].n })).sort((a, b) => ri(b.m.rar) - ri(a.m.rar));
      const cm = Eco.mercOf(G.merc), mc = Eco.mercUpCost(cm), mmax = cm.lv >= Eco.MMAX, md = Eco.mercDmg(cm), mn = Eco.mercDmg(Object.assign({}, cm, { lv: cm.lv + 1 }));
      box.innerHTML = `<div class="eqbox" style="--rc:${RINFO[cm.rar].c}">${ih(cm.M.spr + 'F')}<div><b>${cm.M.n} <em>Nv ${cm.lv}</em></b><span class="rr">${RINFO[cm.rar].n} ${wStars(cm.st)} · ${cm.M.role} · dano ${md}${mmax ? '' : ` → <i>${mn}</i>`}</span><span class="spc">Habilidade: <b>${cm.M.skill}</b> · ${cm.M.sd}</span></div><button class="btn sm${G.gold >= mc && !mmax ? '' : ' no'}" id="mUp">${mmax ? 'Máx.' : upSvg + fmt(mc)}</button></div>
        <div class="sect">Aliados</div><div class="wgrid">${list.map(o => `<button class="wc" data-mq="${o.key}" aria-pressed="${G.merc === o.key}" style="--rc:${RINFO[o.m.rar].c}">${ih(o.m.M.spr + 'F')}<b>${o.m.M.n}</b><span class="rr">${RINFO[o.m.rar].n} · Nv ${o.m.lv} ${wStars(o.m.st)}</span><span class="st">${o.m.M.skill}</span>${G.merc === o.key ? '<span class="eq">NO GRUPO</span>' : ''}</button>`).join('')}</div><p class="desc">Aliados começam fracos: treine-os com ouro. Invoque outros no Santuário, aba Mercenários.</p>`;
      box.querySelectorAll('[data-mq]').forEach(b => b.addEventListener('click', () => { G.merc = b.dataset.mq; save(); renderHero(); }));
      $('#mUp').addEventListener('click', () => { if (mmax) return; if (G.gold < mc) { flashHint('Ouro insuficiente'); return; } G.gold -= mc; const x = G.mercs[G.merc]; x.lv = (x.lv || 1) + 1; Sfx.play('upgrade'); Sfx.buzz(12); save(); renderHero(); });
    } else if (htab === 'shop') {
      const own = G.outfits || (G.outfits = ['base']), cur = G.hero.outfit || 'base', tierC = p => p === 0 ? '#aab4bd' : p < 50000 ? '#38bdf8' : p < 1e6 ? '#c084fc' : p < 5e6 ? '#fbbf24' : '#2dd4bf';
      box.innerHTML = `<p class="desc">Trajes mudam só a aparência. Os primeiros são acessíveis, os lendários custam uma fortuna.</p><div class="skgrid">${HERO_SKINS.map(k => { const has = own.includes(k.id), on = cur === k.id; return `<button class="skc" data-sk="${k.id}" aria-pressed="${on}" style="--rc:${tierC(k.price)}"><img alt="" src="${outfitPreview(k.id)}"><b>${k.n}</b><span>${on ? 'Vestindo' : has ? 'Vestir' : fmt(k.price) + ' ouro'}</span></button>`; }).join('')}</div><p class="desc" id="skd">${esc(skinDef(cur).d)}</p>`;
      box.querySelectorAll('[data-sk]').forEach(b => b.addEventListener('click', () => {
        const k = skinDef(b.dataset.sk); $('#skd').textContent = k.n + ' · ' + k.d;
        if (own.includes(k.id)) { G.hero.outfit = k.id; save(); renderHero(); return; }
        if (G.gold < k.price) { flashHint(`Faltam ${fmt(k.price - G.gold)} de ouro`); return; }
        if (b.dataset.cf !== '1') { b.dataset.cf = '1'; b.querySelector('span').textContent = 'Comprar?'; setTimeout(() => { if (b.isConnected) { b.dataset.cf = ''; b.querySelector('span').textContent = fmt(k.price) + ' ouro'; } }, 2600); return; }
        G.gold -= k.price; own.push(k.id); G.hero.outfit = k.id; save(); renderHero(); flashHint(k.n + ' comprado!');
      }));
    } else {
      const has = Object.keys(MATS).filter(k => G.mats[k] > 0);
      box.innerHTML = (has.length ? '' : '<p class="desc">Mochila vazia. Os baús dos chefes deixam materiais.</p>') + RARS.map(r => { const ks = Object.keys(MATS).filter(k => MATS[k].r === r); return `<div class="sect" style="color:${RINFO[r].c}">${RINFO[r].n}</div><div class="mgrid">${ks.map(k => `<div class="mc${G.mats[k] ? '' : ' zero'}" style="--rc:${RINFO[r].c}">${ih('m_' + k)}<b>${G.mats[k] || 0}</b>${MATS[k].n}<span style="color:var(--mute)">Andar ${MATS[k].f}</span></div>`).join('')}</div>`; }).join('');
    }
    paintAll(box);
  }
  const outPrev = {};
  function outfitPreview(id) { const h = G.hero, key = [id, h.gender, h.skin, h.hair, h.style, h.eyes].join(); if (!outPrev[key]) outPrev[key] = buildHero(Object.assign({}, h, { outfit: id })).front.cv.toDataURL(); return outPrev[key]; }
  $$('#htabs button').forEach(b => b.addEventListener('click', () => { htab = b.dataset.ht; $$('#htabs button').forEach(x => x.setAttribute('aria-selected', x === b)); renderHero(); }));
  // cena do herói (vitrine iluminada)
  const HeroScene = (() => {
    let bg = null, bh = 0, t = 0; const parts = new Particles();
    function build(vh) {
      const S = new Surf(W, vh);
      for (let y = 0; y < vh; y++) for (let x = 0; x < W; x++) {
        let t2;
        if (y < 180) { const row = Math.floor(y / 8), xx = x + (row & 1 ? 6 : 0), lx = xx % 12, ly = y % 8; t2 = (lx < 1 || ly < 1) ? 0.08 : 0.42 + (hash(Math.floor(xx / 12), row, 3) - 0.5) * 0.2 + (ly < 2 ? 0.15 : 0); S.p(x, y, rc(R.stone, t2 * 0.9, x, y)); }
        else { const row = Math.floor((y - 180) / 6); t2 = ((y - 180) % 6 < 1) ? 0.1 : 0.5 + (vnoise(x / 9, row * 2.3, 4) - 0.5) * 0.3; S.p(x, y, rc(R.wood, t2, x, y)); }
      }
      for (let x = 0; x < W; x++) for (let j = 0; j < 4; j++) S.p(x, 180 - j, rc(R.wood, 0.6 - j * 0.1, x, j));
      [[30, 40], [190, 40]].forEach(([bx, by]) => { S.rect(bx - 2, by - 2, 24, 3, (i) => rc(R.wood, 0.6, i, 0)); for (let j = 0; j < 46; j++) for (let i = 0; i < 20; i++) { if (j > 38 && Math.abs(i - 10) < j - 38) continue; S.p(bx + i, by + j, rc(R.red, 0.55 - i * 0.015 + (i === 0 ? 0.15 : 0) + Math.sin(i * 0.9) * 0.06, i, j)); } S.ellipse(bx + 10, by + 18, 6, 6, (i, j, dx, dy, d) => d > 0.6 ? R.gold[4] : R.gold[2]); });
      S.ellipse(120, 186, 52, 12, (i, j, dx, dy, d) => rc(R.red, d > 0.8 ? 0.7 : 0.45 + (((i + j) % 5) === 0 ? -0.15 : 0), i, j));
      S.ellipse(120, 182, 30, 7, (i, j, dx, dy, d) => rc(R.stone, d > 0.75 ? 0.75 : 0.55 - dy * 0.2, i, j));
      S.flush(); bg = S.c; bh = vh;
    }
    function render(ctx, L, vh) {
      if (!bg || bh !== vh) build(vh); t++; parts.update();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0);
      const hs = heroSprites(), st = Eco.heroStats(), m = st.m, ms = SP[m.M.spr + 'F'];
      const blink = (t % 210) < 7, img = blink ? hs.blink : hs.front, bob = Math.round(Math.sin(t / 32) * 1.2);
      shadowCtx(ctx, 120, 181, 26, 4, 0.5);
      ctx.drawImage(img.cv, 80, 74 + bob, 80, 108 - bob);
      shadowCtx(ctx, 44, 182, 11, 2, 0.45); ctx.drawImage(ms.cv, 26, 134 + Math.round(Math.sin(t / 26 + 1)), 36, 48);
      const rcol = st.w.cursed ? '#7ae495' : RINFO[st.w.rar].c;
      ctx.save(); ctx.translate(188, 126 + Math.sin(t / 22) * 4); ctx.scale(3, 3); drawWeapon(ctx, wIco(st.w), 0, 0, -1.15 + Math.sin(t / 40) * 0.12); ctx.restore();
      if (t % 4 === 0) parts.emit({ x: 176 + Math.random() * 24, y: 140 + Math.random() * 10, vy: -0.4 - Math.random() * 0.4, life: 40, col: rcol });
      L.clear([0.22, 0.2, 0.28]);
      L.add(120, 100, 120, LC.warm, 1.05); L.add(60, 150, 60, LC.warm, 0.6); L.add(188, 122, 56, hex(rcol).map(v => v / 255 * 0.45 + 0.62), 0.9); L.add(40, 70, 60, LC.fire, 0.7); L.add(200, 70, 60, LC.fire, 0.7);
      const im = ctx.getImageData(0, 0, W, vh); L.apply(im, im); ctx.putImageData(im, 0, 0);
      flame(ctx, 40, 74, t, 1, R.fire, 1); flame(ctx, 200, 74, t, 1, R.fire, 2);
      [[38, 76], [198, 76]].forEach(([x, y]) => { ctx.fillStyle = '#2b1a10'; ctx.fillRect(x, y, 3, 8); });
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(22, rcol), 166, 104 + Math.round(Math.sin(t / 22) * 4)); ctx.restore();
      parts.draw(ctx);
    }
    return { render };
  })();

  // ---------- loja de trajes (aba própria, com provador) ----------
  let shopSel = 'base', shopFil = 'all', buyArm = null, buyT = 0;
  const lookSpr = {};
  function spritesFor(outfit) { const h = G.hero, k = [outfit, h.gender, h.skin, h.hair, h.style, h.eyes].join(); if (!lookSpr[k]) lookSpr[k] = buildHero(Object.assign({}, h, { outfit })); return lookSpr[k]; }
  function renderShop() {
    const own = G.outfits || (G.outfits = ['base']), cur = G.hero.outfit || 'base', k = skinDef(shopSel), T = SKIN_TIERS[skinTier(k.price)];
    const has = own.includes(k.id), on = cur === k.id;
    $('#sGold').textContent = fmt(G.gold);
    $('#stag').innerHTML = `<span>${on ? 'Vestindo' : has ? 'Seu traje' : 'Provando'}</span><b>${esc(k.n)}</b><i style="color:${T[1]}">${T[0]}${k.price ? ' · ' + fmt(k.price) + ' ouro' : ''}</i>`;
    const armed = buyArm === k.id && Date.now() - buyT < 2600;
    $('#sdet').innerHTML = `<p>${esc(k.d)}</p><button class="btn${on ? ' dk' : has ? ' g' : G.gold >= k.price ? '' : ' no'}" id="sAct">${on ? 'Vestindo' : has ? 'Vestir' : armed ? 'Confirmar?' : 'Comprar · ' + fmt(k.price)}</button>`;
    const fils = [['all', 'Todos', '']].concat(SKIN_TIERS.map((t, i) => [String(i), t[0], t[1]]));
    $('#sfil').innerHTML = fils.map(([v, n, c]) => `<button role="tab" data-f="${v}" aria-selected="${shopFil === v}"${c ? ` style="--rc:${c}"` : ''}>${n}</button>`).join('');
    const list = HERO_SKINS.slice().sort((a, b) => a.price - b.price).filter(s => shopFil === 'all' || String(skinTier(s.price)) === shopFil);
    $('#slist').innerHTML = list.length ? `<div class="skgrid">${list.map(s => { const o = own.includes(s.id), e = cur === s.id, c = SKIN_TIERS[skinTier(s.price)][1]; return `<button class="skc" data-sk="${s.id}" aria-pressed="${s.id === shopSel}" style="--rc:${c}"><img alt="" src="${outfitPreview(s.id)}"><b>${esc(s.n)}</b><span class="${o ? 'own' : G.gold >= s.price ? '' : 'lk'}">${e ? 'Vestindo' : o ? '✓ Adquirido' : fmt(s.price)}</span>${e ? '<em class="eqm">✓</em>' : ''}</button>`; }).join('')}</div>` : '<p class="desc">Nenhum traje aqui ainda.</p>';
    $$('#sfil button').forEach(b => b.addEventListener('click', () => { shopFil = b.dataset.f; renderShop(); }));
    $$('#slist [data-sk]').forEach(b => b.addEventListener('click', () => { shopSel = b.dataset.sk; buyArm = null; const y = $('#slist').scrollTop; renderShop(); $('#slist').scrollTop = y; }));
    $('#sAct').addEventListener('click', () => {
      if (on) return;
      if (has) { G.hero.outfit = k.id; Sfx.play('equip'); save(); renderShop(); flashHint('Vestindo: ' + k.n); return; }
      if (G.gold < k.price) { flashHint(`Faltam ${fmt(k.price - G.gold)} de ouro`); return; }
      if (!(buyArm === k.id && Date.now() - buyT < 2600)) { buyArm = k.id; buyT = Date.now(); renderShop(); setTimeout(() => { if (buyArm === k.id && screen === 'shop') { buyArm = null; renderShop(); } }, 2700); return; }
      G.gold -= k.price; own.push(k.id); G.hero.outfit = k.id; buyArm = null; save(); renderShop(); ShopScene.burst(); Sfx.play('buy'); Sfx.buzz([20, 40, 40]); flashHint(k.n + ' comprado!');
    });
  }
  const ShopScene = (() => {
    let bg = null, bh = 0, t = 0, boom = 0; const parts = new Particles();
    function build(vh) {
      const S = new Surf(W, vh);
      for (let y = 0; y < vh; y++) for (let x = 0; x < W; x++) {
        if (y < 176) { const row = Math.floor(y / 7), xx = x + (row & 1 ? 5 : 0), lx = xx % 10, ly = y % 7; let tt = (lx < 1 || ly < 1) ? 0.1 : 0.4 + (hash(Math.floor(xx / 10), row, 8) - 0.5) * 0.2 + (ly < 2 ? 0.12 : 0); if (y > 128) tt = ((x % 9) < 1 ? 0.15 : 0.45 + (vnoise(x / 4, y / 20, 3) - 0.5) * 0.2) + (y === 129 ? 0.35 : 0); S.p(x, y, rc(y > 128 ? R.wood : R.stone, tt * (y > 128 ? 1 : 0.85), x, y)); }
        else { const row = Math.floor((y - 176) / 6); S.p(x, y, rc(R.wood, ((y - 176) % 6 < 1) ? 0.12 : 0.52 + (vnoise(x / 8, row * 2.1, 6) - 0.5) * 0.3, x, y)); }
      }
      // cortinas
      [[0, 1], [W - 22, -1]].forEach(([x0, s]) => { for (let y = 8; y < 176; y++) for (let i = 0; i < 22; i++) { const w = 22 - Math.max(0, (y - 120) * 0.25); if ((s > 0 ? i : 21 - i) > w) continue; S.p(x0 + i, y, rc(R.red, 0.48 + Math.sin(i * 0.9 + y * 0.02) * 0.2 - (y / 176) * 0.15, x0 + i, y)); } for (let i = 0; i < 24; i++) S.p(x0 + i - (s < 0 ? 2 : 0), 7, R.gold[3]); });
      // espelho
      S.ellipse(178, 104, 34, 56, (i, j, dx, dy, d) => d > 0.84 ? rc(R.gold, 0.7 - dy * 0.3 - dx * 0.2 + (hash(i, j) < 0.15 ? 0.2 : 0), i, j) : rc(R.crystal, 0.18 + (dx < -0.3 && dy < -0.2 ? 0.08 : 0) - dy * 0.06, i, j));
      S.rect(150, 158, 56, 5, (i, j) => rc(R.wood, j === 158 ? 0.7 : 0.4, i, j));
      // arara de roupas
      S.rect(30, 34, 60, 2, R.metal[4]); ['#3174eb', '#3f9a35', '#7b3cc7', '#ebaf30', '#99232a'].forEach((c, n) => { const x = 34 + n * 11, cc = hex(c); S.rect(x + 3, 36, 1, 3, R.metal[3]); for (let j = 0; j < 22; j++) for (let i = 0; i < 9; i++) { if (j < 4 && (i < 2 - j * 0.5 || i > 6 + j * 0.5)) continue; S.p(x + i, 39 + j, cc.map(v => Math.round(v * (0.55 + (i < 3 ? 0.25 : 0) - j * 0.01)))); } });
      // tapete e pódio
      S.ellipse(86, 186, 58, 13, (i, j, dx, dy, d) => rc(R.red, d > 0.8 ? 0.72 : 0.42 + (((i + j) % 6) === 0 ? -0.12 : 0), i, j));
      S.ellipse(86, 180, 34, 8, (i, j, dx, dy, d) => rc(R.stone, d > 0.72 ? 0.8 : 0.55 - dy * 0.2, i, j));
      S.flush(); bg = S.c; bh = vh;
    }
    function render(ctx, L, vh) {
      if (!bg || bh !== vh) build(vh); t++; parts.update();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0);
      const k = skinDef(shopSel), col = SKIN_TIERS[skinTier(k.price)][1], hs = spritesFor(k.id), bob = Math.round(Math.sin(t / 32) * 1.2);
      shadowCtx(ctx, 86, 180, 26, 4, 0.5);
      ctx.drawImage(((t % 220) < 7 ? hs.blink : hs.front).cv, 50, 84 + bob, 72, 97 - bob);
      // reflexo de costas no espelho
      ctx.save(); ctx.beginPath(); ctx.ellipse(178, 104, 29, 50, 0, 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = 0.75; ctx.drawImage(hs.A.cv, 154, 92, 48, 60); ctx.globalAlpha = 0.18; ctx.fillStyle = '#a8f5f5'; ctx.fillRect(140, 50, 80, 110); ctx.restore();
      if (t % 5 === 0) parts.emit({ x: 56 + Math.random() * 60, y: 170 - Math.random() * 80, vy: -0.3 - Math.random() * 0.3, life: 50, col });
      if (boom > 0) { boom--; if (boom % 2 === 0) for (let n = 0; n < 6; n++) parts.emit({ x: 86 + (Math.random() - 0.5) * 70, y: 120 + (Math.random() - 0.5) * 90, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 1.6, life: 40, col: n & 1 ? '#fffbe0' : col }); }
      L.clear([0.24, 0.2, 0.28]);
      L.add(86, 96, 120, LC.warm, 1.1); L.add(178, 100, 70, LC.cyan, 0.45); L.add(86, 150, 80, hex(col).map(v => v / 255 + 0.15), 0.55 + (boom ? 0.6 : 0)); L.add(20, 30, 70, LC.candle, 0.5); L.add(220, 30, 70, LC.candle, 0.5);
      const im = ctx.getImageData(0, 0, W, vh); L.apply(im, im); ctx.putImageData(im, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glow(14, col), 72, 166); ctx.restore();
      parts.draw(ctx);
    }
    return { render, burst: () => { boom = 40; } };
  })();

  // ---------- editor de visual ----------
  const stylePrev = {};
  function openLookEditor(keepY) {
    const h = G.hero, LK = HERO_LOOK, own = G.outfits || (G.outfits = ['base']), cur = h.outfit || 'base';
    const seg = (key, list, fn) => `<div class="seg">${list.map((v, i) => fn(v, i, h[key] === i || h[key] === v)).join('')}</div>`;
    openSheet(`<h3 id="shTitle">Editar visual</h3>
      <div class="led" id="led">
        <div class="lprev"><canvas id="lpF" width="20" height="27"></canvas><canvas id="lpB" width="20" height="25"></canvas><div class="lpbtns"><button class="btn sm dk" id="lRand">Aleatório</button><button class="btn sm v" id="lShop">Loja de trajes</button></div></div>
        <div class="opt"><span>Nome</span><input class="nm" id="hNameIn" maxlength="14" value="${esc(h.name || 'Herói')}" aria-label="Nome do herói"></div>
        <div class="opt"><span>Traje · ${own.length} de ${HERO_SKINS.length}</span><div class="ostrip">${HERO_SKINS.filter(s => own.includes(s.id)).map(s => `<button class="skc" data-ot="${s.id}" aria-pressed="${cur === s.id}" style="--rc:${SKIN_TIERS[skinTier(s.price)][1]}"><img alt="" src="${outfitPreview(s.id)}"><b>${esc(s.n)}</b></button>`).join('')}</div></div>
        <div class="opt"><span>Corpo</span>${seg('gender', ['m', 'f'], (v, i, on) => `<button data-k="gender" data-v="${v}" aria-pressed="${on}">${v === 'm' ? 'Masculino' : 'Feminino'}</button>`)}</div>
        <div class="opt"><span>Penteado</span><div class="seg hgrid">${LK.styles.map((v, i) => `<button data-k="style" data-v="${i}" aria-pressed="${h.style === i}"><canvas data-hs="${i}" width="20" height="15"></canvas>${v[1]}</button>`).join('')}</div></div>
        <div class="opt"><span>Cor do cabelo</span>${seg('hair', LK.hairs, (v, i, on) => `<button class="sw" data-k="hair" data-v="${i}" aria-pressed="${on}" aria-label="${v[0]}" style="background:${v[2]}"></button>`)}</div>
        <div class="opt"><span>Pele</span>${seg('skin', LK.skins, (v, i, on) => `<button class="sw" data-k="skin" data-v="${i}" aria-pressed="${on}" aria-label="${v[0]}" style="background:${v[2]}"></button>`)}</div>
        <div class="opt"><span>Olhos</span>${seg('eyes', LK.eyes, (v, i, on) => `<button class="sw" data-k="eyes" data-v="${i}" aria-pressed="${on}" aria-label="${v[0]}" style="background:${v[1]}"></button>`)}</div>
      </div>
      <div class="acts" style="margin-top:10px"><button class="btn" id="lDone">Pronto</button></div>`, 'look');
    const hs = spritesFor(cur);
    paint($('#lpF'), hs.front); paint($('#lpB'), hs.A);
    $$('#led canvas[data-hs]').forEach(c => { const i = +c.dataset.hs, key = [i, h.gender, h.skin, h.hair, h.eyes].join(); if (!stylePrev[key]) stylePrev[key] = buildHero(Object.assign({}, h, { style: i, outfit: 'base' })).front; const x = c.getContext('2d'); x.clearRect(0, 0, 20, 15); x.drawImage(stylePrev[key].cv, 0, 0, 20, 15, 0, 0, 20, 15); });
    if (keepY) $('#led').scrollTop = keepY;
    const again = () => { save(); const y = $('#led').scrollTop; openLookEditor(y); };
    $$('#led [data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; h[k] = k === 'gender' ? b.dataset.v : +b.dataset.v; again(); }));
    $$('#led [data-ot]').forEach(b => b.addEventListener('click', () => { h.outfit = b.dataset.ot; again(); }));
    $('#hNameIn').addEventListener('change', e => { h.name = e.target.value.trim().slice(0, 14) || 'Herói'; save(); $('#hName').textContent = h.name; });
    $('#lRand').addEventListener('click', () => { const r = n => Math.floor(Math.random() * n); h.gender = Math.random() < 0.5 ? 'm' : 'f'; h.skin = r(LK.skins.length); h.hair = r(LK.hairs.length); h.style = r(LK.styles.length); h.eyes = r(LK.eyes.length); again(); });
    $('#lShop').addEventListener('click', () => { closeAll(); setScreen('shop'); });
    $('#lDone').addEventListener('click', () => { closeAll(); renderHero(); });
  }
  $('#editLook').addEventListener('click', () => openLookEditor());
  // ---------- ajustes de som e vibração ----------
  function openSettings() {
    const c = Sfx.cfg, tg = k => `<button class="tg" data-cf="${k}" aria-pressed="${!!c[k]}">${c[k] ? 'Ligado' : 'Desligado'}</button>`;
    openSheet(`<h3 id="shTitle">Ajustes</h3><div class="lv">Som e vibração</div>
      <div class="cfgrow"><span>Música</span><input type="range" min="0" max="1" step="0.05" value="${c.mv}" data-cv="mv" aria-label="Volume da música">${tg('music')}</div>
      <div class="cfgrow"><span>Efeitos</span><input type="range" min="0" max="1" step="0.05" value="${c.sv}" data-cv="sv" aria-label="Volume dos efeitos">${tg('sfx')}</div>
      <div class="cfgrow"><span>Vibração</span><div style="flex:1"></div>${tg('vib')}</div>
      ${Sfx.canVib ? '' : '<p class="cfgnote">Este aparelho ou navegador não permite vibração. No celular Android ela funciona.</p>'}
      <button class="btn" id="cfgOk" style="width:100%;margin-top:20px">Pronto</button>`, 'cfg');
    $$('#sheetBody [data-cf]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.cf, v = !Sfx.cfg[k]; Sfx.set(k, v); b.setAttribute('aria-pressed', v); b.textContent = v ? 'Ligado' : 'Desligado'; if (v && k === 'vib') Sfx.buzz([30, 50, 30]); if (v && k === 'sfx') Sfx.play('coin'); Skin.scan(); }));
    $$('#sheetBody [data-cv]').forEach(r => { r.addEventListener('input', () => Sfx.set(r.dataset.cv, +r.value)); r.addEventListener('change', () => { if (r.dataset.cv === 'sv') Sfx.play('coin'); }); });
    $('#cfgOk').addEventListener('click', closeAll);
  }
  $('#cfgBtn').addEventListener('click', openSettings);

  // ---------- mercado negro rotativo ----------
  const OPEN_MS = 2 * 3600e3, CLOSED_MS = 3 * 3600e3;
  const PRICE = { common: 2, rare: 4, epic: 8, legend: 16, mythic: 30 };
  const CURSES = [{ boon: '+60% ATK · golpes ferozes', curse: 'Maldição: −20% HP máximo', atk: 0.6, hp: -0.2 }, { boon: '+20% chance de crítico', curse: 'Maldição: −12% HP máximo', crit: 0.2, hp: -0.12 }, { boon: '+90% ATK', curse: 'Maldição: −35% HP máximo', atk: 0.9, hp: -0.35 }];
  function genOffers() {
    const types = Object.keys(WEAPONS), ct = types[Math.floor(Math.random() * types.length)], cr = Math.random() < 0.25 ? 'mythic' : 'legend', cu = CURSES[Math.floor(Math.random() * CURSES.length)];
    const o = [Object.assign({ id: 'cw', kind: 'cursed', feat: 1, type: ct, rar: cr, name: CNAMES[ct], ico: ct === 'sword' ? 'icoEclipse' : WEAPONS[ct].ico, price: cr === 'mythic' ? 40 : 24, stock: 1 }, cu)];
    const top = Math.min(5, FLOORS[G.floors.unlocked - 1].tier + 1), pool = Object.keys(MATS).filter(k => MATS[k].f <= top && ri(MATS[k].r) >= 1 && MATS[k].r !== 'mythic');
    for (let i = 0; i < 3 && pool.length; i++) { const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], m = MATS[k], q = m.r === 'rare' ? 3 : m.r === 'epic' ? 2 : 1; o.push({ id: 'm' + i, kind: 'mat', k, q, rar: m.r, name: `${m.n} ×${q}`, ico: 'm_' + k, desc: `Material do Andar ${m.f}`, price: Math.max(2, Math.round(PRICE[m.r] * q * 0.8)), stock: 2 }); }
    o.push({ id: 'scroll', kind: 'scroll', n: 5, rar: 'epic', name: 'Pergaminho ×5', ico: 'icoScroll', desc: '5 invocações grátis', price: 10, stock: 2 });
    o.push({ id: 'cry', kind: 'cry', n: 500, rar: 'rare', name: 'Cristais ×500', ico: 'icoGem', desc: 'Moeda de invocação', price: 6, stock: 3 });
    o.push({ id: 'oil', kind: 'oil', rar: 'rare', name: 'Óleo de Tocha', ico: 'torch', desc: '+3 tochas (passa do limite)', price: 3, stock: 2 });
    o.push({ id: 'fury', kind: 'fury', rar: 'rare', name: 'Tônico da Fúria', ico: 'icoPotion', desc: '+30% ATK por 3 expedições', price: 4, stock: 3 });
    return o;
  }
  function openMarket() { G.market = { open: true, until: Date.now() + OPEN_MS, next: 0, offers: genOffers(), visits: (G.market ? G.market.visits || 0 : 0) + 1 }; Market.setOpen(true); ping(); if (screen === 'market') renderMarket(); save(); }
  function marketTick() {
    const m = G.market, now = Date.now(); if (!m) return;
    if (m.open && now >= m.until) { m.open = false; m.next = now + CLOSED_MS; m.offers = []; Market.setOpen(false); if (screen === 'market') renderMarket(); }
    else if (!m.open && now >= m.next) openMarket();
  }
  App.onBossWin = () => { if (!G.market) { openMarket(); return 'Um mercador mascarado montou banca no Bastião…'; } if (!G.market.open && Math.random() < 0.2) { openMarket(); return 'O Mercado Negro voltou mais cedo!'; } return ''; };
  const LINES = ['Ah… moedas que ainda cheiram a cripta. Entre.', 'Essa lâmina já matou três donos. Nenhum reclamou.', 'Barganhar? Ha. Pode tentar. Eu tenho memória longa.', 'Volto quando a lua virar. Ou não.', 'Não pergunte de onde veio o crânio. Ele não gosta.', 'Repetidas? Eu compro. Derreto e revendo.'];
  let mtab = 'offers', lineI = 0;
  const shIco = () => ih('shadow');
  function renderMarket() {
    const box = $('#mlist'), m = G.market, isOpen = m && m.open; box.innerHTML = '';
    Market.setOpen(isOpen); $('#ui-market .mtabs').style.display = isOpen ? '' : 'none';
    if (!isOpen) {
      box.innerHTML = !m ? `<div class="closed"><b>Balcão vazio</b>Dizem que um mercador mascarado aparece quando um chefe cai. Vença o Andar 1.</div>` : `<div class="closed"><b>O mercador partiu</b>Volta em <span id="mback">${dur((m.next - Date.now()) / 1000)}</span>. Às vezes volta antes, depois de um chefe.</div>`;
      $('#bubble').style.opacity = 0; return;
    }
    $('#bubble').style.opacity = 1;
    if (mtab === 'offers') {
      m.offers.forEach(o => {
        const b = document.createElement('button'); b.className = 'card' + (o.feat ? ' feat' : ''); b.style.setProperty('--rc', RINFO[o.rar].c); b.dataset.id = o.id;
        if (o.stock <= 0) b.style.opacity = 0.45;
        b.innerHTML = o.feat
          ? `${ih(o.ico)}<b>${o.name}</b><span class="pr">${shIco()}${o.price}<span class="st">${o.stock > 0 ? 'resta ' + o.stock : 'esgotado'}</span></span><span><span class="rr">${RINFO[o.rar].n} amaldiçoada</span><br><span class="boon">${o.boon}</span><br><span class="curse">${o.curse}</span></span>`
          : `${ih(o.ico)}<b>${o.name}</b><span class="rr">${RINFO[o.rar].n} · <span style="color:var(--mute);font-weight:400">${o.desc}</span></span><span class="pr"><span>${shIco()}${o.price}</span><span class="st">${o.stock > 0 ? 'resta ' + o.stock : 'esgotado'}</span></span>`;
        box.appendChild(b);
      });
    } else if (mtab === 'sell') {
      const dupes = Object.keys(G.weapons).filter(k => G.weapons[k].n > 1).map(k => ({ k, kind: 'w', n: G.weapons[k].n, ico: wIco(Eco.weaponOf(k)), name: wName(Eco.weaponOf(k)), r: k.split(':')[1] }))
        .concat(Object.keys(G.mercs).filter(k => G.mercs[k].n > 1).map(k => ({ k, kind: 'm', n: G.mercs[k].n, ico: mercIco[k.split(':')[0]], name: MERCS[k.split(':')[0]].n, r: k.split(':')[1] })));
      if (!dupes.length) box.innerHTML = '<div class="closed">Nada repetido para vender. Cada cópia vendida tira uma estrela da arma.</div>';
      dupes.forEach(o => {
        const d = document.createElement('div'); d.className = 'row'; d.innerHTML = `${ih(o.ico)}<div><b style="color:${RINFO[o.r].c}">${o.name} · ${RINFO[o.r].n}</b><span>×${o.n} cópias</span></div><button class="btn dk sm">Vender 1 · ${shIco()}${RINFO[o.r].sh}</button>`; box.appendChild(d);
        d.querySelector('button').addEventListener('click', () => { const x = (o.kind === 'w' ? G.weapons : G.mercs)[o.k]; if (x.n <= 1) return; x.n--; x.st = Math.min(5, Math.floor((x.n - 1) / 2)); G.shadow += RINFO[o.r].sh; say('Repetidas? Eu derreto e revendo. Negócio é negócio.'); save(); renderMarket(); });
      });
    } else {
      const P = [{ id: 'rat', ico: 'icoSkull', n: 'Pacto do Rato', d: '−10% ouro/s · +1 Moeda Sombria por chefe', h: 24, price: 0 }, { id: 'blood', ico: 'icoPotion', n: 'Pacto de Sangue', d: '+25% ATK · −15% HP do herói', h: 12, price: 3 }];
      P.forEach(p => {
        const act = G.pacts.find(x => x.id === p.id && x.until > Date.now());
        const d = document.createElement('div'); d.className = 'row'; d.innerHTML = `${ih(p.ico)}<div><b>${p.n}</b><span>${p.d} · ${p.h}h</span></div><button class="btn ${act ? 'dk' : 'g'} sm" ${act ? 'disabled' : ''}>${act ? 'Ativo · ' + dur((act.until - Date.now()) / 1000) : p.price ? `Assinar · ${shIco()}${p.price}` : 'Assinar'}</button>`; box.appendChild(d);
        d.querySelector('button').addEventListener('click', () => { if (G.shadow < p.price) { say('Até um pacto tem preço. Volte com moedas.'); return; } G.shadow -= p.price; G.pacts = G.pacts.filter(x => x.id !== p.id); G.pacts.push({ id: p.id, until: Date.now() + p.h * 3600e3 }); say('Assinado com tinta e um pouco de você.'); save(); renderMarket(); refreshLabels(); });
      });
    }
    paintAll(box);
  }
  $$('#ui-market .mtabs button').forEach(b => b.addEventListener('click', () => { mtab = b.dataset.mt; $$('.mtabs button[data-mt]').forEach(x => x.setAttribute('aria-selected', x === b)); renderMarket(); }));
  $('#mlist').addEventListener('click', e => { const c = e.target.closest('.card'); if (c && G.market && G.market.open) openOffer(G.market.offers.find(o => o.id === c.dataset.id)); });
  function say(t) { const b = $('#bubble'); b.style.opacity = 0; setTimeout(() => { b.textContent = t; b.style.opacity = 1; }, 200); }
  function openOffer(o) {
    if (!o) return;
    const r = RINFO[o.rar];
    openSheet(`<div style="display:flex;gap:12px;align-items:center"><span id="offIco"></span><div><h3 id="shTitle" style="color:${r.c}">${o.name}</h3><div class="lv">${r.n}${o.feat ? ' · amaldiçoada' : ''} · resta ${o.stock}</div></div></div>
      <p class="desc">${o.feat ? `Arma de ${WEAPONS[o.type].n.split(' ')[0].toLowerCase()}: ${WEAPONS[o.type].skill}.<br><span class="boon">${o.boon}</span><br><span class="curse">${o.curse}</span>` : o.desc}</p>
      <div class="stat"><span>Preço</span><b style="color:#7ae495">${o.price} Moedas Sombrias</b></div>
      <div class="stat"><span>Você tem</span><span>${G.shadow}</span></div>
      <p class="desc">Barganhar: 35% de chance de −40% no preço. Se falhar, o preço sobe 20%.</p>
      <div class="acts"><button class="btn dk" id="haggle">Barganhar</button><button class="btn g" id="buy">Comprar · ${o.price}</button></div>`, 'offer');
    const ic = icon(o.ico); ic.style.cssText = 'width:56px;height:56px;image-rendering:pixelated'; $('#offIco').replaceWith(ic);
    const buy = $('#buy'), hag = $('#haggle');
    if (o.stock <= 0) { buy.disabled = true; buy.textContent = 'Esgotado'; }
    if (o.haggled) { hag.disabled = true; hag.textContent = 'Já barganhou'; }
    buy.addEventListener('click', () => {
      if (G.shadow < o.price) { say('Sem moedas, sem conversa. Volte da cripta.'); closeAll(); return; }
      G.shadow -= o.price; o.stock--; Sfx.play('buy'); Sfx.buzz([20, 40, 40]);
      if (o.kind === 'cursed') { const id = 'c' + Date.now().toString(36); G.cursed.push({ id, type: o.type, rar: o.rar, name: o.name, atk: o.atk || 0, hp: o.hp || 0, crit: o.crit || 0, boon: o.boon, curse: o.curse }); App.ui.toast({ rar: RINFO[o.rar], name: o.name, ico: o.ico, extra: 'Equipe na aba Herói › Armas' }); }
      else if (o.kind === 'mat') Eco.addMat(o.k, o.q);
      else if (o.kind === 'scroll') G.scrolls += o.n;
      else if (o.kind === 'cry') G.crystals += o.n;
      else if (o.kind === 'oil') G.tickets = Math.min(9, G.tickets + 3);
      else if (o.kind === 'fury') { const b = G.buffs.find(x => x.id === 'fury'); if (b) b.runs += 3; else G.buffs.push({ id: 'fury', runs: 3 }); }
      say(o.feat ? 'Cuidado. Ela tem fome.' : 'Feito. Não conte a ninguém.'); save(); closeAll(); renderMarket(); refreshLabels();
    });
    hag.addEventListener('click', () => {
      o.haggled = true;
      if (Math.random() < 0.35) { o.price = Math.max(1, Math.round(o.price * 0.6)); say('Grr… está bem. Hoje estou generoso.'); }
      else { o.price = Math.round(o.price * 1.2); say('Ofendido. O preço subiu. Quer tentar de novo? Não.'); }
      save(); renderMarket(); openOffer(o);
    });
  }

  // ---------- dungeon: andares, corrida e resultado ----------
  function dMode(m) {
    $('#dsel').classList.toggle('hidden', m !== 'select');
    $('#dres').classList.toggle('hidden', m !== 'result');
    $('.dtop').classList.toggle('hidden', m !== 'run'); $('#dctl').classList.toggle('hidden', m !== 'run'); resetInput();
    document.body.classList.toggle('inrun', m === 'run'); if (m === 'result') Sfx.music('town');
  }
  let lastFloor = 1;
  const TORCH_MAX = 5, TORCH_MS = 24 * 60e3; // 5 tochas, enche em 2h
  if (Eco.migrateWeapons()) save();
  if (G.torchReset !== 1) { G.torchReset = 1; G.tickets = TORCH_MAX; G.ticketAt = Date.now(); save(); } // recarga única pedida no teste
  const rarCanvas = rates => { const c = document.createElement('canvas'), n = 20; c.width = n * 3 + 1; c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#0b0807'; x.fillRect(0, 0, c.width, 4);
    const cells = rates.map(v => v > 0 ? Math.max(1, Math.round(v / 100 * n)) : 0); let sum = cells.reduce((a, b) => a + b, 0); while (sum > n) { const i = cells.indexOf(Math.max(...cells)); cells[i]--; sum--; } while (sum < n) { const i = cells.indexOf(Math.max(...cells)); cells[i]++; sum++; }
    let k = 0; cells.forEach((m, r) => { const col = RINFO[RARS[r]].c; for (let q = 0; q < m; q++, k++) { x.fillStyle = col; x.fillRect(1 + k * 3, 1, 2, 2); x.fillStyle = '#ffffff55'; x.fillRect(1 + k * 3, 1, 2, 1); } }); return c; };
  const pStars = n => `<span class="pstars">${[0, 1, 2].map(i => ih(i < n ? 'star' : 'starE')).join('')}</span>`;
  function renderTorches() {
    const el = $('#torches'); if (!el) return; tickets();
    const t = G.tickets, left = t >= TORCH_MAX ? 0 : TORCH_MS - (Date.now() - G.ticketAt);
    el.innerHTML = Array.from({ length: Math.max(TORCH_MAX, t) }, (_, i) => ih(i < t ? 'torch' : 'torchE')).join('') + `<span class="tt"><b>${t}/${TORCH_MAX}</b>${t >= TORCH_MAX ? 'cheias' : '+1 em ' + dur(left / 1000)}</span>`;
    paintAll(el);
  }
  // ---------- a descida: entrada e escadaria de 100 andares ----------
  const lvs = $('#lvscroll'), lvsp = $('#lvspace'), lvp = $('#lvpanel');
  let lvBuilt = false, lvPicked = false;
  const lvTop = i => (Levels.nodeY(i) - VH * 0.3) * scale;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  function buildLv() {
    lvBuilt = true; let h = `<div class="lvtitle" style="top:calc(var(--s) * 42px)"><h2>A Dungeon</h2><p>100 andares · 10 chefes</p></div>
      <button class="btn g lvdesc" id="lvdesc" style="top:calc(var(--s) * 222px)">Descer<small id="lvdescT"></small></button>`;
    BIOMES.forEach((B, b) => { h += `<div class="lvband" data-b="${b}" style="top:calc(var(--s) * ${Levels.bandY(b) + 23}px)">${B.n}<small>${ROMAN[b]} · andares ${b * 10 + 1}–${b * 10 + 10}</small></div>`; });
    Levels.nodes.forEach((n, i) => { const lx = n.x - n.side * (n.boss ? 32 : 26); h += `<button class="lvn${n.boss ? ' boss' : ''}" data-n="${i + 1}" style="left:calc(var(--s) * ${lx}px);top:calc(var(--s) * ${n.y}px)" aria-label="Andar ${i + 1}">${n.boss ? `<canvas class="sk" data-ico="icoSkull"></canvas>` : ''}<span class="sh"><b class="num">${i + 1}</b>${ih('icoLock')}</span><i></i></button>`; });
    lvsp.innerHTML = h; paintAll(lvsp); lvLayout();
  }
  function lvLayout() { lvsp.style.setProperty('--s', scale); lvsp.style.height = (Levels.H * scale) + 'px'; }
  function refreshLv() {
    const un = G.floors.unlocked;
    $$('#lvspace .lvn').forEach(b => { const id = +b.dataset.n, i = id - 1, st = G.floors.stars[i]; b.classList.toggle('lock', id > un); b.classList.toggle('cur', id === un); const sg = id <= un && G.floors.clears[i] ? 's' + st : ''; if (b.dataset.sg !== sg) { b.dataset.sg = sg; b.querySelector('i').innerHTML = sg ? [0, 1, 2].map(k => ih(k < st ? 'star' : 'starE')).join('') : ''; paintAll(b.querySelector('i')); } });
    $$('#lvspace .lvband').forEach(e => e.classList.toggle('lock', +e.dataset.b * 10 + 1 > un));
    $('#lvdescT').textContent = `Andar ${un} · tochas ${G.tickets}/${TORCH_MAX}`;
    renderLvPanel();
  }
  function renderLvPanel() {
    const f = FLOORS[Levels.sel - 1], i = f.id - 1, lock = f.id > G.floors.unlocked, st = G.floors.stars[i], pw = Eco.power(), ok = pw >= f.pow, noT = G.tickets <= 0;
    lvp.style.setProperty('--bc', BOSSART[f.biome].col);
    lvp.innerHTML = `<div class="lvp-h"><span class="no">${f.id}</span><div class="tx"><b>${f.isBoss ? f.boss : f.n}</b><span>${f.isBoss ? 'Chefe de ' + f.n : f.rooms + ' salas · termina num Guardião'}</span></div>${pStars(st)}</div>
      <div class="lvp-m"><span>Poder rec. <b class="${ok ? 'ok' : 'bad'}">${fmt(f.pow)}</b></span><span>Seu <b>${fmt(pw)}</b></span>${lock ? '' : `<span>Lendário em <b>${10 - G.floors.pity[i]}</b></span>`}</div>
      <div class="lvp-d"><canvas class="prb" data-rates="${f.rates.join(',')}"></canvas><span class="drops">${f.mats.map(k => ih('m_' + k)).join('')}</span></div>
      <div class="lvp-a"><div class="torches" id="torches"></div>${lock ? `<span class="need">Vença o andar ${f.id - 1}</span>` : `<button class="btn dk" data-sweep="${f.id}" ${st >= 3 && !noT ? '' : 'disabled'} title="3 estrelas e 1 tocha">Varrer</button><button class="btn ${noT ? 'dk' : 'g'}" data-enter="${f.id}">Entrar</button>`}</div>`;
    paintAll(lvp); renderTorches();
    $$('#lvpanel .prb').forEach(c => { const r = rarCanvas(c.dataset.rates.split(',').map(Number)); paint(c, { w: r.width, h: r.height, cv: r }); });
  }
  function lvScrollState() {
    const wy = lvs.scrollTop / scale, un = G.floors.unlocked, fy = Levels.nodeY(un), top = wy < 90 && !lvPicked;
    lvp.classList.toggle('off', top);
    $('#lvnow').classList.toggle('hidden', top || Math.abs(fy - (wy + VH * 0.3)) < VH * 0.3);
    $('#lvnow').textContent = (fy < wy + VH * 0.3 ? '▲ ' : '▼ ') + 'Andar ' + un;
    document.documentElement.style.setProperty('--lvp', lvp.offsetHeight + 'px');
  }
  lvs.addEventListener('scroll', lvScrollState, { passive: true });
  function lvGo(id, smooth) { Levels.sel = id; lvPicked = true; renderLvPanel(); lvScrollState(); lvs.scrollTo({ top: Math.max(0, lvTop(id)), behavior: smooth ? 'smooth' : 'auto' }); }
  function showFloors(atNode) {
    dMode('select'); if (!lvBuilt) buildLv(); lvLayout();
    if (Levels.sel > G.floors.unlocked) Levels.sel = G.floors.unlocked;
    refreshLv();
    if (atNode) lvGo(Levels.sel, false); else { lvPicked = false; lvs.scrollTop = 0; }
    lvScrollState();
  }
  lvsp.addEventListener('click', e => {
    if (e.target.closest('#lvdesc')) { lvGo(G.floors.unlocked, true); return; }
    const b = e.target.closest('.lvn'); if (b) { lvGo(+b.dataset.n, true); return; }
    if (e.target.closest('button')) return;
    // toque perto do patamar (não só no número): escolhe o andar mais próximo na faixa
    const r = lvsp.getBoundingClientRect(), wx = (e.clientX - r.left) / scale, wy = (e.clientY - r.top) / scale;
    let best = -1, bd = 1e9; Levels.nodes.forEach((n, i) => { const dy = Math.abs(n.y - wy), dx = Math.abs(n.x - wx); if (dy < 22 && dx < 80 && dy * 2 + dx * 0.5 < bd) { bd = dy * 2 + dx * 0.5; best = i; } });
    if (best >= 0) lvGo(best + 1, true);
  });
  $('#lvnow').addEventListener('click', () => lvGo(G.floors.unlocked, true));
  lvp.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.enter) { const f = +b.dataset.enter; if (!spendTorch()) return; lastFloor = f; enterRun(); }
    if (b.dataset.sweep) { const f = +b.dataset.sweep; if (!spendTorch()) return; const res = Dungeon.sweep(f); res.win = true; res.F = FLOORS[f - 1]; res.sweep = true; showResult(res); }
  });
  function spendTorch() {
    tickets(); if (G.tickets <= 0) { const left = TORCH_MS - (Date.now() - G.ticketAt); flashHint('Sem tochas. Próxima em ' + dur(left / 1000)); renderTorches(); return false; }
    if (G.tickets >= TORCH_MAX) G.ticketAt = Date.now(); G.tickets--; save(); return true;
  }
  function enterRun() { runLoot = 0; $('#lootN').textContent = '0'; dMode('run'); Dungeon.start(lastFloor); }
  function showResult(res) {
    dMode('result'); save(); refreshLabels();
    const box = $('#dresIn');
    if (!res.win) {
      box.style.setProperty('--rc', '#99232a');
      box.innerHTML = `<h2 class="lose">${res.fled ? 'Fuga' : 'Derrota'}</h2><p class="tip">${res.fled ? 'Saiu' : 'Caiu'} na sala ${res.wave}/${res.of || 1} do Andar ${res.F.id}. Treine ATK e HP na aba Herói, invoque armas melhores ou suba a Forja.</p><div class="gain"><span>${ih('coin')}+${fmt(res.gold)} ouro guardado</span></div><div class="acts"><button class="btn dk" data-r="floors">Andares</button><button class="btn" data-r="hero">Herói</button></div>`;
    } else {
      const rc = RINFO[res.chestR]; box.style.setProperty('--rc', rc.c); Sfx.play('victory'); Sfx.buzz([40, 60, 40, 60, 120]);
      const msg = App.onBossWin();
      box.innerHTML = `<h2 class="win">${res.sweep ? 'Varredura' : 'Vitória!'}</h2><div class="stars">${stars(res.stars)}</div><div class="chestr" style="--rc:${rc.c}">Baú ${rc.n}${res.pity ? ' · garantido' : ''}${res.first ? ' · 1ª vitória' : ''}</div>
        <div class="items">${res.items.map(it => `<span class="it" style="--rc:${RINFO[it.r].c}">${ih('m_' + it.k)}${MATS[it.k].n} ×${it.n}</span>`).join('')}</div>
        <div class="gain"><span>${ih('coin')}+${fmt(res.gold)}</span><span>${ih('shadow')}+${res.sh}</span>${res.scroll ? `<span>${ih('icoScroll')}+1</span>` : ''}</div>
        ${res.unlocked ? `<p class="tip" style="color:#7ae495">Andar ${res.unlocked} desbloqueado: ${FLOORS[res.unlocked - 1].n}</p>` : ''}${msg ? `<p class="tip" style="color:#d6aeff">${msg}</p>` : ''}
        <div class="acts"><button class="btn dk" data-r="floors">Andares</button><button class="btn g" data-r="again">Repetir · 1 tocha</button></div>`;
      if (msg) ping();
    }
    paintAll(box);
  }
  $('#dres').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = b.dataset.r; if (r === 'floors') { Levels.sel = Math.min(G.floors.unlocked, G.floors.clears[lastFloor - 1] && lastFloor < G.floors.unlocked && lastFloor + 1 === G.floors.unlocked ? lastFloor + 1 : lastFloor); showFloors(true); } else if (r === 'hero') setScreen('hero'); else if (r === 'again') { if (spendTorch()) enterRun(); else showFloors(true); } });
  $('#flee').addEventListener('click', () => { const r = Dungeon.flee(); if (r) showResult(r); else showFloors(true); });
  const pips = $('#pips');
  App.ui.dungeonRoom = (i, rooms, f) => {
    pips.innerHTML = ''; rooms.forEach((t, k) => { const p = document.createElement('i'); p.className = 'pip ' + t + (k < i ? ' on' : k === i ? ' cur' : '') + (t === 'boss' || t === 'guard' ? ' boss' : ''); pips.appendChild(p); });
    $('#dname').textContent = f.n; $('#dfloor').textContent = `Andar ${f.id} · ` + (rooms[i] === 'boss' ? 'Chefe!' : rooms[i] === 'guard' ? 'Guardião' : `Sala ${i + 1}/${rooms.length}`);
    // o título da sala aparece só ao entrar e some, para não tampar portas
    const fc = $('.floorcard'); fc.classList.remove('hide'); clearTimeout(fcT); fcT = setTimeout(() => fc.classList.add('hide'), 2300);
  };
  let fcT = 0;
  App.ui.dungeonBoss = (on, frac, name) => { $('#bossbar').classList.toggle('on', !!on); if (on) { $('#bosshp').style.width = (frac * 100) + '%'; if (name) $('#bossnm').textContent = name; } };
  App.ui.dungeonHp = (f, sh) => { $('#herohp').style.width = (f * 100).toFixed(1) + '%'; { const h = Dungeon.hero, n = h ? Math.ceil(Math.max(0, h.hp)) + '' : ''; const el = $('#herohpN'); if (el.textContent !== n) el.textContent = n; } $('#heroSh').style.width = Math.min(100, sh * 100).toFixed(1) + '%'; };
  App.ui.dungeonSkills = sk => sk.forEach((s, i) => { const b = $('#sk' + i); if (!b) return; const c = b.querySelector('.cd'); const p = s.cd / s.max; c.style.setProperty('--p', (p * 100) + '%'); c.textContent = s.cd > 0 ? Math.ceil(s.cd / 60) : ''; b.classList.toggle('ready', s.cd === 0); });
  App.ui.dungeonParty = (hs, ms, st) => {
    paint($('#pHero'), hs.front); paint($('#pArch'), SP[Object.keys(SP).find(k => SP[k] === ms) + 'F'] || ms); paint($('#bAtk canvas'), SP[wIco(st.w)]); paint($('#sk2 canvas'), SP.dashIco);
    paint($('#sk0 canvas'), SP[wIco(st.w)]); $('#sk0 .lb').textContent = WEAPONS[st.w.type].skill.split(' ')[0]; $('#sk0').setAttribute('aria-label', WEAPONS[st.w.type].skill);
    const mk = Object.keys(MERCS).find(k => MERCS[k] === st.m.M); paint($('#sk1 canvas'), SP[mercIco[mk]]); $('#sk1 .lb').textContent = st.m.M.skill.split(' ')[0]; $('#sk1').setAttribute('aria-label', st.m.M.skill);
  };
  App.ui.dungeonEnd = res => showResult(res);
  let toastT = 0;
  App.ui.toast = ({ rar, name, ico, extra }) => { const t = $('#toast'); t.style.setProperty('--rc', rar.c); t.innerHTML = `<div class="rt">${rar.n}</div>`; t.appendChild(icon(ico)); t.insertAdjacentHTML('beforeend', `<div class="nm">${esc(name)}</div><div class="ex">${esc(extra)}</div>`); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };
  $('#sk0').addEventListener('click', () => Dungeon.useSkill(0)); $('#sk1').addEventListener('click', () => Dungeon.useSkill(1));
  $('#sk2').addEventListener('click', () => Dungeon.dash());
  // ---------- controles: joystick flutuante, ataque (segurar), teclado ----------
  const IN = Dungeon.input, stick = $('#stick'), zone = $('#stickzone'), knob = $('#joyK');
  paint($('#joyB'), SP.joyBase); paint($('#joyK'), SP.joyKnob);
  let stickId = null, sx0 = 0, sy0 = 0; const R0 = 40;
  const stickHome = () => { stick.style.left = '24px'; stick.style.top = ''; stick.style.bottom = '22px'; knob.style.transform = ''; stick.classList.remove('on'); };
  zone.addEventListener('pointerdown', e => { if (stickId !== null) return; stickId = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (_) { } const r = zone.getBoundingClientRect(); sx0 = e.clientX; sy0 = e.clientY; stick.style.left = (e.clientX - r.left - 46) + 'px'; stick.style.top = (e.clientY - r.top - 46) + 'px'; stick.style.bottom = 'auto'; stick.classList.add('on'); e.preventDefault(); });
  zone.addEventListener('pointermove', e => { if (e.pointerId !== stickId) return; let dx = e.clientX - sx0, dy = e.clientY - sy0; const d = Math.hypot(dx, dy); if (d > R0) { dx *= R0 / d; dy *= R0 / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; IN.x = dx / R0; IN.y = dy / R0; });
  const stickUp = e => { if (e.pointerId !== stickId) return; stickId = null; IN.x = IN.y = 0; stickHome(); };
  zone.addEventListener('pointerup', stickUp); zone.addEventListener('pointercancel', stickUp);
  const atkB = $('#bAtk'), autoB = $('#autoAtk');
  const setAuto = on => { G.autoAtk = !!on; IN.auto = !!on; autoB.setAttribute('aria-pressed', !!on); atkB.classList.toggle('auto', !!on); };
  setAuto(G.autoAtk);
  autoB.addEventListener('click', () => { setAuto(!G.autoAtk); save(); flashHint(G.autoAtk ? 'Ataque automático ligado' : 'Ataque automático desligado'); });
  atkB.addEventListener('pointerdown', e => { IN.atk = true; IN.tap = true; atkB.classList.add('down'); try { atkB.setPointerCapture(e.pointerId); } catch (_) { } e.preventDefault(); });
  const atkUp = () => { IN.atk = false; atkB.classList.remove('down'); };
  atkB.addEventListener('pointerup', atkUp); atkB.addEventListener('pointercancel', atkUp);
  $$('.abtns .sk').forEach(b => b.addEventListener('contextmenu', e => e.preventDefault()));
  const keys = new Set();
  const keyDir = () => { if (stickId !== null) return; let x = 0, y = 0; if (keys.has('a') || keys.has('arrowleft')) x--; if (keys.has('d') || keys.has('arrowright')) x++; if (keys.has('w') || keys.has('arrowup')) y--; if (keys.has('s') || keys.has('arrowdown')) y++; const d = Math.hypot(x, y) || 1; IN.x = x / d; IN.y = y / d; };
  window.addEventListener('keydown', e => { if (screen !== 'dungeon' || e.target.closest('input,textarea')) return; const k = e.key.toLowerCase(); if (['a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) { keys.add(k); keyDir(); e.preventDefault(); } else if (k === ' ' || k === 'j') { if (!IN.atk) IN.tap = true; IN.atk = true; e.preventDefault(); } else if (k === 'k' || k === 'shift') Dungeon.dash(); else if (k === '1' || k === 'q') Dungeon.useSkill(0); else if (k === '2' || k === 'e') Dungeon.useSkill(1); });
  window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys.delete(k); if (k === ' ' || k === 'j') IN.atk = false; else keyDir(); });
  function resetInput() { IN.x = IN.y = 0; IN.atk = IN.tap = false; keys.clear(); stickId = null; stickHome(); if (atkB) atkB.classList.remove('down'); }

  // ---------- tickets, ouro offline, save ----------
  function tickets() { if (G.tickets >= TORCH_MAX) { G.ticketAt = Date.now(); return; } while (G.tickets < TORCH_MAX && Date.now() - G.ticketAt >= TORCH_MS) { G.tickets++; G.ticketAt += TORCH_MS; } }
  function welcome() {
    const away = (Date.now() - (G.lastSeen || Date.now())) / 1000; if (!hadSave || away < 60) return;
    const s = Math.min(away, Eco.offlineCapH() * 3600), gold = Math.floor(Eco.totalRate() * s * Eco.OFFLINE_EFF), cry = Math.floor(Eco.crystalRate() * s);
    if (gold < 1 && cry < 1) return;
    openSheet(`<h3 id="shTitle">Bem-vindo de volta</h3><div class="lv">Você ficou fora ${dur(away)}${away > s ? ` · o teto é ${Eco.offlineCapH()}h` : ''}</div><p class="desc">Enquanto isso, a taverna serviu, a forja fundiu e a mina cavou. Sem você por perto, as salas rendem ${Math.round(Eco.OFFLINE_EFF * 100)}% do normal.</p>
      <div class="stat"><span>Ouro</span><b style="color:var(--gold)">+${fmt(gold)}</b></div>${cry ? `<div class="stat"><span>Cristais</span><b style="color:#8ff2f2">+${fmt(cry)}</b></div>` : ''}
      <p class="desc">Suba a Taverna de tier e o castelo de estágio para guardar mais horas.</p><div class="acts"><button class="btn" id="takeOff">Coletar</button></div>`, 'welcome');
    $('#takeOff').addEventListener('click', () => { G.gold += gold; G.crystals += cry; save(); closeAll(); Base.castleFx('+' + fmt(gold)); });
  }
  setInterval(() => { tickets(); marketTick(); save(); if (screen === 'dungeon' && !$('#dsel').classList.contains('hidden')) renderTorches(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  $('#resetSave').addEventListener('click', () => { if (!confirm('Apagar todo o progresso salvo neste navegador?')) return; resetSave(); try { localStorage.removeItem(SAVE_KEY); } catch (e) { } window.onbeforeunload = null; location.hash = ''; location.reload(); });

  // ---------- laço principal ----------
  function hud() {
    $('#rGold').textContent = fmt(G.gold); $('#rCry').textContent = fmt(G.crystals); $('#rSh').textContent = fmt(G.shadow);
    $('#rRate').textContent = '+' + fmt(Eco.totalRate()) + '/s';
    const m = G.market, b = $('#mbadge'); if (m && m.open) { const s = (m.until - Date.now()) / 1000; b.textContent = s > 3600 ? Math.floor(s / 3600) + 'h' : Math.max(1, Math.floor(s / 60)) + 'm'; b.classList.remove('hidden'); $('#mtimer').textContent = 'some em ' + dur(s); } else { b.classList.add('hidden'); $('#mtimer').textContent = m ? 'fechado' : '—'; const mb = $('#mback'); if (mb && m) mb.textContent = dur((m.next - Date.now()) / 1000); }
  }
  let last = performance.now(), acc = 0, frames = 0;
  function frame(now) {
    acc += Math.min(120, now - last); last = now;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60; frames++;
      Base.update();
      if (screen === 'dungeon') for (let k = 0; k < speed; k++) Dungeon.update();
      if (screen === 'market') Market.update();
      if ($('#summon').classList.contains('on')) summonStep();
    }
    if (screen === 'base') Base.render(ctx, L, VH);
    else if (screen === 'dungeon') { if ($('#dsel').classList.contains('hidden')) Dungeon.render(ctx, L, VH); else Levels.render(ctx, L, VH, lvs.scrollTop / scale); }
    else if (screen === 'market') Market.render(ctx, L, VH);
    else if (screen === 'hero') HeroScene.render(ctx, L, VH);
    else if (screen === 'shop') ShopScene.render(ctx, L, VH);
    if ($('#summon').classList.contains('on')) summonDraw();
    if (frames % 6 === 0) hud();
    if (frames % 30 === 0) { refreshLabels(); updGoal(); }
    requestAnimationFrame(frame);
  }

  Base.init(); buildLabels(); layout();
  new ResizeObserver(layout).observe(phone);
  marketTick(); Market.setOpen(G.market && G.market.open);
  const SCREENS = ['base', 'dungeon', 'market', 'hero', 'shop'];
  const start = (location.hash || '').slice(1);
  setScreen(SCREENS.includes(start) ? start : 'base');
  window.addEventListener('hashchange', () => { const s = location.hash.slice(1); if (SCREENS.includes(s) && s !== screen) setScreen(s); });
  hud(); welcome();
  requestAnimationFrame(frame);
}
