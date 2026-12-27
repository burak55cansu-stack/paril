# Google Play'e yükleme rehberi (Parıl)

Bu rehber, oyunu Play Store'a çıkarmak için senin yapman gereken adımları sırayla verir. Burada yazan her form cevabı **taslaktır**; Google formlarını zaman zaman değiştirir, gönderirken ekrandaki güncel soruyla karşılaştır.

## 0. Ön koşullar (yalnızca sen yapabilirsin)

| Ne | Not |
|---|---|
| Google Play Console geliştirici hesabı | Tek seferlik kayıt ücreti ve kimlik doğrulaması istenir. Kişisel hesapla açarsan 1. maddedeki test kuralı geçerli. |
| AdMob hesabı (admob.google.com) | Ödeme ve vergi bilgisi sende. Hesap açıldığında uygulama ve reklam birimi oluşturacaksın (adım 2). |
| E-posta + gizlilik politikası adresi | `docs/privacy.html` içindeki `[GELİŞTİRİCİ ADI]` ve `[E-POSTA ADRESİ]` alanlarını doldur, GitHub Pages ile yayınla (README → Gizlilik sayfası). |

## 1. Yeni kişisel hesaplarda zorunlu test süreci

Google'ın güncel kuralı (support.google.com/googleplay/android-developer/answer/14151465): Kişisel hesabın **13 Kasım 2023'ten sonra** açıldıysa, üretime çıkmadan önce **kapalı test** yapman gerekir:

- En az **12 test kullanıcısı** kapalı teste katılmış olmalı.
- Hepsi **kesintisiz en az 14 gün** testte kalmalı (çıkıp girenin 14 günü yeniden başlar).
- Sonra Play Console panosunda **"Üretim için başvur"** formunu doldurursun (kapalı test, uygulama, üretim hazırlığı bölümleri + test geri bildirim özeti). İnceleme genelde 7 gün veya daha kısa sürer.
- Üretim ve ön kayıt, bu şartlar sağlanana kadar kapalı kalır.

Pratik yol: 12+ arkadaş/akraba Gmail adresini "Test kullanıcıları" listesine ekle, onlara test bağlantısını gönder, 14 gün kalmalarını iste.

## 2. AdMob ayarı (gerçek reklam için)

Şu an oyun **Google'ın test reklam kimlikleriyle** çalışır; bu yüzden test sırasında kendi reklamlarına tıklamak hesabını riske atmaz. Yayından önce:

1. AdMob → Uygulamalar → Uygulama ekle → Android → (uygulama Play'de yayınlanmadan da "henüz yayınlanmadı" seçeneğiyle eklenebilir). **Uygulama kimliğini** al: `ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`.
2. İki reklam birimi oluştur ve kimliklerini al:
   - **Geçiş reklamı (Interstitial)**
   - **Ödüllü (Rewarded)**
3. Üç yeri değiştir:
   - `android/app/src/main/res/values/strings.xml` → `admob_app_id` değerini kendi **uygulama kimliğinle** değiştir.
   - `src/js/00-core.js` içinde `CONFIG.REAL_UNITS` → iki reklam birimi kimliğini yaz.
   - Aynı yerde `CONFIG.TEST_ADS: true` → **`false`** yap.
4. Yeniden derle (README → Derleme).
5. Kurallar: kendi reklamına **asla** tıklama; test için ayrı bir cihaz kaydı kullan veya `TEST_ADS: true` ile dene.

## 3. Derleme

README'deki iki yoldan biriyle **`app-release.aab`** dosyasını üret (önerilen: GitHub Actions, bilgisayara hiçbir şey kurmadan).
Her yeni yüklemede `android/app/build.gradle` içindeki `versionCode` değerini 1 artır.

Play App Signing: İlk yüklemede Play Console "Play Uygulama İmzası"nı açmanı ister, kabul et. `signing/parilgame-upload.keystore` senin **yükleme anahtarındır**; yedeğini al.

## 4. Play Console'da uygulamayı oluştur

Uygulama oluştur → Ad: *Parıl: Gece Bahçesi Savaşı*, Dil: Türkçe, **Oyun**, **Ücretsiz**. Beyanları işaretle.

Sol menüdeki "Uygulamanı ayarla" görevlerini sırayla doldur:

### 4.1 Gizlilik politikası
`docs/privacy.html` adresini yapıştır.

### 4.2 Uygulama erişimi
"Tüm işlevler özel erişim olmadan kullanılabilir".

### 4.3 Reklamlar
**Evet, uygulamam reklam içeriyor.**

### 4.4 İçerik derecelendirmesi (IARC anketi) — taslak cevaplar
Kategori: Oyun. Şiddet: Parıl'da ışıkla böcekleri yenersin; kan, insan ya da gerçekçi şiddet yok. IARC anketinde "fantastik/çizgi şiddet" sorusu çıkarsa dürüstçe **Evet (hafif, fantastik, böceklere karşı)** işaretle; sonuç yine düşük yaş sınıfı olur. Korku, cinsel içerik, kumar, uyuşturucu, küfür, kullanıcı etkileşimi/sohbet, konum paylaşımı, dijital satın alma: **hepsi Hayır** (oyun içi altın polen yalnızca oyun içinde kazanılır, gerçek parayla satın alınmaz).
Beklenen sonuç: en düşük yaş sınıfı (örn. PEGI 3 / Everyone). Reklam içerdiği belirtilir.

### 4.5 Hedef kitle ve içerik (ÖNEMLİ)
Önerilen: **13+** (veya 18+) seç, "çocuklara yönelik" **işaretleme**.

Neden: Play, 13 yaş altını da kapsayan her seçimde Families politikasını uygular (yalnızca "Families onaylı" reklam SDK'ları, yaş ekranı vb.). AdMob'u normal şekilde kullanan bu uygulama bu yüzden 13+ hedeflemeli.

Risk (Google'ın kendi sayfasından): Hedef 13+ olsa bile mağaza girişinde "genç animasyon/genç karakter" gibi çocuklara hitap eden öğeler varsa Google uygulamayı reddedebilir. Parıl'ın karakterleri böcek ve ateş böceği, çizgi film çocuk karakteri değil; risk düşük ama sıfır değil. Reddedilirsen iki seçenek: görselleri/metni daha nötr yap, ya da hedefi gerçekten çocuk yapıp Families kurallarına geç (reklam geliri düşer). Bu yüzden listede "çocuk, oyuncak" gibi kelimeleri kullanmadım.

### 4.6 Veri güvenliği formu — taslak
Google'ın AdMob için yayınladığı "Play Veri Güvenliği" açıklamasıyla karşılaştırarak doldur (developers.google.com/admob/android/play-data-disclosure — bu sayfaya buradan erişemediğim için içeriğini doğrulayamadım).
Genel çerçeve:
- Veri topluyor musun / paylaşıyor musun: **Evet** (reklam SDK'sı nedeniyle).
- Toplanan türler (reklam SDK'sı): **Cihaz veya diğer kimlikler** (reklam kimliği), **Yaklaşık konum** (IP'den), **Uygulama etkileşimi / tanılama** (reklam etkileşimi, çökme/performans). Amaçlar: **Reklamlar veya pazarlama**, **Analiz**, **Sahtekârlığı önleme**.
- Kişisel bilgi (ad, e-posta), hesap, ödeme, mesaj, fotoğraf vb.: **Toplanmıyor** (bizim tarafımızda hiçbir sunucu yok).
- Aktarımda şifreleme: Evet. Kullanıcı silme talebi: Hesap yok; veriler cihazda yerel.

### 4.7 Diğer beyanlar
Haber uygulaması: Hayır. COVID-19: Hayır. Devlet uygulaması: Hayır. Finansal özellikler: Hayır. Sağlık: Hayır. **Reklam kimliği (AD_ID)**: Evet kullanıyor (manifestte izin ekli).

### 4.8 Mağaza girişi
`store/LISTING.md` metinleri + `store/graphics/` görselleri:
- Uygulama simgesi: `icon-512.png` (512×512)
- Öne çıkan görsel: `feature-graphic.png` (1024×500)
- Telefon ekran görüntüleri: `screenshots-tr/` (1080×1920, 8 adet; Play en az 2 ister) ve İngilizce için `screenshots-en/`.

## 5. Yayın sırası

1. **Dahili test** (hızlı kontrol: kendi telefonunda `app-release.aab`'i Play üzerinden kur).
2. **Kapalı test** → AAB'ı yükle → 12+ test kullanıcısı → 14 gün.
3. **Üretim için başvur** → onaylanınca **Üretim** sürümü oluştur → yayına al.

## 6. Reklam stratejisi (oyunda ayarlı olan)

| Nokta | Tür | Ne zaman | Oyuncuya etkisi |
|---|---|---|---|
| Canlan ("Işığın sönüyor!") | Ödüllü | Can bitince, 6 sn içinde; oyun başına 1 kez | Canın yarısıyla devam, çevredeki böcekler geri itilir |
| Seviye atlarken "Yenile" | Ödüllü | Seviye/hazine seçim ekranı; oyun başına 3 kez | 3 yeni seçenek |
| Ödülü ×2 | Ödüllü | Oyun sonu ekranı | Kazanılan altın polen iki kat |
| Bedava altın (+80) | Ödüllü | Ana sayfada, 4 dk bekleme | Altın polen |
| Günlük hediye ×2 | Ödüllü | Günlük hediye ekranı | Ödül iki kat |
| Görev ödülü ×2 | Ödüllü | Tamamlanan görevde | Ödül iki kat |
| Geçiş reklamı | Geçiş | Oyun sonunda "Tekrar dene" / "Ana sayfa" basınca; ilk 2 oyunda yok, sonra 2 oyunda bir, en az 90 sn arayla | Oyun sırasında asla kesilmez |

Ayarlar `src/js/00-core.js` içindeki `CONFIG`'de: `INTERSTITIAL_AFTER_RUNS`, `INTERSTITIAL_EVERY`, `INTERSTITIAL_MIN_GAP_MS`, `CHEST_COINS`, `CHEST_COOLDOWN_MS`, `REROLLS_PER_RUN`, `REVIVE_SECONDS`.

Neden bu tasarım (araştırma özeti, sonunda kaynaklar):
- "Survivor-like" tür (Vampire Survivors, Survivor.io) hybrid-casual'ın en kanıtlanmış alt türlerinden: tek parmakla hareket, otomatik saldırı, her seviyede rastgele seçim. Survivor.io lansmandan yaklaşık 3 yıl sonra bile ayda ~5 milyon dolar gelir üretiyor (gelirinin çoğu uygulama içi satın alma; biz yalnızca reklam kullanıyoruz).
- Türün geri dönüş nedenleri: oyun arası kalıcı güçlenme, günlük görevler, günlük hediye/sandık, koleksiyon (böcek defteri), yeni içerik. Parıl'da hepsi var.
- Reklamlar oyunu kesmeyen anlara konuldu: canlanma, seçim ekranında yenileme ve oyun sonu çarpanı doğal "bir şans daha" anları; geçiş reklamı yalnızca tur bittikten sonra ve frekans sınırlı.
- Kısa tur (4-6 dk): her tur sonunda en az bir para kazanma noktası ve tekrar oynama isteği.

Gerçekçi beklenti: Gelir; kurulum (indirme) sayısı, ülke ve oyuncunun geri dönüşüne bağlıdır. Gelir vaat etmiyorum. İlk haftalarda indirme getirmek (örn. Shorts'ta oyun klipleri) belirleyici olur.

### Kaynaklar
- Google Play, yeni kişisel hesap şartları: https://support.google.com/googleplay/android-developer/answer/14151465
- Google Play, hedef kitle ve Families politikası: https://support.google.com/googleplay/android-developer/answer/9867159
- Survivor.io analizi (GlobalGamesForum): https://www.globalgamesforum.com/ctv/how-survivor.io-continues-to-pull-in-5-million-a-month-three-years-later
- Survivor.io tasarım dersleri (PocketGamer.biz): https://www.pocketgamer.biz/feature/79592/how-innovation-and-iteration-has-transformed-survivorio/
- Sensor Tower, 2026 oyun içi reklam gelirleri: https://gamedevreports.substack.com/p/sensor-tower-mobile-game-ad-monetization
- Hybrid-casual tasarım stratejisi 2026: https://gamegrowthadvisor.com/blog/2026-04-16-2026-hybrid-casual-game-design-strategy-2026/
