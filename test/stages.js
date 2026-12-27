const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const st of [1, 2]) {
    const pg = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1, locale: 'tr-TR' })).newPage();
    const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + path.join(__dirname, '..', 'dist-web', 'index.html')); await pg.waitForTimeout(500);
    await pg.evaluate(s => { S.stage = s; S.char = 'bal'; S.seenHint = true; startRun(); G.t = 100; for (let i = 0; i < 30; i++) spawnEnemy(['moth', 'beetle', 'fly', 'spitter'][i % 4], G.p.x + 150 * Math.cos(i * 2.1), G.p.y + 150 * Math.sin(i * 2.1)); }, st);
    await pg.waitForTimeout(2500); await pg.screenshot({ path: `/tmp/st${st}.png` });
    // perf: 150 dusman
    const ms = await pg.evaluate(() => { for (let i = 0; i < 150; i++) spawnEnemy(['moth', 'beetle', 'fly', 'ant'][i % 4], G.p.x + rnd(-170, 170), G.p.y + rnd(-300, 300)); const t0 = performance.now(); for (let i = 0; i < 60; i++) { update(1 / 60); ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0); drawWorld(i / 60); } return (performance.now() - t0) / 60; });
    console.log('stage', st, 'ms/frame (update+draw, headless sw render):', ms.toFixed(2), errs.join('|'));
    await pg.close();
  }
  await b.close();
})();
