const {chromium}=require('playwright');
(async()=>{
 const real=process.argv[2]==='real';
 const b=await chromium.launch(real?{args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}:{});
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:require('fs').readFileSync(real?'real_three.js':'test/fake_three.js','utf8')}));
 await p.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p.goto('file://'+process.cwd()+'/shakki_test.html'); await p.waitForTimeout(real?2500:500);
 await p.click('[data-k=mode][data-v="two"]'); await p.click('#setupGo'); await p.waitForTimeout(real?2500:300);
 await p.click('#dim2b'); await p.waitForTimeout(300);
 const info=()=>p.evaluate(()=>{const r=document.getElementById('b2d').getBoundingClientRect();return {hidden:document.getElementById('b2d').hidden,x:r.x,w:r.width,h:r.height,sw:document.documentElement.scrollWidth,btn:document.getElementById('dim2b').getAttribute('aria-pressed'),pieces:document.querySelectorAll('#b2d .q i,#b2d .q .gl2').length}});
 console.log(JSON.stringify(await info()));
 // play e2-e4 by clicking squares: e2 index 52 -> click
 const q=i=>p.click('#b2d .q[data-i="'+i+'"]');
 await q(52); console.log('targets',await p.evaluate(()=>document.querySelectorAll('#b2d .tdot,#b2d .tcap').length));
 await q(36); await p.waitForTimeout(400);
 console.log('turn',await p.evaluate(()=>window.__t.cur().turn),'last',await p.evaluate(()=>document.querySelectorAll('#b2d .last').length),'thr',await p.evaluate(()=>document.querySelectorAll('#b2d .thr').length));
 await p.screenshot({path:'d2.png',timeout:120000});
 await p.click('#dim3b'); await p.waitForTimeout(500); console.log(JSON.stringify(await info()), errs);
 await b.close();
})();
