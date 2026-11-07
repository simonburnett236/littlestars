// MOCKUP ONLY: Android home-screen widget + notification shade for Little Stars Live pay. No app code changed.
import {chromium} from '/workspace/babysit-app/node_modules/playwright/index.mjs';
// Live pay rule: builds up ONLY while a kid is checked in. Rate = $37.50 / typical care day (avg checked-in length from past records, else 9h); cap $37.50/day, $150/week Mon–Thu.
const AVG_H=7.5,RATE=37.5/AVG_H,mon=+new Date('2026-11-02T00:00');
const H=(d,h,m)=>+new Date(`2026-11-0${d}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
const SESS={tue:[[H(2,8,0),H(2,15,30)],[H(3,8,2),null]],tueoff:[[H(2,8,0),H(2,15,30)],[H(3,8,2),H(3,15,30)]],thu:[[H(2,8,0),H(2,15,30)],[H(3,8,0),H(3,15,30)],[H(4,8,0),H(4,15,30)],[H(5,8,0),H(5,15,45)]]};
function earn(sess,t){const day=[0,0,0,0];for(const [a,b0] of sess){const b=Math.min(b0??t,t);const i=Math.floor((a-mon)/864e5);if(i<0||i>3||b<=a)continue;day[i]+=(b-a)/36e5*RATE}
 const dd=day.map(v=>Math.min(37.5,v));return{dd,total:Math.min(150,dd.reduce((s,v)=>s+v,0))}}
const O='/workspace/babysit-app/mockups/widget/';
const base=`*{box-sizing:border-box}body{margin:0;width:412px;height:915px;font-family:Inter,system-ui,sans-serif;overflow:hidden;position:relative;background:radial-gradient(circle at 20% 10%,#7d8fd0,transparent 50%),radial-gradient(circle at 90% 80%,#b07bb8,transparent 50%),linear-gradient(160deg,#2c3654,#5a4f7e)}
.sb{height:34px;display:flex;justify-content:space-between;align-items:center;padding:0 18px;color:#fff;font-size:14px;font-weight:600}.sb .ic{display:flex;gap:8px;align-items:center}
.w{margin:40px 16px 0;border-radius:28px;padding:16px 18px;background:linear-gradient(150deg,#f4fbf6,#d9f2e3);box-shadow:0 18px 40px #0005,inset 0 1px 0 #fff;color:#1f5c3d;position:relative;overflow:hidden}
.w.off{background:linear-gradient(150deg,#f7f6fb,#e7e4f2);color:#3d4566}
.w::after{content:"";position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:radial-gradient(#ffffff99,transparent 70%)}
.top{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;letter-spacing:.6px;text-transform:uppercase}.live{display:flex;align-items:center;gap:6px}.dot{width:10px;height:10px;border-radius:50%;background:#2ecc71;box-shadow:0 0 0 4px #2ecc7133}.dot.grey{background:#9aa0b8;box-shadow:none}
.row{display:flex;align-items:center;gap:16px;margin-top:12px}.ring{flex:0 0 92px;height:92px;border-radius:50%;background:conic-gradient(#2e8a57 var(--p),#ffffffaa 0);display:grid;place-items:center;box-shadow:0 6px 14px #2e8a5733}.ring span{width:70px;height:70px;border-radius:50%;background:#f4fbf6;display:grid;place-items:center;font-weight:900;color:#1f7a4a}
.off .ring{background:conic-gradient(#7a84b0 var(--p),#ffffffaa 0)}.off .ring span{background:#f7f6fb;color:#3d4566}
.amt{font-size:42px;font-weight:900;letter-spacing:-1px;color:#1f7a4a}.off .amt{color:#3d4566}.amt small{font-size:18px;opacity:.7}.sub{font-size:13px;opacity:.85}
.days{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:14px;text-align:center;font-size:12px;font-weight:700}.d b{display:grid;place-items:center;margin:0 auto 3px;width:28px;height:28px;border-radius:50%;background:#fff;border:2px solid #b9e3c8;color:#2e8a57;font-size:13px}
.d.done b{background:linear-gradient(145deg,#6cc58f,#2e8a57);color:#fff;border:0}.d.now b{background:conic-gradient(#2e8a57 var(--p),#fff 0);border:2px solid #2e8a57}
.foot{margin-top:10px;font-size:11px;opacity:.7;display:flex;justify-content:space-between}
.apps{position:absolute;bottom:40px;left:0;right:0;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;padding:0 26px}.app{text-align:center;color:#fff;font-size:12px}.app i{display:block;width:58px;height:58px;margin:0 auto 6px;border-radius:18px;background:#ffffff30;box-shadow:0 6px 14px #0003;font-style:normal;font-size:28px;line-height:58px}
.cap{position:absolute;left:16px;right:16px;top:380px;color:#fff;font-size:13px;background:#0005;border-radius:14px;padding:10px 12px;line-height:1.4}`;
const sb=(t,n)=>`<div class="sb"><span>${t}</span><span class="ic">${n?'<span title="Little Stars">⭐</span>':''}📶 🔋</span></div>`;
function widget(on,t,key){const E=earn(SESS[key],t),dd=['Mon','Tue','Wed','Thu'].map((n,i)=>({n,f:E.dd[i]/37.5}));const c=Math.round(E.total*100),pct=c/150;
 return `<div class="w ${on?'':'off'}"><div class="top"><span class="live"><span class="dot ${on?'':'grey'}"></span>${on?'Live · in care':'Paused · no kids in'}</span><span>⭐ Little Stars</span></div>
 <div class="row"><div class="ring" style="--p:${pct}%"><span>${Math.round(pct)}%</span></div><div><div class="amt">$${Math.floor(c/100)}<small>.${String(c%100).padStart(2,'0')}</small></div><div class="sub">earned this week · of $150.00</div><div class="sub">Jones · week of Mon, Nov 2</div></div></div>
 <div class="days">${dd.map(d=>`<div class="d ${d.f>=1?'done':d.f>0?'now':''}" style="--p:${d.f*100}%"><b>${d.f>=1?'✓':''}</b>${d.n}</div>`).join('')}</div>
 <div class="foot"><span>${on?'Updates every minute · ~$5.00/hr':'Frozen at last check-out'}</span><span>${on?'In since 8:02 AM':'Paused · last care Tue 3:30 PM'}</span></div></div>`}
const apps=`<div class="apps">${['📞 Phone','💬 Messages','📷 Camera','⭐ Little Stars'].map(a=>`<div class="app"><i>${a.split(' ')[0]}</i>${a.split(' ').slice(1).join(' ')}</div>`).join('')}</div>`;
const shade=`<div style="position:absolute;inset:0;background:#1d2233ee;backdrop-filter:blur(8px)"></div><div style="position:relative;padding:0 12px">${sb('12:00','1')}
<div style="color:#fff;font-size:44px;font-weight:300;margin:16px 8px 2px">12:00</div><div style="color:#cfd3e6;margin:0 8px 18px">Tue, Nov 3</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px">${['📶','🔦','🔕','✈️'].map(x=>`<div style="height:56px;border-radius:18px;background:#ffffff1f;display:grid;place-items:center;font-size:22px">${x}</div>`).join('')}</div>
<div style="color:#aab0c8;font-size:12px;font-weight:700;margin:0 8px 6px;letter-spacing:.5px">SILENT</div>
<div style="background:#f4fbf6;border-radius:22px;padding:14px 16px;color:#1f5c3d;box-shadow:0 8px 20px #0004">
 <div style="display:flex;align-items:center;gap:8px;font-size:12px;color:#557"><span>⭐</span><b>Little Stars</b><span>· Live pay · ⏱ 3:58:12</span><span style="margin-left:auto">🔕</span></div>
 <div style="font-weight:800;font-size:16px;margin-top:6px">Live pay · Jones in care</div>
 <div style="font-size:14px;margin-top:2px">${'$'+earn(SESS.tue,+new Date('2026-11-03T12:00')).total.toFixed(2)} earned this week of $150.00 · ~$5.00/hr</div>
 <div style="height:8px;border-radius:99px;background:#d9f2e3;margin-top:10px;overflow:hidden"><i style="display:block;width:${(earn(SESS.tue,+new Date('2026-11-03T12:00')).total/1.5).toFixed(1)}%;height:100%;background:linear-gradient(90deg,#6cc58f,#2e8a57)"></i></div></div>
<div class="cap" style="top:470px;background:#ffffff14">Quiet, low-priority notification: no sound, no vibration, no pop-up. Shown only while a kid is checked in, paused and removed at the last check-out. It's the only ongoing notification. Past-due alerts stay in the app.</div></div>`;
const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2})).newPage();
const shot=async(html,n)=>{await p.setContent(`<style>${base}</style>${html}`);await p.screenshot({path:O+n})};
await shot(sb('12:00',1)+widget(true,+new Date('2026-11-03T12:00'),'tue')+`<div class="cap">In care (a kid is checked in): pay builds at ~$5.00/hr ($37.50 ÷ Jones's usual 7.5 h day), the widget refreshes every minute, and the in-app timer ticks every second.</div>`+apps,'a-widget-in-care.png');
await shot(sb('6:30 PM',0)+widget(false,+new Date('2026-11-03T18:30'),'tueoff')+`<div class="cap">No kids checked in: Live pay is paused at the amount from the last check-out, with no notification. The widget refreshes about every 30 min.</div>`+apps,'b-widget-off-care.png');
await shot(shade,'c-notification-shade.png');await b.close();
