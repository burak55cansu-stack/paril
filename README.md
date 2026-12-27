# Parıl: Gece Bahçesi Savaşı

Tek parmakla oynanan survivor-like aksiyon oyunu: ateş böceği Parıl'sın, ışık silahların kendiliğinden ateş eder, seviye atladıkça silah seç, Baykuş'u ve Karanlığın Kraliçesi'ni yen, şafağı getir.
Oyun HTML5 (canvas), kaynak kod `src/js/` altında modüllere ayrılmış ve tek dosyaya paketlenir, Capacitor ile Android uygulamasına sarılı, reklamlar Google AdMob (şu an **test kimlikleri**).

## Klasörler

| Yol | Ne |
|---|---|
| `src/index.src.html` | Arayüz iskeleti ve CSS |
| `src/js/` | Oyun kodu: `00-core` (ayarlar, TR/EN metinler, kayıt, ses, reklamlar), `10-data` (silahlar, düşmanlar, kahramanlar, haritalar, görevler), `20-game` (oyun mantığı), `30-render` (çizim), `40-ui` (ekranlar), `90-boot` (başlangıç) |
| `src/ads-bridge.js` | AdMob eklentisini oyuna bağlayan küçük dosya |
| `build.js` | Oyunu paketler. `node build.js` → `www/` (uygulama), `node build.js --web` → `dist-web/index.html` (tarayıcıda oynanır) |
| `android/` | Hazır Android projesi (Capacitor 8, AdMob, ikon, açılış ekranı, imza ayarı) |
| `signing/` | Yükleme anahtarı (keystore) ve şifresi. **Yedekle, paylaşma** |
| `store/` | Mağaza metinleri, görseller, yükleme rehberi (`PLAY-CONSOLE-REHBERI.md`) |
| `docs/privacy.html` | Gizlilik politikası (TR+EN) |
| `.github/workflows/build-android.yml` | Bulutta AAB üreten otomasyon |
| `tools/` | İkon/ekran görüntüsü üretimi, paket adı değiştirme |
| `test/` | `smoke.js` (açılış testi), `ui.js` (ekran akışı testi), `sim.js` (botla denge simülasyonu) |

## Önce yapılacaklar

1. **Paket adı:** Şu an `com.parilgame.nightgarden`. Play'e yüklendikten sonra değiştirilemez. Kendi adınla değiştirmek istersen, **ilk yüklemeden önce**:
   `node tools/rename-package.js com.senin.adin.paril`
2. **Gizlilik sayfası:** `docs/privacy.html` içinde `[GELİŞTİRİCİ ADI]`, `[E-POSTA ADRESİ]`, `[DEVELOPER NAME]`, `[EMAIL ADDRESS]` alanlarını doldur.
3. **AdMob:** gerçek kimliklere geçiş için `store/PLAY-CONSOLE-REHBERI.md` → bölüm 2.

## Derleme (AAB üretme)

### Yol A — GitHub Actions (önerilen, bilgisayara bir şey kurmaz)
1. GitHub'da yeni bir **özel (private)** depo aç ve bu klasörü **Git veya GitHub Desktop ile** yükle (web arayüzü tek seferde ~100 dosya sınırı koyar; bu projede yüzlerce dosya var). `signing/` ve `android/keystore.properties` `.gitignore` ile dışarıda kalır; imza bilgilerini aşağıdaki iki gizli anahtarla verirsin.
2. Depo → Settings → Secrets and variables → Actions → New repository secret:
   - `KEYSTORE_BASE64` = `signing/keystore.base64.txt` dosyasının içeriği
   - `KEYSTORE_PASSWORD` = `signing/BURAYI-YEDEKLE.txt` içindeki şifre
3. Actions sekmesi → **Android AAB derle** → Run workflow. Bitince "Artifacts" altından `paril-android` indir: içinde `app-release.aab` (Play'e yüklenecek) ve `app-release.apk` (telefonda denemek için).

### Yol B — Kendi bilgisayarında
Gerekenler: Node 22+, JDK 21, Android Studio (SDK kurulumu için).
```
npm install
node build.js
npx cap sync android
cd android
./gradlew bundleRelease        # Windows: gradlew.bat bundleRelease
```
Çıktı: `android/app/build/outputs/bundle/release/app-release.aab`

> Not: Bu proje, Android SDK'ya erişimi olmayan bir ortamda hazırlandı; **AAB henüz derlenmedi.** Proje Capacitor'un standart şablonudur ve yalnızca manifest, imza ve ikon ayarları eklendi; ilk derlemede küçük bir Gradle uyarısı çıkarsa Android Studio'da projeyi açıp "Sync" yapmak çoğunlukla yeter.

## Yerelde oynamak / değiştirmek
`node build.js --web` sonra `dist-web/index.html` dosyasını tarayıcıda aç (telefon boyutunda). Tarayıcıda reklamlar **sahte önizleme** olarak çalışır.

## Oyunu ayarlamak
- `src/js/00-core.js` → `CONFIG` (reklam sıklığı, ödüller), `STR` (TR/EN metinler, cihaz diline göre otomatik)
- `src/js/10-data.js` → `WEAPONS` (silah seviye tabloları), `PASSIVES`, `ENEMIES`, `CHARS` (kahramanlar ve fiyatları), `STAGES` (harita zorluk/ödül çarpanları), `UPGRADES` (kalıcı güçler), `MISSION_POOL`, `DAILY`
- `src/js/20-game.js` → doğma hızı (`updateSpawns`), boss zamanları (Baykuş 2:00, Kraliçe 4:00), ödül formülü (`runReward`)

Denge denemek için: `node build.js --web` sonra `NODE_PATH=$(npm root -g) node test/sim.js '[{"stage":0,"char":"paril","up":0,"runs":4}]'` (bot oynar, süre/seviye/kazanma yazar).

Mağaza görsellerini yenilemek: `node tools/shots.js` (ekran görüntüleri), sonra `node tools/art.js` (ikon, açılış ekranı, öne çıkan görsel); Android ikonları için `npx capacitor-assets generate --android`.

Her değişiklikten sonra `node build.js` ve `npx cap sync android`. Yeni sürüm yüklerken `android/app/build.gradle` içinde `versionCode` değerini artır.
