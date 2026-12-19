/* Litteät 2D-nappulat (SVG), yksi sama tyyli kaikille */
var FLAT={
  base:'M20 94h60a3 3 0 0 0 3-3v-4a5 5 0 0 0-5-5H22a5 5 0 0 0-5 5v4a3 3 0 0 0 3 3z',
  P:'<circle cx="50" cy="23" r="12.5"/><path d="M37 38h26a4 4 0 0 1 0 8H37a4 4 0 0 1 0-8z"/><path d="M42 46c0 11-2 20-9 29h34c-7-9-9-18-9-29z"/><path d="M27 75h46a3.5 3.5 0 0 1 0 7H27a3.5 3.5 0 0 1 0-7z"/>',
  R:'<path d="M27 13h11v8h5v-8h14v8h5v-8h11v24H27z"/><path d="M32 37h36l-3 9H35z"/><path d="M36 46h28l5 29H31z"/><path d="M25 75h50v7H25z"/>',
  B:'<circle cx="50" cy="12" r="5"/><path d="M50 16c14 8 18 22 13 31-2 3-24 3-26 0-5-9-1-23 13-31z"/><path d="M34 47h32v7H34z"/><path d="M42 54h16c0 11 9 18 12 27H30c3-9 12-16 12-27z"/>',
  N:'<path d="M29 76c0-13 3-22 9-30-6 1-12 4-16 9-3-1-5-4-4-8 2-5 8-10 14-16l1-12 8 7c3-2 6-3 9-3l6-6 1 11c13 6 20 21 18 42-1 5-2 9-2 6z"/><path d="M27 76h48a3 3 0 0 1 3 3v3H24v-3a3 3 0 0 1 3-3z"/>',
  Q:'<circle cx="25" cy="21" r="5"/><circle cx="37" cy="12" r="5"/><circle cx="50" cy="9" r="5"/><circle cx="63" cy="12" r="5"/><circle cx="75" cy="21" r="5"/><path d="M26 24l8 24h32l8-24-12 12-6-18-6 18-6-18-6 18z"/><path d="M33 48h34v7H33z"/><path d="M40 55h20c0 11 11 18 14 26H26c3-8 14-15 14-26z"/>',
  K:'<path d="M46 3h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/><path d="M50 27c15 0 27 6 24 20-1 4-12 5-24 5s-23-1-24-5c-3-14 9-20 24-20z"/><path d="M33 52h34v7H33z"/><path d="M40 59h20c0 11 11 17 14 22H26c3-5 14-11 14-22z"/>'
};
var MONO={
  P:{s:'<circle cx="50" cy="26" r="12.5"/><path d="M37 41h26a3.5 3.5 0 0 1 0 7H37a3.5 3.5 0 0 1 0-7z"/><path d="M37 48c4 10 5 18-7 26h40c-12-8-11-16-7-26z"/><path d="M26 74h48a2 2 0 0 1 2 2v3H24v-3a2 2 0 0 1 2-2z"/><path d="M21 82h58a3 3 0 0 1 3 3v3a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2v-3a3 3 0 0 1 3-3z"/>',d:'<path d="M42 20a8 8 0 0 0-6 8" fill="none"/><path d="M28 88h44"/><path d="M41 60c-2 4-4 8-6 12"/>'},
  N:{s:'<path d="M27 79C27 72 30 66 36 61L39 56C33 59 27 60 22 58C17 57 14 53 17 49C19 45 24 39 29 31L33 22L35 8L44 17C53 12 63 16 70 26C78 37 80 52 77 63C76 69 75 74 75 79Z"/><path d="M26 79h50a2.5 2.5 0 0 1 2.5 2.5V84H23.5v-2.5A2.5 2.5 0 0 1 26 79z"/><path d="M21 84h58a3 3 0 0 1 3 3v2a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2v-2a3 3 0 0 1 3-3z"/>',
    m:'<path d="M47 19C55 16 63 19 68 27C74 36 75 49 73.5 59C71 50 66 41 58 34C53 30 49 26 47 19Z"/><path d="M36 13L37 20L32 25Z"/><path d="M22 53C27 55 33 54 38 51L37 56C32 58 27 58 22 56Z"/>',
    d:'<path d="M28 90h46"/><path d="M52 19C61 23 67 33 67 47C67 54 66 59 64 64"/><path d="M46 25C54 30 58 39 58 49C58 55 57 60 55 64"/><path d="M41 31C47 36 49 44 46 52"/><path d="M33 22C37 26 41 28 45 28"/><path d="M19 55c4 2 9 2 13 0"/><path d="M17.5 49.5c1.5 1 3 1 4.5 0"/><circle cx="34" cy="37" r="3.4" class="dot"/><path d="M37 33c2 1 4 3 4 6" stroke-width="1.8"/>'}
};
(function(){ var det={R:'<path d="M30 41h40M34 49h32"/>',B:'<path d="M44 22l12 12"/><path d="M36 51h28"/>',Q:'<path d="M33 51h34"/><path d="M30 28l5 14M70 28l-5 14"/>',K:'<path d="M50 30v14M44 37h12"/><path d="M33 55h34"/>'};
  'RBQK'.split('').forEach(function(t){ MONO[t]={s:FLAT[t]+'<path d="'+FLAT.base+'"/>', d:det[t]+'<path d="M28 88h44"/>'}; }); })();
function flatSVG(code){
  var c=code[0], t=code[1], w=c==='w';
  var f1=w?'#fbeccb':'#6b4b36', f2=w?'#d8b47a':'#2a190e', st=w?'#4e3018':'#0d0703', hi=w?'rgba(255,255,255,.55)':'rgba(255,225,190,.28)';
  if(MONO[t]){ var M=MONO[t], fg=w?'#fff':'#111', ln=w?'#111':'#fff';
    var dt=M.d.replace('class="dot"','fill="'+ln+'" stroke="none"');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="'+fg+'" stroke="#111" stroke-width="3.4" stroke-linejoin="round">'+M.s+'</g>'+(M.m?'<g fill="'+(w?'#d3d3d3':'#3b3b3b')+'" stroke="none">'+M.m+'</g>':'')+'<g fill="none" stroke="'+ln+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+dt+'</g></svg>'; }
  var id='g'+code;
  var shapes=FLAT[t]+'<path d="'+FLAT.base+'"/>';
  var slit=t==='B'?'<path d="M44 22l12 12" fill="none" stroke="'+st+'" stroke-width="2.6" stroke-linecap="round"/>':'';
  var dk=w?'#4e3018':'#0d0703', ln=w?'rgba(78,48,24,.75)':'rgba(255,225,190,.55)';
  var eye='';
  if(t==='N') eye='<path d="M57 27c4 6 5 15 2 24M65 31c4 7 5 16 2 25M72 40c2 6 3 14 0 21M38 47c5-1 10-5 12-11" fill="none" stroke="'+ln+'" stroke-width="2.2" stroke-linecap="round"/><path d="M24 52c4 2 8 2 12 0" fill="none" stroke="'+dk+'" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="50" r="1.6" fill="'+dk+'" stroke="none"/><path d="M44 30l5 4" fill="none" stroke="'+dk+'" stroke-width="3" stroke-linecap="round"/><circle cx="47" cy="29" r="2.6" fill="'+(w?'#2a170a':'#f3dfbc')+'" stroke="none"/>';
  if(t==='P') eye='<circle cx="45" cy="19" r="4" fill="rgba(255,255,255,'+(w?'.55':'.22')+')" stroke="none"/><path d="M45 52c0 8-2 14-6 20" fill="none" stroke="'+hi+'" stroke-width="3" stroke-linecap="round"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="'+f1+'"/><stop offset=".55" stop-color="'+f1+'"/><stop offset="1" stop-color="'+f2+'"/></linearGradient></defs>'+
    (w?'':'<g fill="none" stroke="rgba(255,236,205,.8)" stroke-width="5.6" stroke-linejoin="round">'+shapes+'</g>')+
    '<g fill="url(#'+id+')" stroke="'+st+'" stroke-width="2.4" stroke-linejoin="round">'+shapes+'</g>'+
    '<g fill="none" stroke="'+hi+'" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M36 84h20"/>'+''+'</g>'+eye+slit+'</svg>';
}


/* ---------- 2D-näkymä: sama puu, samat nappulat kuin 3D:ssä, kuvattu suoraan edestä ---------- */
var dim2=false;
try{ dim2=localStorage.getItem('shakki-dim')==='2'; }catch(e){}
var b2d=$('b2d'), d2b=$('dim2b'), d3b=$('dim3b'), wrap2=document.querySelector('.boardwrap');
var GLY={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟'};
var ready2=false, slide2=false;
function makeIcons2(){
  if(ready2) return;
  var css='';
  ['w','b'].forEach(function(c){ 'KQRBNP'.split('').forEach(function(t){
    var code=c+t;
    css+='.b2d .k-'+code+',.k2-'+code+'{background-image:url("data:image/svg+xml;utf8,'+encodeURIComponent(flatSVG(code))+'")}';
  }); });
  var st=document.getElementById('ic2css'); if(!st){ st=document.createElement('style'); st.id='ic2css'; document.head.appendChild(st); }
  st.textContent=css; ready2=true;
}
function texURL(m,q){ try{ return m.map.image.toDataURL('image/jpeg',q||0.9); }catch(e){ return ''; } }
function build2D(){
  var bg=texURL(M.board,0.92), fr=texURL(M.frameL,0.88), h='';
  if(fr) b2d.style.backgroundImage='url("'+fr+'")';
  for(var i=0;i<64;i++) h+='<button type="button" class="q" data-i="'+i+'" tabindex="-1"></button>';
  b2d.innerHTML='<div class="inner"><div class="bgl"'+(bg?' style="background-image:url(\''+bg+'\')"':'')+'></div><div class="cells">'+h+'</div></div>';
  b2d._cells=b2d.querySelector('.cells'); b2d._bgl=b2d.querySelector('.bgl');
}
/* 2D-näkymän tähtipöly: kultaiset kipinät ja pölypilvi lyödyn nappulan ruudulla, noin 2 s */
function dust2D(sq){
  try{
    if(!b2d||!b2d._cells) return;
    var fl=G.flipped, r=sq>>3, c=sq&7, vr=fl?7-r:r, vc=fl?7-c:c;
    var inner=b2d.querySelector('.inner'); if(!inner) return;
    var cw=inner.getBoundingClientRect().width/8;
    var d=document.createElement('div'); d.className='dust2';
    d.style.cssText='left:'+(vc*12.5)+'%;top:'+(vr*12.5)+'%;width:12.5%;height:12.5%;font-size:'+cw+'px';
    var h='<b></b><b class="b2"></b>';
    for(var k=0;k<26;k++){
      var s=0.16+Math.random()*0.22, x=(Math.random()-0.5)*1.5, y=-(0.35+Math.random()*1.15), dl=Math.random()*0.55, t=0.9+Math.random()*0.9;
      h+='<i style="--s:'+s.toFixed(2)+'em;--x:'+x.toFixed(2)+'em;--y:'+y.toFixed(2)+'em;--d:'+dl.toFixed(2)+'s;--t:'+t.toFixed(2)+'s"></i>';
    }
    d.innerHTML=h; inner.appendChild(d);
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); },2200);
  }catch(e){}
}
function render2D(){
  if(!dim2||!b2d) return;
  if(!b2d._cells) build2D();
  var s=cur(), bd=s.board, fl=G.flipped, last=G.lasts.length?G.lasts[G.lasts.length-1]:null;
  b2d._bgl.classList.toggle('rot',!!fl);
  b2d.classList.toggle('turnP',false); /* kahden pelaajan tilassa nappulat kääntyvät vastapuolelle */
  var kChk=inCheck(s)?bd.indexOf(s.turn+'K'):-1;
  var tgt={}; targets.forEach(function(m){ tgt[m.to]=(m.cap||bd[m.to])?2:1; });
  var thr={}; thrList.forEach(function(q){ thr[q]=1; });
  var qs=b2d._cells.children, doSlide=slide2&&last; slide2=false;
  for(var vr=0;vr<8;vr++) for(var vc=0;vc<8;vc++){
    var r=fl?7-vr:vr, c=fl?7-vc:vc, i=r*8+c, el=qs[vr*8+vc], p=bd[i];
    var cls='q '+(((r+c)&1)?'d':'l');
    if(last&&(last.from===i||last.to===i)) cls+=' last';
    if(i===sel) cls+=' sel';
    if(thr[i]) cls+=' thr';
    if(i===kChk) cls+=' chk';
    if(tgt[i]) cls+=tgt[i]===2?' tcap':' tdot';
    var sl=doSlide&&last.to===i&&p;
    var key=cls+'|'+(p||'')+'|'+vr+vc+(fl?'f':'')+(ready2?'r':'');
    if(!sl&&el._k===key) continue;
    el._k=key; el.className=cls+(p?' hp':'');
    var inner='';
    if(vc===0) inner+='<b class="rk">'+(8-r)+'</b>';
    if(vr===7) inner+='<b class="fl">'+'abcdefgh'[c]+'</b>';
    if(p){
      if(ready2){
        var st='';
        if(sl){
          var fr=last.from, fvr=fl?7-(fr>>3):(fr>>3), fvc=fl?7-(fr&7):(fr&7);
          st=' style="--dx:'+((fvc-vc)*100)+'%;--dy:'+((fvr-vr)*100)+'%"';
        }
        inner+='<i class="p2 k-'+p+(sl?' slide':'')+'"'+st+'></i>';
      } else inner+='<span class="gl2 '+(p[0]==='w'?'gw':'gb')+'">'+GLY[p[1]]+'</span>';
    }
    el.innerHTML=inner;
    el.setAttribute('aria-label',(p?p+' ':'')+'abcdefgh'[c]+(8-r));
  }
}
if(b2d) b2d.addEventListener('click',function(e){
  var q=e.target.closest('.q'); if(!q) return;
  var vi=+q.dataset.i;
  onSquare(G.flipped?63-vi:vi); /* käännetyssä laudassa näytön paikka -> oikea ruutu */
});
function applyTable(){
  
  document.body.classList.add('table');
}
function applyDim(){
  applyTable();
  if(wrap2) wrap2.classList.toggle('is2d',dim2);
  document.body.classList.toggle('d2',dim2);
  if(b2d) b2d.hidden=!dim2;
  if(d2b&&d3b){
    d2b.setAttribute('aria-pressed',dim2?'true':'false');
    d3b.setAttribute('aria-pressed',dim2?'false':'true');
  }
  if(dim2){
    if(typeof finishAnim==='function') finishAnim();
    try{ if(!ready2) makeIcons2(); }catch(e){}
    if(b2d&&b2d._cells){ var ks=b2d._cells.children; for(var i=0;i<64;i++) ks[i]._k=''; }
    render2D();
  } else { needs=true; try{ resize(); }catch(e){} rebuildPieces(); }
}
function setDim(v){
  if(dim2===v) return;
  dim2=v;
  try{ localStorage.setItem('shakki-dim',dim2?'2':'3'); }catch(e){}
  applyDim();
}
if(d2b) d2b.addEventListener('click',function(){ setDim(true); });
if(d3b) d3b.addEventListener('click',function(){ setDim(false); });
