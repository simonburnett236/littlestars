// MOCKUP ONLY: injects a "Live pay" card into the real app (real styles/header/nav). No app code or billing math changed.
import {chromium} from '/workspace/babysit-app/node_modules/playwright/index.mjs';
const O='/workspace/babysit-app/mockups/livepay/',U='http://localhost:8123/';
const CSS=`.live{border-radius:24px;padding:18px;margin:0 0 14px;background:linear-gradient(150deg,#effaf3,#d9f2e3);box-shadow:0 1px 0 #fff inset,0 12px 28px #2e8a5726,0 2px 6px #2730460f;position:relative;overflow:hidden;color:#1f5c3d}
.live::after{content:"";position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:radial-gradient(#ffffff88,transparent 70%)}
.live .top{display:flex;align-items:center;gap:8px;font-weight:800;text-transform:uppercase;letter-spacing:.6px;font-size:.8rem}.live .dot{width:10px;height:10px;border-radius:50%;background:#2ecc71;box-shadow:0 0 0 0 #2ecc7188;animation:lp 1.6s infinite}@keyframes lp{70%{box-shadow:0 0 0 10px #2ecc7100}}
.live .row2{display:flex;align-items:center;gap:16px;margin-top:10px}.live .amt{font-size:2.6rem;font-weight:900;letter-spacing:-1px;color:#1f7a4a;font-variant-numeric:tabular-nums}.live .amt small{font-size:1.1rem;opacity:.7}
.live .sub{font-size:.9rem;opacity:.85}.live .bar{height:12px;border-radius:99px;background:#ffffffaa;box-shadow:inset 0 1px 3px #0002;margin:14px 0 8px;overflow:hidden}.live .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#6cc58f,#2e8a57)}
.live .days{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px;text-align:center;font-size:.8rem;font-weight:700}.live .d b{display:grid;place-items:center;margin:0 auto 4px;width:34px;height:34px;border-radius:50%;background:#fff;border:2px solid #b9e3c8;color:#2e8a57}
.live .d.done b{background:linear-gradient(145deg,#6cc58f,#2e8a57);color:#fff;border:0}.live .d.now b{background:conic-gradient(#2e8a57 var(--p),#fff 0);border:2px solid #2e8a57;color:#1f5c3d}
.live .ring{flex:0 0 86px;height:86px;border-radius:50%;background:conic-gradient(#2e8a57 var(--p),#ffffffaa 0);display:grid;place-items:center;box-shadow:0 6px 14px #2e8a5733}.live .ring span{width:66px;height:66px;border-radius:50%;background:#f4fbf6;display:grid;place-items:center;font-weight:900;color:#1f7a4a}
.live .foot{font-size:.78rem;opacity:.75;margin-top:10px}`;
function card(t){const mon=new Date('2026-11-02T00:00'),per=150/4,days=['Mon','Tue','Wed','Thu'];let earned=0;const dd=days.map((n,i)=>{const s=+mon+i*864e5,f=Math.min(1,Math.max(0,(t-s)/864e5));earned+=f*per;return{n,f}});
 const c=Math.round(earned*100),pct=c/150,cents='.'+String(c%100).padStart(2,'0'),whole=Math.floor(c/100);
 return `<div class="live" data-livepay><div class="top"><span class="dot"></span>Live pay · Jones · week of Mon, Nov 2</div>
 <div class="row2"><div class="ring" style="--p:${pct}%"><span>${Math.round(pct)}%</span></div><div><div class="amt">$${whole}<small>${cents}</small></div><div class="sub">${c>=15000?'✓ Week complete · $150.00 earned':'earned so far this week · of $150.00'}</div></div></div>
 <div class="bar"><i style="width:${pct}%"></i></div>
 <div class="days">${dd.map(d=>`<div class="d ${d.f>=1?'done':d.f>0?'now':''}" style="--p:${d.f*100}%"><b>${d.f>=1?'✓':d.f>0?'':''}</b>${d.n}<br><small>$${(d.f*per).toFixed(2)}</small></div>`).join('')}</div>
 <div class="foot">Accrues evenly across each Mon–Thu day ($37.50/day). For tracking only. Doesn't change bills or what's owed.</div></div>`}
const b=await chromium.launch();
for(const [name,t] of [['1-live-pay-tue-midday','2026-11-03T12:00:00'],['2-live-pay-thu-complete','2026-11-06T09:00:00']]){
 const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();await p.goto(U+'?v='+Date.now());await p.evaluate(()=>__ls.ready);
 await p.click('text=Add a kid');await p.fill('#fn','Jones');await p.fill('#fp','Parent Jones');await p.click('#fs');await p.fill('#kn','Kid Jones');await p.click('#ks');
 await p.click('nav [data-tab=here]');await p.waitForTimeout(500);
 const ts=+new Date(t);await p.evaluate(([css,html])=>{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);document.querySelector('main,#view')?.insertAdjacentHTML('afterbegin',html)},[CSS,card(ts)]);
 await p.waitForTimeout(300);await p.screenshot({path:O+name+'.png'});await ctx.close()}
await b.close();
