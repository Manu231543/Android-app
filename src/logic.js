/* Pelilogiikka: ei DOM-riippuvuuksia. Laudan ruudut 0..63, rivi 0 = 8. rivi. */
var FILES='abcdefgh';
var LETTER_FI={K:'K',Q:'D',R:'T',B:'L',N:'R'};
var NKN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
var KGD=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
var BSD=[[-1,-1],[-1,1],[1,-1],[1,1]];
var RKD=[[-1,0],[1,0],[0,-1],[0,1]];

function fromFEN(fen){
  var p=fen.split(' '), b=[], rows=p[0].split('/');
  for(var r=0;r<8;r++){
    for(var k=0;k<rows[r].length;k++){
      var ch=rows[r][k];
      if(/\d/.test(ch)){ for(var n=0;n<+ch;n++) b.push(null); }
      else b.push((ch===ch.toUpperCase()?'w':'b')+ch.toUpperCase());
    }
  }
  var cs=p[2]||'-';
  return {
    board:b, turn:p[1]||'w',
    castle:{wK:cs.indexOf('K')>=0?1:0,wQ:cs.indexOf('Q')>=0?1:0,bK:cs.indexOf('k')>=0?1:0,bQ:cs.indexOf('q')>=0?1:0},
    ep:(p[3]&&p[3]!=='-')?(8-(+p[3][1]))*8+FILES.indexOf(p[3][0]):-1,
    half:+(p[4]||0), full:+(p[5]||1)
  };
}
function initState(){ return fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); }

function attacked(b,sq,by){
  var r=sq>>3,c=sq&7,i,dr,dc,rr,cc,q,pr=by==='w'?r+1:r-1;
  for(i=-1;i<=1;i+=2){ cc=c+i; if(pr>=0&&pr<8&&cc>=0&&cc<8&&b[pr*8+cc]===by+'P') return true; }
  for(i=0;i<8;i++){ rr=r+NKN[i][0]; cc=c+NKN[i][1]; if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===by+'N') return true; }
  for(i=0;i<8;i++){ rr=r+KGD[i][0]; cc=c+KGD[i][1]; if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===by+'K') return true; }
  for(i=0;i<4;i++){
    rr=r+BSD[i][0]; cc=c+BSD[i][1];
    while(rr>=0&&rr<8&&cc>=0&&cc<8){ q=b[rr*8+cc]; if(q){ if(q===by+'B'||q===by+'Q') return true; break; } rr+=BSD[i][0]; cc+=BSD[i][1]; }
    rr=r+RKD[i][0]; cc=c+RKD[i][1];
    while(rr>=0&&rr<8&&cc>=0&&cc<8){ q=b[rr*8+cc]; if(q){ if(q===by+'R'||q===by+'Q') return true; break; } rr+=RKD[i][0]; cc+=RKD[i][1]; }
  }
  return false;
}

function pseudo(s){
  var b=s.board,t=s.turn,o=t==='w'?'b':'w',out=[],i,k,r,c,p,ty,tp,rr,cc,to,d;
  function slide(i,r,c,dirs){
    for(var k=0;k<dirs.length;k++){
      var rr=r+dirs[k][0],cc=c+dirs[k][1];
      while(rr>=0&&rr<8&&cc>=0&&cc<8){
        var to=rr*8+cc,tp=b[to];
        if(!tp) out.push({from:i,to:to});
        else { if(tp[0]===o) out.push({from:i,to:to,cap:true}); break; }
        rr+=dirs[k][0]; cc+=dirs[k][1];
      }
    }
  }
  for(i=0;i<64;i++){
    p=b[i]; if(!p||p[0]!==t) continue;
    r=i>>3; c=i&7; ty=p[1];
    if(ty==='P'){
      var dir=t==='w'?-1:1, start=t==='w'?6:1, last=t==='w'?0:7, r1=r+dir;
      if(r1<0||r1>7) continue;
      var push=function(from,to,extra){
        if((to>>3)===last){ var pp='QRBN'; for(var z=0;z<4;z++){ var m={from:from,to:to,promo:pp[z]}; if(extra) m.cap=true; out.push(m);} }
        else { var m2={from:from,to:to}; if(extra) m2.cap=true; out.push(m2); }
      };
      if(!b[r1*8+c]){
        push(i,r1*8+c,false);
        if(r===start&&!b[(r+2*dir)*8+c]) out.push({from:i,to:(r+2*dir)*8+c,dbl:true});
      }
      for(d=-1;d<=1;d+=2){
        cc=c+d; if(cc<0||cc>7) continue;
        to=r1*8+cc; tp=b[to];
        if(tp&&tp[0]===o) push(i,to,true);
        else if(!tp&&to===s.ep) out.push({from:i,to:to,ep:true,cap:true});
      }
    } else if(ty==='N'||ty==='K'){
      var dl=ty==='N'?NKN:KGD;
      for(k=0;k<8;k++){
        rr=r+dl[k][0]; cc=c+dl[k][1];
        if(rr<0||rr>7||cc<0||cc>7) continue;
        to=rr*8+cc; tp=b[to];
        if(!tp) out.push({from:i,to:to});
        else if(tp[0]===o) out.push({from:i,to:to,cap:true});
      }
    } else if(ty==='B') slide(i,r,c,BSD);
    else if(ty==='R') slide(i,r,c,RKD);
    else slide(i,r,c,BSD.concat(RKD));
  }
  var kr=t==='w'?7:0, ks=kr*8+4;
  if(b[ks]===t+'K' && !attacked(b,ks,o)){
    if(s.castle[t+'K'] && !b[kr*8+5] && !b[kr*8+6] && b[kr*8+7]===t+'R' && !attacked(b,kr*8+5,o) && !attacked(b,kr*8+6,o))
      out.push({from:ks,to:kr*8+6,castle:'K'});
    if(s.castle[t+'Q'] && !b[kr*8+3] && !b[kr*8+2] && !b[kr*8+1] && b[kr*8]===t+'R' && !attacked(b,kr*8+3,o) && !attacked(b,kr*8+2,o))
      out.push({from:ks,to:kr*8+2,castle:'Q'});
  }
  return out;
}

function apply(s,m){
  var b=s.board.slice(), p=b[m.from], t=s.turn, o=t==='w'?'b':'w', ca={wK:s.castle.wK,wQ:s.castle.wQ,bK:s.castle.bK,bQ:s.castle.bQ};
  var cap=b[m.to];
  b[m.to]=p; b[m.from]=null;
  if(m.ep){ var cs=t==='w'?m.to+8:m.to-8; cap=b[cs]; b[cs]=null; }
  if(m.promo) b[m.to]=t+m.promo;
  if(m.castle){
    var kr=m.from>>3;
    if(m.castle==='K'){ b[kr*8+5]=b[kr*8+7]; b[kr*8+7]=null; }
    else { b[kr*8+3]=b[kr*8]; b[kr*8]=null; }
  }
  if(p[1]==='K'){ ca[t+'K']=0; ca[t+'Q']=0; }
  var rs=[[63,'wK'],[56,'wQ'],[7,'bK'],[0,'bQ']];
  for(var i=0;i<4;i++) if(m.from===rs[i][0]||m.to===rs[i][0]) ca[rs[i][1]]=0;
  return {
    board:b, turn:o, castle:ca,
    ep:m.dbl?(m.from+m.to)/2:-1,
    half:(p[1]==='P'||cap)?0:s.half+1,
    full:s.full+(t==='b'?1:0)
  };
}

function inCheck(s){
  var t=s.turn, k=s.board.indexOf(t+'K');
  return k>=0 && attacked(s.board,k,t==='w'?'b':'w');
}

function legal(s){
  var t=s.turn, o=t==='w'?'b':'w';
  return pseudo(s).filter(function(m){
    var n=apply(s,m), k=n.board.indexOf(t+'K');
    return !attacked(n.board,k,o);
  });
}

function sqName(i){ return FILES[i&7]+(8-(i>>3)); }

function san(s,m,legals){
  var p=s.board[m.from], ty=p[1], str;
  if(m.castle) str=m.castle==='K'?'O-O':'O-O-O';
  else if(ty==='P'){
    str=m.cap?FILES[m.from&7]+'x'+sqName(m.to):sqName(m.to);
    if(m.promo) str+='='+LETTER_FI[m.promo];
  } else {
    str=LETTER_FI[ty];
    var others=legals.filter(function(x){return x!==m && s.board[x.from]===p && x.to===m.to;});
    if(others.length){
      var sf=others.some(function(x){return (x.from&7)===(m.from&7);});
      var sr=others.some(function(x){return (x.from>>3)===(m.from>>3);});
      if(!sf) str+=FILES[m.from&7]; else if(!sr) str+=(8-(m.from>>3)); else str+=sqName(m.from);
    }
    if(m.cap) str+='x';
    str+=sqName(m.to);
  }
  var n=apply(s,m);
  if(inCheck(n)) str+=legal(n).length?'+':'#';
  return str;
}

function insufficient(b){
  var rest=[];
  for(var i=0;i<64;i++){ if(b[i]&&b[i][1]!=='K') rest.push([b[i][1],i]); }
  if(!rest.length) return true;
  if(rest.length===1) return rest[0][0]==='N'||rest[0][0]==='B';
  if(rest.every(function(x){return x[0]==='B';})){
    var col=((rest[0][1]>>3)+(rest[0][1]&7))&1;
    return rest.every(function(x){return (((x[1]>>3)+(x[1]&7))&1)===col;});
  }
  return false;
}

function posKey(s){
  return s.board.map(function(p){return p||'-';}).join('')+s.turn+s.castle.wK+s.castle.wQ+s.castle.bK+s.castle.bQ+s.ep;
}
