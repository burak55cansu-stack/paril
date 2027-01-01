// Onizleme videosu: botla 1280x720 oynanis kaydi
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = path.join(__dirname, '..', 'store/crazygames'); const tmp = path.join(out, '_vid'); fs.mkdirSync(tmp, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: tmp, size: { width: 1280, height: 720 } } });
  const pg = await ctx.newPage();
  await pg.goto('file://' + path.join(__dirname, '..', 'dist-web', 'index.html'));
  await pg.waitForTimeout(1800);
  await pg.click('#btnPlay'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { __parilTest.G.t = 40; });
  const dirs = [['ArrowRight'], ['ArrowRight', 'ArrowDown'], ['ArrowDown'], ['ArrowLeft', 'ArrowDown'], ['ArrowLeft'], ['ArrowLeft', 'ArrowUp'], ['ArrowUp'], ['ArrowRight', 'ArrowUp']];
  for (let i = 0; i < 40; i++) {
    const d = dirs[i % 8];
    for (const k of d) await pg.keyboard.down(k);
    await pg.waitForTimeout(500);
    for (const k of d) await pg.keyboard.up(k);
    const st = await pg.evaluate(() => __parilTest.state);
    if (st === 'levelup') { await pg.locator('.card').first().click().catch(() => {}); await pg.waitForTimeout(250); }
    if (st === 'over' || st === 'revive') break;
  }
  await ctx.close(); await b.close();
  const f = fs.readdirSync(tmp).find(x => x.endsWith('.webm'));
  console.log('video', f);
})();
