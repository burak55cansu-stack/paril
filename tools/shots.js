// Play Store ekran görüntüleri (1080x1920) — gerçek oyundan, TR ve EN
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// sayfa içinde: botla N saniye oyna (oyuncu gibi kaç, topla, en iyi seçimi yap)
const BOT = `(sec, build) => {
  const G0 = G;
  if (build) { G.weapons = build.map(([id, lvl]) => ({ id, lvl, t: 0.2, a: 0 })); recalc(false); }
  let steps = 0;
  while (G.t < sec && steps < 30 * 400) {
    steps++;
    if (state === 'levelup') { const ch = G.choices; const sc = c => c.t === 'w' ? (c.isNew ? 5 : 8 + c.lvl) : c.t === 'p' ? 5 : 1; applyChoice(ch.slice().sort((a, b) => sc(b) - sc(a))[0]); if (G.queue.length) openChoice(); else resumePlay(); continue; }
    if (state !== 'play') break;
    const p = G.p; let ax = 0, ay = 0;
    for (const e of G.en) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, R = 62 + e.r; if (d < R) { const w = (R - d) / R; ax += dx / d * w; ay += dy / d * w; } }
    let mag = Math.hypot(ax, ay);
    if (mag < 0.6) { let best = null, bd = 1e9; for (const g of G.gem) { const d = Math.hypot(g.x - p.x, g.y - p.y); if (d < bd) { bd = d; best = g; } } if (best && bd < 300) { const dx = best.x - p.x, dy = best.y - p.y, d = Math.hypot(dx, dy) || 1; ax += dx / d * 0.8; ay += dy / d * 0.8; mag = Math.hypot(ax, ay); } }
    if (mag > 0.01) { const m = Math.min(1, mag); joy.dx = ax / mag * m; joy.dy = ay / mag * m; } else { joy.dx = joy.dy = 0; }
    update(1 / 30);
  }
  joy.dx = joy.dy = 0;
}`;

async function run(browser, locale, dir) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.join(root, 'dist-web/index.html'));
  await sleep(1500);
  fs.mkdirSync(dir, { recursive: true });
  const shot = n => page.screenshot({ path: path.join(dir, n + '.png') });
  await page.evaluate(() => { window.__fastAds = true; S.coins = 1240; S.seenHint = true; S.up = { hp: 3, dmg: 2, spd: 1, mag: 4, xp: 2, gold: 1, regen: 0 }; S.chars = ['paril', 'isil']; S.won = { 0: true }; S.bestTime = { 0: 296 }; S.dex = { moth: 120, beetle: 40, fly: 18 }; save(); renderHome(); });
  await sleep(300);
  await shot('1_home');

  await page.click('#btnPlay'); await sleep(300);
  await page.evaluate(`(${BOT})(78, [['spark', 3], ['orbit', 3], ['zap', 2], ['pollen', 2]])`);
  await page.evaluate(() => { for (let i = 0; i < 46; i++) { const a = i * 2.399, r = 75 + (i * 37 % 150); spawnEnemy(i % 5 === 0 ? 'beetle' : i % 7 === 0 ? 'fly' : 'moth', G.p.x + r * Math.cos(a), G.p.y + r * Math.sin(a)); } spawnEnemy('elite', G.p.x + 110, G.p.y - 130); G.p.hp = Math.round(P.maxHp * 0.72); });
  await sleep(900);
  await shot('2_battle');

  await page.evaluate(() => { G.xp = G.xpNeed; G.queue.length || G.queue.push({ chest: false }); });
  await sleep(500);
  await page.evaluate(() => { if (state === 'play') { G.queue.push({ chest: false }); } });
  await sleep(800);
  await shot('3_levelup');
  await page.evaluate(() => { while (state === 'levelup') { applyChoice(G.choices[0]); if (G.queue.length) openChoice(); else resumePlay(); } });

  await page.evaluate(`(${BOT})(124)`);
  await page.evaluate(() => { for (const e of G.en) if (e.k !== 'owl') e.hp = e.hp; G.p.hp = P.maxHp; });
  await sleep(900);
  await page.evaluate(() => showBanner(T('owlW'), 3000));
  await sleep(500);
  await shot('4_boss');
  await page.evaluate(() => { endRun(false); goHome(); S.coins = 1240; save(); });
  await sleep(300);
  await page.click('[data-tab="up"]'); await sleep(300); await shot('5_power');
  await page.click('[data-tab="hero"]'); await sleep(300); await shot('6_heroes');
  await page.click('[data-tab="map"]'); await sleep(300); await shot('7_maps');
  await page.evaluate(() => { ensureMissions(); S.mis.list[0].prog = S.mis.list[0].target; S.mis.list[1].prog = Math.floor(S.mis.list[1].target * 0.6); save(); renderHome(); });
  await page.click('[data-tab="mis"]'); await sleep(300); await shot('8_quests');
  if (errs.length) console.log(locale, 'ERR', errs.join('|'));
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  await run(browser, 'en-US', path.join(root, 'store/graphics/screenshots-en'));
  await run(browser, 'tr-TR', path.join(root, 'store/graphics/screenshots-tr'));
  await browser.close();
  console.log('ok');
})();
