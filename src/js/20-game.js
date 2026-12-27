/* 20-game: oyun durumu, hareket, silahlar, dusmanlar, seviye atlama */
const TAU = Math.PI * 2;
let state = 'home';          // home | play | levelup | pause | revive | over
let G = null;                // calisan oyun
const P = {};                // turetilmis oyuncu degerleri
const cam = { x: 0, y: 0 };
let W = 360, H = 640, scale = 1, dpr = 1;
const ENEMY_CAP = 150;

const joy = { on: false, id: -1, ox: 0, oy: 0, x: 0, y: 0, dx: 0, dy: 0 };
const keys = {};
const xpFor = l => Math.floor(4 + 3.2 * l + 0.3 * l * l);

function pw(w, k) { return WEAPONS[w.id].lv[k][w.lvl - 1]; }
function wOf(id) { return G.weapons.find(w => w.id === id); }

function recalc(initial) {
  const u = S.up, ch = CHARS[S.char], st = STAGES[S.stage], pl = id => G.passives[id] || 0;
  const oldMax = P.maxHp || 0;
  P.maxHp = Math.round((100 + pl('vit') * 20) * (1 + u.hp * 0.10) * ch.hp);
  P.dmg = (1 + pl('might') * 0.15 + u.dmg * 0.06) * ch.dmg;
  P.cd = Math.max(0.45, 1 - pl('haste') * 0.08);
  P.spd = 112 * (1 + pl('agi') * 0.08 + u.spd * 0.03) * ch.spd;
  P.magnet = 48 * (1 + pl('mag') * 0.35 + u.mag * 0.12) * ch.mag;
  P.xp = (1 + pl('grow') * 0.10 + u.xp * 0.05) * ch.xp;
  P.regen = u.regen * 0.15;
  P.gold = (1 + u.gold * 0.08) * st.gold;
  if (!initial && G && P.maxHp > oldMax) G.p.hp += P.maxHp - oldMax;
}

function newRun() {
  const ch = CHARS[S.char];
  G = {
    t: 0, kills: 0, coins: 0, lvl: 1, xp: 0, xpNeed: xpFor(1), queue: [],
    p: { x: 0, y: 0, hp: 100, vx: 0, vy: 0, inv: 0, flash: 0, face: 0, t: 0, r: 9, acc: 0 },
    weapons: [{ id: ch.weapon, lvl: 1, t: 0.5, a: 0 }], passives: {},
    en: [], pr: [], ep: [], gem: [], pk: [], fx: [], num: [], bolts: [], rings: [],
    spawnAcc: 0, nextElite: 80, nextSwarm: 150, owl: null, queen: null, owlDone: false, queenDone: false,
    revived: false, rerolls: CONFIG.REROLLS_PER_RUN, shake: 0, eliteKills: 0, win: false, endT: 0,
    newDex: [], hurt: 0, dead: 0, ringId: 0, bannerT: 0, chosen: [], magnetT: 0
  };
  recalc(true);
  G.p.hp = P.maxHp;
  cam.x = -W / 2; cam.y = -H / 2;
  Music.inten = 0;
}

/* ---------- yardimcilar ---------- */
function edgePos() {
  const hw = W / 2 + 26, hh = H / 2 + 26, p = G.p;
  if (Math.random() < H / (W + H)) return [p.x + (Math.random() < 0.5 ? -hw : hw), p.y + rnd(-hh, hh)];
  return [p.x + rnd(-hw, hw), p.y + (Math.random() < 0.5 ? -hh : hh)];
}
function burst(x, y, c, n, sp, life, size) {
  for (let i = 0; i < n; i++) {
    if (G.fx.length > 260) break;
    const a = rnd(0, TAU), s = rnd(sp * 0.3, sp);
    G.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: life * rnd(0.6, 1), max: life, c, s: size || 2.2 });
  }
}
function dmgNum(x, y, v, c) {
  if (G.num.length > 26) G.num.shift();
  G.num.push({ x: x + rnd(-6, 6), y, v: Math.round(v), t: 0.7, c: c || '#FFF3C2' });
}
function nearest(n, maxD, ox, oy) {
  const p = G.p; ox = ox === undefined ? p.x : ox; oy = oy === undefined ? p.y : oy;
  const out = [], md2 = maxD * maxD;
  for (const e of G.en) {
    if (e.dead) continue;
    const dx = e.x - ox, dy = e.y - oy, d2 = dx * dx + dy * dy;
    if (d2 > md2) continue;
    let i = out.length;
    if (i < n) out.push({ e, d2 }); else if (d2 < out[n - 1].d2) { i = n - 1; out[i] = { e, d2 }; } else continue;
    while (i > 0 && out[i].d2 < out[i - 1].d2) { const t = out[i]; out[i] = out[i - 1]; out[i - 1] = t; i--; }
  }
  return out.map(o => o.e);
}
function showBanner(txt, ms) {
  const b = $('banner'); b.textContent = txt; b.classList.add('show');
  clearTimeout(showBanner.tm); showBanner.tm = setTimeout(() => b.classList.remove('show'), ms || 2400);
}

/* ---------- dusman uretimi ---------- */
function spawnEnemy(k, x, y) {
  const d = ENEMIES[k], st = STAGES[S.stage];
  const ramp = Math.min(1, 0.4 + G.t / 180);
  const hpm = (1 + (st.hp - 1) * ramp) * (1 + G.t / 60 * 0.30);
  const dmgm = (1 + (st.dmg - 1) * ramp) * (1 + G.t / 480);
  const e = { k, x, y, r: d.r, hp: d.hp * hpm, max: d.hp * hpm, spd: d.spd * (1 + Math.min(0.25, G.t / 700)), dmg: d.dmg * dmgm,
    t: rnd(0, 6), f: 0, kx: 0, ky: 0, slow: 0, orbT: 0, sT: rnd(1, 2.5), ang: 0, st: 0, stT: 3, rid: 0, dead: false };
  G.en.push(e);
  return e;
}
function pickWave() {
  const t = G.t, w = [['moth', Math.max(4, 10 - t / 30)]];
  if (t >= 30) w.push(['beetle', 4 + t / 60 * 1.4]);
  if (t >= 60) w.push(['fly', 3 + t / 120]);
  if (t >= 90) w.push(['spitter', 2.4 + t / 150]);
  let sum = 0; w.forEach(a => sum += a[1]);
  let r = Math.random() * sum;
  for (const a of w) { r -= a[1]; if (r <= 0) return a[0]; }
  return 'moth';
}
function updateSpawns(dt) {
  const t = G.t;
  const rate = (1.0 + t / 60 * 0.85) * STAGES[S.stage].rate * (G.owl && !G.owl.dead ? 0.7 : 1);
  G.spawnAcc += rate * dt;
  while (G.spawnAcc >= 1) {
    G.spawnAcc -= 1;
    if (G.en.length >= ENEMY_CAP) continue;
    const k = pickWave(), [x, y] = edgePos();
    spawnEnemy(k, x, y);
    if (k === 'moth' && Math.random() < 0.25) { spawnEnemy(k, x + rnd(-14, 14), y + rnd(-14, 14)); spawnEnemy(k, x + rnd(-14, 14), y + rnd(-14, 14)); }
  }
  if (t >= G.nextElite) {
    G.nextElite += 45;
    if (G.en.filter(e => e.k === 'elite' && !e.dead).length < 5) { const [x, y] = edgePos(); spawnEnemy('elite', x, y); showBanner(T('eliteW'), 1600); }
  }
  if (t >= G.nextSwarm) {
    G.nextSwarm += 22;
    if (G.en.length <= ENEMY_CAP) {
      showBanner(T('swarmW'), 1600);
      const [x, y] = edgePos(), p = G.p, a = Math.atan2(p.y - y, p.x - x), nx = -Math.sin(a), ny = Math.cos(a);
      for (let i = 0; i < 14; i++) { const o = (i - 6.5) * 13; spawnEnemy('ant', x + nx * o, y + ny * o); }
    }
  }
  if (t >= 120 && !G.owl && !G.owlDone) {
    const [x, y] = edgePos(); G.owl = spawnEnemy('owl', x, y); G.owl.hp = G.owl.max = ENEMIES.owl.hp * STAGES[S.stage].hp; G.owl.stT = 2.5;
    showBanner(T('owlW'), 2600); sfx.boss(); G.shake = 8;
  }
  if (t >= 240 && !G.queen && !G.queenDone) {
    const [x, y] = edgePos(); G.queen = spawnEnemy('queen', x, y); G.queen.hp = G.queen.max = ENEMIES.queen.hp * STAGES[S.stage].hp; G.queen.sT = 2.5; G.queen.stT = 6;
    showBanner(T('queenW'), 3000); sfx.boss(); G.shake = 10; Music.inten = 1;
  }
}

/* ---------- hasar ---------- */
function hurtPlayer(d) {
  const p = G.p;
  if (p.inv > 0 || G.win) return;
  d = Math.max(1, Math.round(d));
  p.hp -= d; p.inv = 0.55; p.flash = 0.2; G.shake = Math.max(G.shake, 5); G.hurt = 0.25;
  sfx.hurt(); vib(25);
  const h = $('hurt'); h.classList.add('on'); setTimeout(() => h.classList.remove('on'), 60);
  burst(p.x, p.y, '#FF6B8A', 8, 90, 0.4);
  if (p.hp <= 0) { p.hp = 0; die(); }
}
function hitEnemy(e, dmg, kx, ky, col) {
  if (e.dead) return;
  e.hp -= dmg; e.f = 0.09; e.kx += kx || 0; e.ky += ky || 0;
  dmgNum(e.x, e.y - e.r, dmg, col);
  sfx.hit();
  if (e.hp <= 0) killEnemy(e);
}
function dropGem(x, y, v) {
  if (G.gem.length > 240) { const g = G.gem.shift(); const t = G.gem[(Math.random() * G.gem.length) | 0]; if (t) t.v += g.v; }
  G.gem.push({ x: x + rnd(-5, 5), y: y + rnd(-5, 5), v, pull: false });
}
function dropPk(k, x, y) { G.pk.push({ k, x: x + rnd(-6, 6), y: y + rnd(-6, 6), t: 0, pull: false }); }
function killEnemy(e) {
  e.dead = true; G.kills++; G.dead++;
  const d = ENEMIES[e.k];
  sfx.kill(); burst(e.x, e.y, d.c, d.boss ? 40 : e.k === 'elite' ? 18 : 7, d.boss ? 200 : 110, 0.5, d.boss ? 3.5 : 2.2);
  dropGem(e.x, e.y, d.xp);
  if (d.boss || e.k === 'elite') for (let i = 0; i < (d.boss ? 10 : 3); i++) dropGem(e.x, e.y, Math.max(2, Math.round(d.xp / (d.boss ? 10 : 4))));
  const r = Math.random();
  if (e.k === 'elite') { G.eliteKills++; dropPk('chest', e.x, e.y); for (let i = 0; i < 3; i++) dropPk('coin', e.x, e.y); G.shake = Math.max(G.shake, 4); }
  else if (d.boss) { for (let i = 0; i < 12; i++) dropPk('coin', e.x, e.y); }
  else if (r < 0.09) dropPk('coin', e.x, e.y);
  else if (r < 0.099) dropPk('heart', e.x, e.y);
  else if (r < 0.104) dropPk('magnet', e.x, e.y);
  // bestiary
  const first = !S.dex[e.k];
  S.dex[e.k] = (S.dex[e.k] || 0) + 1;
  if (first) { S.coins += 30; G.newDex.push(e.k); toast(T('discovered') + ': ' + L(d.name) + '  +30'); }
  if (e.k === 'owl') { G.owlDone = true; G.owl = null; G.queue.push({ chest: true }, { chest: true }); showBanner(T('owlDown'), 2000); sfx.chest(); G.shake = 10; }
  if (e.k === 'queen') { G.queenDone = true; G.win = true; G.endT = 3.2; showBanner(T('win'), 3000); sfx.win(); G.shake = 14;
    for (const o of G.en) if (!o.dead && o !== e) { o.dead = true; G.dead++; burst(o.x, o.y, ENEMIES[o.k].c, 6, 100, 0.5); dropGem(o.x, o.y, 1); }
    G.ep.length = 0; }
}
function addXp(v) {
  G.xp += v;
  while (G.xp >= G.xpNeed) {
    G.xp -= G.xpNeed; G.lvl++; G.xpNeed = xpFor(G.lvl);
    G.queue.push({ chest: false }); sfx.levelup();
  }
}
function die() {
  G.dead2 = true;
  if (!G.revived) { sfx.lose(); openRevive(); } else endRun(false);
}
function doRevive() {
  const p = G.p; G.revived = true; G.dead2 = false;
  p.hp = Math.ceil(P.maxHp * 0.5); p.inv = 2.5;
  for (const e of G.en) { if (e.dead) continue; const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 200) { e.kx += dx / d * 320; e.ky += dy / d * 320; if (!ENEMIES[e.k].boss) hitEnemy(e, 40 * P.dmg); } }
  G.rings.push({ x: p.x, y: p.y, r: 0, max: 220, id: ++G.ringId, c: '#FFD24A', dmg: 0, kb: 0, follow: true });
  G.ep.length = 0; sfx.pulse();
}

/* ---------- guncelleme ---------- */
function update(dt) {
  const p = G.p;
  G.t += dt; p.t += dt;
  if (G.hurt > 0) G.hurt -= dt;
  Music.inten = Math.max(Music.inten, clamp(G.t / 240, 0, 0.9));
  // hareket
  let tx = joy.dx, ty = joy.dy;
  const kx = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0);
  const ky = (keys.ArrowDown || keys.s || keys.S ? 1 : 0) - (keys.ArrowUp || keys.w || keys.W ? 1 : 0);
  if (kx || ky) { const l = Math.hypot(kx, ky); tx = kx / l; ty = ky / l; }
  const k = Math.min(1, dt * 14), sp = P.spd * (G.win ? 0 : 1);
  p.vx += (tx * sp - p.vx) * k; p.vy += (ty * sp - p.vy) * k;
  p.x += p.vx * dt; p.y += p.vy * dt;
  if (Math.abs(tx) + Math.abs(ty) > 0.05) p.face = Math.atan2(ty, tx);
  if (p.inv > 0) p.inv -= dt;
  if (p.flash > 0) p.flash -= dt;
  p.acc += P.regen * dt; if (p.acc >= 1) { p.acc -= 1; p.hp = Math.min(P.maxHp, p.hp + 1); }
  if (G.win) p.inv = 9;
  cam.x += (p.x - W / 2 - cam.x) * Math.min(1, dt * 9);
  cam.y += (p.y - H / 2 - cam.y) * Math.min(1, dt * 9);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 22);

  if (!G.win) updateSpawns(dt);
  updateEnemies(dt);
  updateWeapons(dt);
  updateProjectiles(dt);
  updatePickups(dt);
  // efektler
  for (const f of G.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94; }
  G.fx = G.fx.filter(f => f.t > 0);
  for (const n of G.num) { n.t -= dt; n.y -= 22 * dt; }
  G.num = G.num.filter(n => n.t > 0);
  for (const b of G.bolts) b.t -= dt;
  G.bolts = G.bolts.filter(b => b.t > 0);
  for (const r of G.rings) { r.r += (r.max > 150 ? 330 : 280) * dt; if (r.follow) { r.x = p.x; r.y = p.y; } }
  G.rings = G.rings.filter(r => r.r < r.max);

  if (G.dead > 0) { G.en = G.en.filter(e => !e.dead); G.dead = 0; }
  if (G.owl && G.owl.dead) G.owl = null;

  // kazanma gecikmesi
  if (G.win) { G.endT -= dt; if (G.endT <= 0) endRun(true); return; }
  // seviye / hazine kuyrugu
  if (G.queue.length && state === 'play' && !G.dead2) openChoice();
}

function updateEnemies(dt) {
  const p = G.p, lim = Math.max(W, H) * 0.95;
  for (const e of G.en) {
    if (e.dead) continue;
    e.t += dt; if (e.f > 0) e.f -= dt; if (e.orbT > 0) e.orbT -= dt;
    let dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
    const boss = ENEMIES[e.k].boss;
    if (!boss && d > lim) { const [x, y] = edgePos(); e.x = x; e.y = y; continue; }
    const sp = e.spd * (1 - e.slow); e.slow = 0;
    let mx = dx / d, my = dy / d, mul = 1;
    if (e.k === 'fly') { const s = Math.sin(e.t * 6) * 0.9; const nx = mx - my * s, ny = my + mx * s, l = Math.hypot(nx, ny) || 1; mx = nx / l; my = ny / l; }
    else if (e.k === 'spitter') {
      if (d < 105) { mx = -mx; my = -my; mul = 0.8; } else if (d < 150) { const s = Math.sin(e.z || (e.z = rnd(0, 6)) + e.t); mx = -dy / d * s; my = dx / d * s; mul = 0.6; }
      e.sT -= dt;
      if (e.sT <= 0 && d < 280) { e.sT = 2.4; const a = Math.atan2(dy, dx); G.ep.push({ x: e.x, y: e.y, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, dmg: e.dmg, life: 4, r: 4.5, c: '#B8F26B' }); }
    } else if (e.k === 'owl') {
      e.stT -= dt;
      if (e.st === 0) { if (e.stT <= 0) { e.st = 1; e.stT = 0.85; e.ang = Math.atan2(dy, dx); } }
      else if (e.st === 1) { mul = 0; if (e.stT <= 0) { e.st = 2; e.stT = 0.55; sfx.zap(); } }
      else { mx = Math.cos(e.ang); my = Math.sin(e.ang); mul = 7.5; if (e.stT <= 0) { e.st = 0; e.stT = 2.6; } }
    } else if (e.k === 'queen') {
      if (d > 150) mul = 1; else if (d < 90) { mx = -mx; my = -my; mul = 0.8; } else { mul = 0.25; }
      e.sT -= dt; e.stT -= dt;
      const rage = e.hp < e.max * 0.5, n = rage ? 18 : 14;
      if (e.sT <= 0) {
        e.sT = rage ? 2.1 : 2.9; e.z = (e.z || 0) + 0.3;
        for (let i = 0; i < n; i++) { const a = e.z + i * TAU / n; G.ep.push({ x: e.x, y: e.y, vx: Math.cos(a) * 78, vy: Math.sin(a) * 78, dmg: e.dmg * 0.6, life: 5, r: 5, c: '#FF6BCB' }); }
        sfx.zap();
      }
      if (e.stT <= 0) { e.stT = rage ? 5 : 7; for (let i = 0; i < 5; i++) if (G.en.length < ENEMY_CAP + 10) spawnEnemy('moth', e.x + rnd(-40, 40), e.y + rnd(-40, 40)); }
    }
    e.x += (mx * sp * mul + e.kx) * dt; e.y += (my * sp * mul + e.ky) * dt;
    const kd = Math.pow(0.004, dt); e.kx *= kd; e.ky *= kd;
    // hafif ayrisma
    if (!boss) { const o = G.en[(Math.random() * G.en.length) | 0]; if (o && o !== e && !o.dead) { const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy), mn = e.r + o.r - 2; if (od > 0.01 && od < mn) { const push = (mn - od) * 0.5; e.x += ox / od * push; e.y += oy / od * push; } } }
    // temas
    dx = p.x - e.x; dy = p.y - e.y; d = Math.hypot(dx, dy);
    if (d < e.r + p.r - 1) {
      if (e.k === 'owl' && e.st === 2) hurtPlayer(e.dmg * 1.3); else hurtPlayer(e.dmg);
    }
  }
}

function updateWeapons(dt) {
  const p = G.p;
  for (const w of G.weapons) {
    const W_ = WEAPONS[w.id];
    if (w.id === 'spark') {
      w.t -= dt;
      if (w.t <= 0) {
        const n = pw(w, 'n'), ts = nearest(n, 300);
        if (!ts.length) { w.t = 0.12; continue; }
        w.t = pw(w, 'cd') * P.cd;
        for (let i = 0; i < n; i++) {
          const t = ts[i] || ts[0], a = Math.atan2(t.y - p.y, t.x - p.x) + (ts[i] ? 0 : (i - (n - 1) / 2) * 0.2);
          G.pr.push({ x: p.x, y: p.y, vx: Math.cos(a) * 270, vy: Math.sin(a) * 270, dmg: pw(w, 'dmg') * P.dmg, pierce: pw(w, 'pierce'), life: 1.2, r: 5, c: W_.c, hit: [] });
        }
        sfx.shoot();
      }
    } else if (w.id === 'orbit') {
      w.a += pw(w, 'spd') * dt;
      const n = pw(w, 'n'), rad = pw(w, 'rad'), dmg = pw(w, 'dmg') * P.dmg;
      w.pos = [];
      for (let i = 0; i < n; i++) {
        const a = w.a + i * TAU / n, ox = p.x + Math.cos(a) * rad, oy = p.y + Math.sin(a) * rad;
        w.pos.push([ox, oy]);
        for (const e of G.en) {
          if (e.dead || e.orbT > 0) continue;
          const dx = e.x - ox, dy = e.y - oy, rr = e.r + 8;
          if (dx * dx + dy * dy < rr * rr) { e.orbT = 0.4; const d = Math.hypot(dx, dy) || 1; hitEnemy(e, dmg, dx / d * 90, dy / d * 90, W_.c); }
        }
      }
    } else if (w.id === 'zap') {
      w.t -= dt;
      if (w.t <= 0) {
        const cand = G.en.filter(e => !e.dead && Math.abs(e.x - p.x) < W / 2 + 8 && Math.abs(e.y - p.y) < H / 2 + 8);
        if (!cand.length) { w.t = 0.2; continue; }
        w.t = pw(w, 'cd') * P.cd;
        const n = pw(w, 'n'), aoe = pw(w, 'aoe'), dmg = pw(w, 'dmg') * P.dmg;
        for (let i = 0; i < n; i++) {
          const t = cand[(Math.random() * cand.length) | 0];
          G.bolts.push({ x: t.x, y: t.y, t: 0.28, aoe });
          burst(t.x, t.y, W_.c, 8, 120, 0.4);
          for (const e of G.en) { if (e.dead) continue; const dx = e.x - t.x, dy = e.y - t.y, rr = aoe + e.r; if (dx * dx + dy * dy < rr * rr) hitEnemy(e, dmg, 0, 0, '#D9CCFF'); }
        }
        sfx.zap(); G.shake = Math.max(G.shake, 2);
      }
    } else if (w.id === 'pollen') {
      const rad = pw(w, 'rad'), slow = pw(w, 'slow'); w.t -= dt;
      const tick = w.t <= 0; if (tick) w.t = pw(w, 'tick') * P.cd;
      const dmg = pw(w, 'dmg') * P.dmg;
      for (const e of G.en) {
        if (e.dead) continue; const dx = e.x - p.x, dy = e.y - p.y, rr = rad + e.r;
        if (dx * dx + dy * dy < rr * rr) { e.slow = Math.max(e.slow, slow); if (tick) hitEnemy(e, dmg, 0, 0, W_.c); }
      }
    } else if (w.id === 'bees') {
      w.t -= dt;
      if (w.t <= 0) {
        if (!G.en.length) { w.t = 0.3; continue; }
        w.t = pw(w, 'cd') * P.cd;
        const n = pw(w, 'n');
        for (let i = 0; i < n; i++) { const a = rnd(0, TAU); G.pr.push({ x: p.x, y: p.y, vx: Math.cos(a) * 100, vy: Math.sin(a) * 100, dmg: pw(w, 'dmg') * P.dmg, bee: true, life: 3.4, r: 6, c: W_.c, tg: null, tt: 0, hit: [] }); }
        sfx.shoot();
      }
    } else if (w.id === 'pulse') {
      w.t -= dt;
      if (w.t <= 0) {
        w.t = pw(w, 'cd') * P.cd;
        G.rings.push({ x: p.x, y: p.y, r: 0, max: pw(w, 'rad'), id: ++G.ringId, c: W_.c, dmg: pw(w, 'dmg') * P.dmg, kb: pw(w, 'kb') * 5, follow: true });
        sfx.pulse(); G.shake = Math.max(G.shake, 2.5);
      }
    }
  }
  // halka dalgasi hasari
  for (const r of G.rings) {
    if (!r.dmg) continue;
    for (const e of G.en) {
      if (e.dead || e.rid === r.id) continue;
      const dx = e.x - r.x, dy = e.y - r.y, d = Math.hypot(dx, dy);
      if (Math.abs(d - r.r) < 16 + e.r) { e.rid = r.id; hitEnemy(e, r.dmg, dx / (d || 1) * r.kb, dy / (d || 1) * r.kb, r.c); }
    }
  }
}

function updateProjectiles(dt) {
  const p = G.p;
  for (const b of G.pr) {
    b.life -= dt;
    if (b.bee) {
      b.tt -= dt;
      if (b.tt <= 0 || !b.tg || b.tg.dead) { b.tt = 0.25; const t = nearest(1, 380, b.x, b.y)[0]; b.tg = t || null; }
      if (b.tg) { const dx = b.tg.x - b.x, dy = b.tg.y - b.y, d = Math.hypot(dx, dy) || 1; b.vx += (dx / d * 150 - b.vx) * Math.min(1, dt * 4); b.vy += (dy / d * 150 - b.vy) * Math.min(1, dt * 4); }
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.life <= 0) { b.dead = true; continue; }
    for (const e of G.en) {
      if (e.dead) continue;
      const dx = e.x - b.x, dy = e.y - b.y, rr = e.r + b.r;
      if (dx * dx + dy * dy > rr * rr) continue;
      if (b.bee) {
        b.dead = true; burst(b.x, b.y, b.c, 10, 110, 0.4);
        for (const o of G.en) { if (o.dead) continue; const ox = o.x - b.x, oy = o.y - b.y, r2 = 28 + o.r; if (ox * ox + oy * oy < r2 * r2) hitEnemy(o, b.dmg, 0, 0, b.c); }
        break;
      }
      if (b.hit.indexOf(e) >= 0) continue;
      b.hit.push(e);
      const d = Math.hypot(dx, dy) || 1;
      hitEnemy(e, b.dmg, dx / d * 60, dy / d * 60, b.c);
      if (b.pierce > 0) b.pierce--; else { b.dead = true; break; }
    }
  }
  G.pr = G.pr.filter(b => !b.dead);
  for (const b of G.ep) {
    b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const dx = p.x - b.x, dy = p.y - b.y, rr = p.r + b.r;
    if (dx * dx + dy * dy < rr * rr) { hurtPlayer(b.dmg); b.life = 0; }
  }
  G.ep = G.ep.filter(b => b.life > 0);
}

function updatePickups(dt) {
  const p = G.p;
  const mg = P.magnet;
  for (const g of G.gem) {
    const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy);
    if (d < mg || g.pull) { g.pull = true; const s = 260 + (mg - Math.min(d, mg)) * 2; g.x += dx / (d || 1) * s * dt; g.y += dy / (d || 1) * s * dt; }
    if (d < 12) { g.got = true; addXp(g.v * P.xp); sfx.gem(); }
  }
  G.gem = G.gem.filter(g => !g.got);
  for (const k of G.pk) {
    k.t += dt;
    const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy);
    if (k.k === 'coin' && (d < mg * 0.9 || k.pull)) { k.pull = true; k.x += dx / (d || 1) * 280 * dt; k.y += dy / (d || 1) * 280 * dt; }
    const rr = k.k === 'chest' ? 22 : k.k === 'coin' ? 12 : 16;
    if (d < rr) {
      k.got = true;
      if (k.k === 'coin') { G.coins++; sfx.coin(); }
      else if (k.k === 'heart') { p.hp = Math.min(P.maxHp, p.hp + P.maxHp * 0.25); burst(p.x, p.y, '#FF6B8A', 10, 80, 0.5); sfx.levelup(); }
      else if (k.k === 'magnet') { for (const g of G.gem) g.pull = true; for (const o of G.pk) if (o.k === 'coin') o.pull = true; sfx.chest(); showBanner('✦', 600); }
      else if (k.k === 'chest') { G.queue.push({ chest: true }); sfx.chest(); }
    }
  }
  G.pk = G.pk.filter(k => !k.got);
}

/* ---------- secim (seviye / hazine) ---------- */
function makeChoices() {
  const pool = [], wSlots = G.weapons.length < 4, pSlots = Object.keys(G.passives).length < 4;
  for (const id in WEAPONS) {
    const o = wOf(id);
    if (o) { if (o.lvl < 5) pool.push({ t: 'w', id, lvl: o.lvl + 1 }); } else if (wSlots) pool.push({ t: 'w', id, lvl: 1, isNew: true });
  }
  for (const id in PASSIVES) {
    const l = G.passives[id] || 0;
    if (l > 0) { if (l < 5) pool.push({ t: 'p', id, lvl: l + 1 }); } else if (pSlots) pool.push({ t: 'p', id, lvl: 1, isNew: true });
  }
  for (let i = pool.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
  const out = pool.slice(0, 3);
  // erken seviyelerde yeni silah sans ver
  if (G.lvl <= 5 && wSlots && !out.some(c => c.t === 'w' && c.isNew)) {
    const nw = pool.find(c => c.t === 'w' && c.isNew); if (nw && out.length) out[out.length - 1] = nw;
  }
  const fb = [{ t: 'h', id: 'heal', lvl: 0 }, { t: 'c', id: 'coins', lvl: 0 }];
  let fi = 0; while (out.length < 3) out.push(fb[fi++ % 2]);
  return out;
}
function applyChoice(c) {
  if (c.t === 'w') { const o = wOf(c.id); if (o) o.lvl = c.lvl; else G.weapons.push({ id: c.id, lvl: 1, t: 0.3, a: 0 }); }
  else if (c.t === 'p') { G.passives[c.id] = c.lvl; recalc(false); }
  else if (c.t === 'h') { G.p.hp = Math.min(P.maxHp, G.p.hp + P.maxHp * 0.35); }
  else if (c.t === 'c') { G.coins += 40; }
  burst(G.p.x, G.p.y, '#FFD24A', 16, 120, 0.6);
}

/* ---------- bitis ---------- */
function runReward() {
  const st = STAGES[S.stage];
  const base = G.coins + Math.floor(G.t / 10) + Math.floor(G.kills / 10) + (G.win ? 100 : 0);
  return Math.round(base * P.gold);
}
function finishRun(win) {
  G.win = win;
  const reward = runReward();
  G.reward = reward; G.rewardX2 = false;
  S.coins += reward;
  S.runs++; S.totalKills += G.kills; if (G.lvl > S.bestLvl) S.bestLvl = G.lvl;
  const prev = S.bestTime[S.stage] || 0; G.newBest = G.t > prev && G.t > 20; if (G.newBest) S.bestTime[S.stage] = Math.floor(G.t);
  if (win) { S.won[S.stage] = true; S.wins++; }
  // gorevler
  ensureMissions();
  for (const m of S.mis.list) {
    if (m.id === 'kills') m.prog += G.kills;
    else if (m.id === 'time') m.prog += G.t / 60;
    else if (m.id === 'coins') m.prog += G.coins;
    else if (m.id === 'level') m.prog = Math.max(m.prog, G.lvl);
    else if (m.id === 'elite') m.prog += G.eliteKills;
    else if (m.id === 'runs') m.prog += 1;
    else if (m.id === 'win') m.prog += win ? 1 : 0;
  }
  save();
}
function ensureMissions() {
  if (S.mis.date === today() && S.mis.list.length) return;
  const rng = mulberry([...today()].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7));
  const pool = MISSION_POOL.slice();
  const list = [];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(rng() * pool.length), m = pool.splice(idx, 1)[0];
    list.push({ id: m.id, target: m.t[i], reward: m.r[i], prog: 0, claimed: false });
  }
  S.mis = { date: today(), list };
  save();
}
