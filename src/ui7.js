
/* ---------- Peliohjeet: kaaviot ja esimerkit (siirtomerkit lasketaan pelin omalla logiikalla) ---------- */
var GLYPH={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟'};
function helpIcons(){
  var css='';
  for(var k in icons){ if(icons[k]) css+='.ic-'+k+'{background-image:url("'+icons[k]+'")}'; }
  if(css){ var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st); }
}
function hpiece(p){
  if(icons[p]) return '<i class="ic ic-'+p+'"></i>';
  return '<i class="ic g '+(p[0]==='w'?'gw':'gb')+'">'+GLYPH[p[1]]+'</i>';
}
function sqIdx(n){ return FILES.indexOf(n[0])+(8-(+n[1]))*8; }

/* o: fen, crop ('c1-g5'), sel ('e2' = näytä valitun nappulan siirrot), tint ({e8:'chk'}) */
function diag(o){
  var f=o.fen.split(' ');
  var s=fromFEN(f[0]+' '+(f[1]||'w')+' '+(f[2]||'-')+' '+(f[3]||'-')+' 0 1');
  var marks={}, tint={}, i;
  if(o.sel){
    var from=sqIdx(o.sel);
    tint[from]='sel';
    legal(s).forEach(function(m){
      if(m.from!==from) return;
      marks[m.to]=m.castle?'sp':(m.ep?'sp':(m.cap?'x':(m.promo?'sp':'o')));
    });
  }
  if(o.tint) for(var k in o.tint) tint[sqIdx(k)]=o.tint[k];
  var c0=0,c1=7,r0=0,r1=7;
  if(o.crop){
    var cp=o.crop.split('-');
    c0=FILES.indexOf(cp[0][0]); c1=FILES.indexOf(cp[1][0]);
    r0=8-(+cp[1][1]); r1=8-(+cp[0][1]);
  }
  var h='<div class="bd" style="--cols:'+(c1-c0+1)+'">';
  for(var r=r0;r<=r1;r++){
    for(var c=c0;c<=c1;c++){
      i=r*8+c;
      var cls='sq '+(((r+c)&1)?'d':'l');
      if(tint[i]) cls+=' t-'+tint[i];
      if(marks[i]) cls+=' m-'+marks[i];
      h+='<div class="'+cls+'">';
      if(c===c0) h+='<span class="cd rk">'+(8-r)+'</span>';
      if(r===r1) h+='<span class="cd fl">'+FILES[c]+'</span>';
      if(s.board[i]) h+=hpiece(s.board[i]);
      h+='</div>';
    }
  }
  return h+'</div>';
}
function ex(title,o,text){
  return '<div class="ex"><div class="fgw">'+diag(o)+'</div><div class="tx"><h3>'+title+'</h3>'+text+'</div></div>';
}
function pv(code,n){ return '<span class="pv">'+hpiece(code)+'<b>'+n+'</b></span>'; }

function buildHelp(){
  try{
    helpIcons();
    var START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
    var legend='<p class="lgd"><span class="lgi"><span class="lgc sq l m-o"></span>voit siirtää tähän</span><span class="lgi"><span class="lgc sq l m-x"></span>voit lyödä tässä</span><span class="lgi"><span class="lgc sq l m-sp"></span>erikoissiirto</span></p>';
    var h='';

    h+='<section><h2>Pelin tavoite</h2>'+
      '<p>Shakissa yritetään saada vastustajan kuningas <b>mattiin</b>: kuningas on uhattuna, eikä uhkaa voi enää torjua. Kuningasta ei koskaan lyödä, vaan peli päättyy jo mattiin.</p>'+
      ex('Alkuasetelma',{fen:START},
        '<p>Valkoinen on alhaalla ja aloittaa. Kummallakin on 16 nappulaa: kuningas, kuningatar, kaksi tornia, kaksi lähettiä, kaksi ratsua ja kahdeksan sotilasta.</p>'+
        '<p>Muistisääntö: oikeassa alakulmassa on aina vaalea ruutu, ja kuningatar aloittaa oman värinsä ruudulla.</p>')+
      '</section>';

    h+='<section><h2>Näin pelaat</h2>'+
      ex('Valitse ja siirrä',{fen:START,crop:'a1-h4',sel:'e2'},
        '<ol class="steps"><li>Napauta omaa nappulaasi. Se nousee ilmaan ja sen ruutu korostuu.</li>'+
        '<li>Ruudut, joihin voit siirtää, näkyvät kultaisina pisteinä. Rengas tarkoittaa, että siirrolla voi lyödä vastustajan nappulan.</li>'+
        '<li>Napauta ruutua, johon haluat siirtää. Nappula liukuu perille ja vuoro vaihtuu.</li></ol>')+
      legend+
      '<ul><li>Voit vaihtaa valintaa napauttamalla toista omaa nappulaasi. Napauttamalla valittua nappulaa uudestaan valinta poistuu.</li>'+
      '<li>Valkoinen aloittaa. Pelaajat siirtävät vuorotellen, eikä vuoroa voi jättää väliin.</li>'+
      '<li>Lautaa voi kiertää vetämällä sormella ja zoomata nipistämällä.</li>'+
      '<li><b>Kumoa siirto</b> peruu viimeisen siirron. Tietokonepelissä se peruu sekä tietokoneen että oman siirtosi.</li>'+
      '<li><b>Uusi peli</b> avaa pelin asetukset. Peruuta jatkaa keskeneräistä peliä.</li></ul></section>';

    h+='<section><h2>Tietokonevastustaja</h2><ul>'+
      '<li><b>Helppo:</b> katsoo vain seuraavan siirron, tekee välillä satunnaisia siirtoja ja jättää nappuloita lyötäviksi. Sopii aloittelijoille ja lapsille.</li>'+
      '<li><b>Keskitaso:</b> laskee pari siirtoa eteenpäin, huomaa uhat ja vaihdot ja löytää yksinkertaiset matit.</li>'+
      '<li><b>Vaikea:</b> laskee useita siirtoja eteenpäin ja miettii siirtoa pari sekuntia. Hitaammalla puhelimella se laskee vähemmän.</li>'+
      '<li>Väri arvotaan jokaisen pelin alussa. Peli näyttää nimesi vieressä, pelaatko valkoisilla vai mustilla.</li></ul></section>';

    h+='<section><h2>Nappuloiden siirrot</h2>'+
      '<p class="note">Kaavioissa on valittu nappula, ja kultaiset merkit näyttävät kaikki sallitut siirrot.</p>'+
      ex('Kuningas',{fen:'k7/8/8/8/3K4/8/8/8 w',crop:'b2-f6',sel:'d4'},
        '<p>Siirtyy <b>yhden ruudun</b> mihin suuntaan tahansa. Kuningas ei saa siirtyä ruutuun, jossa vastustaja voisi lyödä sen. Jos kuningas menetetään, peli on hävitty.</p>')+
      ex('Kuningatar',{fen:'k7/6p1/8/8/3Q4/8/1P6/7K w',sel:'d4'},
        '<p>Liikkuu minkä tahansa matkan <b>suoraan tai viistoon</b>, mutta ei muiden nappuloiden yli. Kuvassa se voi lyödä mustan sotilaan (rengas), ja oma sotilas pysäyttää sen vasemmassa alakulmassa.</p><p class="val">Arvo '+pv('wQ',9)+'</p>')+
      ex('Torni',{fen:'k7/3p4/8/8/3R2P1/8/8/7K w',sel:'d4'},
        '<p>Liikkuu minkä tahansa matkan <b>vaaka- tai pystysuoraan</b>. Oma nappula pysäyttää sen, vastustajan nappulan se voi lyödä.</p><p class="val">Arvo '+pv('wR',5)+'</p>')+
      ex('Lähetti',{fen:'k7/8/1p6/8/3B4/8/5P2/7K w',sel:'d4'},
        '<p>Liikkuu minkä tahansa matkan <b>viistoon</b>. Se pysyy koko pelin ajan samanvärisillä ruuduilla.</p><p class="val">Arvo '+pv('wB',3)+'</p>')+
      ex('Ratsu',{fen:'k7/8/8/3P1p2/2PNP3/1P6/8/7K w',crop:'b2-f6',sel:'d4'},
        '<p>Liikkuu <b>L-muodossa</b>: kaksi ruutua suoraan ja yksi sivulle. Se on ainoa nappula, joka voi <b>hypätä muiden yli</b>. Kuvassa ratsu hyppää omien sotilaidensa yli. Ruutuun b3 se ei pääse, koska siinä on oma sotilas.</p><p class="val">Arvo '+pv('wN',3)+'</p>')+
      ex('Sotilas',{fen:'k7/8/8/8/8/3p1p2/4P3/7K w',crop:'c1-g5',sel:'e2'},
        '<p>Etenee <b>yhden ruudun eteenpäin</b>, aloitusruudusta halutessaan kaksi. Se <b>lyö viistoon</b> eteenpäin, ei suoraan. Sotilas ei voi liikkua taaksepäin, eikä se voi lyödä suoraan edessään olevaa nappulaa.</p><p class="val">Arvo '+pv('wP',1)+'</p>')+
      '</section>';

    h+='<section><h2>Erikoissiirrot</h2>'+
      ex('Linnoitus',{fen:'6k1/8/8/8/8/8/8/R3K2R w KQ -',crop:'a1-h3',sel:'e1'},
        '<p>Kuningas siirtyy <b>kaksi ruutua</b> kohti tornia, ja torni hyppää sen yli viereiseen ruutuun. Valitse kuningas ja napauta ruutua, johon se menee (kuvassa c1 tai g1).</p>'+
        '<ul><li>Kuningas ja torni eivät ole vielä liikkuneet.</li><li>Niiden välissä ei ole nappuloita.</li><li>Kuningas ei ole shakissa, eikä se kulje uhatun ruudun kautta tai päädy sellaiseen.</li></ul>')+
      ex('Ohestalyönti',{fen:'k7/8/8/3pP3/8/8/8/7K w - d6',crop:'c4-g7',sel:'e5',tint:{d7:'from',d5:'to'}},
        '<p>Jos vastustajan sotilas hyppää aloitusruudustaan <b>kaksi ruutua</b> ja päätyy sotilaasi viereen, voit lyödä sen <b>heti seuraavalla siirrollasi</b> ikään kuin se olisi edennyt vain yhden ruudun. Kuvassa musta pelasi d7 → d5, ja valkoinen lyö d6:een. Mahdollisuus katoaa, jos et käytä sitä heti.</p>')+
      ex('Korotus',{fen:'k2r4/4P3/8/8/8/8/8/7K w',crop:'c5-g8',sel:'e7'},
        '<p>Kun sotilas pääsee laudan toiseen päähän, se vaihtuu toiseksi nappulaksi. Peli kysyy, minkä valitset. Kuvassa sotilas voi edetä e8:aan tai lyödä tornin d8:ssa.</p>'+
        '<p class="opts">'+pv('wQ','kuningatar')+pv('wR','torni')+pv('wB','lähetti')+pv('wN','ratsu')+'</p>'+
        '<p>Yleensä paras valinta on kuningatar.</p>')+
      '</section>';

    h+='<section><h2>Pelin päättyminen</h2>'+
      ex('Shakki',{fen:'4k3/8/8/8/8/8/8/4R2K b',crop:'c1-g8',sel:'e8',tint:{e8:'chk'}},
        '<p>Kuningas on uhattuna, tässä tornin vaakasuora linja. Peli näyttää kuninkaan punaisena. Pelaajan täytyy heti poistaa uhka: siirtää kuningas pois (kuvan pisteet), lyödä uhkaava nappula tai asettaa jotakin väliin.</p>')+
      ex('Matti',{fen:'R5k1/5ppp/8/8/8/8/8/7K b',crop:'a5-h8',tint:{g8:'chk'}},
        '<p>Kuningas on shakissa, eikä uhkaa voi estää millään tavalla. Tässä oma sotilasrivi sulkee kuninkaan pakotien. <b>Matin antanut pelaaja voittaa.</b></p>')+
      ex('Patti',{fen:'7k/5Q2/6K1/8/8/8/8/8 b',crop:'e5-h8',tint:{h8:'stl'}},
        '<p>Pelaajalla ei ole yhtään sallittua siirtoa, mutta kuningas <b>ei ole shakissa</b>. Peli päättyy <b>tasapeliin</b>, vaikka toisella olisi paljon enemmän nappuloita.</p>')+
      '<h3>Muut tasapelit</h3><ul><li>Sama asema toistuu kolmannen kerran.</li><li>50 siirtoa on pelattu ilman sotilassiirtoa tai lyöntiä.</li><li>Kummallakaan ei ole tarpeeksi nappuloita mattiin, esimerkiksi pelkät kuninkaat tai kuningas ja ratsu vastaan kuningas.</li></ul>'+
      '<h3>Esimerkkipeli: lyhin mahdollinen matti</h3>'+
      ex('Hullun matti',{fen:'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq -',tint:{d8:'from',h4:'to',e1:'chk'}},
        '<p>Neljässä siirrossa, kun valkoinen pelaa huonosti:</p><p class="mv">1. f3 e5<br>2. g4 Dh4#</p>'+
        '<p>Valkoinen avasi kuninkaansa diagonaalin siirtämällä sotilaat f2 ja g2 pois, ja musta kuningatar antoi matin. Tämä auttaa muistamaan, ettei kuninkaan edessä kannata avata linjoja turhaan.</p>')+
      '</section>';

    h+='<section><h2>Miksi nappulaani ei voi siirtää?</h2>'+
      ex('Sidottu nappula',{fen:'4r2k/8/8/8/8/8/4B3/4K3 w',crop:'c1-g8',sel:'e2'},
        '<p>Et voi tehdä siirtoa, joka jättää oman kuninkaasi shakkiin. Kuvassa valkoinen lähetti suojaa kuningasta mustan tornin uhkaa vastaan. Jos lähetti siirtyisi, kuningas joutuisi shakkiin, joten lähetillä ei ole yhtään sallittua siirtoa. Tällaista nappulaa sanotaan <b>sidotuksi</b>.</p>'+
        '<p>Jos kuningas on shakissa, vain siirrot, jotka poistavat uhan, ovat sallittuja. Peli näyttää vain nämä siirrot.</p>')+
      '</section>';

    h+='<section><h2>Nappuloiden arvot</h2>'+
      '<p class="vals">'+pv('wP',1)+pv('wN',3)+pv('wB',3)+pv('wR',5)+pv('wQ',9)+'</p>'+
      '<p>Arvot auttavat päättämään, kannattaako vaihto. Esimerkiksi ratsun antaminen tornista on hyvä kauppa (3 vastaan 5). Pelaajan nimen vieressä oleva luku, kuten +3, kertoo, kuinka monen pisteen verran enemmän nappuloita hänellä on kuin vastustajalla. Lyödyt nappulat näkyvät nimen vieressä.</p></section>';

    h+='<section><h2>Vinkkejä aloittelijalle</h2><ul>'+
      '<li><b>Hallitse keskustaa.</b> Aloita siirtämällä keskisotilas (e tai d) kaksi ruutua.</li>'+
      '<li><b>Tuo ratsut ja lähetit ulos</b> ennen kuin siirrät samaa nappulaa uudestaan.</li>'+
      '<li><b>Linnoita ajoissa.</b> Kuningas on turvassa nurkassa tornin vieressä.</li>'+
      '<li><b>Älä tuo kuningatarta liian aikaisin esiin.</b> Vastustaja ajaa sitä helposti takaa pienemmillä nappuloilla.</li>'+
      '<li><b>Tarkista ennen jokaista siirtoa:</b> mitä vastustaja uhkaa nyt, ja voiko hän lyödä juuri siirtämäni nappulan?</li>'+
      '<li><b>Vaihda nappuloita vain, kun se kannattaa</b> (katso arvot yllä).</li></ul></section>';

    $('helpBody').innerHTML=h;
  }catch(err){}
}
