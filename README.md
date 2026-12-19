# Shakki

3D/2D-shakkipeli selaimeen ja puhelimeen (asennettava PWA). Yksi HTML-sivu, ei omaa palvelinta.

- Kaksinpeli samalla laitteella tai tietokonevastustaja (3 vaikeustasoa)
- 3D-lauta ja Staunton-nappulat (three.js r128), 2D-näkymä, siirtomerkinnät, uhatut nappulat punaisella
- Oikeat äänet, peliohjeet kuvineen, koko ruudun tila, toimii offline kotinäytölle asennettuna

## Kehitys
Lähteet ovat `src/`-kansiossa. Muokkaa niitä ja aja `python build.py`, niin `index.html` päivittyy. Nosta versio `src/head.html`:ssä ja `sw.js`:ssä. Katso `CLAUDE.md`.

## Julkaisu
Repon juuri on valmis sivusto (Cloudflare Pages, `wrangler.toml`).

## Äänet
Äänet on upotettu `src/ui10.js`-tiedostoon. Katso `AANET-LISENSSI.txt`.
