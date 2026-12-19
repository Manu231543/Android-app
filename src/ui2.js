
/* ---------- Nappulat: sorvatut profiilit (Staunton-tyyli) ---------- */
function sections(ops){
  var secs=[], cur=[];
  function add(x,y){
    var l=cur[cur.length-1];
    if(l&&Math.abs(l.x-x)<1e-5&&Math.abs(l.y-y)<1e-5) return;
    cur.push(new T.Vector2(Math.max(0,x),y));
  }
  ops.forEach(function(op){
    var k=op[0],i;
    if(k==='B'){
      var l=cur[cur.length-1];
      if(cur.length>1) secs.push(cur);
      cur=[]; if(l) cur.push(l.clone());
    } else if(k==='L'){
      for(i=1;i<op.length;i++) add(op[i][0],op[i][1]);
    } else if(k==='S'){
      var cp=[cur[cur.length-1]];
      for(i=1;i<op.length;i++) cp.push(new T.Vector2(op[i][0],op[i][1]));
      var pp=new T.SplineCurve(cp).getPoints((cp.length-1)*10);
      for(i=1;i<pp.length;i++) add(pp[i].x,pp[i].y);
    } else if(k==='A'){
      var a0=op[4]*Math.PI/180, a1=op[5]*Math.PI/180, n=Math.max(8,Math.ceil(Math.abs(op[5]-op[4])/6));
      for(i=0;i<=n;i++){ var a=a0+(a1-a0)*i/n; add(op[1]+op[3]*Math.cos(a),op[2]+op[3]*Math.sin(a)); }
    }
  });
  if(cur.length>1) secs.push(cur);
  return secs.map(function(s){ return new T.LatheGeometry(s,56); });
}
function foot(R,rs,ye){
  var ra=R*0.64;
  return [
    ['L',[0,0],[R-0.012,0]],
    ['S',[R,0.012],[R,0.034],[R-0.014,0.05]],
    ['L',[R*0.88,0.058]],
    ['S',[R*0.86,0.07],[R*0.8,0.08]],
    ['S',[ra,0.12],[rs+(ra-rs)*0.42,0.19],[rs+(ra-rs)*0.12,ye-0.07],[rs,ye]]
  ];
}
function collar(rs,ro,y){
  return [['B'],['L',[ro-0.02,y]],['S',[ro,y+0.012],[ro,y+0.03],[ro-0.02,y+0.044]],['L',[rs*1.18,y+0.066]],['S',[rs,y+0.1]]];
}
function sector(ri,ro,a0,a1){
  var s=new T.Shape();
  s.moveTo(ro*Math.cos(a0),ro*Math.sin(a0));
  s.absarc(0,0,ro,a0,a1,false);
  s.lineTo(ri*Math.cos(a1),ri*Math.sin(a1));
  s.absarc(0,0,ri,a1,a0,true);
  s.closePath();
  return s;
}
function ring(r,tube,y){
  var g=new T.TorusGeometry(r,tube,10,56); g.rotateX(Math.PI/2); g.translate(0,y,0); return g;
}
function sph(r,x,y,z,sx,sy,sz){
  var g=new T.SphereGeometry(r,24,16); if(sx) g.scale(sx,sy,sz); g.translate(x,y,z); return g;
}
function lathes(ops){ return sections(ops).map(function(g){ return {g:g}; }); }

var PARTS={};
function buildParts(){
  var i, p;
  /* Sotilas */
  PARTS.P=lathes([].concat(foot(0.3,0.125,0.38),[
    ['S',[0.13,0.44],[0.14,0.485]]
  ],collar(0.14,0.225,0.485),[
    ['S',[0.118,0.625],[0.124,0.675],[0.1386,0.71]],
    ['A',0,0.79,0.16,-30,90]
  ]));

  /* Torni */
  PARTS.R=lathes([].concat(foot(0.34,0.2,0.34),[
    ['S',[0.203,0.4],[0.21,0.435]]
  ],collar(0.21,0.275,0.435),[
    ['S',[0.2,0.65],[0.198,0.76]],
    ['S',[0.21,0.82],[0.245,0.865]],
    ['S',[0.29,0.875],[0.31,0.9]],
    ['L',[0.31,0.935],[0.3,0.945],[0,0.945]]
  ]));
  var bt=0.012;
  for(i=0;i<4;i++){
    var a0=(i*90+25)*Math.PI/180, a1=(i*90+75)*Math.PI/180;
    var mg=new T.ExtrudeGeometry(sector(0.185,0.285,a0,a1),{depth:0.14,bevelEnabled:true,bevelThickness:bt,bevelSize:bt,bevelSegments:2,curveSegments:10});
    mg.rotateX(-Math.PI/2); mg.translate(0,0.945+bt,0);
    PARTS.R.push({g:mg});
  }

  /* Lähetti */
  PARTS.B=lathes([].concat(foot(0.33,0.135,0.34),collar(0.135,0.21,0.34),[
    ['S',[0.138,0.55],[0.15,0.67],[0.165,0.78]]
  ],collar(0.165,0.235,0.78),[
    ['S',[0.145,0.915],[0.135,0.945]],
    ['S',[0.16,0.985],[0.195,1.05],[0.208,1.14],[0.19,1.24],[0.145,1.32],[0.085,1.37],[0.03,1.395],[0,1.4]]
  ]));
  PARTS.B.push({g:sph(0.05,0,1.42,0)});
  PARTS.B.push({g:ring(0.162,0.012,0.975),m:'brass'});

  /* Kuningatar */
  PARTS.Q=lathes([].concat(foot(0.37,0.145,0.38),collar(0.145,0.225,0.38),[
    ['S',[0.148,0.62],[0.158,0.82],[0.172,1.0]]
  ],collar(0.172,0.25,1.0),[
    ['S',[0.16,1.16],[0.18,1.26],[0.23,1.38],[0.275,1.47]],
    ['S',[0.29,1.5],[0.283,1.53]],
    ['L',[0.27,1.545],[0.2,1.54]],
    ['S',[0.12,1.51],[0,1.5]]
  ]));
  for(i=0;i<8;i++){
    var qa=i*Math.PI/4;
    PARTS.Q.push({g:sph(0.04,0.262*Math.cos(qa),1.56,0.262*Math.sin(qa))});
  }
  PARTS.Q.push({g:sph(0.075,0,1.57,0)});
  PARTS.Q.push({g:ring(0.279,0.012,1.47),m:'brass'});

  /* Kuningas */
  PARTS.K=lathes([].concat(foot(0.38,0.15,0.4),collar(0.15,0.235,0.4),[
    ['S',[0.153,0.66],[0.163,0.86],[0.18,1.04]]
  ],collar(0.18,0.26,1.04),[
    ['S',[0.168,1.2],[0.19,1.3],[0.24,1.42],[0.285,1.52]],
    ['S',[0.3,1.55],[0.293,1.58]],
    ['L',[0.28,1.595],[0.2,1.59]],
    ['S',[0.12,1.565],[0,1.555]]
  ]));
  p=lathes([
    ['L',[0,1.55],[0.075,1.55]],
    ['S',[0.07,1.6],[0.05,1.65],[0.044,1.69]],
    ['L',[0,1.69]]
  ]);
  PARTS.K=PARTS.K.concat(p);
  PARTS.K.push({g:ring(0.292,0.013,1.52),m:'brass'});
  var w=0.035, cs=new T.Shape();
  cs.moveTo(-w,0); cs.lineTo(w,0); cs.lineTo(w,0.15); cs.lineTo(0.105,0.15); cs.lineTo(0.105,0.22);
  cs.lineTo(w,0.22); cs.lineTo(w,0.27); cs.lineTo(-w,0.27); cs.lineTo(-w,0.22); cs.lineTo(-0.105,0.22);
  cs.lineTo(-0.105,0.15); cs.lineTo(-w,0.15); cs.closePath();
  var cg=new T.ExtrudeGeometry(cs,{depth:0.04,bevelEnabled:true,bevelThickness:0.012,bevelSize:0.012,bevelSegments:2});
  cg.translate(0,1.69,-0.02);
  PARTS.K.push({g:cg});

  /* Ratsu */
  PARTS.N=lathes([
    ['L',[0,0],[0.338,0]],
    ['S',[0.35,0.012],[0.35,0.034],[0.336,0.05]],
    ['L',[0.31,0.058]],
    ['S',[0.298,0.07],[0.285,0.085]],
    ['S',[0.268,0.15],[0.262,0.23],[0.275,0.3],[0.3,0.352]],
    ['S',[0.302,0.375],[0.29,0.39]],
    ['L',[0,0.39]]
  ]);
  var kx=-0.04, hs=new T.Shape();
  hs.moveTo(-0.17,0.4);
  hs.splineThru([new T.Vector2(-0.2,0.52),new T.Vector2(-0.18,0.7),new T.Vector2(-0.11,0.92),new T.Vector2(-0.04,1.1),new T.Vector2(0,1.22)]);
  hs.lineTo(0.02,1.35); hs.lineTo(0.085,1.25);
  hs.splineThru([new T.Vector2(0.14,1.225),new T.Vector2(0.21,1.14),new T.Vector2(0.29,1.03),new T.Vector2(0.35,0.93)]);
  hs.splineThru([new T.Vector2(0.385,0.88),new T.Vector2(0.385,0.82),new T.Vector2(0.345,0.785)]);
  hs.lineTo(0.285,0.8); hs.lineTo(0.265,0.765);
  hs.splineThru([new T.Vector2(0.22,0.7),new T.Vector2(0.165,0.65),new T.Vector2(0.16,0.58)]);
  hs.splineThru([new T.Vector2(0.19,0.5),new T.Vector2(0.21,0.44),new T.Vector2(0.2,0.4)]);
  hs.closePath();
  var hg=new T.ExtrudeGeometry(hs,{depth:0.14,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.035,bevelOffset:0,bevelSegments:6,curveSegments:20});
  hg.translate(kx,0,-0.07);
  PARTS.N.push({g:hg});
  var mane=[[-0.215,0.56],[-0.2,0.7],[-0.15,0.84],[-0.1,0.97],[-0.055,1.09],[-0.02,1.19]];
  mane.forEach(function(m){ PARTS.N.push({g:sph(0.048,m[0]+kx,m[1],0,0.8,1.3,1)}); });
  PARTS.N.push({g:sph(0.03,0.155+kx,1.12,0.128),m:'eye'});
  PARTS.N.push({g:sph(0.03,0.155+kx,1.12,-0.128),m:'eye'});
}

function makePiece(code){
  var col=code[0], ty=code[1], g=new T.Group(), holder=new T.Group();
  var base=col==='w'?M.w:M.b;
  PARTS[ty].forEach(function(p){
    var m=new T.Mesh(p.g,p.m==='brass'?M.brass:(p.m==='eye'?M.eye:base));
    m.castShadow=true; m.receiveShadow=true;
    holder.add(m);
  });
  if(ty==='N') holder.rotation.y=col==='w'?Math.PI/4:Math.PI+Math.PI/4;
  g.add(holder);
  g.userData.code=code;
  return g;
}
