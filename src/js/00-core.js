/* =====================================================================
   PARIL - Gece Bahcesi
   00-core: ayarlar, dil, kayit, ses, reklamlar, yardimcilar
   ===================================================================== */
const CONFIG = {
  TEST_ADS: true, // Google Play'e yüklemeden önce false yap ve REAL_UNITS içine kendi reklam birimi ID'lerini yaz
  TEST_UNITS: {
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917'
  },
  REAL_UNITS: {
    interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    rewarded: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX'
  },
  INTERSTITIAL_AFTER_RUNS: 2,     // ilk 2 oyunda geçiş reklamı yok
  INTERSTITIAL_EVERY: 2,          // sonra her 2 oyunda bir
  INTERSTITIAL_MIN_GAP_MS: 90000,
  CHEST_COINS: 80, CHEST_COOLDOWN_MS: 4 * 60 * 1000,
  REROLLS_PER_RUN: 3,
  REVIVE_SECONDS: 6
};

/* ---------- dil ---------- */
const LANG = (navigator.language || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';
document.documentElement.lang = LANG;
const L = o => (o && o[LANG]) || (o && o.en) || '';
const STR = {
  tr: {
    tagline: 'Gece bahçesinde ışığını koru', play: 'OYNA', hero: 'Kahraman', map: 'Harita', best: 'Rekor',
    nUp: 'Güçlen', nHero: 'Kahraman', nPlay: 'Oyna', nMap: 'Harita', nMis: 'Görev',
    upT: 'Kalıcı güçler', upS: 'Altın polenle güçlen, her oyunda daha ileri git',
    heroT: 'Kahramanlar', heroS: 'Her kahraman farklı bir silahla başlar',
    mapT: 'Harita', mapS: 'Bir haritayı bitir, sıradakinin kilidi açılır',
    misT: 'Günlük görevler', misS: 'Her gün yenilenir',
    daily: 'Günlük hediye', chest: 'Bedava altın', dexT: 'Böcek defteri',
    claim: 'Al', claimed: 'Alındı', tomorrow: 'Yarın gel', day: 'Gün', watch: 'Reklam izle',
    locked: 'Kilitli', equip: 'Seç', equipped: 'Seçili', buy: 'Al', max: 'MAX', notenough: 'Yeterli altın yok',
    noad: 'Reklam hazır değil, birazdan tekrar dene', adprev: 'Reklam önizlemesi (test)', close: 'Kapat', reward: 'Ödülü al',
    lvlUp: 'Seviye atladın!', chestT: 'Hazine!', reroll: 'Yenile', newT: 'YENİ', lv: 'Sv.',
    paused: 'Duraklatıldı', resume: 'Devam', quit: 'Bırak ve çık',
    reviveT: 'Işığın sönüyor!', reviveS: 'Reklam izle, canın yarısıyla devam et', revive: 'Devam et', giveup: 'Vazgeç',
    win: 'Şafak söktü!', lose: 'Gece bitti', winS: 'Karanlığın Kraliçesi yenildi', loseS: 'Biraz daha dayanabilirdin',
    time: 'Süre', kills: 'Yenilen böcek', level: 'Seviye', gold: 'Toplanan polen', bonus: 'Bonus', newBest: 'Yeni rekor!',
    x2: '×2 Reklam izle', again: 'Tekrar dene', home: 'Ana sayfa',
    hint: 'Parmağını sürükle: ışık seni takip eder',
    hintPc: 'Fareyi basılı tutup sürükle ya da WASD / ok tuşları: ışık seni takip eder',
    owlW: 'Baykuş geliyor!', queenW: 'Karanlığın Kraliçesi!', eliteW: 'Dev böcek!', swarmW: 'Karınca sürüsü!', owlDown: 'Baykuş yenildi!',
    heal: 'Şifa', healD: 'Canının %35\'ini yenile', coins: 'Altın polen', coinsD: '+40 altın polen',
    discovered: 'Yeni böcek keşfedildi', dexC: 'keşfedilen', unk: '???', killsN: 'yenilen',
    mission: { kills: 'böcek yen', time: 'dakika hayatta kal', coins: 'altın polen topla', level: 'tek oyunda seviye ulaş', elite: 'dev böcek yen', runs: 'oyun oyna', win: 'şafağa ulaş' },
    got: 'kazandın', stageBonus: 'Harita çarpanı', unlockHint: 'Önceki haritayı bitir', done: 'Tamam',
    wins: 'Şafak', bestTime: 'En uzun', soundOn: 'Ses açık', soundOff: 'Ses kapalı'
  },
  en: {
    tagline: 'Guard the night garden with your light', play: 'PLAY', hero: 'Hero', map: 'Map', best: 'Best',
    nUp: 'Power up', nHero: 'Heroes', nPlay: 'Play', nMap: 'Maps', nMis: 'Quests',
    upT: 'Permanent powers', upS: 'Spend golden pollen to go further every run',
    heroT: 'Heroes', heroS: 'Every hero starts with a different weapon',
    mapT: 'Maps', mapS: 'Win a map to unlock the next one',
    misT: 'Daily quests', misS: 'New quests every day',
    daily: 'Daily gift', chest: 'Free pollen', dexT: 'Bug book',
    claim: 'Claim', claimed: 'Claimed', tomorrow: 'Come back tomorrow', day: 'Day', watch: 'Watch ad',
    locked: 'Locked', equip: 'Equip', equipped: 'Equipped', buy: 'Buy', max: 'MAX', notenough: 'Not enough pollen',
    noad: 'Ad not ready, try again soon', adprev: 'Ad preview (test)', close: 'Close', reward: 'Get reward',
    lvlUp: 'Level up!', chestT: 'Treasure!', reroll: 'Reroll', newT: 'NEW', lv: 'Lv.',
    paused: 'Paused', resume: 'Resume', quit: 'Quit run',
    reviveT: 'Your light is fading!', reviveS: 'Watch an ad to continue with half health', revive: 'Continue', giveup: 'Give up',
    win: 'Dawn has come!', lose: 'The night is over', winS: 'The Queen of Darkness is defeated', loseS: 'You could have held a bit longer',
    time: 'Time', kills: 'Bugs beaten', level: 'Level', gold: 'Pollen collected', bonus: 'Bonus', newBest: 'New best!',
    x2: '×2 Watch ad', again: 'Try again', home: 'Home',
    hint: 'Drag your finger: the light follows you',
    hintPc: 'Hold and drag the mouse, or use WASD / arrow keys',
    owlW: 'The Owl is coming!', queenW: 'Queen of Darkness!', eliteW: 'Giant beetle!', swarmW: 'Ant swarm!', owlDown: 'Owl defeated!',
    heal: 'Heal', healD: 'Restore 35% health', coins: 'Golden pollen', coinsD: '+40 golden pollen',
    discovered: 'New bug discovered', dexC: 'discovered', unk: '???', killsN: 'beaten',
    mission: { kills: 'beat bugs', time: 'minutes survived', coins: 'collect golden pollen', level: 'reach level in one run', elite: 'beat giant beetles', runs: 'play runs', win: 'reach dawn' },
    got: 'earned', stageBonus: 'Map multiplier', unlockHint: 'Win the previous map', done: 'Done',
    wins: 'Dawns', bestTime: 'Longest', soundOn: 'Sound on', soundOff: 'Sound off'
  }
};
const T = k => STR[LANG][k];

/* ---------- kayit ---------- */
const SAVE_KEY = 'paril.v1';
function defaults() {
  return {
    coins: 50, up: { hp: 0, dmg: 0, spd: 0, mag: 0, xp: 0, gold: 0, regen: 0 },
    chars: ['paril'], char: 'paril', stage: 0, won: {}, bestTime: {}, bestLvl: 0,
    dex: {}, daily: { last: '', streak: 0 }, mis: { date: '', list: [] },
    lastChest: 0, sound: true, vib: true, runs: 0, totalKills: 0, wins: 0, seenHint: false
  };
}
let S = (function () {
  try { const j = JSON.parse(localStorage.getItem(SAVE_KEY)); if (j) { const d = defaults(); const o = Object.assign(d, j); o.up = Object.assign(d.up, j.up || {}); return o; } } catch (e) {}
  return defaults();
})();
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

/* ---------- yardimcilar ---------- */
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = arr => arr[(Math.random() * arr.length) | 0];
const fmtTime = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function hash2(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- ses ---------- */
let AC = null;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} }
  return AC;
}
let adMute = false;
function tone(f, d, type, v, f2, delay) {
  if (!S.sound || !AC || adMute) return;
  const a = AC; if (a.state !== 'running') return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.2, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.03);
}
let sfxT = {};
const gate = (k, ms) => { const n = performance.now(); if (sfxT[k] && n - sfxT[k] < ms) return false; sfxT[k] = n; return true; };
const sfx = {
  shoot() { if (gate('shoot', 90)) tone(880, 0.07, 'triangle', 0.045, 1400); },
  hit() { if (gate('hit', 50)) tone(240, 0.05, 'square', 0.03, 140); },
  kill() { if (gate('kill', 45)) tone(520 + Math.random() * 160, 0.09, 'sine', 0.05, 220); },
  gem() { if (gate('gem', 40)) tone(900 + Math.random() * 500, 0.07, 'sine', 0.05); },
  coin() { if (gate('coin', 40)) { tone(988, 0.07, 'square', 0.04); tone(1319, 0.1, 'square', 0.04, null, 0.06); } },
  zap() { if (gate('zap', 80)) tone(1200, 0.14, 'sawtooth', 0.05, 200); },
  pulse() { tone(120, 0.35, 'sine', 0.15, 40); },
  hurt() { if (gate('hurt', 120)) tone(160, 0.2, 'sawtooth', 0.12, 60); },
  levelup() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, null, i * 0.07)); },
  chest() { [659, 880, 1175, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.14, null, i * 0.06)); },
  boss() { tone(90, 0.9, 'sawtooth', 0.14, 50); tone(135, 0.9, 'square', 0.06, 70, 0.05); },
  win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, null, i * 0.12)); },
  lose() { tone(330, 0.7, 'sawtooth', 0.12, 70); },
  click() { tone(660, 0.05, 'triangle', 0.1); },
  buy() { tone(784, 0.08, 'square', 0.07); tone(1175, 0.16, 'square', 0.07, null, 0.08); }
};
const vib = ms => { try { if (S.vib && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

/* arka plan muzigi: pentatonik rastgele notalar + yavas bas */
const Music = {
  on: false, tm: 0, step: 0, inten: 0,
  scale: [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25],
  start() { if (this.on) return; this.on = true; this.tick(); },
  stop() { this.on = false; clearTimeout(this.tm); },
  tick() {
    if (!this.on) return;
    const s = this.scale, i = this.step++;
    if (S.sound && AC && AC.state === 'running') {
      if (i % 8 === 0) tone(s[[0, 2, 3, 1][(i >> 3) % 4]] / 2, 2.4, 'sine', 0.05);
      if (Math.random() < 0.7) tone(s[rint(2, 8)], 0.9, 'triangle', 0.028 + this.inten * 0.01);
      if (this.inten > 0.5 && i % 2 === 0) tone(s[0] / 2, 0.18, 'sine', 0.05 + this.inten * 0.03, 50);
    }
    this.tm = setTimeout(() => this.tick(), 520 - this.inten * 140);
  }
};

/* ---------- reklamlar ---------- */
/* CrazyGames SDK v3 (sadece --crazy build'inde yuklenir) */
function crazyAd(type) {
  return new Promise(resolve => {
    let done = false;
    const fin = ok => { if (done) return; done = true; clearTimeout(to); adMute = false; resolve(ok); };
    const to = setTimeout(() => fin(false), 120000);
    try {
      window.CrazyGames.SDK.ad.requestAd(type, {
        adStarted: () => { adMute = true; },
        adFinished: () => fin(true),
        adError: () => fin(false)
      });
    } catch (e) { fin(false); }
  });
}
let gpOn = false;
function syncGameplay() {
  if (!Ads.crazy) return;
  const on = state === 'play';
  if (on === gpOn) return;
  gpOn = on;
  try { on ? window.CrazyGames.SDK.game.gameplayStart() : window.CrazyGames.SDK.game.gameplayStop(); } catch (e) {}
}
const Ads = {
  native: false, ready: false, lastInter: 0, crazy: false,
  units() { return CONFIG.TEST_ADS ? CONFIG.TEST_UNITS : CONFIG.REAL_UNITS; },
  async init() {
    if (window.__crazy) {
      try {
        await window.CrazyGames.SDK.init();
        this.crazy = window.CrazyGames.SDK.environment !== 'disabled';
      } catch (e) { console.warn('CrazyGames init', e); }
      return;
    }
    this.native = !!(window.__isNative && window.__AdMob);
    if (!this.native) return;
    const A = window.__AdMob;
    try {
      let info = await A.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === 'REQUIRED') info = await A.showConsentForm();
      if (info.canRequestAds === false) return;
      await A.initialize({ initializeForTesting: CONFIG.TEST_ADS });
      this.ready = true;
    } catch (e) { console.warn('AdMob init', e); }
  },
  async interstitial() {
    const now = Date.now();
    if (this.lastInter && now - this.lastInter < CONFIG.INTERSTITIAL_MIN_GAP_MS) return;
    if (window.__crazy) { if (!this.crazy) return; this.lastInter = now; await crazyAd('midgame'); return; }
    if (!this.native) { this.lastInter = now; return fakeAd('interstitial'); }
    if (!this.ready) return;
    const A = window.__AdMob; const hs = [];
    try {
      await A.prepareInterstitial({ adId: this.units().interstitial });
      const dismissed = new Promise(res => {
        A.addListener('interstitialAdDismissed', () => res()).then(h => hs.push(h));
        A.addListener('interstitialAdFailedToShow', () => res()).then(h => hs.push(h));
      });
      await A.showInterstitial();
      this.lastInter = Date.now();
      await Promise.race([dismissed, new Promise(r => setTimeout(r, 90000))]);
    } catch (e) { console.warn('interstitial', e); }
    finally { hs.forEach(h => { try { h.remove(); } catch (e) {} }); }
  },
  async rewarded() {
    if (window.__crazy) {
      if (!this.crazy) { toast(T('noad')); return false; }
      const ok = await crazyAd('rewarded');
      if (!ok) toast(T('noad'));
      return ok;
    }
    if (!this.native) return fakeAd('rewarded');
    if (!this.ready) { toast(T('noad')); return false; }
    const A = window.__AdMob; const hs = []; let got = false;
    try {
      await A.prepareRewardVideoAd({ adId: this.units().rewarded });
      hs.push(await A.addListener('onRewardedVideoAdReward', () => { got = true; }));
      const dismissed = new Promise(res => {
        A.addListener('onRewardedVideoAdDismissed', () => res()).then(h => hs.push(h));
        A.addListener('onRewardedVideoAdFailedToShow', () => res()).then(h => hs.push(h));
      });
      const item = await A.showRewardVideoAd();
      if (item && (item.amount !== undefined || item.type !== undefined)) got = true;
      await Promise.race([dismissed, new Promise(r => setTimeout(r, 120000))]);
    } catch (e) { console.warn('rewarded', e); toast(T('noad')); got = false; }
    finally { hs.forEach(h => { try { h.remove(); } catch (e) {} }); }
    return got;
  }
};
function fakeAd(kind) {
  return new Promise(resolve => {
    const el = $('adfake'), btn = $('adfakeBtn'), sub = $('adfakeSub'), box = $('adfakeBox');
    box.textContent = T('adprev');
    el.classList.add('show');
    let left = kind === 'rewarded' ? 3 : 2;
    if (window.__fastAds) left = 1;
    const finish = ok => { clearInterval(iv); el.classList.remove('show'); btn.onclick = null; resolve(ok); };
    btn.disabled = true; btn.textContent = String(left); sub.textContent = '';
    const iv = setInterval(() => {
      left--;
      if (left > 0) { btn.textContent = String(left); return; }
      clearInterval(iv); btn.disabled = false;
      btn.textContent = kind === 'rewarded' ? T('reward') : T('close');
      btn.onclick = () => finish(true);
      if (window.__fastAds) btn.click();
    }, 1000);
  });
}

/* ---------- DOM ---------- */
let toastT = 0;
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
}
const coinHtml = n => `<span class="price"><i class="coin sm"></i>${n}</span>`;
const adSvg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
