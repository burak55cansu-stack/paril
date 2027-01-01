// İkon, splash ve Play Store görsellerini üretir (assets/ ve store/graphics/).
// Önce `node tools/shots.js` çalıştırılmış olmalı (öne çıkan görsel oyun karesini kullanır).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..'); const G0 = '';
const fontDir = path.join(root, 'node_modules/@fontsource/fredoka/files');
const f700 = 'file://' + path.join(fontDir, 'fredoka-latin-700-normal.woff2');
const f700e = 'file://' + path.join(fontDir, 'fredoka-latin-ext-700-normal.woff2');

const PAINT = `
function glowDot(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col.replace('A',a));g.addColorStop(.3,col.replace('A',a*.4));g.addColorStop(1,col.replace('A',0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function firefly(c,x,y,s,rot){
  glowDot(c,x,y+s*.2,s*8,'rgba(255,190,50,A)',.95);
  glowDot(c,x,y+s*.45,s*3.4,'rgba(255,240,170,A)',1);
  c.save();c.translate(x,y);c.rotate(rot||0);c.scale(s,s);
  c.fillStyle='rgba(223,246,255,.82)';
  c.save();c.rotate(-.85);c.beginPath();c.ellipse(-6,-3,3.2,8.5,0,0,6.3);c.fill();c.restore();
  c.save();c.rotate(.85);c.beginPath();c.ellipse(6,-3,3.2,8.5,0,0,6.3);c.fill();c.restore();
  c.fillStyle='#16202B';c.beginPath();c.ellipse(0,-3,3.2,5,0,0,6.3);c.fill();
  c.fillStyle='#0C141C';c.beginPath();c.arc(0,-8,2.6,0,6.3);c.fill();
  const g=c.createRadialGradient(-.8,3,0,0,4,6);g.addColorStop(0,'#FFFBE0');g.addColorStop(.5,'#FFD24A');g.addColorStop(1,'#FF9E1F');
  c.fillStyle=g;c.beginPath();c.ellipse(0,4,3.8,5.5,0,0,6.3);c.fill();
  c.restore();
}
function bgNight(c,w,h){
  const g=c.createRadialGradient(w*.5,h*.45,0,w*.5,h*.5,Math.max(w,h)*.75);
  g.addColorStop(0,'#14506A');g.addColorStop(.55,'#0A2638');g.addColorStop(1,'#040C14');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=(.006+rnd()*.012)*Math.min(w,h);glowDot(c,x,y,r*4,rnd()<.5?'rgba(255,230,120,A)':'rgba(120,240,230,A)',.55);}
}`;

function page(w, h, body, script) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:F;font-weight:700;src:url(${f700e});unicode-range:U+0100-02BA,U+1E00-1E9F}
@font-face{font-family:F;font-weight:700;src:url(${f700});unicode-range:U+0000-00FF}
*{margin:0;padding:0}body{width:${w}px;height:${h}px;overflow:hidden;font-family:F,sans-serif;font-weight:700;background:transparent}
canvas{display:block;position:absolute;inset:0}
</style></head><body>${body}<script>${PAINT}
${script}</script></body></html>`;
}
async function render(browser, name, w, h, html, outDir, omitBg) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const tmp = path.join(root, 'tools', '_tmp_' + name + '.html');
  fs.writeFileSync(tmp, html);
  await p.goto('file://' + tmp);
  await p.waitForTimeout(700);
  fs.mkdirSync(outDir, { recursive: true });
  await p.screenshot({ path: path.join(outDir, name + '.png'), omitBackground: !!omitBg });
  fs.unlinkSync(tmp);
  await ctx.close();
}
const cvs = (w, h) => `<canvas id=c width=${w} height=${h}></canvas>`;
const get = '<script></script>';


(async () => {
  const browser = await chromium.launch();
  const O = path.join(root, 'store/crazygames');
  const S = dir => 'file://' + path.join(G0, dir);
  const shots = 'file://' + path.join(root, 'store/graphics/screenshots-en');
  const title = (sz, extra) => `text-shadow:0 0 ${sz / 4}px rgba(255,200,60,.85),0 ${sz / 30}px 0 rgba(0,0,0,.3);color:#FFF3C2;font-size:${sz}px;line-height:.9;${extra || ''}`;
  const card = (img, w, extra) => `<div style="position:absolute;${extra};width:${w}px;aspect-ratio:9/16;border-radius:${w / 12}px;overflow:hidden;box-shadow:0 0 ${w / 3}px rgba(255,190,50,.35),0 ${w / 10}px ${w / 4}px rgba(0,0,0,.6);border:${Math.max(3, w / 60)}px solid rgba(255,243,194,.5);background:url(${img}) 50% 50%/cover"></div>`;
  // 16:9 yatay
  await render(browser, 'cover-landscape-1920x1080', 1920, 1080, page(1920, 1080,
    cvs(1920, 1080) + card(shots + '/2_battle.png', 430, 'right:330px;top:110px;transform:rotate(4deg)') + card(shots + '/4_boss.png', 330, 'right:90px;top:420px;transform:rotate(-6deg)') +
    `<div style="position:absolute;left:120px;top:250px;${title(330)}">Parıl</div>
     <div style="position:absolute;left:130px;top:610px;color:#BFE3F2;font-size:74px;line-height:1.15">Survive the night.<br>Be the light.</div>`,
    `const c=document.getElementById('c').getContext('2d');bgNight(c,1920,1080);firefly(c,760,880,14,.3);`), O);
  // 2:3 dikey
  await render(browser, 'cover-portrait-800x1200', 800, 1200, page(800, 1200,
    cvs(800, 1200) + card(shots + '/2_battle.png', 360, 'left:220px;top:640px;transform:rotate(-3deg)') +
    `<div style="position:absolute;left:0;right:0;top:70px;text-align:center;${title(230)}">Parıl</div>
     <div style="position:absolute;left:0;right:0;top:300px;text-align:center;color:#BFE3F2;font-size:46px;line-height:1.15">Survive the night.<br>Be the light.</div>`,
    `const c=document.getElementById('c').getContext('2d');bgNight(c,800,1200);firefly(c,400,560,9,0);`), O);
  // 1:1 kare
  await render(browser, 'cover-square-800x800', 800, 800, page(800, 800,
    cvs(800, 800) +
    `<div style="position:absolute;left:0;right:0;top:70px;text-align:center;${title(230)}">Parıl</div>
     <div style="position:absolute;left:0;right:0;top:660px;text-align:center;color:#BFE3F2;font-size:46px">Survive the night. Be the light.</div>`,
    `const c=document.getElementById('c').getContext('2d');bgNight(c,800,800);firefly(c,400,470,11,0);`), O);
  await browser.close();
  console.log('ok');
})();
