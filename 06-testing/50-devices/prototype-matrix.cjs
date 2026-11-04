/**
 * @file 06-testing/50-devices/prototype-matrix.cjs
 * @purpose Interim device-matrix check for the phone-remote prototype (D01–D12 + extra 320/landscape cases) until device-matrix.spec.ts exists
 * @usage pnpm devices:prototype   (uses the pre-installed Playwright Chromium)
 * @standards MOB-01, MOB-02, MOB-04, MOB-05
 */
const { chromium } = require('playwright');
const path=require('node:path');
const file = 'file://' + path.resolve(process.argv[2] || '01-design/20-ui-ux/prototypes/phone-remote/index.html');
const cases = [
 ['D01 320x568',320,568,1],['D02 360x780',360,780,1],['D03 375x667',375,667,1],['D04 393x852',393,852,1],
 ['D05 412x915',412,915,1],['D06 440x956',440,956,1],['D07 Flip 360x748',360,748,1],['D08 Fold 673x841',673,841,1],
 ['D09 tablet 768x1024',768,1024,1],['D10 landscape 852x393',852,393,1],['D10b landscape 568x320',568,320,1],
 ['D11 text200 360x780',360,780,2],['D11b text200 320x568',320,568,2],['D12 1024x768',1024,768,1]];
(async()=>{const b=await chromium.launch();let fail=0;
for(const [n,w,h,z] of cases){const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
 await p.goto(file); if(z>1) await p.addStyleTag({content:`html{font-size:${16*z}px}`});
 await p.click('#next'); await p.waitForTimeout(50);
 const r=await p.evaluate(()=>{const de=document.documentElement;const out={hscroll:de.scrollWidth>innerWidth+1,small:[],off:[]};
  for(const el of document.querySelectorAll('button')){if(el.closest('dialog'))continue;const b=el.getBoundingClientRect();
   if(b.width<47.5||b.height<47.5)out.small.push(el.id||el.textContent.trim().slice(0,12)+` ${b.width|0}x${b.height|0}`);
   if(b.right>innerWidth+1||b.left<-1)out.off.push(el.id||el.textContent.trim().slice(0,12));}
  for(const id of ['next','back']){const b=document.getElementById(id).getBoundingClientRect();
   if(b.height<55.5)out.small.push(id+' <56');if(b.bottom>innerHeight+1||b.top<0)out.off.push(id+' not in viewport');}
  const nm=document.getElementById('name').getBoundingClientRect();if(nm.right>innerWidth+1)out.off.push('name');return out;});
 const ok=!r.hscroll&&!r.small.length&&!r.off.length; if(!ok)fail++;
 console.log((ok?'PASS ':'FAIL ')+n, ok?'':JSON.stringify(r));
 if(process.env.SHOTS) await p.screenshot({path:path.join(process.env.SHOTS,n.split(' ')[0]+'.png')});
 await p.close();}
await b.close();process.exit(fail?1:0);})();
