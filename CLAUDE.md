# Shakki – ohjeet Claudelle

Selaimessa ja puhelimessa toimiva 3D/2D-shakkipeli (PWA), julkaistaan Cloudflare Pagesiin. Käyttäjä puhuu suomea; vastaa suomeksi.

## Rakenne
- `index.html`, `sw.js`, `manifest.webmanifest`, kuvakkeet: **valmis sivusto** repon juuressa (wrangler.toml julkaisee juuren). Älä muokkaa `index.html`:ää käsin, se rakennetaan.
- `src/`: lähteet. `head.html` (markup + CSS, versioteksti "Versio N"), `logic.js` (säännöt), `ai.js` (tekoäly, Web Worker), `ui1..ui11.js` (käyttöliittymä, 3D-näkymä, äänet, 2D). Ladontajärjestys on `build.py`:ssä.
- `build.py`: `python build.py` rakentaa `index.html` (ja testiversion `shakki_test.html`, gitignoressa).
- `test/`: Playwright-testit (`node test/d2.js` jne.), ajettava repon juuresta. Testit käyttävät `test/fake_three.js`-tynkää ja `window.__t`-koukkua (`test/hook.js`).

## Uuden version julkaisu
1. Muokkaa `src/`-tiedostoja.
2. Nosta versionumero: `src/head.html` ("Versio N") ja `sw.js` (`var V='shakki-vN'`).
3. `python build.py`, tarkista `node --check` rakennetusta skriptistä ja aja testit (`node test/d2.js`, `node test/snd2.js`).
4. Commit + push haaraan `main` (Cloudflare julkaisee).

## Tärkeät päätökset
- Äänet: oikeat äänitteet (base64 `SMP` `ui10.js`:ssä) – ei syntetisoituja kelloja/saksofonia. Fanfaari on WebAudio-torvi. Hevonen hirnuu vain 3D:ssä. Shakki = käyttäjän oma äänite (chk), kuningattaren kaato = vihellys, korotusvalinnan avautuminen = fanfaari.
- Kaksinpelissä 3D-lauta kallistuu vuoron mukana (kulma kiinteä, vain sivuttaiskääntö sallittu); 2D-nappuloita ei käännetä; yksinpelissä lauta pysyy paikallaan.
- Työpöytäasettelu (≥960px): valikko vasemmalla, lauta oikealla; pelaajarivit valikossa. Pöytätausta pähkinäpuu (#64452f + proseduraalinen syy).
- Uhattu nappula: koko ruutu punaiseksi. 2D: litteät yksivärinen mustavalkoiset paksureunaiset nappulat.
