
/* ---------- Koko näyttö ---------- */
var imm=false, fsAsked=false, toastT=null, fsBtn=$('fsBtn');
function fsElement(){ return document.fullscreenElement||document.webkitFullscreenElement||null; }
function canFS(){
  var e=document.documentElement;
  return !!(e.requestFullscreen||e.webkitRequestFullscreen)&&document.fullscreenEnabled!==false&&document.webkitFullscreenEnabled!==false;
}
function isStandalone(){
  try{
    return window.navigator.standalone===true||(window.matchMedia&&(matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches));
  }catch(e){ return false; }
}
function showToast(msg){
  var t=$('toast'); t.textContent=msg; t.hidden=false;
  if(toastT) clearTimeout(toastT);
  toastT=setTimeout(function(){ t.hidden=true; toastT=null; },6500);
}
function setImm(on){
  imm=on;
  document.body.classList.toggle('imm',on);
  fsBtn.setAttribute('aria-pressed',on?'true':'false');
  fsBtn.setAttribute('aria-label',on?'Poistu koko näytöstä':'Koko näyttö');
  needs=true;
}
fsBtn.addEventListener('click',function(){
  if(!imm){
    setImm(true);
    if(canFS()){
      var e=document.documentElement, p;
      try{ p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e); fsAsked=true; }catch(err){}
      if(p&&p.catch) p.catch(function(){ fsAsked=false; });
    } else if(!isStandalone()){
      showToast('iPhonen Safari ei salli koko näytön tilaa verkkosivuille. Lisää peli Koti-valikkoon, niin se aukeaa ilman selaimen palkkeja.');
    }
  } else {
    setImm(false);
    if(fsElement()){ try{ (document.exitFullscreen||document.webkitExitFullscreen).call(document); }catch(err){} }
    fsAsked=false;
  }
});
function onFSChange(){
  if(!fsElement()&&imm&&fsAsked){ setImm(false); fsAsked=false; }
}
document.addEventListener('fullscreenchange',onFSChange);
document.addEventListener('webkitfullscreenchange',onFSChange);
