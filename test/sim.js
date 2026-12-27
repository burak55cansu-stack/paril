// hizli simulasyon: bot ile oynatip denge olc
const { chromium } = require('playwright');
const cfgs = JSON.parse(process.argv[2] || '[{"stage":0,"char":"paril","up":0,"runs":4}]');
(async () => {
  const b = await chromium.launch();
  for (const c of cfgs) {
    const pg = await b.newPage({ viewport: { width: 360, height: 740 } });
    const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + require('path').join(__dirname, '..', 'dist-web', 'index.html') + ''); await pg.waitForTimeout(500);
    const res = await pg.evaluate(({ stage, char, up, runs, skill }) => {
      const T = __parilTest, out = [];
      window.__fastAds = true;
      for (let r = 0; r < runs; r++) {
        T.S.stage = stage; T.S.char = char; for (const k in T.S.up) T.S.up[k] = up;
        T.startRun();
        const G = T.G, joy = T.joy; let steps = 0, tAt = {};
        while (steps < 30 * 60 * 12) {
          steps++;
          if (T.state === 'levelup') { const ch = G.choices; const sc = c => c.t === 'w' ? (c.isNew ? 5 : 8 + c.lvl) : c.t === 'p' ? ({might:7,haste:6,agi:4,vit:4,mag:3,grow:3}[c.id] || 2) + (c.isNew ? 0 : 1) : 1; const best = ch.slice().sort((a, b) => sc(b) - sc(a))[0]; T.applyChoice(best); if (G.queue.length) T.openChoice(); else T.resumePlay(); continue; }
          if (T.state === 'revive') { T.doRevive(); T.resumePlay && 0; document.getElementById('revive'); T.S && 0; break; }
          if (T.state !== 'play') break;
          // bot
          const p = G.p; let ax = 0, ay = 0;
          for (const e of G.en) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; const R = 62 + e.r; if (d < R) { const w = (R - d) / R; ax += dx / d * w * (e.k === 'owl' || e.k === 'queen' ? 2 : 1); ay += dy / d * w; } }
          for (const b of G.ep) { const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 60) { ax += dx / d * 0.8; ay += dy / d * 0.8; } }
          for (const e of G.en) if (e.k === 'owl' && e.st > 0) { const nx = -Math.sin(e.ang), ny = Math.cos(e.ang); const side = Math.sign((p.x - e.x) * nx + (p.y - e.y) * ny) || 1; ax += nx * side * 2.5; ay += ny * side * 2.5; }
          let mag = Math.hypot(ax, ay);
          if (mag < 0.6) { // yakin odul topla
            let best = null, bd = 1e9; for (const g of G.gem) { const d = Math.hypot(g.x - p.x, g.y - p.y); if (d < bd) { bd = d; best = g; } }
            for (const k of G.pk) { const d = Math.hypot(k.x - p.x, k.y - p.y) * 0.6; if (d < bd) { bd = d; best = k; } }
            if (best && bd < 300) { const dx = best.x - p.x, dy = best.y - p.y, d = Math.hypot(dx, dy) || 1; ax = ax + dx / d * 0.8; ay = ay + dy / d * 0.8; mag = Math.hypot(ax, ay); }
          }
          if (mag > 0.01) { const m = Math.min(1, mag); joy.dx = ax / mag * m; joy.dy = ay / mag * m; } else { joy.dx = joy.dy = 0; }
          T.update(1 / 30);
          if (G.t > 60 && !tAt[60]) tAt[60] = [G.lvl, G.kills, Math.round(G.p.hp)];
          if (G.t > 120 && !tAt[120]) tAt[120] = [G.lvl, G.kills, Math.round(G.p.hp)];
          if (G.t > 180 && !tAt[180]) tAt[180] = [G.lvl, G.kills, Math.round(G.p.hp)];
          if (G.t > 240 && !tAt[240]) tAt[240] = [G.lvl, G.kills, Math.round(G.p.hp)];
        }
        const end = { t: Math.round(G.t), lvl: G.lvl, kills: G.kills, coins: G.coins, win: G.win, w: G.weapons.map(w => w.id + w.lvl).join(','), p: Object.entries(G.passives).map(e => e[0] + e[1]).join(','), at: tAt, state: T.state, en: G.en.length };
        out.push(end);
        if (T.state === 'revive') T.endRun(false);
        if (T.state === 'over') T.goHome();
      }
      return out;
    }, { ...c, skill: 1 });
    console.log(JSON.stringify(c));
    res.forEach(r => console.log('  ', JSON.stringify(r)));
    if (errs.length) console.log('ERR', errs.slice(0, 3).join('|'));
    await pg.close();
  }
  await b.close();
})();
