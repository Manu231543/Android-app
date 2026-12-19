(function(){
'use strict';
var T=window.THREE;
var KEY='shakki-v1';
var NAMES={K:'kuningas',Q:'kuningatar',R:'torni',B:'lähetti',N:'ratsu',P:'sotilas'};
var VAL={P:1,N:3,B:3,R:5,Q:9};
var $=function(id){return document.getElementById(id);};
var host=$('gl');
function fail(msg){ host.innerHTML='<p class="glerr">'+msg+'</p>'; }
if(!T){ fail('3D-kirjastoa ei voitu ladata. Tarkista verkkoyhteys ja lataa sivu uudelleen.'); return; }

var renderer;
try{ renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}); }
catch(err){ fail('Tämä laite tai selain ei tue 3D-grafiikkaa (WebGL).'); return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
host.appendChild(renderer.domElement);
var cv=renderer.domElement;
cv.setAttribute('aria-label','Shakkilauta. Napauta nappulaa ja sitten ruutua, johon haluat siirtää.');
var aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());

/* ---------- Puun tekstuurit (piirretään canvasille) ---------- */
function rnd(seed){
  return function(){
    seed|=0; seed=seed+0x6D2B79F5|0;
    var t=Math.imul(seed^seed>>>15,1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return((t^t>>>14)>>>0)/4294967296;
  };
}
function rgba(c,a){ return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'; }

function woodCanvas(w,h,o){
  var c=document.createElement('canvas'); c.width=w; c.height=h;
  var g=c.getContext('2d'), R=rnd(o.seed), i,k,y;
  g.fillStyle=rgba(o.base,1); g.fillRect(0,0,w,h);
  for(i=0;i<o.bands;i++){
    var bw=w*(0.03+R()*0.08), bx=R()*w, col=R()<0.5?o.light:o.dark, a=(0.25+R()*0.75)*o.bandAmp;
    for(k=-1;k<=1;k++){
      var x0=bx+k*w-bw/2, gr=g.createLinearGradient(x0,0,x0+bw,0);
      gr.addColorStop(0,rgba(col,0)); gr.addColorStop(0.5,rgba(col,a)); gr.addColorStop(1,rgba(col,0));
      g.fillStyle=gr; g.fillRect(x0,0,bw,h);
    }
  }
  for(i=0;i<o.lines;i++){
    var xl=R()*w, lw=0.5+R()*o.lineW, la=0.06+R()*o.lineA, vc=o.veins[(R()*o.veins.length)|0];
    var amp=0.8+R()*o.wobble, fr=(2*Math.PI*(1+Math.floor(R()*3)))/h, ph=R()*6.283, fr2=fr*(2+Math.floor(R()*3));
    for(k=-1;k<=1;k++){
      g.beginPath();
      for(y=0;y<=h;y+=6){
        var xx=xl+k*w+Math.sin(y*fr+ph)*amp+Math.sin(y*fr2+ph*1.7)*amp*0.35;
        if(y===0) g.moveTo(xx,y); else g.lineTo(xx,y);
      }
      g.strokeStyle=rgba(vc,la); g.lineWidth=lw; g.stroke();
    }
  }
  g.fillStyle=rgba(o.dark,0.28);
  for(i=0;i<o.pores;i++) g.fillRect(R()*w,R()*h,1,1+R()*5);
  return c;
}
function tex(c,rep){
  var t=new T.CanvasTexture(c);
  t.encoding=T.sRGBEncoding; t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=aniso;
  if(rep) t.repeat.set(rep[0],rep[1]);
  return t;
}
function boardCanvas(){
  var S=256, N=S*8, c=document.createElement('canvas'); c.width=c.height=N;
  var g=c.getContext('2d'), R=rnd(77), r,col,i;
  var maple=woodCanvas(1024,1024,{seed:11,base:[222,192,138],light:[240,218,168],dark:[196,160,104],veins:[[168,126,72],[190,150,92],[150,108,58]],bands:34,bandAmp:0.35,lines:230,lineW:1.1,lineA:0.18,wobble:3,pores:900});
  var walnut=woodCanvas(1024,1024,{seed:23,base:[92,58,38],light:[128,84,56],dark:[52,30,18],veins:[[34,18,10],[70,42,26],[118,76,48]],bands:34,bandAmp:0.5,lines:230,lineW:1.3,lineA:0.3,wobble:4,pores:900});
  for(r=0;r<8;r++){
    for(col=0;col<8;col++){
      var src=((r+col)&1)?walnut:maple, sz=300, sx=R()*(1024-sz), sy=R()*(1024-sz);
      g.drawImage(src,sx,sy,sz,sz,col*S,r*S,S,S);
      g.fillStyle=R()<0.5?'rgba(255,230,180,'+(R()*0.06)+')':'rgba(0,0,0,'+(R()*0.07)+')';
      g.fillRect(col*S,r*S,S,S);
    }
  }
  g.strokeStyle='rgba(25,12,4,0.28)'; g.lineWidth=2;
  for(i=0;i<=8;i++){
    g.beginPath(); g.moveTo(i*S,0); g.lineTo(i*S,N); g.stroke();
    g.beginPath(); g.moveTo(0,i*S); g.lineTo(N,i*S); g.stroke();
  }
  return c;
}

/* ---------- Materiaalit ---------- */
var M={};
function makeMaterials(){
  var ivory=woodCanvas(512,512,{seed:41,base:[196,146,74],light:[222,176,104],dark:[160,108,50],veins:[[140,92,40],[176,126,62],[120,78,32]],bands:22,bandAmp:0.38,lines:150,lineW:1.0,lineA:0.24,wobble:2.5,pores:300});
  var ebony=woodCanvas(512,512,{seed:43,base:[40,25,19],light:[78,48,34],dark:[14,8,5],veins:[[12,7,4],[62,38,26],[88,54,36]],bands:20,bandAmp:0.45,lines:140,lineW:0.9,lineA:0.25,wobble:2.5,pores:300});
  M.w=new T.MeshPhysicalMaterial({map:tex(ivory),roughness:0.42,clearcoat:0.6,clearcoatRoughness:0.16,envMapIntensity:0.9});
  M.b=new T.MeshPhysicalMaterial({map:tex(ebony),roughness:0.3,clearcoat:0.9,clearcoatRoughness:0.1,envMapIntensity:1.1});
  M.brass=new T.MeshStandardMaterial({color:0xc9a24a,metalness:1,roughness:0.28,envMapIntensity:1.2});
  M.eye=new T.MeshStandardMaterial({color:0x050505,roughness:0.15,metalness:0});
  M.board=new T.MeshPhysicalMaterial({map:tex(boardCanvas()),roughness:0.5,clearcoat:0.35,clearcoatRoughness:0.25,envMapIntensity:0.55});
  var frame=woodCanvas(512,512,{seed:31,base:[72,40,27],light:[104,60,42],dark:[40,20,12],veins:[[28,12,6],[112,66,44],[60,32,20]],bands:24,bandAmp:0.5,lines:170,lineW:1.2,lineA:0.28,wobble:3,pores:500});
  var frameS=tex(frame,[0.33,0.33]);
  var frameL=tex(frame,[0.33,0.33]); frameL.center.set(0.5,0.5); frameL.rotation=Math.PI/2;
  M.frameS=new T.MeshPhysicalMaterial({map:frameS,roughness:0.42,clearcoat:0.5,clearcoatRoughness:0.2,envMapIntensity:0.7});
  M.frameL=new T.MeshPhysicalMaterial({map:frameL,roughness:0.42,clearcoat:0.5,clearcoatRoughness:0.2,envMapIntensity:0.7});
  M.side=new T.MeshStandardMaterial({map:frameS,roughness:0.6});
  var table=woodCanvas(1024,1024,{seed:5,base:[58,36,22],light:[80,52,32],dark:[34,20,12],veins:[[26,14,8],[90,60,38]],bands:30,bandAmp:0.5,lines:260,lineW:1.6,lineA:0.3,wobble:6,pores:1200});
  M.table=new T.MeshStandardMaterial({map:tex(table,[10,10]),roughness:0.62,envMapIntensity:0.4});
}
