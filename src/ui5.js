
/* ---------- Painikkeet ja käynnistys ---------- */
$('promo').addEventListener('click',function(e){
  var bt=e.target.closest('button'); if(!bt||!pending) return;
  var pc=bt.dataset.p;
  if(!pc){ snd.fanfared=false; pending=null; sel=-1; targets=[]; renderUI(); updateHighlights(); return; }
  var m=pending.ms.filter(function(x){return x.promo===pc;})[0];
  if(m) doMove(m);
});
function popPly(){ G.stack.pop(); G.moves.pop(); G.lasts.pop(); }
$('undo').addEventListener('click',function(){
  var min=(G.mode==='ai'&&G.human==='b')?3:2;
  if(G.stack.length<min||setupOpen) return;
  cancelAI(); finishAnim(); clearFx();
  popPly(); play('undo');
  if(G.mode==='ai') while(G.stack.length>1&&cur().turn!==G.human) popPly();
  sel=-1; targets=[]; pending=null;
  if(spins()) jumpView();
  refresh(); maybeAI();
});
$('newgame').addEventListener('click',function(){ openSetup(false); });

$('setup').addEventListener('click',function(e){
  var bt=e.target.closest('button'); if(!bt) return;
  if(bt.dataset.k){
    pick2[bt.dataset.k]=bt.dataset.k==='level'?+bt.dataset.v:bt.dataset.v;
    syncSetup(); return;
  }
  if(bt.id==='setupCancel'){ closeSetup(); maybeAI(); return; }
  if(bt.id==='setupGo'){
    cancelAI(); finishAnim(); clearFx();
    pick2.human=Math.random()<0.5?'w':'b'; pick2.spin=pick2.spin!=='0';
    G=freshGame(pick2);
    sel=-1; targets=[]; pending=null;
    closeSetup();
    jumpView(); refresh(); maybeAI();
  }
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape') return;
  if(setupOpen){ if(!setupFirst){ closeSetup(); maybeAI(); } return; }
  if(!anim){ sel=-1; targets=[]; pending=null; renderUI(); updateHighlights(); }
});

function start(data){
  try{
    var d=data&&data.stack?data:null, had=false;
    if(!d){ try{ var raw=localStorage.getItem(KEY); if(raw) d=JSON.parse(raw); }catch(e){} }
    if(validGame(d)){ G=d; had=true; } else G=freshGame();
    if(!G.mode){ G.mode='two'; G.level=2; G.human='w'; }
    G.flipped=orient();
    buildScene();
    initHighlights();
    makeIcons();
    buildHelp();
    buildLevelCards();
    aiInit();
    view.az=viewT.az=G.flipped?Math.PI:0; view.tl=viewT.tl=topTurn()?1:0;
    resize();
    if(window.ResizeObserver) new ResizeObserver(resize).observe(host);
    else window.addEventListener('resize',resize);
    refresh();
    applyDim();
    requestAnimationFrame(frame);
    if(window.claude&&window.claude.hot&&window.claude.hot.snapshot){
      window.claude.hot.snapshot(function(){ return G; });
    }
    if(had) maybeAI(); else openSetup(true);
  }catch(err){
    fail('Pelin käynnistys epäonnistui: '+(err&&err.message?err.message:err));
  }
}
if(window.claude&&window.claude.hot&&window.claude.hot.ready) window.claude.hot.ready(start);
else start(window.claude&&window.claude.hot?window.claude.hot.data:null);
})();
