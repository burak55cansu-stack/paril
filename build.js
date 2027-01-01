// Kullanım:
//   node build.js          -> www/ (Android uygulaması için: index.html + ads-bridge.js)
//   node build.js --crazy  -> dist-crazy/index.html (CrazyGames SDK v3 ile)
//   node build.js --web    -> dist-web/index.html (tek dosya, tarayıcıda oynanabilir önizleme)
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const web = process.argv.includes('--web');
const crazy = process.argv.includes('--crazy');
const root = __dirname;
const fontDir = path.join(root, 'node_modules/@fontsource/fredoka/files');

function face(file, weight, range) {
  const b64 = fs.readFileSync(path.join(fontDir, file)).toString('base64');
  return `@font-face{font-family:'Fredoka';font-style:normal;font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${range};}`;
}
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATINEXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const fonts = [
  face('fredoka-latin-600-normal.woff2', 600, LATIN),
  face('fredoka-latin-ext-600-normal.woff2', 600, LATINEXT),
  face('fredoka-latin-700-normal.woff2', 700, LATIN),
  face('fredoka-latin-ext-700-normal.woff2', 700, LATINEXT),
].join('\n');

let html = fs.readFileSync(path.join(root, 'src/index.src.html'), 'utf8');
const jsDir = path.join(root, 'src/js');
const js = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');
html = html.replace('/*FONTS*/', fonts).replace('/*GAMEJS*/', () => js);

if (crazy) {
  html = html.replace('<!--ADS_BRIDGE-->', '<script>window.__crazy=1</script>\n<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>');
  fs.mkdirSync(path.join(root, 'dist-crazy'), { recursive: true });
  fs.writeFileSync(path.join(root, 'dist-crazy/index.html'), html);
  console.log('dist-crazy/index.html', (html.length / 1024).toFixed(0) + ' KB');
} else if (web) {
  html = html.replace('<!--ADS_BRIDGE-->', '');
  fs.mkdirSync(path.join(root, 'dist-web'), { recursive: true });
  fs.writeFileSync(path.join(root, 'dist-web/index.html'), html);
  console.log('dist-web/index.html', (html.length / 1024).toFixed(0) + ' KB');
} else {
  html = html.replace('<!--ADS_BRIDGE-->', '<script src="ads-bridge.js"></script>');
  fs.mkdirSync(path.join(root, 'www'), { recursive: true });
  fs.writeFileSync(path.join(root, 'www/index.html'), html);
  esbuild.buildSync({
    entryPoints: [path.join(root, 'src/ads-bridge.js')],
    bundle: true, minify: true, format: 'iife', target: 'es2019',
    outfile: path.join(root, 'www/ads-bridge.js'),
  });
  console.log('www/index.html + www/ads-bridge.js');
}
