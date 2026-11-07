// MOCKUP ONLY: family check-in on the real Here screen. Kids are grouped under a family header you tap to check in the whole family.
import {chromium} from '/workspace/babysit-app/node_modules/playwright/index.mjs';
const O='/workspace/babysit-app/mockups/familycheckin/',U='http://localhost:8123/';
const CSS=`.famgrp{border-radius:24px;padding:12px;margin:0 0 14px;background:linear-gradient(150deg,#ffffffd0,#f1eff8);box-shadow:0 10px 24px #2730461a,inset 0 1px 0 #fff}
.famhd{display:flex;align-items:center;gap:10px;width:100%;border:0;border-radius:18px;padding:12px 14px;margin-bottom:10px;font:inherit;font-weight:800;font-size:1.05rem;color:#fff;background:linear-gradient(145deg,#6a7bb0,#4a5688);box-shadow:0 6px 14px #4a568840,inset 0 1px 0 #ffffff55}
.famhd.allin{background:linear-gradient(145deg,#6cc58f,#2e8a57)}.famhd.some{background:linear-gradient(145deg,#ffc94d,#e09a00);color:#4a3200}
.famhd .ct{margin-left:auto;font-size:.8rem;font-weight:700;background:#ffffff33;border-radius:99px;padding:4px 10px}.tapcue{outline:3px dashed #2e8a57;outline-offset:3px}
.note{font-size:.8rem;color:#556;margin:-6px 4px 12px}`;
async function group(p,cue){await p.evaluate(([css,cue])=>{if(!document.getElementById('fmcss')){const s=document.createElement('style');s.id='fmcss';s.textContent=css;document.head.appendChild(s)}
 const D=__ls.D(),grid=document.querySelector('#view .grid');if(!grid)return;const cards=[...grid.querySelectorAll('.kid')];
 const out=D.families.map(f=>{const ks=D.kids.filter(k=>k.family===f.id),inN=ks.filter(k=>cards.find(c=>c.dataset.kid===k.id)?.classList.contains('in')).length;
  const cls=inN===ks.length?'allin':inN?'some':'';const lab=inN===ks.length?`✓ All ${ks.length} in · tap to check out`:inN?`${inN} of ${ks.length} in · tap to check in rest`:`Tap to check in all ${ks.length}`;
  const g=document.createElement('div');g.className='famgrp';g.innerHTML=`<button class="famhd ${cls} ${cue===f.name?'tapcue':''}">👪 ${f.name}<span class="ct">${lab}</span></button><div class="grid"></div>`;
  ks.forEach(k=>{const c=cards.find(c=>c.dataset.kid===k.id);if(c)g.querySelector('.grid').appendChild(c)});return g});
 grid.replaceWith(...out);document.querySelectorAll('.toast').forEach(t=>t.remove());scrollTo(0,0);document.querySelectorAll('.kid').forEach(k=>{k.style.animation='none';k.style.opacity=1})},[CSS,cue]);await p.waitForTimeout(300)}
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();
await p.goto(U+'?v='+Date.now());await p.evaluate(()=>__ls.ready);
await p.click('text=Add a kid');await p.fill('#fn','Jones');await p.fill('#fp','Parent Jones');await p.click('#fs');await p.fill('#kn','Ava Jones');await p.click('#ks');
await p.click('#ak');await p.fill('#kn','Ben Jones');await p.click('#ks');
await p.evaluate(async()=>{const D=__ls.D(),f=D.families[0];D.families.push({...JSON.parse(JSON.stringify(f)),id:'smithfam',name:'Smith'});D.kids.push({...JSON.parse(JSON.stringify(D.kids[0])),id:'mia',name:'Mia Smith',family:'smithfam',notes:''});await __ls.save()});
await p.click('nav [data-tab=kids]');await p.click('nav [data-tab=here]');await p.waitForTimeout(2500);
const jones=await p.evaluate(()=>__ls.D().kids.filter(k=>k.family===__ls.D().families[0].id).map(k=>k.id));
await group(p,'Jones');await p.screenshot({path:O+'1-family-list-before-tap.png'});
// tap Jones = check in every Jones kid (real check-in through the app)
for(const id of jones){await p.click(`[data-toggle="${id}"]`);await p.waitForTimeout(250)}
await p.waitForTimeout(1500);await p.waitForTimeout(2500);await group(p,'');await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<div class="toast">👪 Jones checked in · 2 kids · Live pay started</div>'));await p.screenshot({path:O+'2-jones-tapped-all-in.png'});
// one Jones kid checked out individually
await p.click(`[data-toggle="${jones[1]}"]`);await p.waitForTimeout(2500);await group(p,'');await p.screenshot({path:O+'3-one-kid-out.png'});
await b.close();
