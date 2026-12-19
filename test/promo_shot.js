// Kuvakaappaus korotusvalinnasta: node test/promo_shot.js <w|b> <leveys> <ulos.png> [2]
const {chromium}=require('playwright');
(async()=>{
 const [col,w,out,d]=[process.argv[2]||'w',+process.argv[3]||390,process.argv[4]||'promo.png',process.argv[5]];
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:w,height:w>700?900:844},deviceScaleFactor:2});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:require('fs').readFileSync(process.env.REAL3||'test/fake_three.js','utf8')}));
 await p.route(/fonts\./,r=>r.abort());
 await p.goto('file://'+process.cwd()+'/shakki_test.html'); await p.waitForTimeout(2500);
 if(d==='2') await p.evaluate(()=>document.getElementById('dim2b').click());
 await p.click('#setupGo'); await p.waitForTimeout(800); await p.waitForTimeout(800);
 await p.evaluate(c=>{ const t=window.__t; t.setPos(c==='w'?'7k/P7/8/8/8/8/8/4K3 w - - 0 1':'4k3/8/8/8/8/8/p7/7K b - - 0 1'); },col);
 await p.waitForTimeout(400);
 await p.evaluate(c=>{ const t=window.__t; if(c==='w'){ t.onSquare(8); t.onSquare(0);} else { t.onSquare(48); t.onSquare(56);} },col);
 await p.waitForTimeout(500); await p.screenshot({path:out}); console.log(out); await b.close();})();
