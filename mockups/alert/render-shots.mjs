import {chromium} from '/workspace/babysit-app/node_modules/playwright/index.mjs';
const O='/workspace/babysit-app/mockups/',U='http://localhost:8123/';
const b=await chromium.launch();
async function scene(unpaid){const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();await p.goto(U+'?v='+Date.now());await p.evaluate(()=>__ls.ready);
 await p.click('text=Add a kid');await p.fill('#fn','Jones');await p.fill('#fp','Parent Jones');await p.click('#fs');await p.fill('#kn','Kid Jones');await p.click('#ks');
 await p.evaluate(async(unpaid)=>{const D=__ls.D(),F=D.families[0].id,a=D.kids[0];D.visits=[];
  for(const d of ['2026-10-27','2026-10-28','2026-11-03','2026-11-04'])D.visits.push({id:d,kid:a.id,in:+new Date(d+'T08:00'),out:+new Date(d+'T15:00')});
  D.weeks={[F+'|2026-10-26']:{override:150,pay:[],adj:[]},[F+'|2026-11-02']:{override:150,pay:unpaid?[]:[{amt:150,t:+new Date('2026-11-05T12:00'),note:'Cash'}],adj:[]}};
  localStorage.removeItem('littlestars.pdseen');__ls.setNow(+new Date('2026-11-06T18:00:00'));await __ls.save()},unpaid);
 await p.keyboard.press('Escape').catch(()=>{});return p}
const go=async(p,t,bv)=>{await p.evaluate(([t,bv])=>{document.querySelectorAll('.pd-modal').forEach(m=>m.remove());if(bv)document.querySelector('nav [data-tab='+t+']').click();},[t,bv]);await p.click(`nav [data-tab=${t}]`);if(bv){const s=p.locator(`[data-bv=${bv}]`);if(await s.count())await s.click()}await p.waitForTimeout(700)};
// A: Simon's real case (paid)
let p=await scene(false);
await go(p,'bills','week');await p.locator('.invoice',{hasText:'Nov 2'}).first().scrollIntoViewIfNeeded();await p.waitForTimeout(400);await p.screenshot({path:O+'paidprev/app-nov2-card.png'});
await p.locator('.invoice',{hasText:'Nov 9'}).first().scrollIntoViewIfNeeded().catch(()=>{});await p.waitForTimeout(300);await p.screenshot({path:O+'paidprev/app-nov9-card.png'});
await go(p,'bills','money');await p.screenshot({path:O+'paidprev/app-money-panel.png'});
await go(p,'bills','month');await p.screenshot({path:O+'paidprev/app-statement-top.png'});await p.mouse.wheel(0,700);await p.waitForTimeout(400);await p.screenshot({path:O+'paidprev/app-statement-bottom.png'});
await go(p,'here');await p.screenshot({path:O+'paidprev/app-home.png'});
require_txt:{const t=await p.evaluate(()=>{const F=__ls.D().families[0].id;return __ls.invText(__ls.weekBill(F,F+'|2026-11-02'))});(await import('fs')).writeFileSync(O+'paidprev/share-text-nov2.txt',t)}
// B: example if Oct 26 had NOT been paid
p=await scene(true);
await go(p,'kids');await go(p,'here');await p.waitForTimeout(500);await p.screenshot({path:O+'alert/1-popup-once.png'});
await p.click('[data-pdok]').catch(()=>{});await p.waitForTimeout(300);await p.screenshot({path:O+'alert/2-home-strip.png'});
await go(p,'bills','week');const c=p.locator('.invoice.pd-alert').first();await c.scrollIntoViewIfNeeded();
await p.evaluate(()=>document.querySelectorAll('.pd-alert').forEach(e=>{e.style.animationPlayState='paused';e.style.animationDelay='0s'}));await p.screenshot({path:O+'alert/3-card-pulse-low.png'});
await p.evaluate(()=>document.querySelectorAll('.pd-alert').forEach(e=>{e.style.animationDelay='-0.8s'}));await p.waitForTimeout(100);await p.screenshot({path:O+'alert/4-card-pulse-high.png'});
await go(p,'bills','money');await p.screenshot({path:O+'alert/5-money-panel-pastdue.png'});
await b.close();
