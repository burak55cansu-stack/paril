/* 10-data: silahlar, pasifler, dusmanlar, kahramanlar, haritalar, yukseltmeler, gorevler, ikonlar */

const ICONS = {
  spark: '<path d="M12 2l2.4 7.600L22 12l-7.600 2.400L12 22l-2.400-7.600L2 12l7.600-2.400z"/>',
  orbit: '<circle cx="12" cy="12" r="3.200"/><circle cx="12" cy="3.800" r="2.200"/><circle cx="20.200" cy="12" r="2.200"/><circle cx="12" cy="20.200" r="2.200"/><circle cx="3.800" cy="12" r="2.200"/>',
  zap: '<path d="M13.500 2L4.500 13.500h6L9.500 22l10-12.500h-6.500z"/>',
  pollen: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="5" r="3"/><circle cx="18.500" cy="9.500" r="3"/><circle cx="16.200" cy="17.500" r="3"/><circle cx="7.800" cy="17.500" r="3"/><circle cx="5.500" cy="9.500" r="3"/>',
  bees: '<ellipse cx="12" cy="14" rx="6.500" ry="5"/><ellipse cx="8" cy="7.500" rx="3" ry="4.500" opacity=".6" transform="rotate(-20 8 7.500)"/><ellipse cx="16" cy="7.500" rx="3" ry="4.500" opacity=".6" transform="rotate(20 16 7.500)"/>',
  pulse: '<circle cx="12" cy="12" r="2.500"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/>',
  might: '<path d="M12 2.500l8 9.500h-5v9.500H9V12H4z"/>',
  haste: '<path d="M6 2h12v4l-4.500 6 4.500 6v4H6v-4l4.500-6L6 6z"/>',
  agi: '<path d="M3 5l8 7-8 7zM12 5l8 7-8 7z"/>',
  mag: '<path d="M5 3h5v9a2 2 0 0 0 4 0V3h5v9a7 7 0 0 1-14 0z"/><rect x="5" y="3" width="5" height="3.500" fill="#fff" opacity=".7"/><rect x="14" y="3" width="5" height="3.500" fill="#fff" opacity=".7"/>',
  vit: '<path d="M12 21s-8.500-5.400-8.500-11.500A4.800 4.800 0 0 1 12 6.600a4.800 4.800 0 0 1 8.500 2.900C20.500 15.600 12 21 12 21z"/>',
  grow: '<path d="M12 21v-9M12 12C12 7 8 5 4 5c0 4 2 7 8 7zM12 14c0-4 3-6 8-6 0 4-3 7-8 6z"/>',
  heal: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.500" fill="none" stroke="#0007" stroke-width="2"/>',
  up: '<path d="M12 3l8 9h-5v9H9v-9H4z"/>',
  hero: '<circle cx="12" cy="13" r="4.500"/><ellipse cx="7" cy="8" rx="3.500" ry="2" opacity=".6" transform="rotate(-30 7 8)"/><ellipse cx="17" cy="8" rx="3.500" ry="2" opacity=".6" transform="rotate(30 17 8)"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  map: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.500A2.500 2.500 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5z"/>',
  mis: '<path d="M5 3h14a1 1 0 0 1 1 1v17l-4-2.500L12 21l-4-2.500L4 21V4a1 1 0 0 1 1-1zm3 5v2h8V8zm0 4v2h6v-2z"/>',
  gift: '<path d="M3 9h18v4H3zM5 13h14v8H5zM11 9h2v12h-2z"/><path d="M12 9c-3-6-8-4-6 0M12 9c3-6 8-4 6 0" fill="none" stroke="currentColor" stroke-width="2"/>',
  book: '<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM8 6v2h8V6z"/>',
  snd: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  star: '<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.500 7L12 17.500 5.700 21l1.500-7L2 9.300l7-.8z"/>',
  lock: '<path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/>'
};
function icon(id, color, size) {
  return `<svg viewBox="0 0 24 24" fill="${color || 'currentColor'}" style="${size ? 'width:' + size + 'px;height:' + size + 'px;' : ''}color:${color || 'currentColor'}">${ICONS[id] || ''}</svg>`;
}

/* ---------- silahlar (seviye 1..5, dizi indeksi = seviye-1) ---------- */
const WEAPONS = {
  spark: { c: '#FFD24A', name: { tr: 'Kıvılcım', en: 'Spark' }, desc: { tr: 'En yakın böceğe ışık atar', en: 'Shoots light at the nearest bug' },
    lv: { dmg: [10, 12, 12, 15, 18], n: [1, 1, 2, 2, 3], cd: [0.75, 0.7, 0.68, 0.6, 0.52], pierce: [0, 0, 0, 1, 2] } },
  orbit: { c: '#5CF0E6', name: { tr: 'Işık Halkası', en: 'Light Ring' }, desc: { tr: 'Etrafında dönen ışık küreleri', en: 'Orbs of light circle around you' },
    lv: { dmg: [7, 9, 9, 12, 14], n: [2, 2, 3, 3, 4], rad: [44, 48, 48, 54, 60], spd: [2.2, 2.4, 2.6, 2.8, 3.2] } },
  zap: { c: '#A58BFF', name: { tr: 'Şimşek', en: 'Lightning' }, desc: { tr: 'Rastgele böceklere yıldırım düşürür', en: 'Strikes random bugs with lightning' },
    lv: { dmg: [24, 28, 32, 38, 46], n: [1, 2, 2, 3, 4], cd: [2.2, 2.0, 1.8, 1.6, 1.4], aoe: [24, 26, 28, 30, 34] } },
  pollen: { c: '#FF8FD0', name: { tr: 'Polen Bulutu', en: 'Pollen Cloud' }, desc: { tr: 'Çevreni yakar ve böcekleri yavaşlatır', en: 'Burns nearby bugs and slows them' },
    lv: { dmg: [6, 7, 8, 10, 13], rad: [52, 60, 68, 80, 94], tick: [0.45, 0.42, 0.4, 0.38, 0.35], slow: [0.2, 0.25, 0.3, 0.35, 0.45] } },
  bees: { c: '#FF9A3D', name: { tr: 'Arı Dostlar', en: 'Bee Friends' }, desc: { tr: 'Böcekleri kovalayan arılar', en: 'Bees that chase bugs down' },
    lv: { dmg: [12, 14, 16, 20, 24], n: [1, 2, 2, 3, 4], cd: [2.4, 2.3, 2.0, 1.9, 1.7] } },
  pulse: { c: '#FF6B6B', name: { tr: 'Şok Dalgası', en: 'Shockwave' }, desc: { tr: 'Böcekleri geri iten halka dalgası', en: 'A ring that pushes bugs back' },
    lv: { dmg: [16, 20, 24, 30, 36], rad: [100, 115, 130, 150, 170], cd: [4.5, 4.2, 3.8, 3.4, 3.0], kb: [30, 40, 50, 60, 80] } }
};
const STAT_LABEL = {
  dmg: { tr: 'Hasar', en: 'Damage' }, n: { tr: 'Adet', en: 'Count' }, cd: { tr: 'Bekleme', en: 'Cooldown' }, pierce: { tr: 'Delme', en: 'Pierce' },
  rad: { tr: 'Alan', en: 'Range' }, spd: { tr: 'Hız', en: 'Speed' }, aoe: { tr: 'Alan', en: 'Area' }, tick: { tr: 'Vuruş', en: 'Tick' }, slow: { tr: 'Yavaşlatma', en: 'Slow' }, kb: { tr: 'İtme', en: 'Push' }
};
const STAT_FMT = { cd: v => v + 's', tick: v => v + 's', slow: v => Math.round(v * 100) + '%' };
function weaponLvlDesc(id, lvl) {
  const w = WEAPONS[id];
  if (lvl <= 1) return L(w.desc);
  const out = [];
  for (const k in w.lv) {
    const a = w.lv[k][lvl - 2], b = w.lv[k][lvl - 1];
    if (a !== b) { const f = STAT_FMT[k] || (v => v); out.push(L(STAT_LABEL[k]) + ' ' + f(a) + ' → ' + f(b)); }
  }
  return out.join(' · ');
}

/* ---------- pasifler (max 5) ---------- */
const PASSIVES = {
  might: { c: '#FF8A5C', name: { tr: 'Güç', en: 'Might' }, desc: { tr: 'Tüm hasar +%15', en: 'All damage +15%' } },
  haste: { c: '#FFE066', name: { tr: 'Hız Dolu', en: 'Haste' }, desc: { tr: 'Silahlar %8 daha hızlı', en: 'Weapons fire 8% faster' } },
  agi: { c: '#7DF0A8', name: { tr: 'Çeviklik', en: 'Agility' }, desc: { tr: 'Hareket hızı +%8', en: 'Move speed +8%' } },
  mag: { c: '#7FB8FF', name: { tr: 'Mıknatıs', en: 'Magnet' }, desc: { tr: 'Toplama alanı +%35', en: 'Pickup range +35%' } },
  vit: { c: '#FF6B8A', name: { tr: 'Dayanıklılık', en: 'Vitality' }, desc: { tr: 'Maks can +20', en: 'Max health +20' } },
  grow: { c: '#B8F26B', name: { tr: 'Bilgelik', en: 'Wisdom' }, desc: { tr: 'Tecrübe kazancı +%10', en: 'XP gain +10%' } }
};

/* ---------- dusmanlar ---------- */
// hp, spd, dmg, r (yaricap), xp, c: ana renk
const ENEMIES = {
  moth: { name: { tr: 'Gece Güvesi', en: 'Night Moth' }, hp: 10, spd: 40, dmg: 8, r: 8, xp: 1, c: '#8E5BB5', tip: { tr: 'Işığa koşar', en: 'Rushes to the light' } },
  beetle: { name: { tr: 'Kızıl Böcek', en: 'Red Beetle' }, hp: 28, spd: 32, dmg: 12, r: 11, xp: 2, c: '#C0455C', tip: { tr: 'Zırhlı ve yavaş', en: 'Armored and slow' } },
  fly: { name: { tr: 'Zıpzıp Sinek', en: 'Zigzag Fly' }, hp: 8, spd: 85, dmg: 6, r: 6, xp: 1, c: '#D9C34A', tip: { tr: 'Çok hızlı', en: 'Very fast' } },
  spitter: { name: { tr: 'Tohum Atar', en: 'Seed Spitter' }, hp: 22, spd: 24, dmg: 8, r: 10, xp: 3, c: '#4DB87E', tip: { tr: 'Uzaktan tohum fırlatır', en: 'Spits seeds from afar' } },
  ant: { name: { tr: 'Karınca', en: 'Ant' }, hp: 8, spd: 62, dmg: 6, r: 6, xp: 1, c: '#D97A38', tip: { tr: 'Sürü halinde gelir', en: 'Comes in swarms' } },
  elite: { name: { tr: 'Geyik Böceği', en: 'Stag Beetle' }, hp: 220, spd: 30, dmg: 20, r: 17, xp: 14, c: '#7A3DB8', tip: { tr: 'Hazine bırakır', en: 'Drops a treasure' } },
  owl: { name: { tr: 'Baykuş', en: 'The Owl' }, hp: 1500, spd: 38, dmg: 22, r: 26, xp: 60, c: '#9B7A52', boss: true, tip: { tr: 'Üstüne atılır', en: 'Swoops at you' } },
  queen: { name: { tr: 'Karanlığın Kraliçesi', en: 'Queen of Darkness' }, hp: 3800, spd: 30, dmg: 20, r: 28, xp: 120, c: '#5B2A8F', boss: true, tip: { tr: 'Karanlık halkalar yollar', en: 'Fires rings of darkness' } }
};
const ENEMY_ORDER = ['moth', 'beetle', 'fly', 'spitter', 'ant', 'elite', 'owl', 'queen'];

/* ---------- kahramanlar ---------- */
const CHARS = {
  paril: { c: '#FFD24A', price: 0, weapon: 'spark', hp: 1, dmg: 1, spd: 1, xp: 1, mag: 1, name: { tr: 'Parıl', en: 'Parıl' }, desc: { tr: 'Dengeli kahraman', en: 'Balanced hero' } },
  isil: { c: '#5CF0E6', price: 300, weapon: 'orbit', hp: 1, dmg: 1, spd: 1.10, xp: 1, mag: 1, name: { tr: 'Işıl', en: 'Işıl' }, desc: { tr: 'Işık Halkası · hareket +%10', en: 'Light Ring · move +10%' } },
  gece: { c: '#A58BFF', price: 700, weapon: 'zap', hp: 0.9, dmg: 1.15, spd: 1, xp: 1, mag: 1, name: { tr: 'Gece', en: 'Gece' }, desc: { tr: 'Şimşek · hasar +%15, can −%10', en: 'Lightning · dmg +15%, hp −10%' } },
  bal: { c: '#FF9A3D', price: 1200, weapon: 'bees', hp: 1, dmg: 1, spd: 1, xp: 1.2, mag: 1.2, name: { tr: 'Bal', en: 'Bal' }, desc: { tr: 'Arı Dostlar · XP +%20, alan +%20', en: 'Bee Friends · XP +20%, range +20%' } },
  kor: { c: '#FF6B6B', price: 1900, weapon: 'pulse', hp: 1.25, dmg: 1, spd: 0.95, xp: 1, mag: 1, name: { tr: 'Kor', en: 'Kor' }, desc: { tr: 'Şok Dalgası · can +%25, hız −%5', en: 'Shockwave · hp +25%, speed −5%' } },
  cicek: { c: '#FF8FD0', price: 2800, weapon: 'pollen', hp: 1.1, dmg: 1.1, spd: 1.05, xp: 1.1, mag: 1.1, name: { tr: 'Çiçek', en: 'Çiçek' }, desc: { tr: 'Polen Bulutu · her şeyde +%5–10', en: 'Pollen Cloud · +5–10% everything' } }
};
const CHAR_ORDER = ['paril', 'isil', 'gece', 'bal', 'kor', 'cicek'];

/* ---------- haritalar ---------- */
const STAGES = [
  { id: 'garden', name: { tr: 'Gece Bahçesi', en: 'Night Garden' }, desc: { tr: 'Çiçekler ve çimenler. Başlangıç haritası.', en: 'Flowers and grass. The starting map.' },
    hp: 1, dmg: 1, gold: 1, rate: 1, ground: '#0A1F2C', ground2: '#0D2736', dark: [3, 10, 18, 0.56], deco: 'flower', c: '#2F7F6B' },
  { id: 'forest', name: { tr: 'Mantar Ormanı', en: 'Mushroom Forest' }, desc: { tr: 'Daha güçlü böcekler, %80 daha fazla polen.', en: 'Tougher bugs, 80% more pollen.' },
    hp: 2.2, dmg: 1.35, gold: 1.8, rate: 1.15, ground: '#150F2A', ground2: '#1B1336', dark: [8, 4, 20, 0.58], deco: 'mushroom', c: '#7A4FD8' },
  { id: 'cave', name: { tr: 'Kristal Mağara', en: 'Crystal Cave' }, desc: { tr: 'En zor harita, 3 kat polen.', en: 'The hardest map, 3× pollen.' },
    hp: 3.6, dmg: 1.7, gold: 3, rate: 1.3, ground: '#0A1530', ground2: '#0E1D3F', dark: [2, 6, 20, 0.6], deco: 'crystal', c: '#46C8FF' }
];

/* ---------- kalici yukseltmeler ---------- */
const UPGRADES = [
  { id: 'hp', c: '#FF6B8A', ico: 'vit', name: { tr: 'Can', en: 'Health' }, desc: { tr: 'Maks can +%10', en: 'Max health +10%' }, base: 40 },
  { id: 'dmg', c: '#FF8A5C', ico: 'might', name: { tr: 'Hasar', en: 'Damage' }, desc: { tr: 'Tüm hasar +%6', en: 'All damage +6%' }, base: 50 },
  { id: 'spd', c: '#7DF0A8', ico: 'agi', name: { tr: 'Hız', en: 'Speed' }, desc: { tr: 'Hareket hızı +%3', en: 'Move speed +3%' }, base: 35 },
  { id: 'mag', c: '#7FB8FF', ico: 'mag', name: { tr: 'Mıknatıs', en: 'Magnet' }, desc: { tr: 'Toplama alanı +%12', en: 'Pickup range +12%' }, base: 30 },
  { id: 'xp', c: '#B8F26B', ico: 'grow', name: { tr: 'Bilgelik', en: 'Wisdom' }, desc: { tr: 'Tecrübe +%5', en: 'XP +5%' }, base: 45 },
  { id: 'gold', c: '#FFD24A', ico: 'coin', name: { tr: 'Altın Polen', en: 'Golden Pollen' }, desc: { tr: 'Polen kazancı +%8', en: 'Pollen gain +8%' }, base: 55 },
  { id: 'regen', c: '#5CF0E6', ico: 'heal', name: { tr: 'Yenilenme', en: 'Regeneration' }, desc: { tr: 'Saniyede +0.15 can', en: '+0.15 health per second' }, base: 60 }
];
const UP_MAX = 10;
const upCost = (u, lvl) => Math.round(u.base * Math.pow(1.38, lvl) / 5) * 5;

/* ---------- gunluk gorevler ---------- */
const MISSION_POOL = [
  { id: 'kills', t: [120, 250, 450], r: [40, 70, 110] },
  { id: 'time', t: [3, 6, 10], r: [40, 70, 100] },
  { id: 'coins', t: [60, 120, 220], r: [40, 70, 100] },
  { id: 'level', t: [8, 12, 16], r: [50, 80, 120] },
  { id: 'elite', t: [1, 2, 4], r: [50, 80, 120] },
  { id: 'runs', t: [2, 3, 5], r: [30, 50, 80] },
  { id: 'win', t: [1, 1, 2], r: [100, 140, 200] }
];
const DAILY = [30, 40, 50, 70, 90, 120, 200];
