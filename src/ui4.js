
/* ---------- Pelin tila ---------- */
var G=null, legalNow=[], result=null, sel=-1, targets=[], pending=null, confirmT=null;
var needs=true, pieceMap={}, anim=null, pop=null;

function cur(){ return G.stack[G.stack.length-1]; }
function freshGame(o){
  o=o||{};
  return {stack:[initState()],moves:[],lasts:[],flipped:false,mode:o.mode||'ai',level:o.level||2,human:o.human||'w',spin:o.spin!=null?!!o.spin:true};
}
function spins(){ return G.mode==='two'; }   // 3D-lauta kallistuu vuoron mukana vain kaksinpelissä   // lauta kallistuu vuoron mukana vain kaksinpelissä
function orient(){ return G.mode==='ai'&&G.human==='b'; }   // mustat alhaalla vain jos ihminen pelaa mustilla
function topTurn(){ return spins()&&cur().turn===(orient()?'w':'b'); }   // ylempi pelaaja on vuorossa -> lauta kallistuu hänen puolelleen
function syncView(){ G.flipped=orient(); setView(); }
/* Vuoron vaihtuessa lauta kallistuu pois päin ja palaa toisen pelaajan näkökulmasta (ei pyörähdystä) */
var tiltT=null;
function clearTilt(){ if(tiltT){ clearTimeout(tiltT); tiltT=null; } }
function jumpView(){
  clearTilt(); G.flipped=orient(); setView();
  view.az=viewT.az; view.el=viewT.el; view.zoom=viewT.zoom; view.tl=viewT.tl; needs=true;
}
/* Vuoron vaihtuessa lauta kallistuu toisen pelaajan puolelle (värit eivät vaihda paikkaa) */
function tiltFlip(delay){
  clearTilt();
  var want=topTurn()?1:0;
  if(want===viewT.tl) return;
  if(REDUCE){ jumpView(); return; }
  tiltT=setTimeout(function(){ tiltT=null; viewT.tl=want; needs=true; },delay);
}
function isAITurn(){ return G.mode==='ai'&&!result&&cur().turn!==G.human; }
function validGame(d){
  return d && Array.isArray(d.stack) && d.stack.length && d.stack[0].board && d.stack[0].board.length===64 &&
    Array.isArray(d.moves) && Array.isArray(d.lasts) && d.moves.length===d.stack.length-1;
}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(G)); }catch(e){} }

function evaluate(){
  var s=cur();
  legalNow=legal(s);
  result=null;
  if(!legalNow.length){
    result=inCheck(s)?{type:'mate',winner:s.turn==='w'?'b':'w'}:{type:'draw',why:'Pattitilanne. Tasapeli.'};
  } else if(insufficient(s.board)){
    result={type:'draw',why:'Tasapeli: kummallakaan ei ole tarpeeksi nappuloita mattiin.'};
  } else if(s.half>=100){
    result={type:'draw',why:'Tasapeli: 50 siirron sääntö.'};
  } else {
    var k=posKey(s), n=0;
    for(var i=0;i<G.stack.length;i++) if(posKey(G.stack[i])===k) n++;
    if(n>=3) result={type:'draw',why:'Tasapeli: sama asema kolmannen kerran.'};
  }
}

/* ---------- Nappulat laudalla ---------- */
function rebuildPieces(){
  while(pieceLayer.children.length) pieceLayer.remove(pieceLayer.children[0]);
  pieceMap={};
  var s=cur();
  for(var i=0;i<64;i++){
    var p=s.board[i]; if(!p) continue;
    var g=makePiece(p), ps=sqPos(i);
    g.userData.sq=i; g.position.set(ps.x,0,ps.z);
    pieceLayer.add(g); pieceMap[i]=g;
  }
  needs=true;
}
function planAnim(s,m){
  var g=pieceMap[m.from]; if(!g) return null;
  var items=[{g:g,a:sqPos(m.from),b:sqPos(m.to),hop:g.userData.code[1]==='N'?0.55:0.3}], victim=null;
  var capSq=m.ep?(s.turn==='w'?m.to+8:m.to-8):m.to;
  if(s.board[m.to]||m.ep) victim=pieceMap[capSq]||null;
  if(m.castle){
    var kr=m.from>>3, rf=m.castle==='K'?kr*8+7:kr*8, rt=m.castle==='K'?kr*8+5:kr*8+3;
    if(pieceMap[rf]) items.push({g:pieceMap[rf],a:sqPos(rf),b:sqPos(rt),hop:0.2});
  }
  var plan={items:items,victim:victim,t0:performance.now(),dur:360,promo:m.promo?m.to:-1,hit:false};
  if(victim){
    var a0=sqPos(m.from), b0=sqPos(m.to), dx=b0.x-a0.x, dz=b0.z-a0.z, L=Math.hypot(dx,dz)||1;
    plan.dir={x:dx/L,z:dz/L};
    plan.side={x:-dz/L,z:dx/L}; plan.sv=(Math.random()*2-1)*0.9; plan.spin=(Math.random()<0.5?-1:1)*(0.6+Math.random());
    plan.vpos={x:victim.position.x,z:victim.position.z};
    items[0].hop=g.userData.code[1]==='N'?0.9:0.6;
    plan.dur=REDUCE?420:1000;
  }
  return plan;
}
function finishAnim(){
  if(!anim) return;
  var promoSq=anim.promo;
  anim=null; rebuildPieces();
  if(promoSq>=0&&pieceMap[promoSq]) pop={g:pieceMap[promoSq],t0:performance.now()};
}
function ease(t){ return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2; }

/* ---------- Käyttöliittymä (DOM) ---------- */
function stripHTML(color){
  var s=cur(), opp=color==='w'?'b':'w', start={Q:1,R:2,B:2,N:2,P:8}, cnt={}, pcs='', t, k;
  s.board.forEach(function(p){ if(p&&p[0]===opp) cnt[p[1]]=(cnt[p[1]]||0)+1; });
  for(var q=0;q<5;q++){
    t='QRBNP'[q];
    var miss=Math.max(0,start[t]-(cnt[t]||0));
    for(k=0;k<miss;k++) pcs+=iconImg(opp+t,'mini');
  }
  function mat(c){ return s.board.reduce(function(a,p){ return a+(p&&p[0]===c&&p[1]!=='K'?VAL[p[1]]:0); },0); }
  var adv=mat(color)-mat(opp);
  var nm=color==='w'?'Valkoinen':'Musta';
  if(G.mode==='ai') nm=(color===G.human?'Sinä':'Tietokone')+' · '+(color==='w'?'valkoinen':'musta');
  return '<span class="turn"></span><span class="nm">'+nm+'</span><span class="caps">'+pcs+'</span><span class="adv">'+(adv>0?'+'+adv:'')+'</span>';
}
function renderUI(){
  var s=cur(), flipped=G.flipped, chk=inCheck(s);
  var topC=flipped?'w':'b', botC=flipped?'b':'w';
  var sT=$('stripTop'), sB=$('stripBot');
  sT.innerHTML=stripHTML(topC); sB.innerHTML=stripHTML(botC);
  sT.className='strip'+(!result&&s.turn===topC?' active':'');
  sB.className='strip'+(!result&&s.turn===botC?' active':'');
  var st=$('status'), ai=G.mode==='ai', cls='status', txt;
  var nameOf=function(c){ return c==='w'?'Valkoinen':'Musta'; };
  if(result){
    cls+=' end';
    if(result.type==='mate') txt='Matti! '+(ai?(result.winner===G.human?'Sinä voitat.':'Tietokone voittaa.'):nameOf(result.winner)+' voittaa.');
    else txt=result.why;
  } else if(thinking){
    txt='Tietokone miettii…';
  } else if(chk){
    cls+=' chk';
    txt=ai?(s.turn===G.human?'Olet shakissa':'Tietokone on shakissa'):nameOf(s.turn)+' on shakissa';
  } else {
    txt=ai?(s.turn===G.human?'Sinun vuorosi':'Tietokoneen vuoro'):(s.turn==='w'?'Valkoisen':'Mustan')+' vuoro';
  }
  st.className=cls; st.textContent=txt;
  $('hint').textContent=(ai&&!spins())?'Kierrä lautaa vetämällä, zoomaa nipistämällä.':'Lauta kallistuu vuoron vaihtuessa. Voit kiertää sitä vetämällä ja zoomata nipistämällä.';
  $('undo').disabled=G.stack.length<((G.mode==='ai'&&G.human==='b')?3:2);
  var promo=$('promo');
  if(pending){
    var color=s.turn, ph='<p>Korota sotilas</p><div class="opts">';
    ['Q','R','B','N'].forEach(function(t){ ph+='<button type="button" data-p="'+t+'" aria-label="'+NAMES[t]+'">'+iconTrue(color+t)+'</button>'; });
    ph+='</div><button type="button" class="cancel" data-p="">Peruuta</button>';
    promo.className='promo '+(color==='w'?'pw':'pb'); promo.innerHTML=ph; promo.hidden=false;
  } else { promo.hidden=true; promo.innerHTML=''; }
}
function setView(){
  try{ stopCheck(); }catch(e){}
  viewT.az=G.flipped?Math.PI:0; viewT.el=EL0; viewT.zoom=1; viewT.tl=topTurn()?1:0; needs=true;
}
function refresh(plan){
  evaluate(); renderUI(); updateHighlights();
  if(plan&&!dim2){ anim=plan; } else { anim=null; rebuildPieces(); }
  if(plan&&dim2){ slide2=true; if(plan.victim&&plan.items&&plan.items[0]){ var tb=plan.items[0].b; dust2D(Math.round((tb.z+3.5)*8+(tb.x+3.5))); } }
  render2D();
  save();
}

/* ---------- Siirrot ja valinta ---------- */
function doMove(m){
  if(tiltT) jumpView();
  finishAnim();
  var s=cur(), text=san(s,m,legalNow), plan=planAnim(s,m), wasCap=!!(s.board[m.to]||m.ep), pcode=s.board[m.from];
  G.stack.push(apply(s,m)); G.moves.push(text); G.lasts.push({from:m.from,to:m.to});
  sel=-1; targets=[]; pending=null;
  refresh(plan);
  if(spins()) tiltFlip(plan?plan.dur+120:0);
  sndMove(m,wasCap,pcode,s.board[m.to]);
  maybeAI();
}
function onSquare(i){
  if(result||pending||anim||setupOpen||thinking||isAITurn()) return;
  var s=cur(), p=i>=0?s.board[i]:null;
  if(sel>=0&&i>=0){
    var ms=targets.filter(function(m){return m.to===i;});
    if(ms.length){
      if(ms[0].promo){ pending={from:sel,to:i,ms:ms}; renderUI(); needs=true; promoFanfare(); return; }
      doMove(ms[0]); return;
    }
  }
  if(sel>=0&&p&&p[0]===s.turn&&p[1]==='R'){
    /* linnoitus napauttamalla kuningasta ja sen jälkeen omaa tornia */
    var cm=targets.filter(function(m){ return m.castle&&((m.castle==='K'?(m.from|0)+3:(m.from|0)-4)===i); });
    if(cm.length){ doMove(cm[0]); return; }
  }
  if(p&&p[0]===s.turn){
    if(sel===i){ sel=-1; targets=[]; }
    else { sel=i; targets=legalNow.filter(function(m){return m.from===i;}); play('select'); }
  } else { sel=-1; targets=[]; }
  updateHighlights();
}

/* ---------- Osoitus ja kamera ---------- */
var ray=new T.Raycaster(), ndc=new T.Vector2(), plane=new T.Plane(new T.Vector3(0,1,0),0), hit=new T.Vector3();
function pick(e){
  var rc=cv.getBoundingClientRect();
  ndc.set(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1);
  ray.setFromCamera(ndc,cam);
  var hs=ray.intersectObjects(pieceLayer.children,true);
  if(hs.length){
    var o=hs[0].object;
    while(o&&o.userData.sq===undefined) o=o.parent;
    if(o) return o.userData.sq;
  }
  if(ray.ray.intersectPlane(plane,hit)){
    var c=Math.floor(hit.x+4), r=Math.floor(hit.z+4);
    if(c>=0&&c<8&&r>=0&&r<8) return r*8+c;
  }
  return -1;
}
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
var ptrs={}, gesture=null;
function ptrCount(){ return Object.keys(ptrs).length; }
cv.addEventListener('pointerdown',function(e){
  try{ cv.setPointerCapture(e.pointerId); }catch(err){}
  ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
  if(ptrCount()===1) gesture={moved:false,sx:e.clientX,sy:e.clientY};
  else if(gesture){
    gesture.moved=true;
    var k=Object.keys(ptrs), a=ptrs[k[0]], b=ptrs[k[1]];
    gesture.d0=Math.hypot(a.x-b.x,a.y-b.y); gesture.z0=viewT.zoom;
  }
});
cv.addEventListener('pointermove',function(e){
  var p=ptrs[e.pointerId]; if(!p||!gesture) return;
  var dx=e.clientX-p.x, dy=e.clientY-p.y;
  p.x=e.clientX; p.y=e.clientY;
  if(ptrCount()>=2){
    var k=Object.keys(ptrs), a=ptrs[k[0]], b=ptrs[k[1]], d=Math.hypot(a.x-b.x,a.y-b.y);
    if(gesture.d0>0) viewT.zoom=clamp(gesture.z0*gesture.d0/Math.max(d,1),0.7,1.3);
    needs=true; return;
  }
  if(!gesture.moved&&Math.hypot(e.clientX-gesture.sx,e.clientY-gesture.sy)>7) gesture.moved=true;
  if(gesture.moved){
    var base=G.flipped?Math.PI:0;
    viewT.az=clamp(viewT.az-dx*0.008,base-1.3,base+1.3);
    needs=true;
  }
});
function endPtr(e){
  if(!ptrs[e.pointerId]) return;
  var wasTap=gesture&&!gesture.moved&&ptrCount()===1&&e.type==='pointerup';
  delete ptrs[e.pointerId];
  if(ptrCount()===0){
    var g=gesture; gesture=null;
    if(wasTap&&g) onSquare(pick(e));
  }
}
cv.addEventListener('pointerup',endPtr);
cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',function(e){
  e.preventDefault();
  viewT.zoom=clamp(viewT.zoom*(1+e.deltaY*0.001),0.7,1.3); needs=true;
},{passive:false});
cv.addEventListener('contextmenu',function(e){ e.preventDefault(); });

/* ---------- Piirtosilmukka ---------- */
function frame(now){
  requestAnimationFrame(frame);
  var dirty=needs; needs=false;
  if(thrOn&&hm.thr){ hm.thr.opacity=0.5+0.18*Math.sin(now*0.005); dirty=true; }
  ['az','el','zoom','tl'].forEach(function(k){
    var d=viewT[k]-view[k];
    if(Math.abs(d)>0.0003){ view[k]+=d*(k==='tl'?0.07:0.14); dirty=true; } else if(d!==0){ view[k]=viewT[k]; dirty=true; }
  });
  if(anim){
    var cap=!!anim.victim, TI=0.5;
    if(anim.stopUntil&&now<anim.stopUntil) anim.t0+=now-(anim.last||now);
    anim.last=now;
    var t=Math.min(1,(now-anim.t0)/anim.dur);
    var tm=cap?Math.min(1,t/TI):t;
    anim.items.forEach(function(it,ix){
      var p, off=0;
      if(cap&&ix===0){ p=Math.pow(tm,2.1); off=-0.16*Math.sin(clamp(tm/0.3,0,1)*Math.PI); }
      else p=ease(tm);
      it.g.position.x=it.a.x+(it.b.x-it.a.x)*p+(off&&anim.dir?anim.dir.x*off:0);
      it.g.position.z=it.a.z+(it.b.z-it.a.z)*p+(off&&anim.dir?anim.dir.z*off:0);
      it.g.position.y=Math.sin(Math.PI*tm)*it.hop;
    });
    if(cap){
      var A=anim.items[0].g, dd=anim.dir, vp=anim.vpos, v=anim.victim;
      if(tm<1){
        var lean=0.3*Math.sin(Math.PI*clamp((tm-0.2)/0.8,0,1));
        A.rotation.x=dd.z*lean; A.rotation.z=-dd.x*lean;
      } else { A.rotation.x=0; A.rotation.z=0; }
      if(t>=TI&&!anim.hit){ anim.hit=true; if(!REDUCE) anim.stopUntil=now+85; spawnImpact(anim); }
      var ut=t>=TI?(t-TI)*anim.dur/1000:0;
      if(ut>0){
        var sq=Math.exp(-ut*8)*Math.sin(ut*30)*0.13;
        A.scale.set(1+sq*0.5,1-sq,1+sq*0.5);
      }
    }
    dirty=true;
    if(t>=1) finishAnim();
  } else {
    for(var s in pieceMap){
      var g=pieceMap[s], ty=(+s===sel)?0.16:0;
      if(Math.abs(g.position.y-ty)>0.002){ g.position.y+=(ty-g.position.y)*0.3; dirty=true; }
      else if(g.position.y!==ty){ g.position.y=ty; dirty=true; }
    }
  }
  if(pop){
    var pt=clamp((now-pop.t0)/260,0,1), ps=pt<1?(0.2+0.8*(1-Math.pow(1-pt,3))+Math.sin(pt*Math.PI)*0.12):1;
    pop.g.scale.set(ps,ps,ps); dirty=true;
    if(pt>=1) pop=null;
  }
  if(updateFx(now)) dirty=true;
  var sh=shakeAmt(now), pu=punchAmt(now);
  if(sh||pu) dirty=true;
  if(dirty){
    applyCam();
    if(sh||pu){
      var cp=cam.position;
      if(pu){ cp.x-=cp.x*pu; cp.y-=(cp.y-0.3)*pu; cp.z-=cp.z*pu; }
      if(sh){ cp.x+=(Math.random()-0.5)*sh; cp.y+=(Math.random()-0.5)*sh*0.6; cp.z+=(Math.random()-0.5)*sh; }
      cam.lookAt(0,0.3,0);
    }
    if(!dim2) renderer.render(scene,cam);
  }
}
