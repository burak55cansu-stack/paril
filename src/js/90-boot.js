/* 90-boot: baslangic ve ana dongu */
let lastTs = 0, trailT = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016); lastTs = ts;
  syncGameplay();
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  if (state === 'home') {
    drawHome(dt);
  } else {
    if (state === 'play') {
      update(dt);
      trailT += dt;
      if (trailT > 0.05 && !G.dead2) { trailT = 0; G.fx.push({ x: G.p.x + rnd(-3, 3), y: G.p.y + rnd(-3, 3), vx: rnd(-8, 8), vy: rnd(-8, 8), t: 0.5, max: 0.5, c: CHARS[S.char].c, s: 2.2 }); }
      if (state === 'play') updateHud();
    }
    if (G) drawWorld(performance.now() / 1000);
  }
  requestAnimationFrame(frame);
}

function boot() {
  resize();
  bindEvents();
  ensureMissions();
  Ads.init();
  renderHome();
  setInterval(() => { if (state === 'home') updChestSub(); }, 1000);
  document.addEventListener('pointerdown', () => { if (S.sound) ac(); }, { once: true });
  // test icin
  window.__parilTest = { get G() { return G; }, get state() { return state; }, P, S, startRun, endRun, CONFIG, newRun, update, recalc, ENEMIES, WEAPONS, spawnEnemy, openChoice, applyChoice, makeChoices, killEnemy, hurtPlayer, goHome, joy, resumePlay, openRevive, doRevive, ensureMissions, finishRun, STAGES, CHARS, fakeAds: v => { window.__fastAds = v; } };
  requestAnimationFrame(frame);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
