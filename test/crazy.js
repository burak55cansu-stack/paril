// CrazyGames build testi: sahte SDK ile reklam, ses, gameplay olaylari
const { chromium } = require('playwright');
const path = require('path');
const MOCK = `
window.__cg = { calls: [], mode: 'ok', muteSeen: [] };
window.CrazyGames = { SDK: {
  environment: 'local',
  init: async () => { window.__cg.calls.push('init'); },
  game: { gameplayStart: () => window.__cg.calls.push('start'), gameplayStop: () => window.__cg.calls.push('stop'), loadingStart(){}, loadingStop(){} },
  ad: { requestAd: (type, cb) => {
    window.__cg.calls.push('ad:' + type);
    cb.adStarted(); window.__cg.muteSeen.push(typeof adMute !== 'undefined' ? adMute : 'n/a');
    setTimeout(() => window.__cg.mode === 'ok' ? cb.adFinished() : cb.adError('nofill'), 150);
  } }
} };`;
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errs = [], ext = [];
  pg.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  pg.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:')) ext.push(u); });
  await pg.route('https://sdk.crazygames.com/**', r => r.fulfill({ contentType: 'application/javascript', body: MOCK }));
  await pg.goto('file://' + path.join(__dirname, '..', 'dist-crazy', 'index.html'));
  await pg.waitForTimeout(900);
  const ok = (n, c) => console.log((c ? 'OK   ' : 'FAIL ') + n);
  ok('SDK init + Ads.crazy', await pg.evaluate(() => Ads.crazy === true && __cg.calls.includes('init')));
  await pg.screenshot({ path: '/tmp/cg_home.png' });
  await pg.click('#btnPlay'); await pg.waitForTimeout(500);
  ok('gameplayStart oyun baslayinca', await pg.evaluate(() => __cg.calls.includes('start')));
  // klavye hareketi
  const x0 = await pg.evaluate(() => __parilTest.G.p.x);
  await pg.keyboard.down('ArrowRight'); await pg.waitForTimeout(800); await pg.keyboard.up('ArrowRight');
  ok('klavye ile hareket', await pg.evaluate(x0 => Math.abs(__parilTest.G.p.x - x0) > 5, x0));
  await pg.waitForTimeout(2500);
  await pg.screenshot({ path: '/tmp/cg_play.png' });
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  ok('gameplayStop duraklatinca', await pg.evaluate(() => __cg.calls.at(-1) === 'stop'));
  await pg.click('#btnResume'); await pg.waitForTimeout(300);
  ok('gameplayStart devam edince', await pg.evaluate(() => __cg.calls.at(-1) === 'start'));
  // odullu reklam basarili
  let r = await pg.evaluate(async () => { const v = await Ads.rewarded(); return [v, adMute, __cg.muteSeen.at(-1)]; });
  ok('odullu reklam bitti -> true, ses geri acildi, reklamda sessizdi', r[0] === true && r[1] === false && r[2] === true);
  // odullu reklam hatasi
  await pg.evaluate(() => { __cg.mode = 'err'; });
  r = await pg.evaluate(async () => { const v = await Ads.rewarded(); return [v, adMute]; });
  ok('reklam hatasi -> odul yok, ses geri acildi', r[0] === false && r[1] === false);
  // midgame
  await pg.evaluate(() => { __cg.mode = 'ok'; __cg.calls.length = 0; Ads.lastInter = 0; });
  await pg.evaluate(() => Ads.interstitial());
  ok('midgame reklam istendi', await pg.evaluate(() => __cg.calls.includes('ad:midgame')));
  // oyun sonu
  await pg.evaluate(() => { __parilTest.endRun(false); }); await pg.waitForTimeout(400);
  ok('gameplayStop oyun bitince', await pg.evaluate(() => __cg.calls.includes('stop')));
  await pg.screenshot({ path: '/tmp/cg_over.png' });
  ok('dis istek yok (SDK haric)', ext.every(u => u.startsWith('https://sdk.crazygames.com/')));
  console.log('dis istekler:', ext.join(', ') || '-');
  console.log(errs.join('\n') || 'no errors');
  // SDK yoksa (reklam engelleyici): oyun calismali, odul verilmemeli
  const pg2 = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const e2 = []; pg2.on('pageerror', e => e2.push(e.message));
  await pg2.route('https://sdk.crazygames.com/**', r => r.abort());
  await pg2.goto('file://' + path.join(__dirname, '..', 'dist-crazy', 'index.html')); await pg2.waitForTimeout(900);
  await pg2.click('#btnPlay'); await pg2.waitForTimeout(500);
  const r2 = await pg2.evaluate(async () => [state, await Ads.rewarded()]);
  ok('SDK engelliyse oyun acik, reklam odulu yok', r2[0] === 'play' && r2[1] === false);
  console.log(e2.join('\n') || 'no errors (no-sdk)');
  await b.close();
})();
