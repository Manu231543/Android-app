// Kokoaa Android-sovelluksen web-osan kansioon www/.
// - kopioi pelin tiedostot
// - korvaa three.js:n ja fonttien verkkolataukset paikallisilla tiedostoilla (peli toimii ilman verkkoa)
// - poistaa service workerin (sovelluksessa tiedostot ovat jo laitteella)
// Aja: npm run www   (edellyttää, että "npm install" on ajettu)
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'www';
const fail = (m) => { console.error('VIRHE: ' + m); process.exit(1); };

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'vendor'), { recursive: true });

// 1) three.js
const three = 'node_modules/three/build/three.min.js';
if (!fs.existsSync(three)) fail('three.min.js puuttuu. Aja ensin: npm install');
fs.copyFileSync(three, path.join(OUT, 'vendor/three.min.js'));

// 2) fontit
const fontSpecs = [
  { pkg: 'bricolage-grotesque', family: 'Bricolage Grotesque', weights: [600, 700] },
  { pkg: 'instrument-sans', family: 'Instrument Sans', weights: [400, 500, 600] },
];
let css = '';
for (const f of fontSpecs) {
  const dir = `node_modules/@fontsource/${f.pkg}/files`;
  if (!fs.existsSync(dir)) fail(`Fonttipaketti puuttuu: ${dir}. Aja: npm install`);
  const files = fs.readdirSync(dir);
  for (const w of f.weights) {
    const name = `${f.pkg}-latin-${w}-normal.woff2`;
    if (!files.includes(name)) fail(`Tiedostoa ${name} ei löydy kansiosta ${dir}`);
    fs.copyFileSync(path.join(dir, name), path.join(OUT, 'vendor', name));
    css += `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${w};font-display:swap;src:url(${name}) format('woff2');}\n`;
  }
}
fs.writeFileSync(path.join(OUT, 'vendor/fonts.css'), css);

// 3) index.html
let html = fs.readFileSync('index.html', 'utf8');
const replaceOnce = (re, to, what) => {
  if (!re.test(html)) fail('Ei löytynyt index.html:stä: ' + what);
  html = html.replace(re, to);
};
replaceOnce(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*/, '', 'preconnect (googleapis)');
replaceOnce(/<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\s*/, '', 'preconnect (gstatic)');
replaceOnce(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/[^"]*">/, '<link rel="stylesheet" href="vendor/fonts.css">', 'Google Fonts -linkki');
replaceOnce(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>/, '<script src="vendor/three.min.js"></script>', 'three.js-script');
replaceOnce(/<script>\s*if\('serviceWorker' in navigator\)\{[\s\S]*?<\/script>/, '', 'service worker -rekisteröinti');
if (/https?:\/\/(?!www\.w3\.org)/.test(html.replace(/<!--[\s\S]*?-->/g, ''))) {
  const m = html.match(/https?:\/\/(?!www\.w3\.org)[^"'\s)]*/g);
  console.warn('HUOM: index.html:ssä on yhä ulkoisia osoitteita:', [...new Set(m)].join(', '));
}
fs.writeFileSync(path.join(OUT, 'index.html'), html);

// 4) kuvakkeet ja manifesti
for (const f of fs.readdirSync('.')) {
  if (/^icon-.*\.png$/.test(f) || f === 'manifest.webmanifest') fs.copyFileSync(f, path.join(OUT, f));
}
console.log('www/ valmis.');
