const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:require('fs').readFileSync('test/fake_three.js','utf8')}));
 await p.route(/fonts\./,r=>r.abort());
 await p.goto('file://'+process.cwd()+'/shakki_test.html'); await p.waitForTimeout(1000);
 const dim=process.argv[2]==='2'; if(dim) await p.evaluate(()=>document.getElementById('dim2b').click());
 const r=await p.evaluate(async()=>{ const t=window.__t, L=[]; ['fanfare','check','capture','move','queen'].forEach(n=>{ t.SFX[n]=function(d){ L.push(n); }; });
  t.snd.on=true; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  t.setPos('7k/P7/8/8/8/8/8/4K3 w - - 0 1'); await sleep(300);
  t.onSquare(8); await sleep(200); t.onSquare(0); await sleep(300);
  return {mode:t.G.mode,turn:t.cur().turn,b8:t.cur().board[8],legal:t.legal().length,sel:0,log:L.join('+'),pending:!!document.querySelector('#promo:not([hidden])')};});
 console.log(JSON.stringify(r)); await b.close();})();
