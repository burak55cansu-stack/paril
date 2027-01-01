/* 40-ui: ekranlar, sekmeler, akis */
const SCR = ['home', 'levelup', 'pause', 'revive', 'over', 'daily', 'dex'];
function showScr(id) { SCR.forEach(s => $(s).classList.toggle('show', s === id)); }
function hideScr() { SCR.forEach(s => $(s).classList.remove('show')); }
function setBody() {
  const inRun = state !== 'home';
  document.body.className = inRun ? 'play' + (state !== 'play' ? ' ov' : '') + (state === 'over' ? ' over' : '') : (tab === 'play' ? '' : 'tabs');
}

let tab = 'play';
const TABS = [['up', 'nUp', 'up'], ['hero', 'nHero', 'hero'], ['play', 'nPlay', 'play'], ['map', 'nMap', 'map'], ['mis', 'nMis', 'mis']];
const MIS_TXT = {
  tr: { kills: n => `${n} böcek yen`, time: n => `Toplam ${n} dakika hayatta kal`, coins: n => `${n} altın polen topla`, level: n => `Tek oyunda ${n}. seviyeye ulaş`, elite: n => `${n} dev böcek yen`, runs: n => `${n} oyun oyna`, win: n => `${n} kez şafağa ulaş` },
  en: { kills: n => `Beat ${n} bugs`, time: n => `Survive ${n} minutes in total`, coins: n => `Collect ${n} golden pollen`, level: n => `Reach level ${n} in one run`, elite: n => `Beat ${n} giant beetles`, runs: n => `Play ${n} runs`, win: n => `Reach dawn ${n} time(s)` }
};
const MIS_ICO = { kills: 'spark', time: 'haste', coins: 'coin', level: 'up', elite: 'might', runs: 'play', win: 'star' };

function stageUnlocked(i) { return i === 0 || !!S.won[i - 1]; }
function missionsReady() { ensureMissions(); return S.mis.list.some(m => !m.claimed && m.prog >= m.target); }
function chestLeft() { return Math.max(0, CONFIG.CHEST_COOLDOWN_MS - (Date.now() - S.lastChest)); }
function dailyInfo() {
  const td = today(); let streak = S.daily.streak;
  if (S.daily.last && S.daily.last !== td && dayDiff(S.daily.last, td) > 1) streak = 0;
  return { can: S.daily.last !== td, streak, td };
}

/* ---------- ana sayfa ---------- */
function renderHome() {
  $('homeCoins').textContent = S.coins;
  $('btnDex').innerHTML = icon('book', '#EAF6FF');
  $('btnSnd').innerHTML = icon(S.sound ? 'snd' : 'mute', '#EAF6FF');
  $('nav').innerHTML = TABS.map(([id, lab, ic]) =>
    `<button data-tab="${id}" class="${id === 'play' ? 'mid ' : ''}${tab === id ? 'on' : ''}">${icon(ic)}<span>${T(lab)}</span>${id === 'mis' && missionsReady() ? '<i class="dot"></i>' : ''}</button>`).join('');
  const body = $('tabBody');
  if (tab === 'play') body.innerHTML = playTabHtml();
  else if (tab === 'up') body.innerHTML = upTabHtml();
  else if (tab === 'hero') body.innerHTML = heroTabHtml();
  else if (tab === 'map') body.innerHTML = mapTabHtml();
  else body.innerHTML = misTabHtml();
  setBody();
}
function playTabHtml() {
  const ch = CHARS[S.char], st = STAGES[S.stage], di = dailyInfo();
  return `<div class="playTab">
    <h1 class="logo">Parıl</h1><div class="tag">${T('tagline')}</div>
    <div class="grow"></div>
    <div class="sel">
      <button data-go="hero"><i class="sw" style="background:${ch.c};box-shadow:0 0 12px ${ch.c}"></i><span><small>${T('hero')}</small><b>${L(ch.name)}</b></span></button>
      <button data-go="map"><i class="sw" style="background:${st.c};box-shadow:0 0 12px ${st.c}"></i><span><small>${T('map')}</small><b>${L(st.name)}</b></span></button>
    </div>
    <button class="btn big" id="btnPlay">${T('play')}</button>
    <div class="tiles">
      <button class="tile" id="tDaily">${icon('gift', '#FFD24A')}<span>${T('daily')}</span>${di.can ? '<i class="dot"></i>' : ''}</button>
      <button class="tile" id="tChest">${icon('coin', '#FFD24A')}<span>${T('chest')}</span><small id="chestSub"></small></button>
      <button class="tile" id="tDex">${icon('book', '#A58BFF')}<span>${T('dexT')}</span><small>${Object.keys(S.dex).length}/${ENEMY_ORDER.length}</small></button>
    </div></div>`;
}
function updChestSub() {
  const el = $('chestSub'); if (!el) return;
  const l = chestLeft();
  el.textContent = l > 0 ? fmtTime(l / 1000) : '+' + CONFIG.CHEST_COINS;
}
function upTabHtml() {
  return `<div class="tabHead"><h2>${T('upT')}</h2><div class="sub">${T('upS')}</div></div><div class="list">` + UPGRADES.map(u => {
    const lv = S.up[u.id], max = lv >= UP_MAX, cost = upCost(u, lv);
    let pips = ''; for (let i = 0; i < UP_MAX; i++) pips += `<i class="${i < lv ? 'f' : ''}"></i>`;
    return `<div class="row"><div class="ic" style="color:${u.c}">${icon(u.ico, u.c)}</div><div class="meta"><b>${L(u.name)}</b><small>${L(u.desc)}</small><div class="pips">${pips}</div></div>
      <button class="btn sm ${!max && S.coins < cost ? 'off' : ''}" data-buy-up="${u.id}">${max ? T('max') : coinHtml(cost)}</button></div>`;
  }).join('') + '</div>';
}
function heroTabHtml() {
  return `<div class="tabHead"><h2>${T('heroT')}</h2><div class="sub">${T('heroS')}</div></div><div class="list">` + CHAR_ORDER.map(id => {
    const c = CHARS[id], own = S.chars.indexOf(id) >= 0, sel = S.char === id, w = WEAPONS[c.weapon];
    let btn;
    if (sel) btn = `<button class="btn sm ghost" disabled>${T('equipped')}</button>`;
    else if (own) btn = `<button class="btn sm mint" data-equip="${id}">${T('equip')}</button>`;
    else btn = `<button class="btn sm ${S.coins < c.price ? 'off' : ''}" data-buy-hero="${id}">${coinHtml(c.price)}</button>`;
    return `<div class="row ${sel ? 'sel2' : ''}"><div class="ic" style="background:${c.c}22;box-shadow:inset 0 0 14px ${c.c}55">${icon('hero', c.c)}</div>
      <div class="meta"><b>${L(c.name)}</b><small>${L(c.desc)}</small></div>${btn}</div>`;
  }).join('') + '</div>';
}
function mapTabHtml() {
  return `<div class="tabHead"><h2>${T('mapT')}</h2><div class="sub">${T('mapS')}</div></div><div class="list">` + STAGES.map((s, i) => {
    const un = stageUnlocked(i), sel = S.stage === i, bt = S.bestTime[i];
    let btn;
    if (!un) btn = `<span class="sub" style="margin:0;font-size:12px;max-width:96px;text-align:right">${icon('lock', '#8FB0C4', 14)} ${T('unlockHint')}</span>`;
    else if (sel) btn = `<button class="btn sm ghost" disabled>${T('equipped')}</button>`;
    else btn = `<button class="btn sm mint" data-stage="${i}">${T('equip')}</button>`;
    return `<div class="stageCard ${un ? '' : 'lock'} ${sel ? 'sel2' : ''}" style="${sel ? 'box-shadow:inset 0 0 0 2px var(--amber)' : ''}">
      <div class="sw" style="background:radial-gradient(circle at 35% 30%,${s.c},${s.ground});box-shadow:0 0 18px ${s.c}66"></div>
      <div class="meta" style="flex:1;min-width:0"><b style="font-size:17px">${L(s.name)}${S.won[i] ? `<span class="tag2">${T('wins')} ✓</span>` : ''}</b><small style="display:block;color:var(--dim);font-size:12.5px;font-weight:600;margin-top:1px;line-height:1.3">${L(s.desc)}</small>
      ${bt ? `<small style="display:block;color:var(--mint);font-size:12px;margin-top:3px">${T('bestTime')}: ${fmtTime(bt)}</small>` : ''}</div>${btn}</div>`;
  }).join('') + '</div>';
}
function misTabHtml() {
  ensureMissions();
  return `<div class="tabHead"><h2>${T('misT')}</h2><div class="sub">${T('misS')}</div></div><div class="list">` + S.mis.list.map((m, i) => {
    const done = m.prog >= m.target, pr = Math.min(1, m.prog / m.target);
    let btn = '';
    if (m.claimed) btn = `<button class="btn sm ghost" disabled>${T('claimed')}</button>`;
    else if (done) btn = `<div style="display:flex;flex-direction:column;gap:6px"><button class="btn sm" data-mis="${i}">${T('claim')} ${coinHtml(m.reward)}</button><button class="btn sm mint" data-mis2="${i}">${adSvg}${coinHtml(m.reward * 2)}</button></div>`;
    else btn = `<span class="pill" style="font-size:14px;padding:5px 11px 5px 7px"><i class="coin sm"></i>${m.reward}</span>`;
    return `<div class="row"><div class="ic" style="color:var(--mint)">${icon(MIS_ICO[m.id], '#5CF0E6')}</div>
      <div class="meta"><b style="font-size:15px">${MIS_TXT[LANG][m.id](m.target)}</b><div class="bar"><i style="width:${pr * 100}%"></i></div><small>${Math.floor(Math.min(m.prog, m.target))} / ${m.target}</small></div>${btn}</div>`;
  }).join('') + '</div>';
}

function goHome() {
  state = 'home'; G = G && G.dead2 ? G : G; Music.stop();
  hideScr(); showScr('home'); renderHome();
}

/* ---------- oyun akisi ---------- */
function startRun() {
  ac(); if (S.sound) Music.start();
  newRun();
  state = 'play'; hideScr(); setBody();
  joy.on = false; joy.dx = joy.dy = 0;
  $('banner').classList.remove('show'); $('bossbar').classList.remove('show');
  hudCache = {};
  const h = $('hint');
  if (!S.seenHint) { h.textContent = T(matchMedia('(pointer:coarse)').matches ? 'hint' : 'hintPc'); h.classList.add('show'); setTimeout(() => h.classList.remove('show'), 7000); S.seenHint = true; save(); }
  else h.classList.remove('show');
  sfx.click();
}
async function maybeInterstitial() {
  if (S.runs <= CONFIG.INTERSTITIAL_AFTER_RUNS) return;
  if ((S.runs - CONFIG.INTERSTITIAL_AFTER_RUNS) % CONFIG.INTERSTITIAL_EVERY !== 0) return;
  await Ads.interstitial();
}

function iconBox(c) {
  if (c.t === 'w') { const w = WEAPONS[c.id]; return [icon(c.id, w.c), w.c, L(w.name), weaponLvlDesc(c.id, c.lvl)]; }
  if (c.t === 'p') { const p = PASSIVES[c.id]; return [icon(c.id, p.c), p.c, L(p.name), L(p.desc)]; }
  if (c.t === 'h') return [icon('heal', '#FF6B8A'), '#FF6B8A', T('heal'), T('healD')];
  return [icon('coin', '#FFD24A'), '#FFD24A', T('coins'), T('coinsD')];
}
function slotsHtml() {
  let h = '';
  for (const w of G.weapons) h += `<div class="slot" style="box-shadow:inset 0 0 0 1.5px ${WEAPONS[w.id].c}88">${icon(w.id, WEAPONS[w.id].c)}<em>${w.lvl}</em></div>`;
  for (const id in G.passives) h += `<div class="slot" style="box-shadow:inset 0 0 0 1.5px ${PASSIVES[id].c}88">${icon(id, PASSIVES[id].c)}<em>${G.passives[id]}</em></div>`;
  return h;
}
function openChoice() {
  const q = G.queue.shift(); state = 'levelup'; G.curChest = q.chest;
  G.choices = makeChoices(); renderChoices(); showScr('levelup'); setBody(); joy.on = false; joy.dx = joy.dy = 0;
  if (q.chest) sfx.chest();
}
function renderChoices() {
  $('luTitle').textContent = G.curChest ? T('chestT') : T('lvlUp');
  $('cards').innerHTML = G.choices.map((c, i) => {
    const [ic, col, name, desc] = iconBox(c);
    const tag = c.t === 'w' || c.t === 'p' ? (c.isNew ? `<span class="lv n">${T('newT')}</span>` : `<span class="lv">${T('lv')} ${c.lvl}</span>`) : '';
    return `<button class="card" data-pick="${i}"><div class="ic" style="background:${col}22;box-shadow:inset 0 0 16px ${col}44">${ic}</div><div class="meta"><b>${name}${tag}</b><small>${desc}</small></div></button>`;
  }).join('');
  $('slots').innerHTML = slotsHtml();
  const rb = $('btnReroll');
  rb.innerHTML = `${adSvg} ${T('reroll')} (${G.rerolls})`;
  rb.classList.toggle('off', G.rerolls <= 0);
}
function resumePlay() { state = 'play'; hideScr(); setBody(); }

/* canlandirma ekrani */
let reviveTm = 0, reviveLeft = 0, reviveBusy = false;
function openRevive() {
  if ((Ads.native && !Ads.ready) || (window.__crazy && !Ads.crazy)) { endRun(false); return; }
  state = 'revive'; joy.on = false; joy.dx = joy.dy = 0;
  $('tRevive').textContent = T('reviveT'); $('reviveSub').textContent = T('reviveS');
  $('btnRevive').innerHTML = `${adSvg} ${T('revive')}`; $('btnGiveUp').textContent = T('giveup');
  showScr('revive'); setBody(); reviveLeft = CONFIG.REVIVE_SECONDS; reviveBusy = false;
  clearInterval(reviveTm);
  reviveTm = setInterval(() => {
    if (reviveBusy) return;
    reviveLeft -= 0.1; $('reviveFill').style.width = Math.max(0, reviveLeft / CONFIG.REVIVE_SECONDS * 100) + '%';
    if (reviveLeft <= 0) { clearInterval(reviveTm); endRun(false); }
  }, 100);
}
async function reviveClick() {
  if (reviveBusy) return; reviveBusy = true;
  const ok = await Ads.rewarded();
  if (ok) { clearInterval(reviveTm); doRevive(); state = 'play'; hideScr(); setBody(); }
  else reviveBusy = false;
}

function endRun(win) {
  clearInterval(reviveTm);
  if (state === 'over') return;
  state = 'over'; G.dead2 = true;
  finishRun(win);
  if (win) sfx.win(); else sfx.lose();
  $('tOver').textContent = win ? T('win') : T('lose');
  $('overSub').textContent = win ? T('winS') : T('loseS');
  const st = $('overStats');
  st.innerHTML = [[T('time'), fmtTime(G.t)], [T('kills'), G.kills], [T('level'), G.lvl], [T('gold'), G.coins], [L({ tr: 'Harita çarpanı', en: 'Map multiplier' }), '×' + P.gold.toFixed(2)]]
    .map(r => `<div class="stat"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  const nb = $('newBest'); nb.style.display = G.newBest ? 'inline-block' : 'none'; nb.textContent = T('newBest');
  const num = $('rewardNum'); let shown = 0; const tgt = G.reward;
  const step = Math.max(1, Math.ceil(tgt / 40)); clearInterval(endRun.tm);
  num.textContent = 0;
  endRun.tm = setInterval(() => { shown = Math.min(tgt, shown + step); num.textContent = shown; if (shown >= tgt) clearInterval(endRun.tm); }, 25);
  const bx = $('btnX2'); bx.style.display = 'inline-flex'; bx.classList.remove('off'); bx.innerHTML = `${adSvg} ${T('x2')}`;
  $('btnAgain').textContent = T('again'); $('btnOverHome').textContent = T('home');
  showScr('over'); setBody();
}

/* ---------- sheet'ler ---------- */
function openDaily() {
  const di = dailyInfo(), done = di.can ? di.streak % 7 : ((di.streak - 1) % 7) + 1;
  $('hDaily').textContent = T('daily');
  $('days').innerHTML = DAILY.map((v, i) => `<div class="day ${i < done ? 'done' : ''} ${di.can && i === di.streak % 7 ? 'now' : ''} ${i === 6 ? 'd7' : ''}"><span>${T('day')} ${i + 1}</span><b><i class="coin sm"></i>${v}</b></div>`).join('');
  const b1 = $('btnClaim'), b2 = $('btnClaim2');
  if (di.can) { b1.textContent = T('claim'); b1.classList.remove('off'); b2.innerHTML = `${adSvg} ${T('claim')} ×2`; b2.style.display = 'inline-flex'; }
  else { b1.textContent = T('tomorrow'); b1.classList.add('off'); b2.style.display = 'none'; }
  showScr('daily');
}
async function claimDaily(x2) {
  const di = dailyInfo(); if (!di.can) return;
  if (x2) { const ok = await Ads.rewarded(); if (!ok) return; }
  const v = DAILY[di.streak % 7] * (x2 ? 2 : 1);
  S.coins += v; S.daily = { last: di.td, streak: di.streak + 1 }; save(); sfx.buy();
  toast('+' + v + ' ' + T('got')); showScr('home'); renderHome();
}
function openDex() {
  $('hDex').textContent = T('dexT');
  $('dexCount').textContent = Object.keys(S.dex).length + '/' + ENEMY_ORDER.length + ' ' + T('dexC') + ' · +30 ' + L({ tr: 'ilk keşifte', en: 'on first discovery' });
  const grid = $('dexGrid'); grid.innerHTML = '';
  for (const k of ENEMY_ORDER) {
    const n = S.dex[k] || 0, d = ENEMIES[k], cell = document.createElement('div');
    cell.className = 'dcell' + (n ? '' : ' lock');
    const th = enemyThumb(k, 30); cell.appendChild(th);
    const b = document.createElement('b'); b.textContent = n ? L(d.name) : T('unk'); cell.appendChild(b);
    const s = document.createElement('small'); s.textContent = n ? n + ' ' + T('killsN') : ''; cell.appendChild(s);
    grid.appendChild(cell);
  }
  showScr('dex');
}
async function openChest() {
  if (chestLeft() > 0) { toast(fmtTime(chestLeft() / 1000)); return; }
  const ok = await Ads.rewarded(); if (!ok) return;
  S.coins += CONFIG.CHEST_COINS; S.lastChest = Date.now(); save(); sfx.buy();
  toast('+' + CONFIG.CHEST_COINS + ' ' + T('got')); renderHome();
}

/* ---------- HUD ---------- */
let hudCache = {};
function setTxt(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function setW(id, v) { v = Math.round(v * 10) / 10; if (hudCache[id] !== v) { hudCache[id] = v; $(id).style.width = v + '%'; } }
function updateHud() {
  const p = G.p;
  setTxt('lvl', G.lvl); setW('xpfill', G.xp / G.xpNeed * 100);
  setW('hpfill', p.hp / P.maxHp * 100); setTxt('hptxt', Math.ceil(p.hp) + ' / ' + P.maxHp);
  setTxt('runCoins', G.coins); setTxt('runKills', G.kills); setTxt('timer', fmtTime(G.t));
  const boss = G.queen && !G.queen.dead ? G.queen : G.owl && !G.owl.dead ? G.owl : null;
  const bb = $('bossbar');
  if (boss) { if (!bb.classList.contains('show')) { bb.classList.add('show'); $('bossname').textContent = L(ENEMIES[boss.k].name); } setW('bossfill', Math.max(0, boss.hp / boss.max * 100)); }
  else if (bb.classList.contains('show')) bb.classList.remove('show');
}

/* ---------- girdi ve olaylar ---------- */
function bindEvents() {
  const jpos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
  cv.addEventListener('pointerdown', e => {
    if (state !== 'play') return; ac();
    const [x, y] = jpos(e); joy.on = true; joy.id = e.pointerId; joy.ox = x; joy.oy = y; joy.dx = joy.dy = 0;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cv.addEventListener('pointermove', e => {
    if (!joy.on || e.pointerId !== joy.id) return;
    const [x, y] = jpos(e); const dx = x - joy.ox, dy = y - joy.oy, l = Math.hypot(dx, dy);
    if (l > 52) { joy.ox += dx / l * (l - 52); joy.oy += dy / l * (l - 52); }
    const m = Math.min(1, l / 40);
    if (l > 5) { joy.dx = dx / l * m; joy.dy = dy / l * m; } else { joy.dx = joy.dy = 0; }
  });
  const up = e => { if (joy.on && e.pointerId === joy.id) { joy.on = false; joy.dx = joy.dy = 0; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  window.addEventListener('keydown', e => { keys[e.key] = true; if ((e.key === 'Escape' || e.key === 'p') && state === 'play') pauseGame(); });
  window.addEventListener('keyup', e => { keys[e.key] = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pauseGame(); });
  window.addEventListener('resize', resize);
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  $('nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; sfx.click(); ac(); renderHome(); });
  $('tabBody').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'btnPlay') { startRun(); return; }
    if (t.dataset.go) { tab = t.dataset.go; sfx.click(); renderHome(); return; }
    if (t.id === 'tDaily') { ac(); sfx.click(); openDaily(); return; }
    if (t.id === 'tChest') { ac(); openChest(); return; }
    if (t.id === 'tDex') { ac(); sfx.click(); openDex(); return; }
    if (t.dataset.buyUp) {
      const u = UPGRADES.find(x => x.id === t.dataset.buyUp), lv = S.up[u.id], c = upCost(u, lv);
      if (lv >= UP_MAX) return; if (S.coins < c) { toast(T('notenough')); return; }
      S.coins -= c; S.up[u.id]++; save(); ac(); sfx.buy(); renderHome(); return;
    }
    if (t.dataset.equip) { S.char = t.dataset.equip; save(); sfx.click(); renderHome(); return; }
    if (t.dataset.buyHero) {
      const c = CHARS[t.dataset.buyHero]; if (S.coins < c.price) { toast(T('notenough')); return; }
      S.coins -= c.price; S.chars.push(t.dataset.buyHero); S.char = t.dataset.buyHero; save(); ac(); sfx.buy(); renderHome(); return;
    }
    if (t.dataset.stage) { S.stage = +t.dataset.stage; save(); sfx.click(); renderHome(); return; }
    if (t.dataset.mis !== undefined || t.dataset.mis2 !== undefined) { claimMission(t.dataset.mis !== undefined ? +t.dataset.mis : +t.dataset.mis2, t.dataset.mis2 !== undefined); return; }
  });
  $('btnDex').onclick = () => { ac(); sfx.click(); openDex(); };
  $('btnSnd').onclick = () => { S.sound = !S.sound; save(); if (S.sound) { ac(); sfx.click(); } renderHome(); };
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx.click(); showScr('home'); renderHome(); });
  $('btnClaim').onclick = () => claimDaily(false);
  $('btnClaim2').onclick = () => claimDaily(true);

  $('cards').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b || state !== 'levelup') return;
    applyChoice(G.choices[+b.dataset.pick]); sfx.click();
    if (G.queue.length) openChoice(); else resumePlay();
  });
  $('btnReroll').onclick = async () => {
    if (G.rerolls <= 0 || state !== 'levelup') return;
    const ok = await Ads.rewarded(); if (!ok) return;
    G.rerolls--; G.choices = makeChoices(); renderChoices();
  };
  $('btnPause').onclick = () => pauseGame();
  $('btnResume').onclick = () => { sfx.click(); resumePlay(); };
  $('btnQuit').onclick = () => { sfx.click(); endRun(false); };
  $('btnRevive').onclick = reviveClick;
  $('btnGiveUp').onclick = () => endRun(false);
  $('btnX2').onclick = async () => {
    const ok = await Ads.rewarded(); if (!ok) return;
    S.coins += G.reward; G.rewardX2 = true; save(); sfx.buy();
    $('rewardNum').textContent = G.reward * 2; $('btnX2').style.display = 'none';
  };
  $('btnAgain').onclick = async () => { await maybeInterstitial(); startRun(); };
  $('btnOverHome').onclick = async () => { await maybeInterstitial(); goHome(); };
}
function pauseGame() {
  if (state !== 'play') return;
  state = 'pause'; joy.on = false; joy.dx = joy.dy = 0;
  $('tPaused').textContent = T('paused'); $('btnResume').textContent = T('resume'); $('btnQuit').textContent = T('quit');
  $('pSlots').innerHTML = slotsHtml(); showScr('pause'); setBody();
}
function claimMission(i, x2) {
  const m = S.mis.list[i]; if (!m || m.claimed || m.prog < m.target) return;
  const go = () => { m.claimed = true; const v = m.reward * (x2 ? 2 : 1); S.coins += v; save(); sfx.buy(); toast('+' + v + ' ' + T('got')); renderHome(); };
  if (x2) Ads.rewarded().then(ok => { if (ok) go(); }); else go();
}
