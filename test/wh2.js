const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:require('fs').readFileSync('test/fake_three.js','utf8')}));
 await p.route(/fonts\./,r=>r.abort());
 await p.goto('file://'+process.cwd()+'/shakki_test.html'); await p.waitForTimeout(1000);
 const r=await p.evaluate(async()=>{ const t=window.__t, L=[]; ['whistle','capture','rook','check'].forEach(n=>{ t.SFX[n]=function(d){ L.push(n); }; });
  t.snd.on=true; t.setPos('7k/8/8/8/8/8/q7/R3K3 w - - 0 1');
  t.doMove(t.legal().find(m=>m.from===56&&m.to===48)); await new Promise(r=>setTimeout(r,500));
  t.setPos('7k/8/8/8/8/8/p7/R3K3 w - - 0 1'); L.push('|');
  t.doMove(t.legal().find(m=>m.from===56&&m.to===48)); await new Promise(r=>setTimeout(r,500));
  return L.join('+');});
 console.log(r); await b.close();})();
