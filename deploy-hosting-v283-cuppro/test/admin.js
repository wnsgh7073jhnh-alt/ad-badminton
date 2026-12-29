const {chromium,devices}=require('playwright');const fs=require('fs');let src=fs.readFileSync(process.argv[3],'utf8');const F=process.argv[2];
const S=(name,plan,x)=>({settings:{name,plan,teamPwVer:1,...x}});const T=Date.now(),D=864e5;let C={addiction:S('ADDICTION','test'),wave:S('TEAM WAVE','test'),yonex:S('YONEX','pro'),wings:S('WINGS','pro'),smash:S('스매시','standard'),fr:S('무료','free')};const roster={};
const FB=eval(src.match(/const FB=(`[\s\S]*?`);\n/)[1]);
(async()=>{const b=await chromium.launch();for(const d of ['iPhone 14','Galaxy S9+']){const x=await b.newContext(devices[d]&&{...devices[d],defaultBrowserType:undefined}),p=await x.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u==='http://t.test/admin.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(F,'utf8')});if(u.includes('firebase-app-compat'))return r.fulfill({contentType:'text/javascript',body:FB});r.fulfill({status:200,body:'',contentType:'text/javascript'});});
for(const c of Object.keys(C)){await p.goto('about:blank');await p.goto('http://t.test/admin.html#c='+c+'&t=feat');await p.waitForTimeout(900);
const r=await p.evaluate(c=>{const l=[...document.querySelectorAll('label,.feat,.sw')].find(e=>e.textContent.includes('대회 대진표'));const i=l&&l.querySelector('input');return {on:featOn(c,'cup'),plan:planOf(c),row:!!l,chk:i&&i.checked,dis:i&&i.disabled,over:document.documentElement.scrollWidth>innerWidth+1}},c);console.log(d,c,JSON.stringify(r));
if(c==='wings'&&d==='iPhone 14')await p.screenshot({path:'/tmp/adm.png',fullPage:true});}
console.log('오류',er);await x.close();}await b.close();})();
