/* Tietokonevastustaja: negamax + alfa-beta + hiljaisuushaku. Käyttää logic-lohkon funktioita. */
var AI_VAL={P:100,N:320,B:330,R:500,Q:900,K:0};
var PST={
  P:[0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
     0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  N:[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
     -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  B:[-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
     -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  R:[0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
     -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  Q:[-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
     0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  K:[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
     -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
  KE:[-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30,
      -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]
};
var aiNodes=0, aiDeadline=0, aiAbort=false, aiQ=3;

/* Arvio sen pelaajan kannalta, jolla on vuoro. */
function aiEval(s){
  var b=s.board, sc=0, np=0, i, p, ty;
  for(i=0;i<64;i++){ p=b[i]; if(p&&p[1]!=='K'&&p[1]!=='P') np+=AI_VAL[p[1]]; }
  var endg=np<1400;
  for(i=0;i<64;i++){
    p=b[i]; if(!p) continue;
    ty=p[1];
    var w=p[0]==='w', idx=w?i:(7-(i>>3))*8+(i&7);
    var tbl=ty==='K'?(endg?PST.KE:PST.K):PST[ty];
    var v=AI_VAL[ty]+tbl[idx];
    sc+=w?v:-v;
  }
  return s.turn==='w'?sc:-sc;
}

function aiOrder(s,ms){
  var b=s.board;
  for(var i=0;i<ms.length;i++){
    var m=ms[i], v=b[m.to], o=0;
    if(m.ep) o=2000;
    else if(v) o=1000+10*AI_VAL[v[1]]-AI_VAL[b[m.from][1]]/10;
    if(m.promo==='Q') o+=900;
    m.o=o;
  }
  ms.sort(function(a,c){ return c.o-a.o; });
  return ms;
}

function aiQuiesce(s,alpha,beta,qd){
  aiNodes++;
  var stand=aiEval(s);
  if(qd<=0||stand>=beta) return stand;
  if(stand>alpha) alpha=stand;
  var ms=legal(s).filter(function(m){ return m.cap||m.promo==='Q'; });
  aiOrder(s,ms);
  for(var i=0;i<ms.length;i++){
    var v=-aiQuiesce(apply(s,ms[i]),-beta,-alpha,qd-1);
    if(v>=beta) return v;
    if(v>alpha) alpha=v;
  }
  return alpha;
}

function aiNeg(s,depth,alpha,beta,ply){
  aiNodes++;
  if((aiNodes&255)===0&&aiDeadline&&Date.now()>aiDeadline) aiAbort=true;
  if(aiAbort) return 0;
  if(s.half>=100) return 0;
  if(depth<=0){
    if(ply<12&&inCheck(s)) depth=1;
    else return aiQuiesce(s,alpha,beta,aiQ);
  }
  var ms=legal(s);
  if(!ms.length) return inCheck(s)?-30000+ply:0;
  aiOrder(s,ms);
  var best=-100000;
  for(var i=0;i<ms.length;i++){
    var v=-aiNeg(apply(s,ms[i]),depth-1,-beta,-alpha,ply+1);
    if(aiAbort) return 0;
    if(v>best) best=v;
    if(v>alpha) alpha=v;
    if(alpha>=beta) break;
  }
  return best;
}

/* level 1 = helppo, 2 = keskitaso, 3 = vaikea. hist = aiempien asemien avaimet (kolmoistoiston välttämiseen). */
function aiChoose(s,hist,level){
  var ms=legal(s), i, j, t;
  if(!ms.length) return null;
  if(ms.length===1) return ms[0];
  var cfg=level===1?{d:1,q:0,noise:110,rand:0.2,time:0}
        :level===2?{d:2,q:3,noise:12,rand:0,time:0}
        :{d:6,q:4,noise:0,rand:0,time:1700};
  if(cfg.rand&&Math.random()<cfg.rand) return ms[(Math.random()*ms.length)|0];
  aiQ=cfg.q; aiAbort=false; aiNodes=0;
  aiDeadline=cfg.time?Date.now()+cfg.time:0;
  for(i=ms.length-1;i>0;i--){ j=(Math.random()*(i+1))|0; t=ms[i]; ms[i]=ms[j]; ms[j]=t; }
  aiOrder(s,ms);
  var best=ms[0];
  for(var d=1;d<=cfg.d;d++){
    var scored=[], alpha=-100000, aborted=false;
    for(i=0;i<ms.length;i++){
      var ns=apply(s,ms[i]), k=posKey(ns), rep=0, v;
      for(j=0;j<hist.length;j++) if(hist[j]===k) rep++;
      if(rep>=2) v=0;
      else if(cfg.noise) v=-aiNeg(ns,d-1,-100000,100000,1)+(Math.random()*2-1)*cfg.noise;
      else v=-aiNeg(ns,d-1,-100000,-alpha,1);
      if(aiAbort){ aborted=true; break; }
      scored.push({m:ms[i],v:v});
      if(!cfg.noise&&v>alpha) alpha=v;
    }
    if(aborted) break;
    scored.sort(function(a,c){ return c.v-a.v; });
    ms=scored.map(function(x){ return x.m; });
    best=ms[0];
    if(scored[0].v>20000) break;
  }
  return best;
}
