
/* ---------- Tietokonevastustaja (taustasäie) ja uuden pelin valinnat ---------- */
var thinking=false, aiId=0, aiWorker=null, aiPending=null, setupOpen=false, setupFirst=false;
var pick2={mode:'ai',level:2,human:'w',spin:'1'};
var LEVELS={1:'Helppo',2:'Keskitaso',3:'Vaikea'};
var LDESC={
  1:'Helppo: tekee välillä virheitä ja jättää nappuloita lyötäviksi. Sopii aloittelijoille ja lapsille.',
  2:'Keskitaso: laskee muutaman siirron eteenpäin ja välttää yksinkertaiset virheet.',
  3:'Vaikea: laskee useita siirtoja eteenpäin ja pelaa tiukasti. Miettii siirtoa pari sekuntia.'
};

function aiInit(){
  try{
    var src=$('logic').textContent+'\n'+$('ai').textContent+
      '\nonmessage=function(e){var d=e.data;postMessage({id:d.id,move:aiChoose(d.state,d.hist,d.level)});};';
    var url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    var w=new Worker(url);
    w.onmessage=function(e){ aiDone(e.data.id,e.data.move); };
    w.onerror=function(){
      try{ w.terminate(); }catch(x){}
      if(aiWorker===w) aiWorker=null;
      if(aiPending) aiAsk(aiPending);
    };
    aiWorker=w;
  }catch(err){ aiWorker=null; }
}
function aiAsk(t){
  aiPending=t;
  if(aiWorker){
    aiWorker.postMessage({id:t.id,state:t.state,hist:t.hist,level:t.level});
  } else {
    setTimeout(function(){
      if(!aiPending||aiPending.id!==t.id) return;
      var m=null;
      try{ m=aiChoose(t.state,t.hist,t.level); }catch(e){}
      aiDone(t.id,m);
    },60);
  }
}
function aiDone(id,mv){
  if(!aiPending||aiPending.id!==id) return;
  var wait=Math.max(0,700-(performance.now()-aiPending.t0));
  setTimeout(function(){
    if(!aiPending||aiPending.id!==id) return;
    aiPending=null; thinking=false;
    var m=mv?legalNow.filter(function(x){ return x.from===mv.from&&x.to===mv.to&&x.promo===mv.promo; })[0]:null;
    if(!m) m=legalNow[0];
    if(m) doMove(m); else renderUI();
  },wait);
}
function maybeAI(){
  if(setupOpen||thinking||!isAITurn()) return;
  thinking=true; renderUI();
  aiAsk({id:++aiId,state:cur(),hist:G.stack.map(posKey),level:G.level,t0:performance.now()});
}
function cancelAI(){
  aiPending=null; aiId++;
  if(thinking){
    thinking=false;
    if(aiWorker){ try{ aiWorker.terminate(); }catch(e){} aiWorker=null; aiInit(); }
  }
}

function syncSetup(){
  var bs=document.querySelectorAll('#setup [data-k]');
  for(var i=0;i<bs.length;i++){
    bs[i].setAttribute('aria-pressed',String(String(pick2[bs[i].dataset.k])===bs[i].dataset.v));
  }
  var ai=pick2.mode==='ai';
  $('gLevel').hidden=!ai; $('gSpin').hidden=true;
  $('levelDesc').textContent=ai?LDESC[pick2.level]+' Väri arvotaan. Lauta pysyy paikallaan.':'Kaksi pelaajaa pelaa samalla laitteella. 3D-lauta kallistuu vuoron mukana.';
}
function openSetup(first){
  cancelAI();
  setupFirst=!!first; setupOpen=true;
  pick2={mode:G.mode||'ai',level:G.level||2,human:G.human||'w',spin:(G.spin===false?'0':'1')};
  if(first) pick2.mode='ai';
  syncSetup();
  $('setupCancel').hidden=!!first;
  $('setup').hidden=false;
  renderUI();
  try{ $('setupGo').focus({preventScroll:true}); }catch(e){}
}
function closeSetup(){
  setupOpen=false; setupFirst=false; $('setup').hidden=true; renderUI();
}

function buildLevelCards(){
  try{
    var defs=[[1,'bP','Helppo','Aloittelijalle'],[2,'bN','Keskitaso','Harrastajalle'],[3,'bQ','Vaikea','Haastajalle']], h='';
    defs.forEach(function(d){
      var bars='';
      for(var i=1;i<=3;i++) bars+='<i'+(i<=d[0]?' class="on"':'')+'></i>';
      h+='<button type="button" class="lvb l'+d[0]+'" data-k="level" data-v="'+d[0]+'" aria-pressed="false">'+
        '<span class="plate">'+hpiece(d[1])+'</span><span class="nm2">'+d[2]+'</span>'+
        '<span class="bars" aria-hidden="true">'+bars+'</span><span class="sub">'+d[3]+'</span></button>';
    });
    $('lvBtns').innerHTML=h;
    var screen='<svg class="monsvg" viewBox="0 0 66 58" width="66" height="58" aria-hidden="true">'+
      '<defs><linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6e0ee"/><stop offset="1" stop-color="#3f8fb0"/></linearGradient></defs>'+
      '<rect x="3" y="3" width="60" height="40" rx="5" fill="#2a2c33" stroke="#121316" stroke-width="1.5"/>'+
      '<rect x="7" y="7" width="52" height="32" rx="2.5" fill="url(#scr)"/>'+
      '<path d="M7 7h52v9L7 24z" fill="#fff" opacity=".18"/>'+
      '<rect x="28" y="43" width="10" height="7" fill="#3a3d46"/>'+
      '<rect x="19" y="49" width="28" height="5" rx="2.5" fill="#2a2c33" stroke="#121316" stroke-width="1"/></svg>';
    $('modeBtns').innerHTML=
      '<button type="button" class="lvb m-ai" data-k="mode" data-v="ai" aria-pressed="false"><span class="plate mon">'+screen+hpiece('bN')+'</span><span class="nm2">Tietokone</span><span class="sub">Pelaat yksin konetta vastaan</span></button>'+
      '<button type="button" class="lvb m-two" data-k="mode" data-v="two" aria-pressed="false"><span class="plate duo">'+hpiece('wK')+hpiece('bK')+'<span class="bs"></span></span><span class="nm2">Kaksinpeli</span><span class="sub">Kaksi pelaajaa, yksi laite</span></button>';
  }catch(err){}
}
