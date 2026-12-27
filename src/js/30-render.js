/* 30-render: cizim */
const cv = $('c'), ctx = cv.getContext('2d');
const stage = $('stage');
const dk = document.createElement('canvas'), dctx = dk.getContext('2d');
const DK = 6;

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  scale = Math.min(w / 360, h / 640);
  W = w / scale; H = h / scale;
  dk.width = Math.ceil(W / DK) + 2; dk.height = Math.ceil(H / DK) + 2;
}

/* ---------- sprite onbellekleri ---------- */
function hexRgb(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const glowCache = {};
function glow(c) {
  if (glowCache[c]) return glowCache[c];
  const s = document.createElement('canvas'); s.width = s.height = 64;
  const g = s.getContext('2d'), [r, gg, b] = hexRgb(c);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(0.3, `rgba(${r},${gg},${b},.45)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return glowCache[c] = s;
}
const lightSpr = (() => {
  const s = document.createElement('canvas'); s.width = s.height = 128; const g = s.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return s;
})();
const blobCache = {};
function blob(c) {
  if (blobCache[c]) return blobCache[c];
  const s = document.createElement('canvas'); s.width = s.height = 128; const g = s.getContext('2d'), [r, gg, b] = hexRgb(c);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return blobCache[c] = s;
}
function drawGlowG(g, c, x, y, s, a) {
  g.globalAlpha = a === undefined ? 1 : a;
  g.drawImage(glow(c), x - s, y - s, s * 2, s * 2);
  g.globalAlpha = 1;
}
function drawGlow(c, x, y, s, a) { drawGlowG(ctx, c, x, y, s, a); }

/* ---------- zemin ---------- */
function drawGround(t) {
  const st = STAGES[S.stage];
  ctx.fillStyle = st.ground; ctx.fillRect(0, 0, W, H);
  // buyuk yumusak lekeler
  const B = 260;
  for (let cx = Math.floor((cam.x - 140) / B); cx <= Math.floor((cam.x + W + 140) / B); cx++)
    for (let cy = Math.floor((cam.y - 140) / B); cy <= Math.floor((cam.y + H + 140) / B); cy++) {
      const h = hash2(cx, cy + 91);
      if (h < 0.6) { ctx.globalAlpha = 0.55; ctx.drawImage(blob(st.ground2), cx * B + h * 80 - cam.x - 130 + 120, cy * B + hash2(cy, cx) * 90 - cam.y - 130 + 120, 260, 260); }
    }
  ctx.globalAlpha = 1;
  // dekorlar
  const C = 64;
  for (let cx = Math.floor(cam.x / C) - 1; cx <= Math.floor((cam.x + W) / C) + 1; cx++)
    for (let cy = Math.floor(cam.y / C) - 1; cy <= Math.floor((cam.y + H) / C) + 1; cy++) {
      const h = hash2(cx, cy), h2 = hash2(cy + 17, cx - 5);
      if (h > 0.62) continue;
      const x = cx * C + h2 * C - cam.x, y = cy * C + hash2(cx + 3, cy + 9) * C - cam.y;
      if (st.deco === 'flower') {
        if (h < 0.12) {
          const col = h < 0.06 ? '#FF8FD0' : '#8FE8FF';
          drawGlow(col, x, y, 14, 0.5 + Math.sin(t * 2 + h * 40) * 0.2);
          ctx.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 1.9, 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFF3C2'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.fill();
        } else {
          ctx.strokeStyle = st.c; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.4; ctx.beginPath();
          const sw = Math.sin(t * 1.5 + h * 30) * 1.5;
          ctx.moveTo(x - 3, y + 4); ctx.lineTo(x - 4 + sw, y - 3); ctx.moveTo(x, y + 4); ctx.lineTo(x + sw, y - 6); ctx.moveTo(x + 3, y + 4); ctx.lineTo(x + 4 + sw, y - 3); ctx.stroke(); ctx.globalAlpha = 1;
        }
      } else if (st.deco === 'mushroom') {
        if (h < 0.13) {
          const col = h < 0.07 ? '#7FD0FF' : '#D48BFF';
          drawGlow(col, x, y - 3, 17, 0.55 + Math.sin(t * 1.6 + h * 40) * 0.2);
          ctx.fillStyle = '#C9B8E6'; ctx.fillRect(x - 1.5, y - 2, 3, 6);
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 2, 6, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.7; ctx.fillRect(x - 2.500, y - 5, 1.600, 1.600); ctx.fillRect(x + 1.500, y - 4, 1.400, 1.400); ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = st.c; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.arc(x + 5, y + 3, 1.2, 0, TAU); ctx.arc(x - 4, y + 4, 1, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        }
      } else {
        if (h < 0.12) {
          const col = h < 0.06 ? '#6FE3FF' : '#B9A8FF';
          drawGlow(col, x, y - 4, 18, 0.5 + Math.sin(t * 1.8 + h * 40) * 0.2);
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 2, y - 2); ctx.lineTo(x - 1, y - 1); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = st.c; ctx.globalAlpha = 0.45; ctx.fillRect(x, y, 2.2, 2.2); ctx.fillRect(x + 6, y + 3, 1.600, 1.600); ctx.globalAlpha = 1;
        }
      }
    }
  // ucusan isiklar
  const F = 150;
  for (let cx = Math.floor((cam.x - 20) / F); cx <= Math.floor((cam.x + W + 20) / F); cx++)
    for (let cy = Math.floor((cam.y - 20) / F); cy <= Math.floor((cam.y + H + 20) / F); cy++) {
      const h = hash2(cx * 7 + 3, cy * 5 + 1); if (h > 0.45) continue;
      const x = cx * F + h * F * 2 + Math.sin(t * 0.6 + h * 50) * 14 - cam.x, y = cy * F + hash2(cy, cx) * F + Math.cos(t * 0.5 + h * 30) * 12 - cam.y;
      drawGlow(st.id === 'garden' ? '#FFE98A' : st.id === 'forest' ? '#E1A8FF' : '#9DEBFF', x, y, 6, 0.4 + Math.sin(t * 2 + h * 60) * 0.3);
    }
}

/* ---------- oyuncu ---------- */
function drawFirefly(x, y, s, t, c, face, flash) {
  const flap = Math.sin(t * 34) * 0.55 + 0.45;
  drawGlow(c, x, y, 42 * s, 0.55 + Math.sin(t * 5) * 0.12);
  ctx.save(); ctx.translate(x, y); ctx.rotate(face + Math.PI / 2); ctx.scale(s, s);
  ctx.globalAlpha = 0.75; ctx.fillStyle = '#DFF6FF';
  ctx.save(); ctx.rotate(-0.5 - flap * 0.4); ctx.beginPath(); ctx.ellipse(-6, -3, 3.2, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.rotate(0.5 + flap * 0.4); ctx.beginPath(); ctx.ellipse(6, -3, 3.2, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#16202B'; ctx.beginPath(); ctx.ellipse(0, -3, 3.2, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0C141C'; ctx.beginPath(); ctx.arc(0, -8, 2.600, 0, TAU); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : c; ctx.beginPath(); ctx.ellipse(0, 4, 3.8, 5.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(-0.8, 3, 1.800, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
}

/* ---------- dusmanlar ---------- */
function drawEnemy(e, sx, sy, g) {
  g = g || ctx;
  const d = ENEMIES[e.k], r = e.r, t = e.t;
  g.save(); g.translate(sx, sy);
  if (e.k === 'moth') {
    const f = Math.sin(t * 16) * 0.5 + 0.5;
    g.fillStyle = d.c; g.globalAlpha = 0.9;
    g.beginPath(); g.ellipse(-r * 0.85, -2, r * 0.9, r * (0.45 + f * 0.45), -0.4, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(r * 0.85, -2, r * 0.9, r * (0.45 + f * 0.45), 0.4, 0, TAU); g.fill();
    g.globalAlpha = 1; g.fillStyle = '#3A2152'; g.beginPath(); g.ellipse(0, 0, r * 0.38, r * 0.7, 0, 0, TAU); g.fill();
    g.fillStyle = '#FF7AC8'; g.fillRect(-2.5, -r * 0.5, 1.8, 1.8); g.fillRect(0.8, -r * 0.5, 1.8, 1.8);
  } else if (e.k === 'beetle') {
    g.rotate(Math.atan2(e.vy || 0, e.vx || 1));
    g.fillStyle = '#3B1018'; g.beginPath(); g.arc(r * 0.85, 0, r * 0.45, 0, TAU); g.fill();
    g.fillStyle = d.c; g.beginPath(); g.ellipse(-1, 0, r * 0.95, r * 0.78, 0, 0, TAU); g.fill();
    g.strokeStyle = '#7A1C30'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-r * 0.9, 0); g.lineTo(r * 0.5, 0); g.stroke();
    g.fillStyle = '#FF9FB2'; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(-2, -r * 0.35, r * 0.5, r * 0.18, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#FFE066'; g.fillRect(r * 1.05, -3, 2, 2); g.fillRect(r * 1.05, 1.200, 2, 2);
  } else if (e.k === 'fly') {
    const f = Math.sin(t * 40);
    g.fillStyle = 'rgba(230,245,255,.7)'; g.beginPath(); g.ellipse(-4, -3, 5, 2.2 + f, -0.5, 0, TAU); g.ellipse(4, -3, 5, 2.2 - f, 0.5, 0, TAU); g.fill();
    g.fillStyle = d.c; g.beginPath(); g.arc(0, 0, r * 0.75, 0, TAU); g.fill();
    g.fillStyle = '#FF4D6D'; g.fillRect(-3, -2, 2, 2); g.fillRect(1, -2, 2, 2);
  } else if (e.k === 'spitter') {
    g.fillStyle = '#2A6B4A'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + Math.sin(t * 2) * 0.1; g.beginPath(); g.ellipse(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.45, r * 0.25, a, 0, TAU); g.fill(); }
    g.fillStyle = d.c; g.beginPath(); g.arc(0, 0, r * 0.8, 0, TAU); g.fill();
    g.fillStyle = '#143B2A'; g.beginPath(); g.arc(0, 1, r * 0.34 + Math.max(0, Math.sin(t * 5)) * 1.2, 0, TAU); g.fill();
    g.fillStyle = '#FFF3C2'; g.fillRect(-4, -5, 2, 2); g.fillRect(2, -5, 2, 2);
  } else if (e.k === 'ant') {
    g.rotate(Math.atan2(e.vy || 0, e.vx || 1));
    g.fillStyle = d.c; g.beginPath(); g.arc(-4, 0, 3.4, 0, TAU); g.arc(0, 0, 2.600, 0, TAU); g.arc(3.600, 0, 2.800, 0, TAU); g.fill();
    g.strokeStyle = '#8A4617'; g.lineWidth = 1; g.beginPath(); for (let i = -1; i <= 1; i++) { const w = Math.sin(t * 20 + i) * 1.500; g.moveTo(i * 2.500, 0); g.lineTo(i * 2.500 + w, -5); g.moveTo(i * 2.500, 0); g.lineTo(i * 2.500 - w, 5); } g.stroke();
  } else if (e.k === 'elite') {
    drawGlowG(g, '#B05BFF', 0, 0, r * 2.200, 0.35);
    g.rotate(Math.atan2(e.vy || 0, e.vx || 1));
    g.strokeStyle = '#E0B84A'; g.lineWidth = 3.500; g.lineCap = 'round';
    g.beginPath(); g.moveTo(r * 0.8, -3); g.quadraticCurveTo(r * 1.700, -r * 0.9, r * 1.100, -r * 0.2); g.moveTo(r * 0.8, 3); g.quadraticCurveTo(r * 1.700, r * 0.9, r * 1.100, r * 0.2); g.stroke();
    g.fillStyle = d.c; g.beginPath(); g.ellipse(-1, 0, r * 0.95, r * 0.8, 0, 0, TAU); g.fill();
    g.fillStyle = '#B58BFF'; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(-3, -r * 0.35, r * 0.55, r * 0.2, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = '#3F1B63'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * 0.9, 0); g.lineTo(r * 0.4, 0); g.stroke();
    g.fillStyle = '#FFE066'; g.fillRect(r * 0.6, -5, 3, 3); g.fillRect(r * 0.6, 2, 3, 3);
  } else if (e.k === 'owl') {
    const f = Math.sin(t * 10) * 0.2;
    g.fillStyle = '#6E5238';
    g.save(); g.rotate(-0.3 - f); g.beginPath(); g.ellipse(-r * 0.95, 2, r * 0.7, r * 0.45, 0, 0, TAU); g.fill(); g.restore();
    g.save(); g.rotate(0.3 + f); g.beginPath(); g.ellipse(r * 0.95, 2, r * 0.7, r * 0.45, 0, 0, TAU); g.fill(); g.restore();
    g.fillStyle = d.c; g.beginPath(); g.ellipse(0, 2, r * 0.85, r * 0.95, 0, 0, TAU); g.fill();
    g.fillStyle = '#5A4430'; g.beginPath(); g.moveTo(-r * 0.7, -r * 0.6); g.lineTo(-r * 0.45, -r * 1.2); g.lineTo(-r * 0.1, -r * 0.7); g.moveTo(r * 0.7, -r * 0.6); g.lineTo(r * 0.45, -r * 1.2); g.lineTo(r * 0.1, -r * 0.7); g.fill();
    g.fillStyle = '#FFF0B0'; g.beginPath(); g.arc(-r * 0.34, -r * 0.18, r * 0.3, 0, TAU); g.arc(r * 0.34, -r * 0.18, r * 0.3, 0, TAU); g.fill();
    g.fillStyle = e.st === 1 ? '#FF3B5C' : '#2A1B10'; g.beginPath(); g.arc(-r * 0.34, -r * 0.18, r * 0.13, 0, TAU); g.arc(r * 0.34, -r * 0.18, r * 0.13, 0, TAU); g.fill();
    g.fillStyle = '#E0A030'; g.beginPath(); g.moveTo(-3, -r * 0.02); g.lineTo(3, -r * 0.02); g.lineTo(0, r * 0.28); g.fill();
  } else if (e.k === 'queen') {
    drawGlowG(g, '#C04BFF', 0, 0, r * 3.200, 0.4 + Math.sin(t * 3) * 0.1);
    const f = Math.sin(t * 6) * 0.15;
    g.fillStyle = d.c;
    g.save(); g.rotate(-f); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * 2.400, -r * 1.700, -r * 2.900, r * 0.8, -r * 0.4, r * 1.300); g.fill(); g.restore();
    g.save(); g.rotate(f); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 2.400, -r * 1.700, r * 2.900, r * 0.8, r * 0.4, r * 1.300); g.fill(); g.restore();
    g.fillStyle = '#FF6BCB'; g.globalAlpha = 0.75; g.beginPath(); g.arc(-r * 1.500, -r * 0.2, r * 0.3, 0, TAU); g.arc(r * 1.500, -r * 0.2, r * 0.3, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#2B1245'; g.beginPath(); g.ellipse(0, 2, r * 0.45, r * 0.95, 0, 0, TAU); g.fill();
    g.fillStyle = '#FFD24A'; g.beginPath(); g.moveTo(-7, -r * 0.82); g.lineTo(-5, -r * 1.200); g.lineTo(-2, -r * 0.9); g.lineTo(0, -r * 1.300); g.lineTo(2, -r * 0.9); g.lineTo(5, -r * 1.200); g.lineTo(7, -r * 0.82); g.closePath(); g.fill();
    g.fillStyle = '#FF6BCB'; g.fillRect(-5, -r * 0.45, 3, 3); g.fillRect(2, -r * 0.45, 3, 3);
  }
  g.restore();
  if (e.f > 0) { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(sx, sy, r * 0.95, 0, TAU); g.fill(); }
}

/* ---------- dunya ---------- */
function drawWorld(t) {
  const p = G.p, st = STAGES[S.stage];
  let ox = 0, oy = 0;
  if (G.shake > 0) { ox = rnd(-1, 1) * G.shake * 0.5; oy = rnd(-1, 1) * G.shake * 0.5; }
  const cx0 = cam.x, cy0 = cam.y;
  cam.x += ox; cam.y += oy;
  drawGround(t);
  const inView = (x, y, m) => x > cam.x - m && x < cam.x + W + m && y > cam.y - m && y < cam.y + H + m;

  // pickup'lar
  for (const g of G.gem) {
    if (!inView(g.x, g.y, 10)) continue;
    const c = g.v < 2 ? '#5CF0E6' : g.v < 5 ? '#9BEA6B' : g.v < 12 ? '#A58BFF' : '#FFD24A', x = g.x - cam.x, y = g.y - cam.y, s = g.v < 2 ? 3.4 : g.v < 5 ? 4.2 : 5.4;
    drawGlow(c, x, y, s * 3.200, 0.7);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - s * 1.300); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s * 1.300); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill();
  }
  for (const k of G.pk) {
    if (!inView(k.x, k.y, 20)) continue;
    const x = k.x - cam.x, y = k.y - cam.y + Math.sin(k.t * 4) * 1.5;
    if (k.k === 'coin') { drawGlow('#FFD24A', x, y, 13, 0.7); ctx.fillStyle = '#FFD24A'; ctx.beginPath(); ctx.arc(x, y, 4.500, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFF3A6'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 2, 0, TAU); ctx.fill(); }
    else if (k.k === 'heart') { drawGlow('#FF6B8A', x, y, 16, 0.8); ctx.fillStyle = '#FF6B8A'; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.bezierCurveTo(x - 10, y - 1, x - 5, y - 8, x, y - 3); ctx.bezierCurveTo(x + 5, y - 8, x + 10, y - 1, x, y + 6); ctx.fill(); }
    else if (k.k === 'magnet') { drawGlow('#7FB8FF', x, y, 17, 0.8); ctx.strokeStyle = '#7FB8FF'; ctx.lineWidth = 3.500; ctx.beginPath(); ctx.arc(x, y, 5, Math.PI, 0, true); ctx.moveTo(x - 5, y); ctx.lineTo(x - 5, y + 5); ctx.moveTo(x + 5, y); ctx.lineTo(x + 5, y + 5); ctx.stroke(); }
    else if (k.k === 'chest') { drawGlow('#FFD24A', x, y, 30, 0.6 + Math.sin(k.t * 5) * 0.2); ctx.fillStyle = '#8A5A2B'; ctx.fillRect(x - 9, y - 6, 18, 13); ctx.fillStyle = '#B07A3A'; ctx.fillRect(x - 9, y - 6, 18, 5); ctx.fillStyle = '#FFD24A'; ctx.fillRect(x - 2, y - 4, 4, 7); ctx.fillRect(x - 9, y - 1, 18, 2); }
  }
  // zil cizgisi (baykus)
  for (const e of G.en) if (e.k === 'owl' && e.st === 1) {
    const x = e.x - cam.x, y = e.y - cam.y;
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.ang); ctx.fillStyle = `rgba(255,60,90,${0.12 + (0.85 - e.stT) * 0.25})`; ctx.fillRect(0, -e.r, 300, e.r * 2); ctx.restore();
  }
  // halka dalgalari
  for (const r of G.rings) {
    const a = 1 - r.r / r.max;
    ctx.strokeStyle = r.c; ctx.globalAlpha = Math.max(0, a * 0.8); ctx.lineWidth = 3 + a * 4;
    ctx.beginPath(); ctx.arc(r.x - cam.x, r.y - cam.y, r.r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // polen bulutu
  for (const w of G.weapons) if (w.id === 'pollen') {
    const rad = pw(w, 'rad'), x = p.x - cam.x, y = p.y - cam.y;
    ctx.globalAlpha = 0.16 + Math.sin(t * 3) * 0.03; ctx.drawImage(blob('#FF8FD0'), x - rad * 1.2, y - rad * 1.2, rad * 2.400, rad * 2.400); ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFC2E8';
    for (let i = 0; i < 12; i++) { const a = t * 0.6 + i * TAU / 12, rr = rad * (0.45 + 0.5 * ((i * 37) % 10) / 10); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(x + Math.cos(a * (1 + (i % 3) * 0.3)) * rr, y + Math.sin(a * (1 + (i % 3) * 0.3)) * rr, 1.8, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // dusmanlar
  for (const e of G.en) {
    if (e.dead || !inView(e.x, e.y, 70)) continue;
    const x = e.x - cam.x, y = e.y - cam.y;
    if (e.prx !== undefined) { e.vx = e.x - e.prx; e.vy = e.y - e.pry; }
    e.prx = e.x; e.pry = e.y;
    drawEnemy(e, x, y);
  }
  // mermiler
  ctx.globalCompositeOperation = 'lighter';
  for (const b of G.pr) {
    const x = b.x - cam.x, y = b.y - cam.y;
    if (b.bee) { drawGlow(b.c, x, y, 14, 0.8); }
    else { drawGlow(b.c, x, y, 13, 0.95); }
  }
  for (const b of G.ep) drawGlow(b.c, b.x - cam.x, b.y - cam.y, 13, 0.95);
  ctx.globalCompositeOperation = 'source-over';
  for (const b of G.pr) {
    const x = b.x - cam.x, y = b.y - cam.y;
    if (b.bee) {
      const f = Math.sin(G.t * 50 + x) * 2;
      ctx.fillStyle = '#FFB938'; ctx.beginPath(); ctx.ellipse(x, y, 4.500, 3.200, Math.atan2(b.vy, b.vx), 0, TAU); ctx.fill();
      ctx.fillStyle = '#3A2410'; ctx.fillRect(x - 1, y - 2.500, 1.500, 5);
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x - 1, y - 4 - f * 0.3, 2.500, 1.600 + Math.abs(f) * 0.3, 0, 0, TAU); ctx.fill();
    } else { ctx.fillStyle = '#FFF8D6'; ctx.beginPath(); ctx.arc(x, y, 2.800, 0, TAU); ctx.fill(); }
  }
  for (const b of G.ep) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x - cam.x, b.y - cam.y, 2.200, 0, TAU); ctx.fill(); }
  // isik kureleri
  for (const w of G.weapons) if (w.id === 'orbit' && w.pos) for (const q of w.pos) {
    const x = q[0] - cam.x, y = q[1] - cam.y;
    ctx.globalCompositeOperation = 'lighter'; drawGlow('#5CF0E6', x, y, 22, 0.9); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#E8FFFD'; ctx.beginPath(); ctx.arc(x, y, 4.500, 0, TAU); ctx.fill();
  }
  // yildirim
  for (const b of G.bolts) {
    const x = b.x - cam.x, y = b.y - cam.y, a = b.t / 0.28;
    ctx.globalCompositeOperation = 'lighter'; drawGlow('#A58BFF', x, y, b.aoe * 1.400, a * 0.8); ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgba(235,225,255,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 6, y - H); let yy = y - H, xx = x + 6; while (yy < y) { yy += 38; xx = x + rnd(-9, 9); ctx.lineTo(xx, Math.min(yy, y)); } ctx.lineTo(x, y); ctx.stroke();
  }
  // oyuncu
  const blink = p.inv > 0 && Math.floor(p.inv * 20) % 2 === 0;
  if (!(G.dead2) && !blink) drawFirefly(p.x - cam.x, p.y - cam.y, 1.25, G.t, CHARS[S.char].c, p.face, p.flash > 0);
  // parcaciklar
  ctx.globalCompositeOperation = 'lighter';
  for (const f of G.fx) { ctx.globalAlpha = Math.max(0, f.t / f.max); ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x - cam.x, f.y - cam.y, f.s, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // sayilar
  ctx.font = '700 12px Fredoka, sans-serif'; ctx.textAlign = 'center';
  for (const n of G.num) { ctx.globalAlpha = Math.min(1, n.t * 3); ctx.fillStyle = '#05101A'; ctx.fillText(n.v, n.x - cam.x + 0.8, n.y - cam.y + 0.8); ctx.fillStyle = n.c; ctx.fillText(n.v, n.x - cam.x, n.y - cam.y); }
  ctx.globalAlpha = 1;

  drawDarkness(t, p);
  cam.x = cx0; cam.y = cy0;
  // sanal joystick
  if (joy.on && state === 'play') {
    ctx.strokeStyle = 'rgba(190,235,255,.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 44, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(190,235,255,.25)'; ctx.beginPath(); ctx.arc(joy.ox + joy.dx * 36, joy.oy + joy.dy * 36, 18, 0, TAU); ctx.fill();
  }
}

function drawDarkness(t, p) {
  const st = STAGES[S.stage], d = st.dark;
  const w = dk.width, h = dk.height;
  dctx.globalCompositeOperation = 'source-over';
  dctx.clearRect(0, 0, w, h);
  dctx.fillStyle = `rgba(${d[0]},${d[1]},${d[2]},${d[3]})`; dctx.fillRect(0, 0, w, h);
  dctx.globalCompositeOperation = 'destination-out';
  const L_ = (x, y, r, a) => { const rr = r / DK; dctx.globalAlpha = a; dctx.drawImage(lightSpr, (x - cam.x) / DK - rr, (y - cam.y) / DK - rr, rr * 2, rr * 2); };
  if (G && state !== 'home') {
    if (!G.dead2) L_(p.x, p.y, 215 + Math.sin(t * 3) * 4, 1);
    for (const w_ of G.weapons) if (w_.id === 'orbit' && w_.pos) for (const q of w_.pos) L_(q[0], q[1], 46, 0.8);
    for (const b of G.pr) L_(b.x, b.y, 30, 0.6);
    for (const b of G.bolts) L_(b.x, b.y, 80, 0.9);
    for (const k of G.pk) if (k.k !== 'coin') L_(k.x, k.y, 40, 0.7);
    for (const e of G.en) if (e.k === 'elite' || e.k === 'owl' || e.k === 'queen') L_(e.x, e.y, e.k === 'elite' ? 55 : 120, 0.6);
    for (const r of G.rings) L_(r.x, r.y, r.r + 20, 0.0);
  }
  dctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(dk, 0, 0, w * DK, h * DK);
}

/* ---------- ana sayfa arka plani ---------- */
let homeT = 0;
const homeFlies = Array.from({ length: 7 }, (_, i) => ({ a: i * 0.9, r: 60 + i * 22, s: 0.4 + i * 0.07 }));
function drawHome(dt) {
  homeT += dt;
  const t = homeT;
  cam.x = Math.cos(t * 0.07) * 400 - W / 2; cam.y = t * 14 - H / 2;
  const dummy = { dead2: false };
  drawGround(t);
  const hx = W / 2, hy = H * 0.40 + Math.sin(t * 1.4) * 8;
  for (const f of homeFlies) {
    f.a += dt * f.s; const x = hx + Math.cos(f.a) * f.r * 1.500, y = hy + Math.sin(f.a * 1.300) * f.r * 0.9;
    drawGlow(f.r % 2 > 1 ? '#5CF0E6' : '#FFE98A', x, y, 9, 0.5 + Math.sin(t * 3 + f.a) * 0.25);
  }
  drawFirefly(hx, hy, 2.800, t, CHARS[S.char].c, Math.sin(t * 0.8) * 0.4 - Math.PI / 2, false);
  // karanlik
  const d = STAGES[S.stage].dark, w = dk.width, h = dk.height;
  dctx.globalCompositeOperation = 'source-over'; dctx.clearRect(0, 0, w, h);
  dctx.fillStyle = `rgba(${d[0]},${d[1]},${d[2]},${d[3]})`; dctx.fillRect(0, 0, w, h);
  dctx.globalCompositeOperation = 'destination-out'; dctx.globalAlpha = 1;
  const rr = 210 / DK; dctx.drawImage(lightSpr, hx / DK - rr, hy / DK - rr, rr * 2, rr * 2);
  dctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.drawImage(dk, 0, 0, w * DK, h * DK);
}

/* ---------- kucuk onizleme (boceck defteri) ---------- */
function enemyThumb(k, size) {
  const c = document.createElement('canvas'); c.width = c.height = size * 2;
  const g = c.getContext('2d'), r = ENEMIES[k].r;
  const sc = (size * 2 * 0.62) / (r * (k === 'queen' ? 3.2 : k === 'owl' ? 2.1 : 2.2));
  g.translate(size, size + (k === 'queen' ? 4 : 0)); g.scale(sc, sc);
  drawEnemy({ k, r, t: 0.3, f: 0, st: 0, vx: 1, vy: 0 }, 0, 0, g);
  return c;
}
