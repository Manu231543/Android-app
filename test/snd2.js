const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844}}); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:require('fs').readFileSync('test/fake_three.js','utf8')}));
 await p.route(/fonts\./,r=>r.abort());
 await p.goto('file://'+process.cwd()+'/shakki_test.html'); await p.waitForTimeout(1000);
 const r=await p.evaluate(async()=>{ const t=window.__t, L=[]; ['fanfare','check','knight','knightCap','capture','move','queen','pawn'].forEach(n=>{ t.SFX[n]=function(d){ L.push(n); }; });
  t.snd.on=true; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const mv=async(f,to)=>{ const m=t.legal().find(x=>x.from===f&&x.to===to); if(!m) return 'NOMOVE'+f+'-'+to; t.doMove(m); await sleep(1600); };
  const res=[];
  for(const [f,to] of [[52,36],[13,21],[59,31],[14,22],[31,22]]){ res.push(await mv(f,to)); res.push(L.splice(0).join('+')); }
  return res;});
 console.log(JSON.stringify(r)); await b.close();})();
