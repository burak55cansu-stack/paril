// Paket adını değiştirir. Play'e İLK yüklemeden ÖNCE bir kez çalıştır:
//   node tools/rename-package.js com.senin.adin.paril
// Sonra: node build.js && npx cap sync android
const fs = require('fs');
const path = require('path');

const next = process.argv[2];
if (!next || !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(next)) {
  console.error('Geçerli bir paket adı ver. Örnek: com.burak.paril (küçük harf, en az iki parça, sadece harf/rakam/_)');
  process.exit(1);
}
const root = path.join(__dirname, '..');
const prev = JSON.parse(fs.readFileSync(path.join(root, 'android/app/src/main/assets/capacitor.config.json'), 'utf8')).appId;
if (prev === next) { console.log('Zaten', next); process.exit(0); }

function sub(file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) return;
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split(prev).join(next));
}
['capacitor.config.ts', 'android/app/build.gradle', 'android/app/src/main/res/values/strings.xml',
 'android/app/src/main/assets/capacitor.config.json'].forEach(sub);

const javaRoot = path.join(root, 'android/app/src/main/java');
const oldDir = path.join(javaRoot, ...prev.split('.'));
const newDir = path.join(javaRoot, ...next.split('.'));
fs.mkdirSync(newDir, { recursive: true });
const src = fs.readFileSync(path.join(oldDir, 'MainActivity.java'), 'utf8').split(prev).join(next);
fs.writeFileSync(path.join(newDir, 'MainActivity.java'), src);
fs.unlinkSync(path.join(oldDir, 'MainActivity.java'));
// boş eski klasörleri temizle
let d = oldDir;
while (d !== javaRoot && fs.existsSync(d) && fs.readdirSync(d).length === 0) { fs.rmdirSync(d); d = path.dirname(d); }
console.log(prev, '->', next);
