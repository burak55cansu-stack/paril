const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1 });
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await pg.goto('file://' + require('path').join(__dirname, '..', 'dist-web', 'index.html') + '');
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: '/tmp/s_home.png' });
  for (const t of ['up', 'hero', 'map', 'mis']) {
    await pg.click(`[data-tab="${t}"]`); await pg.waitForTimeout(200);
    await pg.screenshot({ path: `/tmp/s_${t}.png` });
  }
  await pg.click('[data-tab="play"]'); await pg.waitForTimeout(200);
  await pg.click('#btnPlay'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { __parilTest.G.t = 118; });
  // joystick drag
  const box = await pg.locator('#c').boundingBox();
  await pg.mouse.move(box.x + 180, box.y + 400); await pg.mouse.down(); await pg.mouse.move(box.x + 250, box.y + 360, { steps: 5 });
  await pg.waitForTimeout(4000);
  await pg.screenshot({ path: '/tmp/s_play1.png' });
  await pg.mouse.up();
  console.log('state', await pg.evaluate(() => __parilTest.state + ' lvl ' + __parilTest.G.lvl + ' en ' + __parilTest.G.en.length + ' t ' + __parilTest.G.t.toFixed(1)));
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
