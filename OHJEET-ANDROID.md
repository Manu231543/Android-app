# Shakki Androidille: askel askeleelta

Sovellus paketoidaan Capacitorilla: peli (HTML/JS) pakataan Android-sovelluksen sisään, jolloin se toimii täysin ilman verkkoa.
Sovelluksen tunnus on `fi.linnanvuo.shakki` (`capacitor.config.json`). **Sitä ei voi vaihtaa sen jälkeen, kun sovellus on julkaistu Playssa.**

Tässä repossa on valmiina: pelin koodi, `capacitor.config.json`, `package.json`, `scripts/prepare-www.mjs` (tuo three.js:n ja fontit paikallisiksi) ja `tietosuoja.html`.
`android/`-kansio syntyy vasta alla olevassa vaiheessa 2.

## 1. Asenna kerran omalle koneelle
- Node.js (LTS-versio): https://nodejs.org
- Android Studio: https://developer.android.com/studio (sisältää tarvittavan Javan ja Android SDK:n)
- Git

## 2. Luo Android-projekti
Aja repon juuressa:

```bash
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run www            # kokoaa www/-kansion (paikalliset three.js ja fontit)
npx cap add android    # luo android/-kansion
npx cap sync android
```

Jos `npm run www` antaa virheen, siinä lukee mikä tiedosto puuttuu.

Lisää `android/`-kansio gitiin (`git add android`), jotta projekti tallentuu repoon. Rakennetiedostot on jo `.gitignore`ssa.

## 3. Kokeile puhelimella
1. Puhelimessa: Asetukset → Tietoja puhelimesta → napauta "Koontiversio" 7 kertaa → Kehittäjävaihtoehdot → USB-virheenkorjaus päälle.
2. Liitä puhelin USB:llä, aja `npx cap open android` (avaa Android Studion) ja paina vihreää Run-nuolta.
3. **Testaa ainakin nämä**, koska pelissä on ääniä, 3D (WebGL) ja koko ruudun tila, jotka voivat käyttäytyä Android WebViewissä eri tavalla kuin Chromessa:
   - äänet toimivat (siirrot, shakki, fanfaari)
   - 3D-lauta piirtyy ja pyörii sulavasti
   - tekoälyvastustaja vastaa kaikilla vaikeustasoilla
   - koko ruudun painike toimii tai on turvallista piilottaa
   - peli jatkuu, kun sovellus suljetaan ja avataan uudelleen
   - lentokonetila päällä peli aukeaa ja toimii

## 4. Sovelluksen asetukset Android Studiossa
- **Kuvake:** oikea klikkaus `app/src/main/res` → New → Image Asset. Käytä tiedostoa `icon-maskable-512.png` (tai `icon-512.png`).
- **Versio:** `android/app/build.gradle`: `versionCode` (kokonaisluku, kasvaa joka Play-päivityksellä) ja `versionName` (esim. "1.0").
- **Pystyasento (valinnainen):** `android/app/src/main/AndroidManifest.xml`, `<activity ...>`-tagiin `android:screenOrientation="portrait"`.
- **Target SDK:** Play vaatii ajantasaisen tason. Uusi Capacitor-versio asettaa sen oikein; tarkista vaatimus Play Consolesta ennen lähetystä.

## 5. Rakenna julkaisupaketti (.aab)
1. Android Studio: Build → Generate Signed App Bundle / APK → Android App Bundle.
2. Create new keystore: valitse tiedosto, salasanat ja alias. **Ota keystore-tiedostosta ja salasanoista varmuuskopio** (esim. salasananhallintaan ja pilvitallennukseen) ja älä lisää niitä gitiin. Jos ne katoavat, päivitysten tekeminen vaikeutuu.
3. Valitse `release` ja valmista. Saat `app-release.aab`-tiedoston.

Päivitysten jälkeen: muokkaa peliä Shakki-repossa tai tässä, aja `npm run sync`, nosta `versionCode` ja rakenna uusi .aab.

## 6. Google Play Console
1. Luo kehittäjätili: https://play.google.com/console (kertamaksu noin 25 $, vaatii henkilöllisyyden vahvistuksen).
2. Create app: nimi Shakki, kieli suomi, App (ei Game, jos haluat; tai Game → Board), ilmainen.
3. Täytä Dashboardin tehtävät:
   - **Tietosuojaseloste:** tarvitaan julkinen osoite. Pohja on `tietosuoja.html`; täytä siihen yhteystietosi ja julkaise se esim. pelin omalla sivulla (kopioi tiedosto Shakki-repoon) ja anna sen osoite.
   - **Data safety:** peli ei kerää eikä jaa tietoja (pelitila tallentuu vain laitteelle).
   - **Content rating:** täytä kysely (ei väkivaltaa, ei ostoksia, ei mainoksia).
   - **Ads:** ei mainoksia. **Target audience:** valitse ikäryhmät huolellisesti.
4. Store listing: lyhyt ja pitkä kuvaus, kuvake 512×512 (`icon-512.png`), esittelykuva 1024×500 px, vähintään 2 puhelimen kuvakaappausta.
5. Testaus ja julkaisu: uusilla henkilökohtaisilla kehittäjätileillä Play vaatii yleensä suljetun testauksen (nykyisin noin 12 testaajaa, 14 päivää) ennen tuotantoon hakua. Luo Closed testing -raita, lataa .aab, lisää testaajien sähköpostit ja pyydä heitä liittymään. Tarkista ajantasainen vaatimus Play Consolesta.
6. Kun testaus on suoritettu, hae Production-julkaisua. Google tarkastaa sovelluksen, mikä voi kestää muutamasta päivästä viikkoon.

## Huomioita
- Äänet ovat Pixabayn lisenssillä (`AANET-LISENSSI.txt`). Tarkista, että lisenssi sallii käytön julkaistussa sovelluksessa.
- Nappuloiden ja pelin muutokset tehdään `src/`-kansiossa ja rakennetaan `python build.py` (katso `CLAUDE.md`). Android-versio käyttää rakennettua `index.html`:ää.
