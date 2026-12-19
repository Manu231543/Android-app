
/* ---------- Lyönnin tehosteet ---------- */
var REDUCE=false;
try{ REDUCE=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){}
var fxGroup=new T.Group(), fxList=[], shake=null, fxInit=false, chipGeo, ringGeo, flashGeo, softTex, starTex, fxMat={};
scene.add(fxGroup);

function initFx(){
  if(fxInit) return;
  fxInit=true;
  chipGeo=new T.BoxGeometry(0.07,0.07,0.07);
  ringGeo=new T.RingGeometry(0.34,0.42,48); ringGeo.rotateX(-Math.PI/2);
  fxMat.w=new T.MeshStandardMaterial({color:0xc4924a,roughness:0.5});
  fxMat.b=new T.MeshStandardMaterial({color:0x2a1a12,roughness:0.4});
  fxMat.spark=new T.MeshBasicMaterial({color:0xffd36b,toneMapped:false});
  flashGeo=new T.PlaneGeometry(1,1); flashGeo.rotateX(-Math.PI/2);
  var c=document.createElement('canvas'); c.width=c.height=64;
  var g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.45,'rgba(255,255,255,0.5)'); gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr; g.fillRect(0,0,64,64);
  softTex=new T.CanvasTexture(c);
  var c2=document.createElement('canvas'); c2.width=c2.height=64;
  var g2=c2.getContext('2d'), gr2=g2.createRadialGradient(32,32,0,32,32,30);
  gr2.addColorStop(0,'rgba(255,255,255,1)'); gr2.addColorStop(0.18,'rgba(255,240,200,0.85)'); gr2.addColorStop(0.5,'rgba(255,210,120,0.18)'); gr2.addColorStop(1,'rgba(255,200,100,0)');
  g2.fillStyle=gr2; g2.fillRect(0,0,64,64);
  g2.globalCompositeOperation='lighter';
  var ln=function(x0,y0,x1,y1){ var lg=g2.createLinearGradient(x0,y0,x1,y1); lg.addColorStop(0,'rgba(255,245,215,0)'); lg.addColorStop(0.5,'rgba(255,250,230,0.95)'); lg.addColorStop(1,'rgba(255,245,215,0)'); g2.strokeStyle=lg; g2.lineWidth=2; g2.beginPath(); g2.moveTo(x0,y0); g2.lineTo(x1,y1); g2.stroke(); };
  ln(32,2,32,62); ln(2,32,62,32);
  starTex=new T.CanvasTexture(c2);
}
function spawnDust(x,y,z,color,big){
  var sm=new T.SpriteMaterial({map:softTex,color:color,transparent:true,opacity:0,depthWrite:false});
  var sp=new T.Sprite(sm); sp.renderOrder=5; fxGroup.add(sp);
  var vx=(Math.random()-0.5)*0.35+0.12, vz=(Math.random()-0.5)*0.35, vy=0.35+Math.random()*0.65;
  var s0=(big?0.36:0.24)+Math.random()*0.18, grow=0.7+Math.random()*0.7, peak=0.5+Math.random()*0.3, ph=Math.random()*6.28;
  fxList.push({t0:performance.now(),life:900+Math.random()*600,
    step:function(u,tau){
      sp.position.set(x+vx*tau+Math.sin(tau*3+ph)*0.05,y+vy*tau*(1-0.3*u),z+vz*tau+Math.cos(tau*2.4+ph)*0.05);
      var s=s0+grow*u; sp.scale.set(s,s,s);
      sm.opacity=peak*Math.min(1,u*9)*Math.pow(1-u,1.4);
    },
    end:function(){ fxGroup.remove(sp); sm.dispose(); }});
}
function spawnMote(x,y,z){
  var sm=new T.SpriteMaterial({map:starTex,color:0xffe7ad,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  var sp=new T.Sprite(sm); sp.renderOrder=8; fxGroup.add(sp);
  var vx=(Math.random()-0.5)*0.8+0.08, vz=(Math.random()-0.5)*0.8, vy=0.3+Math.random()*0.85, s0=0.16+Math.random()*0.22, ph=Math.random()*6.28, tw=10+Math.random()*10;
  fxList.push({t0:performance.now(),life:900+Math.random()*600,
    step:function(u,tau){
      sp.position.set(x+vx*tau+Math.sin(tau*3+ph)*0.05,y+vy*tau,z+vz*tau+Math.cos(tau*2.6+ph)*0.05);
      var s=s0*(0.7+0.5*Math.sin(tau*tw+ph))*(1-0.4*u); sp.scale.set(s,s,s);
      sm.opacity=Math.min(1,u*10)*Math.pow(1-u,0.8)*(0.65+0.35*Math.sin(tau*tw*1.7+ph));
    },
    end:function(){ fxGroup.remove(sp); sm.dispose(); }});
}

/* Lyöty nappula kaatuu kyljelleen ja hajoaa pölyksi, joka nousee ilmaan ja haihtuu. */
function dissolveVictim(a,now){
  var v=a.victim, d=a.dir, vp=a.vpos, col=v.userData.code[0];
  var box=new T.Box3().setFromObject(v), H=Math.max(0.6,box.max.y);
  var mats=[];
  if(v.traverse) v.traverse(function(o){
    if(o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; mats.push(o.material); }
  });
  pieceLayer.remove(v); fxGroup.add(v);
  var axis=new T.Vector3(d.z,0,-d.x), side=a.side, sv=a.sv*0.5, dc=col==='w'?0xf0dcae:0xa88f78;
  var emitted=0, total=110, shadowOff=false;
  fxList.push({t0:now,life:800,
    step:function(u,tau){
      var th=Math.min(Math.PI/2,7*tau);
      var slide=0.6*(1-Math.exp(-5*tau)), hop=Math.max(0,1.6*tau-5*tau*tau);
      v.position.set(vp.x+d.x*slide+side.x*sv*slide,hop+0.3*Math.sin(th),vp.z+d.z*slide+side.z*sv*slide);
      v.quaternion.setFromAxisAngle(axis,th);
      var ds=clamp((tau-0.12)/0.5,0,1), op=1-ds*ds*(3-2*ds);
      for(var k=0;k<mats.length;k++) mats[k].opacity=op;
      if(ds>0.2&&!shadowOff){ shadowOff=true; if(v.traverse) v.traverse(function(o){ if(o.isMesh) o.castShadow=false; }); }
      var want=Math.floor(ds*total);
      while(emitted<want){
        var h=H*(1-emitted/total)*0.95+(Math.random()-0.5)*0.12;
        var px=v.position.x+d.x*h, pz=v.position.z+d.z*h, py=0.3+Math.random()*0.18;
        spawnDust(px+(Math.random()-0.5)*0.3,py,pz+(Math.random()-0.5)*0.3,dc,emitted%7===0);
        if(emitted%2===0) spawnMote(px,py+0.1,pz);
        emitted++;
      }
    },
    end:function(){
      fxGroup.remove(v);
      for(var k=0;k<mats.length;k++) mats[k].dispose();
    }});
}
function clearFx(){
  for(var i=fxList.length-1;i>=0;i--){ try{ fxList[i].end(); }catch(e){} }
  fxList.length=0; shake=null;
}

function spawnImpact(a){
  initFx();
  if(REDUCE){ dissolveVictim(a,performance.now()); return; }
  var now=performance.now(), vp=a.vpos, col=a.victim.userData.code[0], d=a.dir, i;
  dissolveVictim(a,now);
  var rm=new T.MeshBasicMaterial({color:0xffd36b,transparent:true,opacity:0.9,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  var ring=new T.Mesh(ringGeo,rm);
  ring.position.set(vp.x,0.014,vp.z); ring.renderOrder=6;
  fxGroup.add(ring);
  fxList.push({t0:now,life:430,
    step:function(u){ var s=0.5+1.6*u; ring.scale.set(s,s,s); rm.opacity=0.9*(1-u); },
    end:function(){ fxGroup.remove(ring); rm.dispose(); }});
  for(i=0;i<16;i++){
    (function(i){
      var m=new T.Mesh(chipGeo,i%3===0?fxMat.spark:fxMat[col]);
      var ang=Math.random()*Math.PI*2, sp=0.7+Math.random()*1.9;
      var vx=Math.cos(ang)*sp+d.x*1.3, vz=Math.sin(ang)*sp+d.z*1.3, vy=1.6+Math.random()*2.6;
      var rx=(Math.random()-0.5)*16, ry=(Math.random()-0.5)*16, s0=0.6+Math.random()*0.9;
      var x0=vp.x, y0=0.25+Math.random()*0.3, z0=vp.z;
      fxGroup.add(m);
      fxList.push({t0:now,life:520+Math.random()*220,
        step:function(u,tau){
          m.position.set(x0+vx*tau,Math.max(0.04,y0+vy*tau-4.5*tau*tau),z0+vz*tau);
          m.rotation.x=rx*tau; m.rotation.y=ry*tau;
          var s=s0*(1-u*u); m.scale.set(s,s,s);
        },
        end:function(){ fxGroup.remove(m); }});
    })(i);
  }
  // välähdys
  var fm=new T.MeshBasicMaterial({map:softTex,color:0xfff0c0,transparent:true,opacity:0.95,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
  var flash=new T.Mesh(flashGeo,fm);
  flash.position.set(vp.x,0.02,vp.z); flash.renderOrder=7;
  fxGroup.add(flash);
  fxList.push({t0:now,life:280,
    step:function(u){ var s=1.4+1.0*u; flash.scale.set(s,s,s); fm.opacity=0.95*(1-u)*(1-u); },
    end:function(){ fxGroup.remove(flash); fm.dispose(); }});
  // pölyhattaraa
  for(i=0;i<7;i++){
    (function(i){
      var sm=new T.SpriteMaterial({map:softTex,color:0xd9c5a2,transparent:true,opacity:0,depthWrite:false});
      var sp=new T.Sprite(sm), ang=Math.random()*Math.PI*2, r=0.1+Math.random()*0.28;
      var x0=vp.x+Math.cos(ang)*r, z0=vp.z+Math.sin(ang)*r, rise=0.35+Math.random()*0.35, s0=0.3+Math.random()*0.2;
      sp.renderOrder=5; fxGroup.add(sp);
      fxList.push({t0:now,life:650+Math.random()*250,
        step:function(u){
          sp.position.set(x0,0.12+rise*u,z0);
          var s=s0+0.6*u; sp.scale.set(s,s,s);
          sm.opacity=0.34*(1-u)*Math.min(1,u*8);
        },
        end:function(){ fxGroup.remove(sp); sm.dispose(); }});
    })(i);
  }
  shake={t0:now,amp:0.09};
}
function updateFx(now){
  for(var i=fxList.length-1;i>=0;i--){
    var f=fxList[i], u=(now-f.t0)/f.life;
    if(u>=1){ f.end(); fxList.splice(i,1); }
    else f.step(u,(now-f.t0)/1000);
  }
  return fxList.length>0;
}
function shakeAmt(now){
  if(!shake) return 0;
  var u=(now-shake.t0)/260;
  return u>=1?0:shake.amp*(1-u)*(1-u);
}
function punchAmt(now){
  if(!shake) return 0;
  var u=(now-shake.t0)/420;
  if(u>=1){ shake=null; return 0; }
  return 0.04*(1-u)*(1-u);
}
