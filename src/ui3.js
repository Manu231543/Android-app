
/* ---------- Näyttämö: pöytä, lauta, valot ---------- */
var scene=new T.Scene();
scene.background=null;
var cam=new T.PerspectiveCamera(18,1,0.5,200);
var pieceLayer=new T.Group(), hl=new T.Group();
var view={az:0,el:1.05,zoom:1,tl:0}, viewT={az:0,el:1.05,zoom:1,tl:0};
var EL0=1.05;

function makeEnv(){
  var es=new T.Scene(), c=document.createElement('canvas'); c.width=4; c.height=256;
  var g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#fff0d6'); gr.addColorStop(0.45,'#b08a5e'); gr.addColorStop(0.6,'#4a3322'); gr.addColorStop(1,'#1a110a');
  g.fillStyle=gr; g.fillRect(0,0,4,256);
  var t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding;
  es.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.MeshBasicMaterial({map:t,side:T.BackSide})));
  function panel(w,h,x,y,z,k){
    var m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k*0.94),side:T.DoubleSide}));
    m.position.set(x,y,z); m.lookAt(0,0,0); es.add(m);
  }
  panel(34,22,-28,26,18,6);
  panel(22,14,30,18,-10,3.5);
  panel(40,6,0,34,0,4);
  var pm=new T.PMREMGenerator(renderer);
  var rt=pm.fromScene(es,0.03);
  scene.environment=rt.texture;
  pm.dispose();
}

function frameStrip(pts,mat){
  var sh=new T.Shape(), i;
  sh.moveTo(pts[0][0],pts[0][1]);
  for(i=1;i<pts.length;i++) sh.lineTo(pts[i][0],pts[i][1]);
  sh.closePath();
  var g=new T.ExtrudeGeometry(sh,{depth:0.24,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.02,bevelOffset:-0.02,bevelSegments:3,curveSegments:1});
  g.rotateX(-Math.PI/2); g.translate(0,-0.18,0);
  var m=new T.Mesh(g,mat); m.castShadow=true; m.receiveShadow=true;
  return m;
}
var labelGrp=null, labelItems=[];
function charMat(ch,col){
  var c=document.createElement('canvas'); c.width=c.height=128;
  var g=c.getContext('2d');
  g.fillStyle=col; g.font='700 92px Georgia,"Times New Roman",serif';
  g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,64,70);
  var t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=aniso;
  return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});
}
function buildLabels(){
  labelGrp=new T.Group(); labelItems=[];
  var LC='#8a5a38', DC='#ead6b0', i, geo=new T.PlaneGeometry(0.3,0.3);
  for(i=0;i<8;i++){
    [['r',String(8-i),i],['f','abcdefgh'[i],i]].forEach(function(d){
      var mL=charMat(d[1],LC), mD=charMat(d[1],DC);
      var m=new T.Mesh(geo,mL); m.rotation.order='YXZ'; m.rotation.x=-Math.PI/2; m.position.y=0.006;
      labelGrp.add(m);
      labelItems.push({m:m,kind:d[0],i:d[2],mL:mL,mD:mD});
    });
  }
  scene.add(labelGrp);
}
/* Ruutujen sisään piirretyt koordinaatit: rivinumerot näytön vasemmassa sarakkeessa (ruudun vasen yläkulma),
   tiedostokirjaimet näytön alimmalla rivillä (ruudun oikea alakulma). Kääntyvät laudan mukana. */
function updateLabels(az){
  if(!labelGrp) return;
  var c=Math.cos(az), sn=Math.sin(az), flip=c<0;
  var rx=c, rz=-sn, dx=sn, dz=c;           // näytön oikea / alas maailman koordinaateissa
  labelItems.forEach(function(it){
    var fi, ri, cx, cz, ox, oy;
    if(it.kind==='r'){ fi=flip?7:0; ri=it.i; ox=-0.33; oy=-0.29; }
    else { fi=it.i; ri=flip?0:7; ox=0.33; oy=0.29; }
    cx=-3.5+fi; cz=-3.5+ri;
    it.m.position.set(cx+ox*rx+oy*dx,0.006,cz+ox*rz+oy*dz);
    it.m.rotation.y=az;
    it.m.material=((fi+ri)%2===0)?it.mL:it.mD;
  });
}
function buildScene(){
  makeMaterials(); buildParts();
  try{ makeEnv(); }catch(e){}
  var table=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:0.32}));
  table.rotation.x=-Math.PI/2; table.position.y=-0.201; table.receiveShadow=true; scene.add(table);
  var slab=new T.Mesh(new T.BoxGeometry(8,0.2,8),[M.side,M.side,M.board,M.side,M.side,M.side]);
  slab.position.y=-0.1; slab.receiveShadow=true; slab.castShadow=true; scene.add(slab);
  var o=4.62, n=3.98;
  scene.add(frameStrip([[-o,o],[o,o],[n,n],[-n,n]],M.frameL));
  scene.add(frameStrip([[-o,-o],[-n,-n],[n,-n],[o,-o]],M.frameL));
  scene.add(frameStrip([[-o,o],[-n,n],[-n,-n],[-o,-o]],M.frameS));
  scene.add(frameStrip([[o,o],[o,-o],[n,-n],[n,n]],M.frameS));
  buildLabels();
  var key=new T.DirectionalLight(0xfff0dc,2.1);
  key.position.set(-7,14,8); key.castShadow=true;
  var ss=renderer.capabilities.maxTextureSize>=4096?2048:1024;
  key.shadow.mapSize.set(ss,ss);
  var sc=key.shadow.camera; sc.left=-8; sc.right=8; sc.top=8; sc.bottom=-8; sc.near=1; sc.far=40;
  key.shadow.bias=-0.0004; key.shadow.normalBias=0.025;
  scene.add(key);
  var rim=new T.DirectionalLight(0xbcd0ff,0.45); rim.position.set(8,6,-9); scene.add(rim);
  scene.add(new T.HemisphereLight(0xffe8cc,0x3a2415,0.45));
  scene.add(pieceLayer); scene.add(hl);
}

/* ---------- Kamera ---------- */
function applyCam(){
  var hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect);
  /* tl 0: kamera pelaajan puolella, tl 1: kamera ylitse laudan toisella puolella (kuva pysyy samaan suuntaan) */
  var tl=view.tl, e2=1.0, ph=view.el*(1-tl)+(Math.PI-e2)*tl;
  var ec=Math.min(ph,Math.PI-ph);
  var ext=(window.innerWidth>700)?4.95:4; /* puhelimessa ruudut reunasta reunaan, tietokoneella koko kehys mahtuu */
  var D=(ext/Math.tan(hf)+ext*Math.cos(ec)-0.3*Math.sin(ec))*view.zoom*0.997;
  var h=D*Math.cos(ph), sa=Math.sin(view.az), ca=Math.cos(view.az);
  cam.position.set(h*sa,0.3+D*Math.sin(ph),h*ca);
  cam.up.set(-Math.sin(ph)*sa,Math.cos(ph),-Math.sin(ph)*ca);
  cam.lookAt(0,0.3,0);
  updateLabels(view.az);
}
function resize(){
  var w=host.clientWidth, h=host.clientHeight;
  if(!w||!h) return;
  renderer.setSize(w,h,false);
  cam.aspect=w/h; cam.updateProjectionMatrix();
  needs=true;
}

/* ---------- Korostukset laudalla ---------- */
function sqPos(i){ return {x:(i&7)-3.5,z:(i>>3)-3.5}; }
var gSq,gDot,gDotO,gRing,gRingO,checkTex;
function flat(g){ g.rotateX(-Math.PI/2); return g; }
function hlMat(color,op){
  return new T.MeshBasicMaterial({color:color,transparent:true,opacity:op,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
}
var hm={};
function initHighlights(){
  gSq=flat(new T.PlaneGeometry(1,1)); gDot=flat(new T.CircleGeometry(0.15,32)); gDotO=flat(new T.CircleGeometry(0.2,32));
  gRing=flat(new T.RingGeometry(0.36,0.45,48)); gRingO=flat(new T.RingGeometry(0.45,0.5,48));
  hm.thr=hlMat(0xe0201a,0.55);
  hm.last=hlMat(0xffc83d,0.42); hm.sel=hlMat(0xffd24d,0.75);
  hm.dot=hlMat(0xffe6a0,0.95); hm.dotO=hlMat(0x1a0f06,0.4);
  var c=document.createElement('canvas'); c.width=c.height=128;
  var g=c.getContext('2d'), gr=g.createRadialGradient(64,64,4,64,64,62);
  gr.addColorStop(0,'rgba(235,40,30,0.95)'); gr.addColorStop(0.55,'rgba(220,40,30,0.55)'); gr.addColorStop(1,'rgba(220,40,30,0)');
  g.fillStyle=gr; g.fillRect(0,0,128,128);
  checkTex=new T.CanvasTexture(c);
  hm.chk=new T.MeshBasicMaterial({map:checkTex,transparent:true,depthWrite:false,toneMapped:false});
}
function addAt(geo,mat,i,y,order){
  var m=new T.Mesh(geo,mat), p=sqPos(i);
  m.position.set(p.x,y,p.z); m.renderOrder=order||2; hl.add(m);
}

/* Uhatut nappulat: vastustaja voi lyödä, ja nappula on puolustamaton tai uhkaaja on arvoltaan pienempi */
var TVAL={P:1,N:3,B:3,R:5,Q:9,K:100};
function minAttacker(b,sq,by){
  var r=sq>>3,c=sq&7,i,rr,cc,q,best=999,pr=by==='w'?r+1:r-1;
  for(i=-1;i<=1;i+=2){ cc=c+i; if(pr>=0&&pr<8&&cc>=0&&cc<8&&b[pr*8+cc]===by+'P') best=Math.min(best,1); }
  for(i=0;i<8;i++){ rr=r+NKN[i][0]; cc=c+NKN[i][1]; if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===by+'N') best=Math.min(best,3); }
  for(i=0;i<8;i++){ rr=r+KGD[i][0]; cc=c+KGD[i][1]; if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===by+'K') best=Math.min(best,100); }
  for(i=0;i<4;i++){
    rr=r+BSD[i][0]; cc=c+BSD[i][1];
    while(rr>=0&&rr<8&&cc>=0&&cc<8){ q=b[rr*8+cc]; if(q){ if(q===by+'B') best=Math.min(best,3); else if(q===by+'Q') best=Math.min(best,9); break; } rr+=BSD[i][0]; cc+=BSD[i][1]; }
    rr=r+RKD[i][0]; cc=c+RKD[i][1];
    while(rr>=0&&rr<8&&cc>=0&&cc<8){ q=b[rr*8+cc]; if(q){ if(q===by+'R') best=Math.min(best,5); else if(q===by+'Q') best=Math.min(best,9); break; } rr+=RKD[i][0]; cc+=RKD[i][1]; }
  }
  return best;
}
function threatenedSquares(s){
  var out=[], b=s.board, me=s.turn, op=me==='w'?'b':'w';
  for(var i=0;i<64;i++){
    var p=b[i]; if(!p||p[0]!==me) continue;
    if(p[1]==='K'){ if(inCheck(s)) out.push(i); continue; }
    var a=minAttacker(b,i,op); if(a===999) continue;
    if(!attacked(b,i,me)||a<TVAL[p[1]]) out.push(i);
  }
  return out;
}
var thrOn=false, thrList=[];
function updateHighlights(){
  while(hl.children.length) hl.remove(hl.children[0]);
  var s=cur(), last=G.lasts.length?G.lasts[G.lasts.length-1]:null;
  if(last){ addAt(gSq,hm.last,last.from,0.006); addAt(gSq,hm.last,last.to,0.006); }
  thrOn=false; thrList=[];
  if(!result&&!(G.mode==='ai'&&s.turn!==G.human)){ var th=threatenedSquares(s); thrList=th; thrOn=th.length>0; th.forEach(function(q){ addAt(gSq,hm.thr,q,0.0065,2); }); }
  if(inCheck(s)){ var k=s.board.indexOf(s.turn+'K'); if(k>=0) addAt(gSq,hm.chk,k,0.007,3); }
  if(sel>=0) addAt(gSq,hm.sel,sel,0.008,3);
  targets.forEach(function(m){
    var cap=m.cap||s.board[m.to];
    if(cap){ addAt(gRingO,hm.dotO,m.to,0.009,4); addAt(gRing,hm.dot,m.to,0.01,5); }
    else { addAt(gDotO,hm.dotO,m.to,0.009,4); addAt(gDot,hm.dot,m.to,0.01,5); }
  });
  needs=true; render2D();
}

/* ---------- Kuvakkeet (3D-nappuloista) ---------- */
var icons={}, iconMeta={};
var ICON_CODES=[];
['w','b'].forEach(function(c){ 'KQRBNP'.split('').forEach(function(t){ ICON_CODES.push(c+t); }); });

function iconScene(r,sc){
  var S=256, ic=new T.PerspectiveCamera(22,1,0.1,50);
  ICON_CODES.forEach(function(code){
    var ty=code[1], g=makePiece(code);
    g.rotation.y=ty==='N'?0:0.5;
    if(ty==='N') g.children[0].rotation.y+=0.3;
    sc.add(g);
    var box=new T.Box3().setFromObject(g), size=new T.Vector3(), ctr=new T.Vector3();
    box.getSize(size); box.getCenter(ctr);
    var D=Math.max(size.y,size.x*1.15)/(2*Math.tan(11*Math.PI/180))*1.1+0.5;
    ic.position.set(0,ctr.y+D*0.2,D); ic.lookAt(0,ctr.y,0);
    r.render(sc,ic);
    iconMeta[code]={F:2*D*Math.tan(11*Math.PI/180),h:size.y};   /* kehyksen ja nappulan oikea korkeus (mittasuhteita varten) */
    icons[code]=r.domElement.toDataURL('image/png');
    sc.remove(g);
  });
}
function makeIconsMain(){
  var pr=renderer.getPixelRatio(), ok=false;
  try{
    renderer.setPixelRatio(1); renderer.setSize(256,256,false);
    renderer.setClearColor(0x000000,0);
    var sc=new T.Scene();
    if(scene.environment) sc.environment=scene.environment;
    sc.add(new T.HemisphereLight(0xfff4e0,0x5a3a22,0.55));
    var key=new T.DirectionalLight(0xfff0dc,1.5); key.position.set(-3,5,5); sc.add(key);
    var rim=new T.DirectionalLight(0xcfdcff,0.5); rim.position.set(4,2,-4); sc.add(rim);
    iconScene(renderer,sc);
    ok=true;
  }finally{
    renderer.setPixelRatio(pr);
    resize();
  }
  return ok;
}
function makeIconsFallback(){
  var r;
  try{
    r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
    r.setPixelRatio(1); r.setSize(256,256,false); r.setClearColor(0x000000,0);
    r.outputEncoding=T.sRGBEncoding; r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.15;
    var sc=new T.Scene();
    sc.add(new T.HemisphereLight(0xfff4e0,0x4a3020,1.0));
    var d=new T.DirectionalLight(0xffffff,1.6); d.position.set(-2,4,5); sc.add(d);
    sc.add(new T.AmbientLight(0xffffff,0.3));
    iconScene(r,sc);
  }catch(e){}
  if(r){ try{ r.dispose(); r.forceContextLoss(); }catch(e2){} }
}
function makeIcons(){
  var ok=false;
  try{ ok=makeIconsMain(); }catch(e){ ok=false; }
  if(!ok||!icons.wK) makeIconsFallback();
  needs=true;
}
function iconImg(code,cls){
  return icons[code]?'<i class="pic '+cls+' ic-'+code+'"></i>':'';
}
/* Kuvake oikeassa mittakaavassa: kuningas täyttää ruudun, muut ovat todellisen korkeutensa mukaisia ja seisovat samalla pohjaviivalla */
function iconTrue(code){
  if(dim2&&ready2) return '<span class="pstage"><i class="pic p2d k2-'+code+'"></i></span>';   /* 2D-tilassa litteät nappulat, kuten laudalla */
  var m=iconMeta[code], k=iconMeta[code[0]+'K'];
  if(!icons[code]||!m||!k) return iconImg(code,'');
  var sc=m.F/k.F*1.45, b=(m.F-m.h)/2/m.F;
  return '<span class="pstage"><i class="pic ic-'+code+'" style="--s:'+sc.toFixed(4)+';--b:'+b.toFixed(4)+'"></i></span>';
}
