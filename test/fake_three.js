(function(){
  function vec(){ return {x:0,y:0,z:0,set:function(){return this;},clone:function(){return vec();}}; }
  function mk(){
    var f=function(){};
    return new Proxy(f,{
      get:function(t,k){
        if(k===Symbol.toPrimitive) return function(){return 0;};
        if(k==='length') return 0;
        if(k in t) return t[k];
        return t[k]=mk();
      },
      set:function(t,k,v){ t[k]=v; return true; },
      apply:function(){ return mk(); },
      construct:function(){ return mk(); }
    });
  }
  function Obj(){ this.children=[]; this.position=vec(); this.scale=vec(); this.rotation=vec(); this.userData={}; this.quaternion={setFromAxisAngle:function(){}}; }
  Obj.prototype.traverse=function(f){ f(this); this.children.forEach(function(c){ if(c.traverse) c.traverse(f); }); };
  Obj.prototype.add=function(c){ this.children.push(c); try{ c.parent=this; }catch(e){} };
  Obj.prototype.remove=function(c){ var i=this.children.indexOf(c); if(i>=0) this.children.splice(i,1); };
  var base={};
  var T=new Proxy(base,{ get:function(t,k){ if(k in t) return t[k]; return t[k]=mk(); } });
  base.Group=Obj; base.Mesh=function(g,m){ Obj.call(this); this.isMesh=true; this.geometry=g; this.material=m; };
  base.Mesh.prototype=Object.create(Obj.prototype);
  base.Raycaster=function(){ this.ray={intersectPlane:function(){return false;}}; this.setFromCamera=function(){}; this.intersectObjects=function(){return [];}; };
  base.WebGLRenderer=function(){
    var c=document.createElement('canvas'); c.width=300; c.height=300;
    c.toDataURL=function(){return '';}; this.domElement=c; this.capabilities={getMaxAnisotropy:function(){return 4;},maxTextureSize:4096};
    this.shadowMap={}; this.setPixelRatio=function(){}; this.setSize=function(){}; this.render=function(){ window.__frames=(window.__frames||0)+1; };
    this.setClearColor=function(){}; this.dispose=function(){}; this.forceContextLoss=function(){};
  };
  window.THREE=T;
})();
