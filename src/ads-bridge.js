// Native AdMob köprüsü: esbuild ile www/ads-bridge.js olarak paketlenir.
// Oyun kodu window.__AdMob üzerinden kullanır; tarayıcıda bu dosya yüklenmez, sahte reklam çalışır.
import { Capacitor } from '@capacitor/core';
import { AdMob } from '@capacitor-community/admob';

window.__AdMob = AdMob;
window.__isNative = Capacitor.isNativePlatform();
