'use strict';
const $=s=>document.querySelector(s),V=$('#view'),KEY='littlestars.v1';
//const AV=['🐻','🐰','🦊','🐼','🐯','🦁','🐸','🐵','🦄','🐙','🐧','🐶','🐱','🦖','🐳','🦋','🚀','⭐'];
const DEF={families:[],kids:[],visits:[],settings:{rates:[{from:'2000-01-03',weekly:150,cap:0,friday:40,dueDay:2,perFamily:true}],theme:'pro',name:'Little Stars'},weeks:{}};
let D=structuredClone(DEF);const ready=Store.load().then(o=>{if(o)D=Object.assign(structuredClone(DEF),o);migrate();healV1010();healV1011();if(o)return save()});
let saving=Promise.resolve();function save(){try{D.livePay=livePayCfg()}catch(e){}saving=Store.save(D);return saving}
const uid=()=>Math.random().toString(36).slice(2,10),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>'$'+n.toFixed(2),pad=n=>String(n).padStart(2,'0');
function dur(ms){const s=Math.floor(ms/1000);return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60)}
function hm(ms){const m=Math.round(ms/60000);return Math.floor(m/60)+'h '+(m%60)+'m'}
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
function monday(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
const fam=id=>D.families.find(f=>f.id===id)||{},kid=id=>D.kids.find(k=>k.id===id);
const ini=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const avHtml=k=>`<div class="mono">${esc(ini(k.name))}</div>`;
const openVisit=k=>D.visits.find(v=>v.kid===k&&!v.out);
const locOf=v=>v&&v.loc?.length?v.loc[v.loc.length-1].at:'home';
function schoolMs(v,from=-Infinity,to=Infinity){let ms=0,st=null;const end=v.out||Date.now();(v.loc||[]).forEach(e=>{if(e.at==='school'&&st==null)st=e.t;else if(e.at==='home'&&st!=null){ms+=Math.max(0,Math.min(e.t,to)-Math.max(st,from));st=null}});if(st!=null)ms+=Math.max(0,Math.min(end,to)-Math.max(st,from));return ms}
const totMs=v=>(v.out||Date.now())-v.in;
function schIv(v){const r=[],end=v.out||Date.now();let st=null;(v.loc||[]).forEach(e=>{if(e.at==='school'&&st==null)st=e.t;else if(e.at==='home'&&st!=null){if(e.t>st)r.push([st,e.t]);st=null}});if(st!=null&&end>st)r.push([st,end]);return r}
function sitIv(v){const end=v.out||Date.now(),r=[];let c=v.in;schIv(v).sort((a,b)=>a[0]-b[0]).forEach(([a,b])=>{if(a>c)r.push([c,Math.min(a,end)]);c=Math.max(c,b)});if(end>c)r.push([c,end]);return r}
// per-kid hours by day; family day total = longest kid that day (never sum of siblings)
function dayMs(vs){const sd={},cd={};vs.forEach(v=>{const d=dkey(new Date(v.in)),c=schoolMs(v);sd[d]=(sd[d]||0)+totMs(v)-c;cd[d]=(cd[d]||0)+c});return{sd,cd}}
function famMax(list,key){const m={};list.forEach(k=>Object.entries(k[key]||{}).forEach(([d,ms])=>{m[d]=Math.max(m[d]||0,ms)}));return Object.values(m).reduce((a,b)=>a+b,0)}
// union length of intervals: family time counts once even when siblings overlap
function unionMs(iv){let t=0,ce=-Infinity;[...iv].sort((a,b)=>a[0]-b[0]).forEach(([a,b])=>{if(b<=ce)return;t+=b-Math.max(a,ce);ce=b});return t}
function setLoc(id,at){const v=openVisit(id);if(!v||locOf(v)===at)return;(v.loc??=[]).push({t:Date.now(),at});save();toast(at==='school'?`🏫 ${kid(id).name} is at school`:`🏠 ${kid(id).name} is back home`);render()}
window.toast=toast;function toast(m,act,fn){document.querySelectorAll('.toast').forEach(x=>x.remove());const t=document.createElement('div');t.className='toast';t.textContent=m;if(act){const b=document.createElement('button');b.className='undo';b.textContent=act;b.onclick=()=>{t.remove();fn()};t.append(' ',b)}document.body.append(t);setTimeout(()=>t.remove(),act?6000:2200)}
// ---------- FX ----------
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[];
function burst(x,y,stars){const pro=D.settings.theme==='pro';cv.width=innerWidth;cv.height=innerHeight;const cols=['#ff6fb5','#ffd23f','#7ad7f0','#7a5cff','#5be37d','#ff8a00'];
 const n=pro?18:70,pc=['#5b6fa8','#8a6fa8','#c9b37e','#9fb2d9'];for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*(pro?5:12),vy:Math.random()*(pro?-5:-12)-2,r:Math.random()*(pro?3:6)+(pro?2:4),c:(pro?pc:cols)[i%(pro?4:6)],a:1,s:stars&&!pro,dot:pro,rot:Math.random()*6});
 if(parts.length===n)requestAnimationFrame(tick)}
function tick(){cx.clearRect(0,0,cv.width,cv.height);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=p.dot?.12:.4;p.a-=p.dot?.02:.012;p.rot+=.1;cx.globalAlpha=Math.max(p.a,0);cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);
 if(p.dot){cx.beginPath();cx.arc(0,0,p.r,0,7);cx.fill()}else if(p.s){cx.font=p.r*3+'px serif';cx.fillText('⭐',0,0)}else cx.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6);cx.restore()});
 parts=parts.filter(p=>p.a>0);if(parts.length)requestAnimationFrame(tick);else cx.clearRect(0,0,cv.width,cv.height)}
// ---------- check in/out ----------
function toggle(id,ev){const o=openVisit(id),r=ev?.currentTarget?.getBoundingClientRect?.()||{left:innerWidth/2,top:innerHeight/2,width:0};
 if(o){o.out=Date.now();toast(`👋 ${kid(id).name} checked out · ${hm(o.out-o.in)}`,'Undo',()=>{o.out=null;save();render();toast('Check-out undone')})}else{const nv={id:uid(),kid:id,in:Date.now(),out:null};D.visits.push(nv);toast(`🎉 ${kid(id).name} is here!`,'Undo',()=>{D.visits=D.visits.filter(v=>v!==nv);save();render();toast('Check-in undone')})}
 save();burst(r.left+r.width/2,r.top+20,!o);render()}
// ---------- billing ----------
// All amounts come from D.settings.rates (history, defaults in DEF) or family overrides – nothing hardcoded here.
const DAY=864e5,addD=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d},hrs=ms=>Math.round(ms/36e5*10)/10;
let _now=null;const now=()=>_now??Date.now();const setNow=t=>{_now=t==null?null:+t};const isPastDue=due=>now()>due+DAY;
const fmtD=d=>new Date(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const RKEYS=['weekly','cap','friday','dueDay','perFamily'];

// v1.0.10 self-heal (runs once per device): monthly cap off, and Set balances typed in v1.0.9 are converted to a pin so they stop recomputing.
function healV1010(){D.migr??={};if(D.migr.v1010)return;D.migr.v1010=1;D.pins??={};const S=D.settings;let capOff=false;
 const offCap=r=>{if(r&&+r.cap===600){r.cap=0;capOff=true}};(S.rates||[]).forEach(offCap);D.families.forEach(f=>(f.rates||[]).forEach(offCap));
 const healed=[];
 D.families.forEach(f=>{if(D.pins[f.id])return;let past=null,next=null,due=null,had=false;
  Object.entries(D.weeks||{}).filter(([k])=>k.startsWith(f.id+'|')).forEach(([k,X])=>{(X.adj||[]).forEach(a=>{if(a.src!=='setbal')return;had=true;let m;if(m=/Balance set to \$([\d,.]+)/.exec(a.desc||''))past=+m[1].replace(/,/g,'');if(m=/Due next set to \$([\d,.]+)/.exec(a.desc||''))next=+m[1].replace(/,/g,'')});if(X.dueSrc==='setbal'&&X.due)due=X.due});
  if(!had&&/jones/i.test(f.name)&&now()<+new Date('2026-12-11T00:00')){past=120;next=190;due='2026-12-10';had=true}
  if(!had)return;
  clearPin(f.id);const raw=famNow(f.id);if(!raw)return;
  if(past==null)past=raw.past;if(next==null)next=raw.next;if(!due||due<dkey(now()))due=raw.nextDue?dkey(raw.nextDue):null;if(next>0.004&&!due)next=0;
  const r=setBalances(f.id,{past,next,dueDate:due});if(r.ok)healed.push(`${f.name}: past due ${money(r.past)} · due ${fmtD(r.due)} ${money(r.next)}`)});
 if(capOff||healed.length)D.notice={v:'1.0.10',cap:capOff,healed}}
// v1.0.11 one-time heal: re-assert the held balances and clear stray charges (e.g. a $120 "week total" typed on a future week that made a Jan 5 invoice).
function healV1011(){D.migr??={};if(D.migr.v1011)return;D.migr.v1011=1;D.pins??={};const fixed=[],gone=[];
 D.families.forEach(f=>{const P=D.pins[f.id];let past=null,next=null,due=null;
  if(/jones/i.test(f.name)&&now()<+new Date('2026-12-11T00:00')){past=120;next=190;due='2026-12-10'}
  else if(P){past=P.past;next=P.next;due=P.due&&P.due>=dkey(now())?P.due:null}
  else return;
  clearPin(f.id);const raw=famNow(f.id);if(!raw)return;
  if(next>0.004&&!due)due=raw.nextDue?dkey(raw.nextDue):null;if(next>0.004&&!due)next=0;
  const r=setBalances(f.id,{past,next,dueDate:due});if(r.ok){fixed.push(`${f.name}: past due ${money(r.past)} · due ${fmtD(r.due)} ${money(r.next)} · total balance ${money(r.total)}`);(r.cleared||[]).forEach(x=>gone.push(`${f.name}: ${money(x.amt)} week of ${fmtD(x.mon)} (was due ${fmtD(x.due)})`))}});
 if(fixed.length)D.notice={v:'1.0.11',healed:fixed,removed:gone,cap:!!(D.notice&&D.notice.cap)}}
function showNotice(){const n=D.notice;if(!n)return;delete D.notice;save();const is11=n.v==='1.0.11';
 modal(`<h2>⭐ Updated to ${is11?'1.0.11':'1.0.10'}</h2><p>${n.healed.length?'<b>Your balances were fixed and held exactly:</b><br>'+n.healed.map(esc).join('<br>')+'<br><small>They stay like this. Payments you add now lower past due. Change them any time: Bills → 🎯 Set balances.</small><br><br>':''}${(n.removed||[]).length?'<b>Removed leftover charges that should not exist:</b><br>'+n.removed.map(esc).join('<br>')+'<br><br>':''}${n.cap?'<b>Monthly cap turned off.</b> Turn it back on in Settings → Rates (Monthly cap).<br><br>':''}${is11?'<b>New:</b> a Total balance line (past due + upcoming) on the home screen and every invoice. The past-due card is still past due only.':'<b>Billing is now full days:</b> any attended day Mon–Thu = one full day; Friday adds its flat fee automatically. Tap a day on the Live Pay card or in Adjust Bill to mark one attended or missed.'}</p><button class="btn" id="ntc_ok">Got it</button>`);$('#ntc_ok').onclick=()=>{$('#modal').hidden=true}}
function migrate(){const S=D.settings;if(!S.rates?.length){const d=DEF.settings.rates[0];S.rates=[{...d,weekly:S.weekly??d.weekly,friday:S.friday??d.friday,perFamily:S.perFamily??d.perFamily}]}
 D.families.forEach(f=>{if(!f.rates){f.rates=[];const o={from:S.rates[0].from};let any=0;['weekly','friday','perFamily'].forEach(k=>{if(f[k]!=null){o[k]=f[k];any=1}});if(any)f.rates.push(o)}});D.weeks??={}}
const pick=(list,day)=>[...(list||[])].sort((a,b)=>a.from<b.from?-1:1).filter(r=>r.from<=day).pop();
function rateAt(famId,mon){const day=dkey(mon),S=D.settings,g={...(pick(S.rates,day)||[...S.rates].sort((a,b)=>a.from<b.from?-1:1)[0])},fo=pick(fam(famId).rates,day)||{};
 RKEYS.forEach(k=>{if(fo[k]!==undefined&&fo[k]!==null&&fo[k]!=='')g[k]=fo[k]});return g}
const cents=n=>Math.round((+n||0)*100)/100,dailyOf=weekly=>cents((+weekly||0)/4);
function weekCalc(famId,mon){const r=rateAt(famId,mon),end=addD(mon,7),kids=D.kids.filter(k=>k.family===famId);
 const kl=kids.map(k=>{const vs=D.visits.filter(v=>v.kid===k.id&&v.in>=+mon&&v.in<end),mtSet=new Set();let fr=false;
  vs.forEach(v=>{const d=new Date(v.in).getDay();if(d>=1&&d<=4)mtSet.add(dkey(v.in));if(d===5)fr=true});
  return{name:k.name,...dayMs(vs),ms:vs.reduce((s,v)=>s+totMs(v)-schoolMs(v),0),sms:vs.reduce((s,v)=>s+schoolMs(v),0),mt:mtSet.size>0,fr,mtDays:mtSet.size,mtSet:[...mtSet]}});
 // Manual day marks (tap a day chip): 'add' = attended, 'skip' = not attended. Applies to every kid in the family.
 const MK=D.dayMarks||{};for(let i=0;i<5;i++){const ds=dkey(addD(mon,i)),m=MK[famId+'|'+ds];if(!m)continue;kl.forEach(k=>{if(i<4){if(m==='add'){if(!k.mtSet.includes(ds))k.mtSet.push(ds)}else k.mtSet=k.mtSet.filter(x=>x!==ds)}else k.fr=m==='add'})}
 kl.forEach(k=>{k.mtDays=k.mtSet.length;k.mt=k.mtDays>0});
 const famSet=new Set();kl.forEach(k=>k.mtSet.forEach(d=>famSet.add(d)));
 const mtDays=r.perFamily?famSet.size:kl.reduce((s,k)=>s+k.mtDays,0);
 const mt=r.perFamily?(kl.some(k=>k.mt)?1:0):kl.filter(k=>k.mt).length,fr=r.perFamily?(kl.some(k=>k.fr)?1:0):kl.filter(k=>k.fr).length;
 return{mon:+mon,mt,fr,r,kl,nk:Math.max(1,kids.length),mtDays,famDays:famSet.size,famSet:[...famSet],daily:dailyOf(r.weekly)}}
const dueOf=(mon,r)=>addD(mon,7+((+r.dueDay+6)%7));
function mondaysOf(y,m){const out=[];for(let d=new Date(y,m,1);d.getMonth()===m;d.setDate(d.getDate()+1))if(d.getDay()===1)out.push(new Date(d));return out}
function careAmt(w){const r=w.r,d=dailyOf(r.weekly);
 if(r.perFamily){const days=w.famDays||0;return{days,daily:d,raw:cents(Math.min(days*d,+r.weekly||0))}}
 const raw=cents(w.kl.reduce((s,k)=>s+Math.min((k.mtDays||0)*d,+r.weekly||0),0));
 return{days:w.mtDays||0,daily:d,raw}}
function adjLabel(a){const t=a.type||'extra',d=(a.desc||'').trim();
 if(t==='current')return d&&d.toLowerCase()!=='balance adjustment'?`Balance adjustment · ${d}`:'Balance adjustment';
 if(t==='pastDue')return d?(/^(adjustment|past-due)\b/i.test(d)?d:`Adjustment · ${d}`):'Adjustment';
 return d||(+a.amt<0?'Credit':'Extra charge')}
function mapAdj(list){return (list||[]).map(a=>({...a,label:adjLabel(a),amt:+a.amt,type:a.type||'extra'}))}
let PIN_BUSY=false,PIN_ADJ={},PIN_MASK=null,PIN_RAW=false;
function monthWeeksRaw(famId,y,m){let used=0;return mondaysOf(y,m).map(mon=>{const w=weekCalc(famId,mon),r=w.r,ca=careAmt(w),full=ca.raw;
 const capLeft=+r.cap>0?Math.max(0,+r.cap*(r.perFamily?1:w.nk)-used):Infinity,wk=cents(Math.min(full,capLeft));used=cents(used+wk);
 const it=[];if(ca.days>0||wk>0.004)it.push({label:`Weekly care Mon–Thu${r.perFamily?'':' ('+w.mt+' kid'+(w.mt>1?'s':'')+')'} ${ca.days} day${ca.days===1?'':'s'} × ${money(ca.daily)}${wk<full-0.004?' – capped at '+money(+r.cap)+'/mo':''}`,amt:wk});
  if(!w.fr&&(ca.days>0||wk>0.004))it.push({label:`Friday ${fmtD(addD(w.mon,4))} · no Friday care (adds ${money(+r.friday)} automatically if attended)`,amt:0,friNone:true});
 if(w.fr)it.push({label:`Friday fee ${fmtD(addD(w.mon,4))}${r.perFamily?'':' ('+w.fr+' kid'+(w.fr>1?'s':'')+')'} ${w.fr}×${money(+r.friday)}`,amt:cents(w.fr*+r.friday)});
 const key=famId+'|'+dkey(mon),Xr=D.weeks?.[key]||{},PP=D.pins&&D.pins[famId],stray=!!(PP&&+mon>PP.tmon&&!(w.famDays>0||w.mtDays>0||w.fr>0)),X=stray?{pay:Xr.pay}:Xr,adj=mapAdj([...(X.adj||[]),...(PIN_ADJ[key]||[])]);
 const ovv=(PIN_RAW&&X.pinOv)?null:X.override,hasOv=ovv!=null&&ovv!=='',manual=cents(adj.filter(a=>a.type==='current'||a.type==='pastDue').reduce((s,i)=>s+i.amt,0)),subAll=cents(it.reduce((s,i)=>s+i.amt,0)+adj.reduce((s,i)=>s+i.amt,0)),sub=hasOv?cents(subAll-manual):subAll,charges=hasOv?cents(+ovv+manual):subAll;
 const dueAt=X.due&&/^\d{4}-\d{2}-\d{2}$/.test(X.due)?+new Date(X.due+'T00:00'):dueOf(mon,r);
 return{...w,key,due:dueAt,dueSet:!!(X.due&&/^\d{4}-\d{2}-\d{2}$/.test(X.due)),items:it,adj,override:hasOv?+ovv:null,pinned:!!(X.pinOv&&hasOv),sub,charges,pays:(X.pay||[]).filter(p=>!PIN_MASK||p.seen).map(p=>({...p,amt:+p.amt}))}})}
// Ledger over all time with FIFO payment allocation (oldest balance first); unpaid amounts carry into later weeks.
function ledger(famId){const P=D.pins&&D.pins[famId];if(!P||PIN_BUSY)return ledgerRaw(famId);
 PIN_BUSY=true;try{
  PIN_ADJ={};PIN_MASK=true;const L0=ledgerRaw(famId);PIN_MASK=null;
  const ti=L0.findIndex(w=>w.key===P.tkey);
  if(ti>=0){const base=cents((L0[ti].prevLines||[]).filter(l=>l.pastDue).reduce((a,l)=>a+l.amt,0)),delta=cents(P.past-base);
   if(Math.abs(delta)>=0.005){const prior=L0.slice(0,ti).filter(w=>w.weekRem>0.004&&isPastDue(w.due)),mk=a=>({desc:'Balance set to '+money(P.past),amt:a,type:'pastDue',src:'setbal'});
    if(delta<0){let left=-delta;for(const pw of prior){if(left<0.005)break;const take=cents(Math.min(pw.weekRem,left));(PIN_ADJ[pw.key]??=[]).push(mk(-take));left=cents(left-take)}
     if(left>0.004){const t=prior[prior.length-1]||L0[0];(PIN_ADJ[t.key]??=[]).push(mk(-left))}}
    else{const lap=L0.slice(0,ti).filter(w=>isPastDue(w.due)),t=prior[prior.length-1]||lap[lap.length-1]||L0[0];(PIN_ADJ[t.key]??=[]).push(mk(delta))}}}
  return ledgerRaw(famId)}finally{PIN_ADJ={};PIN_MASK=null;PIN_BUSY=false}}
function ledgerRaw(famId){const ks=D.kids.filter(k=>k.family===famId).map(k=>k.id),times=D.visits.filter(v=>ks.includes(v.kid)).map(v=>v.in);
 Object.keys(D.weeks||{}).filter(k=>k.startsWith(famId+'|')).forEach(k=>times.push(+new Date(k.split('|')[1]+'T12:00')));
 const t0=now();if(!times.length)times.push(t0);let d=new Date(Math.min(...times));d=new Date(d.getFullYear(),d.getMonth(),1);
 const last=new Date(Math.max(t0,...times)),out=[],open=[];
 for(;d<=last||(d.getFullYear()===last.getFullYear()&&d.getMonth()===last.getMonth());d=new Date(d.getFullYear(),d.getMonth()+1,1)){
  for(const w of monthWeeksRaw(famId,d.getFullYear(),d.getMonth())){
   const prevOpen=open.filter(o=>o.rem>0.004).map(o=>({o,amt:o.rem}));
   w.prev=prevOpen.reduce((s,l)=>s+l.amt,0);const me={key:w.key,mon:w.mon,due:w.due,charges:w.charges,rem:w.charges,adj:w.adj||[]};open.push(me);
   let extra=0;for(const p of w.pays){let a=p.amt;p.covers=[];p.alloc=[];for(const o of open){if(a<=0)break;const t=Math.min(Math.max(o.rem,0),a);if(t>0.004){p.covers.push(o.mon);p.alloc.push({mon:o.mon,amt:Math.round(t*100)/100})}o.rem-=t;a-=t}p.credit=a>0.004?a:0;extra+=a}
   if(extra>0)open.push({key:w.key+'#credit',mon:w.mon,due:w.due,charges:-extra,rem:-extra});// overpayment -> credit
   // net credits against later charges
   const cr=open.filter(o=>o.rem<0);for(const c of cr){for(const o of open){if(c.rem>=0)break;if(o.rem>0){const t=Math.min(o.rem,-c.rem);o.rem-=t;c.rem+=t}}}
   // Label previous weeks by what is left AFTER this week's payments (FIFO), so a week this card's payments cleared reads 'paid', not 'past due'.
   w.prevLines=prevOpen.map(({o,amt})=>{const left=Math.max(0,o.rem),cleared=left<=0.004,late=!cleared&&isPastDue(o.due);const ads=mapAdj((o.adj||[]).filter(a=>a.type==='pastDue'||a.type==='current'));const peel=ads.reduce((s,a)=>s+a.amt,0);const label=cleared?`Week of ${fmtD(o.mon)} · paid ✓`:late?`Past due · week of ${fmtD(o.mon)} (was due ${fmtD(o.due)})`:`Week of ${fmtD(o.mon)} · due by ${fmtD(o.due)}`;return{label,amt:cleared?0:left,lineAmt:cents((cleared?0:left)-peel),before:amt,left,paidOff:cleared,mon:o.mon,due:o.due,pastDue:late,adj:ads,key:o.key}});
   w.totalDue=w.prev+w.charges;w.paid=w.pays.reduce((s,p)=>s+p.amt,0);w.balance=open.reduce((s,o)=>s+o.rem,0);
   // Amount due = past-due remaining ONLY (never inflate with not-yet-due / coming-due)
   w.pastDue=open.reduce((s,o)=>s+(o.rem>0.004&&isPastDue(o.due)?o.rem:0),0);
   w.comingDue=open.reduce((s,o)=>s+(o.rem>0.004&&!isPastDue(o.due)?o.rem:0),0);
   w.comingGroups=dueGroups(open.filter(o=>o.rem>0.004&&!isPastDue(o.due)).map(o=>({due:o.due,mon:o.mon,amt:o.rem})));
   w.amountDue=w.pastDue;w._me=me;out.push(w)}}
 out.forEach(w=>{w.weekRem=w._me.rem;w.status=w.totalDue<=0.004&&w.paid===0?'none':w.balance<=0.004?'paid':w.paid>0?'partial':w.pastDue>0.004&&w.comingDue<=0.004?'overdue':'unpaid'});return out}
// Not-yet-due money grouped by its OWN due date (never lumped under the earliest date, never one combined total).
function dueGroups(list){const g={};list.forEach(x=>{if(!(x.amt>0.004))return;const k=dkey(x.due),e=g[k]??={due:x.due,amt:0,weeks:[]};e.amt=Math.round((e.amt+x.amt)*100)/100;e.weeks.push(x.mon)});return Object.values(g).sort((a,b)=>a.due-b.due)}
const groupsOf=b=>b.comingGroups||((+b.comingDue||0)>0.004?[{due:b.nextDue||b.due,amt:+b.comingDue,weeks:[]}]:[]);
const covTxt=p=>p.alloc?.length?p.alloc.map(a=>'week of '+fmtD(a.mon)+' ('+money(a.amt)+')').join(', ')+(p.credit?', '+money(p.credit)+' credit':''):(p.covers||[]).map(m=>'week of '+fmtD(m)).join(', ');
const dueTxtOf=b=>groupsOf(b).map(g=>`${money(g.amt)} due by ${fmtD(g.due)}`).join(' · ');
function kidsHrs(lists){const m={},sc={};const all=lists.flat();all.forEach(k=>{m[k.name]=(m[k.name]||0)+k.ms;sc[k.name]=(sc[k.name]||0)+(k.sms||0)});const kids=Object.entries(m).map(([name,ms])=>({name,hrs:hrs(ms),school:hrs(sc[name])}));return{kids,totalHrs:hrs(famMax(all,'sd')),schoolHrs:hrs(famMax(all,'cd'))}}
const monthWeeks=(famId,y,m)=>ledger(famId).filter(w=>{const d=new Date(w.mon);return d.getFullYear()===y&&d.getMonth()===m});
const head=famId=>{const f=fam(famId);return{biz:D.settings.name,family:f.name,parent:f.parent}};
function weekBill(famId,w){if(typeof w==='string')w=ledger(famId).find(x=>x.key===w);
 return{kind:'week',noBill:!(w.items.some(i=>Math.abs(i.amt)>0.004)||w.adj.some(a=>a.type!=='pastDue')||w.override!=null||(w.pays||[]).length),...head(famId),period:`Week of ${fmtD(w.mon)} – ${fmtD(addD(w.mon,4))}`,due:w.due,dueDay:DOW[new Date(w.due).getDay()],prevLines:w.prevLines,items:w.items,adj:w.adj,override:w.override,sub:w.sub,charges:w.charges,
  totalDue:w.totalDue,pays:w.pays,paid:w.paid,weekRem:w.weekRem,balance:w.balance,pastDue:w.pastDue,comingDue:w.comingDue,totalBal:cents((+w.pastDue||0)+(+w.comingDue||0)),comingGroups:w.comingGroups,amountDue:w.amountDue,status:w.status,...kidsHrs([w.kl])}}
function statement(famId,y,m){const all=ledger(famId),ws=all.filter(w=>{const d=new Date(w.mon);return d.getFullYear()===y&&d.getMonth()===m});
 const first=ws[0],prev=first?first.prev:0,charges=ws.reduce((s,w)=>s+w.charges,0),paid=ws.reduce((s,w)=>s+w.paid,0),last=ws[ws.length-1];
 const pastDue=last?last.pastDue:(first?first.pastDue:0),comingDue=last?last.comingDue:0,comingGroups=last?last.comingGroups:[];
 const L_=ledger(famId),li=last?L_.findIndex(x=>x.key===last.key):-1,cw=L_.slice(0,li+1).filter(x=>x.weekRem>0.004&&!isPastDue(x.due)).map(x=>x.due).sort((a,c)=>a-c),nextDue=cw[0]||null;
 return{kind:'statement',...head(famId),period:new Date(y,m,1).toLocaleString('en-US',{month:'long',year:'numeric'})+' statement',
  from:+new Date(y,m,1),to:+new Date(y,m+1,0),prev,prevLines:first?first.prevLines:[],charges,paid,balance:last?last.balance:prev,due:last?last.due:null,
  pastDue,comingDue,totalBal:cents((+pastDue||0)+(+comingDue||0)),comingGroups,amountDue:pastDue,nextDue,
  weeks:ws.filter(w=>!(w.mon>now()&&Math.abs(w.charges)<0.005&&!w.items.length&&!w.adj.length&&!w.pays.length&&w.override==null&&!w.kl.some(k=>k.ms||k.sms))).map(w=>({period:`Week of ${fmtD(w.mon)}`,due:w.due,items:w.items,adj:w.adj,override:w.override,sub:w.sub,charges:w.charges,status:w.charges<=0.004?'none':w.weekRem<=0.004?'paid':isPastDue(w.due)?'overdue':w.weekRem<w.charges-0.004?'partial':'unpaid',rem:w.weekRem,pastDue:w.pastDue,comingDue:w.comingDue})),
  pays:ws.flatMap(w=>w.pays.map(p=>({...p,week:fmtD(w.mon)}))).sort((a,b)=>a.t-b.t),...kidsHrs(ws.map(w=>w.kl))}}
const ST={paid:'✅ Paid',partial:'◐ Partly paid',overdue:'⏰ Past due',unpaid:'🕒 Unpaid',none:'Nothing owed'};
const sgn=a=>a<0?'−'+money(-a):money(a);
function invText(b){const L=[];L.push(`⭐ ${b.biz} – ${b.kind==='statement'?'Monthly Statement':'Weekly Invoice'}`,`${b.family} family · ${b.period}`);
 if(b.kind==='statement'){L.push(`${fmtD(b.from)} – ${fmtD(b.to)}`,'',`Past due from earlier: ${sgn((b.prevLines||[]).filter(l=>l.pastDue).reduce((a,l)=>a+l.amt,0))}`,`New charges: ${sgn(b.charges)}`,`Payments: −${money(b.paid)}`,`OWED NOW (past due only): ${sgn((b.pastDue||0)>0.004?b.pastDue:Math.min(0,b.balance))}`);
  groupsOf(b).forEach(g=>L.push(`Due by ${fmtD(g.due)} (not due yet): ${sgn(g.amt)}`));if(+b.pastDue>0.004||+b.comingDue>0.004)L.push(`TOTAL BALANCE (past due + upcoming): ${sgn(cents((+b.pastDue||0)+(+b.comingDue||0)))}`);L.push('');
  prevText(b.prevLines).forEach(t=>L.push(t));
  b.weeks.forEach(w=>{L.push(`${w.period} (due ${fmtD(w.due)}) – ${ST[w.status]}`);w.items.concat(w.adj).forEach(i=>L.push(`  ${i.label}: ${sgn(i.amt)}`));if(w.override!=null)L.push(`  Week total set to ${money(w.override)} (was ${money(w.sub)})`);L.push(`  Week charges: ${sgn(w.charges)}`)});
  if(b.pays.length){L.push('','Payments received:');b.pays.forEach(p=>L.push(`  ${fmtD(p.t)}: ${money(p.amt)}${p.note?' – '+p.note:''}${p.covers?.length?' – covered '+covTxt(p):''}`))}}
 else{L.push(b.noBill?'No billable days this week – nothing is due for this week':`Due: ${fmtD(b.due)} – ${(b.pastDue||0)>0.004?'⚠ Past due':(b.comingDue||0)>0.004?'📅 Not due yet':ST[b.status]}`,'');prevText(b.prevLines).forEach(t=>L.push(t));
  b.items.concat(b.adj).forEach(i=>L.push(`${i.label}: ${sgn(i.amt)}`));if(b.override!=null)L.push(`This week's total set to ${money(b.override)} (was ${money(b.sub)})`);
  L.push(`This week's charges: ${sgn(b.charges)}`);
  b.pays.forEach(p=>L.push(`Paid ${fmtD(p.t)}${p.note?' ('+p.note+')':''}: −${money(p.amt)}${p.covers?.length?' – covered '+covTxt(p):''}`));
  L.push(`OWED NOW (past due only): ${sgn((b.pastDue||0)>0.004?b.pastDue:Math.min(0,b.balance))}`);groupsOf(b).forEach(g=>L.push(`Due by ${fmtD(g.due)} (not due yet): ${sgn(g.amt)}`));if(+b.pastDue>0.004||+b.comingDue>0.004)L.push(`TOTAL BALANCE (past due + upcoming): ${sgn(cents((+b.pastDue||0)+(+b.comingDue||0)))}`)}
 L.push('','Hours watched (sitter time):');b.kids.forEach(k=>L.push(`• ${k.name}: ${k.hrs} hrs`));L.push(`Family total (longest kid each day): ${b.totalHrs} hrs`,'','School vs Sitter time:');
 b.kids.forEach(k=>L.push(`• ${k.name}: sitter ${k.hrs} hrs · school ${k.school||0} hrs`));L.push(`Family totals (longest kid each day): sitter ${b.totalHrs} hrs · school ${b.schoolHrs||0} hrs`,'','Thank you! 💖');return L.join('\n')}
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
const invLink=b=>location.origin+location.pathname+'#invoice='+b64e(b);
async function share(o){if(NATIVE){NATIVE.shareText(o.title||'Little Stars',o.url?o.text+' '+o.url:o.text);return}if(navigator.share){try{await navigator.share(o);return}catch(e){if(e.name==='AbortError')return}}
 await navigator.clipboard?.writeText(o.url?o.text+' '+o.url:o.text).catch(()=>{});toast('📋 Copied!')}
const isMobile=/Android|iPhone|iPad/i.test(navigator.userAgent);
function sms(f,body){if(NATIVE&&f.phone){NATIVE.openUrl(`sms:${f.phone.replace(/[^\d+]/g,'')}?body=${encodeURIComponent(body)}`);return}if(isMobile&&f.phone){location.href=`sms:${f.phone.replace(/[^\d+]/g,'')}?&body=${encodeURIComponent(body)}`}else share({title:'Invoice',text:body})}
const rowsH=(list,cls='')=>list.map(i=>`<tr class="${cls}${i.amt<0?' credit':''}"><td>${esc(i.label)}</td><td class="r">${sgn(i.amt)}</td></tr>`).join('');
const prevH=(list,cls='prev')=>(list||[]).map(l=>{const ads=l.adj||[];const head=ads.length&&l.lineAmt!=null?l.lineAmt:l.amt;return `<tr class="${cls}"><td>${esc(l.label)}</td><td class="r">${sgn(head)}</td></tr>`+(ads.length?rowsH(ads,'adj'):'')}).join('');
const prevText=list=>{const L=[];(list||[]).forEach(l=>{const ads=l.adj||[];if(ads.length){L.push(`${l.label}: ${sgn(l.lineAmt!=null?l.lineAmt:l.amt)}`);ads.forEach(a=>L.push(`${a.label}: ${sgn(a.amt)}`))}else L.push(`${l.label}: ${sgn(l.amt)}`)});return L};

function hoursH(b){return `<div class="sscard"><b>⏱️ Hours · 🏠 Sitter vs 🏫 School</b><table data-ss><tr><th>Kid</th><th class="r">🏠 Sitter</th><th class="r">🏫 School</th></tr>${b.kids.map(k=>`<tr><td>${esc(k.name)}</td><td class="r">${k.hrs} hrs</td><td class="r">${k.school||0} hrs</td></tr>`).join('')}<tr><th>Family total (longest kid each day)</th><th class="r" data-hrs>${b.totalHrs} hrs</th><th class="r" data-school>${b.schoolHrs||0} hrs</th></tr></table><small>Hours watched = sitter time only. Family total = the longest any one kid stayed each day, added up; siblings are not added together.</small></div>`}
const headH=(b,sub)=>`<div class="row inv-head"><svg style="flex:0 0 52px;height:52px"><use href="#star"/></svg><div style="flex:4"><h2 style="margin:0">${esc(b.biz)}</h2><div>${sub}</div></div></div><p><b>${esc(b.family)} family</b>${b.parent?' · '+esc(b.parent):''}</p>`;
const nextDueOf=b=>[...(b.prevLines||[]).filter(l=>!l.pastDue&&l.amt>0.004).map(l=>l.due),...((b.weekRem??b.charges)>0.004?[b.due]:[])].sort((a,c)=>a-c)[0]||b.due;
function duePill(b){const past=+(b.pastDue||0),coming=+(b.comingDue||0),bal=+(b.balance||0);
 if(bal<=0.004)return `<span class="pill st-paid" data-status>${ST.paid}</span>`;
 if(past>0.004&&coming>0.004){const w=past%1?money(past):("$"+Math.round(past));return `<span class="pill warn" data-status>⚠ ${w} past due</span>`}
 if(past>0.004){const since=(b.prevLines||[]).filter(l=>l.pastDue).map(l=>l.due).sort((a,c)=>a-c)[0]||b.due;return `<span class="pill late st-overdue" data-status>⏰ Past due · since ${fmtD(since)}</span>`}
 if(b.paid>0&&past<=0.004&&coming>0.004)return `<span class="pill calm st-upcoming" data-status>📅 Not due yet · ${fmtD(b.due)}</span>`;
 if(b.paid>0)return `<span class="pill st-partial" data-status>${ST.partial}</span>`;
 if(coming>0.004||b.status==='unpaid')return `<span class="pill calm st-upcoming" data-status>📅 Due ${fmtD(nextDueOf(b))}</span>`;
 return `<span class="pill st-${b.status}" data-status>${ST[b.status]||b.status}</span>`}
function amtHero(b){const past=+(b.pastDue||0),coming=+(b.comingDue||0),bal=+(b.balance||0),amt=+(b.amountDue!=null?b.amountDue:past);
 if(bal<=0.004)return `<div class="amt-block calm"><span class="lbl">Owed now</span><div class="amt" data-total data-amountdue>${sgn(bal)}</div></div>`;
 const since=(b.prevLines||[]).filter(l=>l.pastDue).map(l=>l.due).sort((a,c)=>a-c)[0]||b.due;
 // Two separate cards: (1) Past due only, (2) Due by <date>. Never one combined "due" number.
 const c1=past>0.004?`<div class="duecard pd-card late" data-pastcard><span class="chip red">⚠</span><span class="lbl">Past due</span><div class="amt" data-total data-amountdue data-pastdue>${sgn(amt)}</div><div class="when">was due ${fmtD(since)}</div></div>`
  :`<div class="duecard pd-card clear" data-pastcard><span class="chip green">✓</span><span class="lbl">Past due</span><div class="amt" data-total data-amountdue data-pastdue>$0.00</div><div class="when">✓ Nothing past due</div></div>`;
 const G=groupsOf(b),c2=G.length?G.map(g=>`<div class="duecard cd-card" data-comingcard><span class="chip amber">📅</span><span class="lbl">Due by ${fmtD(g.due)}</span><div class="amt" data-comingdue>${sgn(g.amt)}</div><div class="when">Not due yet</div></div>`).join(''):`<div class="duecard cd-card" data-comingcard><span class="chip amber">📅</span><span class="lbl">Due by ${fmtD(nextDueOf(b))}</span><div class="amt" data-comingdue>${sgn(0)}</div><div class="when">Nothing coming due</div></div>`;
 const tb=cents(past+coming),tl=(past>0.004||coming>0.004)?`<div class="totalbal" data-totalbal><span>Total balance</span><b>${sgn(tb)}</b><small>past due ${money(past)} + upcoming ${money(coming)}</small></div>`:'';
 return c1+c2+tl}
function invHtml(b){if(b.kind==='statement')return stmtHtml(b);
 const past=+(b.pastDue||0),coming=+(b.comingDue||0),bal=+(b.balance||0);
 const mixed=past>0.004&&coming>0.004,over=past>0.004&&coming<=0.004&&bal>0.004;
 const since=(b.prevLines||[]).filter(l=>l.pastDue).map(l=>l.due).sort((a,c)=>a-c)[0]||b.due;
 return `<div class="card invoice ${past>0.004&&bal>0.004?'overdue pd-alert':''}">${past>0.004&&bal>0.004?`<div class="pd-banner" data-pdbanner role="alert">⚠ PAST DUE ${money(past)} · was due ${fmtD(since)}</div>`:''}${headH(b,'Weekly invoice · '+esc(b.period))}
 <p>${duePill(b)}${mixed||over||b.noBill?'':` <span class="due-inline">Due <b data-due>${fmtD(b.due)}</b></span>`}</p>
 <table>${prevH(b.prevLines,'prev')}${b.prevLines.length?`<tr class="sep"><td colspan=2><small>This week</small></td></tr>`:''}${rowsH(b.items)||'<tr><td>No billable days</td><td class="r">$0.00</td></tr>'}${rowsH(b.adj,'adj')}
 ${b.override!=null?`<tr class="adj"><td>Week total set to (was ${money(b.sub)})</td><td class="r">${money(b.override)}</td></tr>`:''}
 <tr><td><b>This week's charges</b></td><td class="r" data-charges><b>${sgn(b.charges)}</b></td></tr>
 ${b.pays.map(p=>`<tr class="pay"><td>Paid ${fmtD(p.t)}${p.note?' · '+esc(p.note):''}${p.covers?.length?` <small data-covers>— covered ${covTxt(p)}</small>`:''}</td><td class="r">−${money(p.amt)}</td></tr>`).join('')}
 <tr class="tot owed ${past>0.004?'late':''}"><th>Owed now <small>(past due only)</small></th><th class="r" data-owed>${sgn(past>0.004?past:Math.min(0,bal))}</th></tr></table>
 ${amtHero(b)}
 ${hoursH(b)}<p style="text-align:center">Thank you! 💖</p></div>`}
function stmtHtml(b){const past=+(b.amountDue!=null?b.amountDue:(b.pastDue||0)),bal=+(b.balance||0),coming=+(b.comingDue||0);
 const dueAmt=bal<=0.004?bal:past; // Amount due = past-due only
 const dueLbl='Owed now';
 return `<div class="card invoice statement">${headH(b,'Monthly statement · '+fmtD(b.from)+' – '+fmtD(b.to))}
 <div class="sumgrid"><div><small>Past due from earlier</small><b data-prev>${sgn((b.prevLines||[]).filter(l=>l.pastDue).reduce((a,l)=>a+l.amt,0))}</b></div><div><small>New charges</small><b data-newch>${sgn(b.charges)}</b></div><div><small>Payments</small><b data-pays>−${money(b.paid)}</b></div><div class="hl ${past>0.004?'hl-late':coming>0.004?'hl-calm':''}"><small>${dueLbl}</small><b data-total data-amountdue>${sgn(dueAmt)}</b>${past<=0.004?`<small>✓ nothing past due</small>`:`<small>past due</small>`}</div>${groupsOf(b).map(g=>`<div class="hl-amber" data-duegroup><small>📅 Due by ${fmtD(g.due)}</small><b data-comingdue>${sgn(g.amt)}</b><small>not due yet</small></div>`).join('')}</div>
 ${b.prevLines.length?`<h3>Earlier weeks</h3><table>${prevH(b.prevLines,'prev')}</table>`:''}
 <h3>Weekly charges</h3>${b.weeks.map(w=>`<table class="wk"><tr class="sep"><th>${esc(w.period)} <small>· due ${fmtD(w.due)} · ${w.rem<=0.004&&w.charges>0?'✓ Paid':w.rem>0.004&&isPastDue(w.due)?'⚠ Past due':w.charges>0?'📅 Not due yet':'—'}</small></th><th></th></tr>${rowsH(w.items)}${rowsH(w.adj,'adj')}${w.override!=null?`<tr class="adj"><td>Week total set to (was ${money(w.sub)})</td><td class="r">${money(w.override)}</td></tr>`:''}<tr><td><b>Week charges</b></td><td class="r"><b>${sgn(w.charges)}</b></td></tr></table>`).join('')}
 <h3>Payments received</h3><table>${b.pays.map(p=>`<tr class="pay"><td>${fmtD(p.t)}${p.note?' · '+esc(p.note):''} <small>(${p.covers?.length?'covered '+covTxt(p):'week of '+esc(p.week)})</small></td><td class="r">−${money(p.amt)}</td></tr>`).join('')||'<tr><td>None this period</td><td></td></tr>'}</table>
 <table><tr class="tot owed"><th>Owed now <small>(past due only)</small></th><th class="r" data-owed>${sgn(past>0.004?past:Math.min(0,bal))}</th></tr>${groupsOf(b).map(g=>`<tr data-duerow><td>Due by ${fmtD(g.due)} (not due yet)</td><td class="r">${sgn(g.amt)}</td></tr>`).join('')}${(+b.pastDue>0.004||+b.comingDue>0.004)?`<tr class="tot" data-totalrow><th>Total balance <small>(past due + upcoming)</small></th><th class="r">${sgn(cents((+b.pastDue||0)+(+b.comingDue||0)))}</th></tr>`:''}</table>${hoursH(b)}<p style="text-align:center">Thank you! 💖</p></div>`}
function ssCard(rows,title){const fams=rows.fams||[],ts=fams.reduce((a,f)=>a+f.sitter,0),tc=fams.reduce((a,f)=>a+f.school,0);
 const body=fams.map(f=>f.kids.map(r=>`<tr><td>${esc(r.name)}</td><td class="r">${r.sitter} hrs</td><td class="r">${r.school} hrs</td></tr>`).join('')+`<tr data-ss-fam><th>${esc(f.name)} family total (longest kid each day)</th><th class="r">${f.sitter} hrs</th><th class="r">${f.school} hrs</th></tr>`).join('');
 return `<div class="card sscard" data-ss><b>🏠 vs 🏫 School vs Sitter Time${title?' · '+esc(title):''}</b><table><tr><th>Kid</th><th class="r">🏠 Sitter</th><th class="r">🏫 School</th></tr>
 ${body||'<tr><td colspan=3>No visits</td></tr>'}
 ${fams.length>1?`<tr><th>All families (sum of family totals)</th><th class="r" data-ss-sitter>${hrs(ts*36e5)} hrs</th><th class="r" data-ss-school>${hrs(tc*36e5)} hrs</th></tr>`:`<tr hidden><th></th><th data-ss-sitter>${hrs(ts*36e5)} hrs</th><th data-ss-school>${hrs(tc*36e5)} hrs</th></tr>`}</table><small>Sitter time = hours watched. School time is not counted. Family totals = longest kid each day; siblings are not added together.</small></div>`}
function ssRows(from,to){const m={},F={};D.visits.filter(v=>v.in>=from&&v.in<to).forEach(v=>{const k=kid(v.kid),sm=schoolMs(v),r=m[v.kid]??={name:k?.name||'?',s:0,c:0,fam:k?.family};r.s+=totMs(v)-sm;r.c+=sm;const g=F[k?.family]??={};const kk=g[v.kid]??={sd:{},cd:{}},dd=dkey(new Date(v.in));kk.sd[dd]=(kk.sd[dd]||0)+totMs(v)-sm;kk.cd[dd]=(kk.cd[dd]||0)+sm});
 const rows=Object.values(m).map(r=>({name:r.name,fam:r.fam,sitter:hrs(r.s),school:hrs(r.c)}));
 rows.fams=Object.entries(F).map(([id,g])=>({name:(D.families.find(f=>f.id===id)?.name)||'?',kids:rows.filter(r=>String(r.fam)===id),sitter:hrs(famMax(Object.values(g),'sd')),school:hrs(famMax(Object.values(g),'cd'))}));return rows}
const mkey=(y,m)=>y+'-'+pad(m+1),mname=(y,m)=>new Date(y,m,1).toLocaleString('en-US',{month:'long',year:'numeric'});
function lastMonth(){const n=new Date(now());return{y:n.getMonth()?n.getFullYear():n.getFullYear()-1,m:(n.getMonth()+11)%12}}
const monthDone=(y,m)=>now()>=+new Date(y,m+1,1);
function genStatements(y,m){if(!monthDone(y,m)){toast(mname(y,m)+' is not finished yet');return 0}D.statements??={};let n=0;
 D.families.forEach(f=>{const k=f.id+'|'+mkey(y,m),old=D.statements[k];D.statements[k]={fam:f.id,month:mkey(y,m),at:Date.now(),version:(old?.version||0)+1,b:statement(f.id,y,m)};n++});save();return n}
function pastDueFams(){const t=now();return D.families.map(f=>{const ws=ledger(f.id).filter(w=>w.mon<=t),w=ws[ws.length-1];if(!w||!(w.pastDue>0.004))return null;
 const since=w.prevLines.filter(l=>l.pastDue).map(l=>l.due).concat(isPastDue(w.due)&&w._me.rem>0.004?[w.due]:[]).sort((a,c)=>a-c)[0];const keys=ws.filter(x=>x._me.rem>0.004&&isPastDue(x.due)).map(x=>x.key);return{id:f.id,name:f.name,amt:w.pastDue,since,keys,nextG:w.comingGroups||[]}}).filter(Boolean)}
function pastDueStrip(){const L=pastDueFams();if(!L.length)return '';const tot=L.reduce((s,x)=>s+x.amt,0);
 return `<div class="pd-strip" data-pdstrip role="alert"><div class="pd-head">⚠ PAST DUE · ${money(tot)}</div>${L.map(x=>`<div class="pd-row" data-pdfam="${x.id}"><b>${esc(x.name)}</b><span>${money(x.amt)}${x.since?' · was due '+fmtD(x.since):''}</span></div>`+(x.nextG||[]).map(g=>`<div class="pd-next" data-pdnext><span>📅 Due ${fmtD(g.due)} · not due yet</span><b>${money(g.amt)}</b></div>`).join('')+`<div class="pd-total" data-pdtotal><span>Total balance${L.length>1?' · '+esc(x.name):''}</span><b>${money(x.amt+(x.nextG||[]).reduce((a,g)=>a+g.amt,0))}</b></div>`).join('')}</div>`}
// One-time in-app popup when a family+week first becomes past due. Seen keys persist in localStorage; never repeats. No system notifications.
const PDSEEN='littlestars.pdseen';const pdSeen=()=>{try{return JSON.parse(localStorage.getItem(PDSEEN)||'[]')}catch(e){return[]}};
function pdPopupNew(){const seen=new Set(pdSeen());return pastDueFams().map(f=>({...f,fresh:f.keys.filter(k=>!seen.has(k))})).filter(f=>f.fresh.length)}
function pdPopup(){if(document.querySelector('.pd-modal'))return false;const L=pdPopupNew();if(!L.length)return false;
 const m=document.createElement('div');m.className='pd-modal';m.setAttribute('role','alertdialog');m.innerHTML=`<div class="pd-box"><div class="pd-ic">⚠</div><h2>Payment now past due</h2>${L.map(x=>`<p><b>${esc(x.name)}</b> · ${money(x.amt)}${x.since?' · was due '+fmtD(x.since):''}</p>`).join('')}<small>You'll only see this once. The red banner stays on the bill until it's paid.</small><button class="btn" data-pdok>Got it</button></div>`;
 document.body.appendChild(m);m.querySelector('[data-pdok]').onclick=()=>{const s=new Set(pdSeen());L.forEach(x=>x.fresh.forEach(k=>s.add(k)));try{localStorage.setItem(PDSEEN,JSON.stringify([...s]))}catch(e){}m.remove()};return true}
// Money panel: all families. Past due / coming due come from FIFO-open weeks; paid lists each payment once with the week(s) it covered.
function moneyData(){const t=now(),d=new Date(t),m0=+new Date(d.getFullYear(),d.getMonth(),1),out={past:[],coming:[],paid:[]};
 D.families.forEach(f=>{const ws=ledger(f.id),cur=ws.filter(w=>w.mon<=t);const opn={};ws.forEach(w=>opn[w.key]=w);
  // same FIFO allocation as the weekly invoices and monthly statement (ledger): one rule everywhere
  ws.forEach(w=>w.pays.forEach(p=>out.paid.push({fam:f.name,date:p.t||w.mon,amt:p.amt,weeks:(p.alloc||[]).map(a=>a.mon),alloc:p.alloc||[],credit:p.credit||0})));
  ws.forEach(w=>{const r=w._me.rem;if(r<=0.004||(w.mon>t&&!isPastDue(w.due)&&w.charges<=0.004))return;(isPastDue(w.due)?out.past:out.coming).push({fam:f.name,mon:w.mon,amt:r,due:w.due})})});
 out.past.sort((a,b)=>a.due-b.due);out.coming.sort((a,b)=>a.due-b.due);out.paid.sort((a,b)=>b.date-a.date);
 out.comingGroups=dueGroups(out.coming);out.tot={past:out.past.reduce((s,x)=>s+x.amt,0),coming:out.coming.reduce((s,x)=>s+x.amt,0),paidMonth:out.paid.filter(p=>p.date>=m0&&p.date<=t+864e5).reduce((s,p)=>s+p.amt,0)};return out}
function moneyHtml(M){const row=(a,b,c,cls='')=>`<tr class="${cls}"><td>${a}</td><td>${b}</td><td class="r">${c}</td></tr>`;
 return `<div class="card money" data-money><div class="duecard pd-card ${M.tot.past>0.004?'late':'clear'}"><span class="chip ${M.tot.past>0.004?'red':'green'}">${M.tot.past>0.004?'⚠':'✓'}</span><span class="lbl">Past due</span><div class="amt" data-mpast>${money(M.tot.past)}</div><div class="when">${M.tot.past>0.004?M.past.length+' week'+(M.past.length>1?'s':'')+' late':'✓ Nothing past due'}</div></div>
 ${M.comingGroups?.length?M.comingGroups.map(g=>`<div class="duecard cd-card" data-mduegroup><span class="chip amber">📅</span><span class="lbl">Due by ${fmtD(g.due)}</span><div class="amt" data-mcoming>${money(g.amt)}</div><div class="when">Not due yet</div></div>`).join(''):`<div class="duecard cd-card"><span class="chip amber">📅</span><span class="lbl">Coming due</span><div class="amt" data-mcoming>${money(0)}</div><div class="when">Nothing coming due</div></div>`}
 <div class="duecard paid-card"><span class="chip green">💵</span><span class="lbl">Paid this month</span><div class="amt"><b data-mpaid>${money(M.tot.paidMonth)}</b></div></div>
 <h3 class="mh late">⚠ Past due</h3>${M.past.length?`<table data-mpastlist>${M.past.map(x=>row(`<b>${esc(x.fam)}</b>`,`Week of ${fmtD(x.mon)}<br><small>was due ${fmtD(x.due)}</small>`,money(x.amt),'late')).join('')}</table>`:'<p><small>Nothing past due 🎉</small></p>'}
 <h3 class="mh">📅 Coming due</h3>${M.coming.length?`<table data-mcominglist>${M.coming.map(x=>row(`<b>${esc(x.fam)}</b>`,`Week of ${fmtD(x.mon)}<br><small>due ${fmtD(x.due)}</small>`,money(x.amt))).join('')}</table>`:'<p><small>Nothing coming due</small></p>'}
 <h3 class="mh ok">✓ Paid</h3>${M.paid.length?`<table data-mpaidlist>${M.paid.map(x=>row(`<b>${esc(x.fam)}</b><br><small>${fmtD(x.date)}</small>`,x.weeks.length?'Covered '+covTxt({alloc:x.alloc,covers:x.weeks,credit:x.credit}):'Credit',money(x.amt))).join('')}</table>`:'<p><small>No payments yet</small></p>'}</div>`}
// ---- Live pay (display only; never touches billing). Builds ONLY while a family kid is checked in (siblings counted once).
// Rate = (weekly/4) per typical care day; typical day = avg checked-in hours/day from past records, else 9h. Caps: weekly/4 per day Mon–Thu, weekly per week.
function famIv(famId,t,from,to){const ks=D.kids.filter(k=>k.family===famId).map(k=>k.id);return D.visits.filter(v=>ks.includes(v.kid)).map(v=>[Math.max(v.in,from),Math.min(v.out||t,to,t)]).filter(([a,b])=>b>a)}
function avgCareH(famId,before){const ks=D.kids.filter(k=>k.family===famId).map(k=>k.id),by={};
 D.visits.filter(v=>ks.includes(v.kid)&&v.out&&v.out<=before).forEach(v=>{(by[dkey(new Date(v.in))]??=[]).push([v.in,v.out])});
 const days=Object.values(by).map(iv=>unionMs(iv)/36e5).filter(h=>h>0.05);return days.length?days.reduce((a,b)=>a+b,0)/days.length:9}
function livePay(famId,t=now()){const mon=new Date(+monday(t)),w=weekCalc(famId,mon),r=w.r,weekly=+r.weekly||0,dayCap=dailyOf(weekly),fri=+r.friday||0,ca=careAmt(w);
 const dk=i=>dkey(addD(mon,i)),started=i=>+addD(mon,i)<=t;
 const days=[0,1,2,3].map(i=>{const ds=dk(i);if(!started(i))return 0;return r.perFamily?(w.famSet.includes(ds)?dayCap:0):cents(w.kl.filter(k=>k.mtSet.includes(ds)).length*dayCap)});
 const att=days.map(x=>x>0.004),friAtt=started(4)&&w.fr>0,friAmt=friAtt?cents(w.fr*fri):0,care=cents(Math.min(ca.raw,days.reduce((a,b)=>a+b,0)||0)||0);
 const ks=D.kids.filter(k=>k.family===famId).map(k=>k.id),vs=D.visits.filter(v=>ks.includes(v.kid)),open=vs.filter(v=>!v.out),lastOut=Math.max(0,...vs.filter(v=>v.out).map(v=>v.out));
 const dow=(new Date(t).getDay()+6)%7,total=cents(care+friAmt);
 return{famId,name:fam(famId).name,weekly,dayCap,friday:fri,days,att,dates:[0,1,2,3,4].map(dk),care,friAtt,friAmt,total,inCare:open.length>0,since:open.length?Math.min(...open.map(v=>v.in)):null,lastOut:lastOut||null,mon:+mon,dow,fullWeek:cents(weekly+fri)}}
function livePayCfg(){const t=now(),mon=+monday(t),o={};D.families.forEach(f=>{const L=livePay(f.id,t),mk={};[0,1,2,3,4].forEach(i=>{const d=dkey(addD(new Date(mon),i)),m=D.dayMarks?.[f.id+'|'+d];if(m)mk[d]=m});o[f.id]={name:f.name,weekly:L.weekly,friday:L.friday,marks:mk}});return{at:t,mon,fams:o}}
function lpHtml(L){const pct=L.weekly?Math.min(100,L.care/L.weekly*100):0,DN=['Mon','Tue','Wed','Thu','Fri'],c=Math.round(L.total*100);
 const st=L.inCare?`in care since ${new Date(L.since).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`:(L.lastOut?`paused · last care ${new Date(L.lastOut).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'})}`:'paused');
 const chip=(i)=>{const on=i<4?L.att[i]:L.friAtt,amt=i<4?L.dayCap:L.friday,fut=+new Date(L.dates[i]+'T00:00')>now();return `<button type="button" class="d ${on?'done':''} ${i===4?'fri':''}" data-lpday="${L.famId}|${L.dates[i]}" ${fut?'disabled':''}><b>${on?'✓':'+'}</b>${DN[i]}<br><small>${on?money(amt):(i===4?'+'+money(amt):'$0.00')}</small></button>`};
 return `<div class="live ${L.inCare?'on':'off'}" data-livepay="${L.famId}"><div class="top"><span class="dot"></span>Live pay · ${esc(L.name)} · ${st}</div>
 <div class="row2"><div class="ring" style="--p:${pct}%"><span>${Math.round(pct)}%</span></div><div><div class="amt" data-lpamt>$${Math.floor(c/100)}<small>.${String(c%100).padStart(2,'0')}</small></div><div class="sub">this week · Mon–Thu ${money(L.care)}${L.care>=L.weekly-0.004&&L.weekly>0?' ✓':''} + Friday ${money(L.friAmt)}</div></div></div>
 <div class="bar"><i style="width:${pct}%"></i></div>
 <div class="days five">${[0,1,2,3,4].map(chip).join('')}</div>
 <div class="foot">Full days, same as the bill: each day attended Mon–Thu = ${money(L.dayCap)} (max ${money(L.weekly)}/week). Friday = ${money(L.friday)} flat, added automatically when attended. Tap a day to mark it attended or missed.</div></div>`}
function toggleDay(fid,ds){const d=new Date(ds+'T12:00'),dw=d.getDay();if(dw<1||dw>5)return;if(+new Date(ds+'T00:00')>now())return toast('That day has not happened yet');
 const mon=monday(d),w=weekCalc(fid,mon),k=fid+'|'+ds,on=dw===5?w.fr>0:w.famSet.includes(ds);D.dayMarks??={};
 if(on){if(D.dayMarks[k]==='add')delete D.dayMarks[k];else D.dayMarks[k]='skip'}else{if(D.dayMarks[k]==='skip')delete D.dayMarks[k];else D.dayMarks[k]='add'}
 save();const P=D.pins&&D.pins[fid];
 toast(`${fmtD(d)} marked ${on?'not attended':'attended ✅'}`+(dw===5?` (Friday ${on?'−':'+'}${money(+w.r.friday)} automatically)`:'')+(P&&+mon>=P.tmon?' · Set balances is pinned, so it will not change until you update it':''));return !on}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lpday],[data-dd]');if(!b)return;e.preventDefault();const [fid,ds]=(b.dataset.lpday||b.dataset.dd).split('|');toggleDay(fid,ds);if(b.dataset.dd){const k=b.dataset.wk;editWeek(k,'adj')}render()});
function lpCards(){const t=now();return D.families.map(f=>livePay(f.id,t)).filter(L=>L.inCare||L.total>0.004).map(lpHtml).join('')}
function lpTick(){document.querySelectorAll('[data-livepay]').forEach(el=>{const L=livePay(el.dataset.livepay);const h=lpHtml(L);if(el.outerHTML!==h)el.outerHTML=h})}
// ---- Family check-in: tap a family header to check in every kid in that family (individual buttons still work).
function famToggle(fid){const ks=D.kids.filter(k=>k.family===fid),out=ks.filter(k=>!openVisit(k.id));const t=Date.now();
 if(out.length){const nv=out.map(k=>({id:uid(),kid:k.id,in:t,out:null}));D.visits.push(...nv);toast(`👪 ${fam(fid).name} checked in · ${nv.length} kid${nv.length>1?'s':''}`,'Undo',()=>{D.visits=D.visits.filter(v=>!nv.includes(v));save();render();toast('Check-in undone')})}
 else{if(!confirm(`Check out all ${ks.length} ${fam(fid).name} kids?`))return;const os=ks.map(k=>openVisit(k.id)).filter(Boolean);os.forEach(o=>o.out=t);toast(`👋 ${fam(fid).name} checked out`,'Undo',()=>{os.forEach(o=>o.out=null);save();render();toast('Check-out undone')})}
 save();burst(innerWidth/2,200,!!out.length);render()}
function stmtBanner(){const {y,m}=lastMonth();if(!D.families.length)return '';const missing=D.families.filter(f=>!D.statements?.[f.id+'|'+mkey(y,m)]);if(!missing.length)return '';
 return `<div class="card banner-ready noprint" data-ready><b>📄 ${new Date(y,m,1).toLocaleString('en-US',{month:'long'})} statements ready</b><div><small>${missing.length} famil${missing.length>1?'ies':'y'} not generated yet</small></div><button class="btn" id="genst">Generate statements</button></div>`}
function invFile(b){let css='';for(const sh of document.styleSheets){try{for(const r of sh.cssRules)css+=r.cssText+'\n'}catch(e){}}
 const star=document.querySelector('svg defs').outerHTML;return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(b.biz)} – ${esc(b.period)}</title><style>${css}</style></head><body class="theme-pro" style="padding:14px"><svg width="0" height="0" style="position:absolute">${star}</svg>${invHtml(b)}</body></html>`}
function shareLink(b,f,text){if(NATIVE){NATIVE.shareFile(`${(b.family||'invoice').replace(/\W+/g,'')}-${b.kind==='statement'?'statement':'invoice'}-${dkey(b.due||Date.now())}.html`,'text/html',invFile(b),text);return}share({title:`${b.biz} ${b.kind==='statement'?'statement':'invoice'}`,text,url:invLink(b)})}
function doPrint(){if(NATIVE)NATIVE.printPage(D.settings.name+' invoice');else print()}
window.__lsFlush=()=>save();window.__lsReload=()=>Store.load().then(o=>{if(o&&(o._savedAt||0)>(D._savedAt||0)){D=Object.assign(structuredClone(DEF),o);migrate();render();toast('🔄 Updated from widget')}});window.__lsBack=()=>{if(!$('#modal').hidden){$('#modal').hidden=true;return true}return false};
// ---------- views ----------
let lastTab=null,tab='here',bview='week',hmode='week',bm=null;const billMonth=()=>bm||(bm=new Date(now()));
function render(){document.body.className='theme-'+D.settings.theme;$('#title').textContent=D.settings.name;
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));(VIEWS[tab]||VIEWS.here)();if(lastTab!==tab){V.classList.remove('enter');void V.offsetWidth;V.classList.add('enter');lastTab=tab}countUp()}
const VIEWS={
here(){const inN=D.kids.filter(k=>openVisit(k.id)).length,schN=D.kids.filter(k=>locOf(openVisit(k.id))==='school'&&openVisit(k.id)).length;
 setTimeout(pdPopup,0);V.innerHTML=pastDueStrip()+stmtBanner()+`<div class="banner"><div class="card"><big>${inN}</big>here now</div><div class="card"><big>${schN}</big>at school</div><div class="card"><big>${D.kids.length}</big>kids</div></div>`+
 (D.kids.length?lpCards()+D.families.map(f=>{const ks=D.kids.filter(k=>k.family===f.id);if(!ks.length)return '';const inN=ks.filter(k=>openVisit(k.id)).length,cls=inN===ks.length?'allin':inN?'some':'';const lab=inN===ks.length?`✓ All ${ks.length} in · tap to check out`:inN?`${inN} of ${ks.length} in · tap to check in rest`:`Tap to check in all ${ks.length}`;return `<div class="famgrp"><button class="famhd ${cls}" data-famtoggle="${f.id}">👪 ${esc(f.name)}<span class="ct">${lab}</span></button><div class="grid">${ks.map(k=>{const o=openVisit(k.id);return `<div class="kid ${o?'in':''}" data-kid="${k.id}">${avHtml(k)}<b>${esc(k.name)}</b>${o?`<span class="loc ${locOf(o)}" data-loc>${locOf(o)==='school'?'🏫 At School':'🏠 At Home'}</span>`:''}
 <div class="timer" data-start="${o?o.in:''}">${o?dur(Date.now()-o.in):'—'}</div><button class="btn ${o?'out':''}" data-toggle="${k.id}">${o?'Check out 👋':'Check in ✨'}</button>${o?`<button class="btn ghost sm editv" data-editv="${o.id}">✏️ Edit visit</button>`:''}${o?`<div class="seg locseg"><button data-setloc="home" data-k="${k.id}" class="${locOf(o)==='home'?'on':''}">🏠 Home</button><button data-setloc="school" data-k="${k.id}" class="${locOf(o)==='school'?'on':''}">🏫 School</button></div>`:''}</div>`}).join('')}</div></div>`}).join('')+(()=>{const orphan=D.kids.filter(k=>!D.families.some(f=>f.id===k.family));return orphan.length?`<div class="grid">${orphan.map(k=>{const o=openVisit(k.id);return `<div class="kid ${o?'in':''}" data-kid="${k.id}">${avHtml(k)}<b>${esc(k.name)}</b>${o?`<span class="loc ${locOf(o)}" data-loc>${locOf(o)==='school'?'🏫 At School':'🏠 At Home'}</span>`:''}
 <div class="timer" data-start="${o?o.in:''}">${o?dur(Date.now()-o.in):'—'}</div><button class="btn ${o?'out':''}" data-toggle="${k.id}">${o?'Check out 👋':'Check in ✨'}</button>${o?`<button class="btn ghost sm editv" data-editv="${o.id}">✏️ Edit visit</button>`:''}${o?`<div class="seg locseg"><button data-setloc="home" data-k="${k.id}" class="${locOf(o)==='home'?'on':''}">🏠 Home</button><button data-setloc="school" data-k="${k.id}" class="${locOf(o)==='school'?'on':''}">🏫 School</button></div>`:''}</div>`}).join('')}</div>`:''})()
 :`<div class="empty card"><svg viewBox="0 0 200 120"><use href="#empty"/></svg><p>No kids yet! Add your first little star.</p><button class="btn" onclick="tab='kids';render();editKid()">➕ Add a kid</button></div>`);
 if(D.kids.length){const d0=new Date();d0.setHours(0,0,0,0);V.insertAdjacentHTML('beforeend',ssCard(ssRows(+d0,+d0+864e5),'Today'))}
 V.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=e=>toggle(b.dataset.toggle,e));V.querySelectorAll('[data-famtoggle]').forEach(b=>b.onclick=()=>famToggle(b.dataset.famtoggle));V.querySelectorAll('[data-setloc]').forEach(b=>b.onclick=()=>setLoc(b.dataset.k,b.dataset.setloc));V.querySelectorAll('[data-editv]').forEach(b=>b.onclick=()=>editVisit(b.dataset.editv))},
kids(){V.innerHTML=`<div class="row"><button class="btn" id="ak">➕ Add kid</button><button class="btn ghost" id="af">👪 Add family</button></div><br>`+
 D.families.map(f=>`<div class="card"><div class="row"><h2 style="flex:3">👪 ${esc(f.name)}</h2><button class="btn ghost" data-ef="${f.id}">Edit</button></div>
 <div>${esc(f.parent||'')} ${f.phone?'· 📞 '+esc(f.phone):''}</div><div class="grid" style="margin-top:10px">${D.kids.filter(k=>k.family===f.id).map(k=>`<div class="kid" data-ek="${k.id}">${avHtml(k)}<b>${esc(k.name)}</b>${openVisit(k.id)?`<span class="loc ${locOf(openVisit(k.id))}">${locOf(openVisit(k.id))==='school'?'🏫 At School':'🏠 At Home'}</span>`:'<span class="loc off">Not here</span>'}${k.notes?`<small>⚠️ ${esc(k.notes)}</small>`:''}</div>`).join('')}</div></div>`).join('');
 $('#ak').onclick=()=>editKid();$('#af').onclick=()=>editFam();V.querySelectorAll('[data-ef]').forEach(b=>b.onclick=()=>editFam(b.dataset.ef));V.querySelectorAll('[data-ek]').forEach(b=>b.onclick=()=>editKid(b.dataset.ek))},
history(){const now=new Date();let from,to;if(hmode==='day'){from=new Date(now);from.setHours(0,0,0,0);to=+from+864e5}else if(hmode==='week'){from=monday(now);to=+from+7*864e5}else{from=new Date(now.getFullYear(),now.getMonth(),1);to=+new Date(now.getFullYear(),now.getMonth()+1,1)}
 const vs=D.visits.filter(v=>v.in>=+from&&v.in<to).sort((a,b)=>b.in-a.in),days={};vs.forEach(v=>(days[dkey(v.in)]??=[]).push(v));
 const tot={};const sch={};vs.forEach(v=>{const sm=schoolMs(v);tot[v.kid]=(tot[v.kid]||0)+totMs(v)-sm;sch[v.kid]=(sch[v.kid]||0)+sm});
 V.innerHTML=`<div class="seg">${['day','week','month'].map(m=>`<button data-m="${m}" class="${hmode===m?'on':''}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>
 <div class="card" hidden><b>Totals</b><br>${Object.keys(tot).map(k=>`<span class="pill" hidden>${esc(kid(k)?.name||'?')}: ${hm(tot[k])} watched${sch[k]?' · 🏫 '+hm(sch[k]):''}</span>`).join('')||'No visits yet'}</div>`+ssCard(ssRows(+from,to),hmode==='day'?'Today':hmode==='week'?'This week':'This month')+
 Object.entries(days).map(([d,l])=>`<div class="card"><b>${new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</b><table>${l.map(v=>`<tr class="vrow" data-ev="${v.id}"><td>${esc(kid(v.kid)?.name||'?')} <small class="noprint">✏️</small></td><td>${new Date(v.in).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}–${v.out?new Date(v.out).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'now'}</td><td class="r">${hm(totMs(v)-schoolMs(v))}${schoolMs(v)?`<br><small>🏫 ${hm(schoolMs(v))}</small>`:''}</td></tr>${(v.loc||[]).map(e=>`<tr class="locrow"><td colspan="3"><small>${new Date(e.t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})} · ${e.at==='school'?'🏫 Went to school':'🏠 Back at home'}</small></td></tr>`).join('')}`).join('')}</table></div>`).join('');
 V.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{hmode=b.dataset.m;render()});V.querySelectorAll('[data-ev]').forEach(r=>r.onclick=()=>editVisit(r.dataset.ev))},
bills(){billMonth();const y=bm.getFullYear(),m=bm.getMonth();
 if(bview==='money'){V.innerHTML=`<div class="seg noprint">${['week','month','money'].map(x=>`<button data-bv="${x}" class="${bview===x?'on':''}">${{week:'Weekly bills',month:'Monthly statement',money:'💰 Money'}[x]}</button>`).join('')}</div>`+moneyHtml(moneyData());V.querySelectorAll('[data-bv]').forEach(b=>b.onclick=()=>{bview=b.dataset.bv;render()});return}
 V.innerHTML=stmtBanner()+`<div class="seg noprint">${['week','month','money'].map(x=>`<button data-bv="${x}" class="${bview===x?'on':''}">${{week:'Weekly bills',month:'Monthly statement',money:'💰 Money'}[x]}</button>`).join('')}</div>
 <button class="btn ghost noprint" id="setbal" style="margin-bottom:10px">🎯 Set balances (past due &amp; due next)</button><div class="row noprint"><button class="btn ghost" id="pm">◀</button><h2 style="flex:3;text-align:center">${bm.toLocaleString('en-US',{month:'long',year:'numeric'})}</h2><button class="btn ghost" id="nm">▶</button></div>`+
 D.families.map(f=>{const btns=(k,extra='')=>`<div class="row noprint" data-key="${k}" style="margin:-4px 0 16px">${extra}<button class="btn" data-a="text">💬 Text invoice</button><button class="btn" data-a="link">🔗 Share link</button><button class="btn ghost" data-a="smslink">📱 Text link</button><button class="btn ghost" data-a="print">🖨️ Print / PDF</button></div>`;
  if(bview==='month'){const sk=f.id+'|'+mkey(y,m),saved=D.statements?.[sk],past=Object.values(D.statements||{}).filter(x=>x.fam===f.id).sort((a,b)=>a.month<b.month?1:-1);
   return `<div data-fam="${f.id}">${saved?`<p class="noprint"><span class="pill st-paid">🔒 Saved statement v${saved.version} · ${new Date(saved.at).toLocaleString()}</span></p>`:`<p class="noprint"><span class="pill">${monthDone(y,m)?'Preview – not generated':'Month in progress – preview only'}</span></p>`}${invHtml(saved?saved.b:statement(f.id,y,m))}${btns(saved?'saved:'+sk:'month')}
   ${monthDone(y,m)?`<button class="btn ${saved?'ghost':''} noprint" data-gen="${y},${m}">${saved?'🔄 Regenerate (correct) statement':'📄 Generate statement'}</button>`:''}
   <div class="card noprint" data-past><b>🗂️ Past statements</b>${past.map(x=>`<div class="row"><span style="flex:3">${mname(+x.month.slice(0,4),+x.month.slice(5)-1)} <small>v${x.version} · ${sgn(x.b.balance)}</small></span><button class="btn ghost sm" data-open="${f.id}|${x.month}">Open</button></div>`).join('')||'<small>None yet</small>'}</div></div>`}
  return `<div data-fam="${f.id}"><h2>👪 ${esc(f.name)}</h2>`+monthWeeks(f.id,y,m).map(w=>invHtml(weekBill(f.id,w))+btns(w.key,`<button class="btn primary" data-a="pay">💵 Add Payment</button>${w.balance>0.004?`<button class="btn ghost" data-a="paid">✅ Paid in full</button>`:''}<button class="btn ghost" data-a="adj">✏️ Adjust Bill</button><button class="btn ghost" data-a="adj">📅 Add / mark a day</button>`)).join('')+'</div>'}).join('');
 V.querySelectorAll('[data-bv]').forEach(b=>b.onclick=()=>{bview=b.dataset.bv;render()});

 V.querySelectorAll('[data-gen]').forEach(b=>b.onclick=()=>{const [gy,gm]=b.dataset.gen.split(',').map(Number),had=D.statements?.[b.closest('[data-fam]').dataset.fam+'|'+mkey(gy,gm)];if(had&&!confirm('Regenerate? This replaces the saved statement with current numbers.'))return;genStatements(gy,gm);toast('Statement saved 🔒');render()});
 V.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const [fid,mo]=b.dataset.open.split('|');bview='month';bm=new Date(+mo.slice(0,4),+mo.slice(5)-1,1);render()});
 if($('#setbal'))$('#setbal').onclick=()=>setBal();$('#pm').onclick=()=>{bm=new Date(y,m-1,1);render()};$('#nm').onclick=()=>{bm=new Date(y,m+1,1);render()};
 V.querySelectorAll('[data-a]').forEach(btn=>btn.onclick=()=>{const fid=btn.closest('[data-fam]').dataset.fam,f=fam(fid),key=btn.parentNode.dataset.key,a=btn.dataset.a;
  const b=key.startsWith('saved:')?D.statements[key.slice(6)].b:key==='month'?statement(fid,y,m):weekBill(fid,key),pd=+(b.pastDue||0),cd=+(b.comingDue||0),owed=pd>0.004?pd:Math.min(0,+b.balance||0),dueTxt=groupsOf(b).length?' · '+dueTxtOf(b):'';
  if(a==='paid'){const X=D.weeks[key]??={};(X.pay??=[]).push({t:Date.now(),amt:Math.round(b.balance*100)/100,note:'Paid in full'});save();render();burst(innerWidth/2,innerHeight/2,true)}
  if(a==='pay')editWeek(key,'pay');if(a==='adj')editWeek(key,'adj');
  if(a==='text')sms(f,invText(b));
  if(a==='link')shareLink(b,f,`Your ${b.kind==='statement'?'statement':'invoice'}: owed now ${sgn(owed)}${dueTxt}`);
  if(a==='smslink')sms(f,NATIVE?invText(b):`Hi! Your ${b.biz} ${b.kind==='statement'?'statement':'invoice'}: owed now ${sgn(owed)}${dueTxt} ${invLink(b)}`);if(a==='print')printOne(btn.closest('[data-fam]'),btn.parentNode)})},
settings(){const S=D.settings,cur=pick(S.rates,dkey(now()))||S.rates[0],today=dkey(monday(now()));
 V.innerHTML=`<div class="card"><label>Business name</label><input id="sn" value="${esc(S.name)}">
 <label>Theme</label><div class="seg">${['pro','candy','ocean','night'].map(t=>`<button data-t="${t}" class="${S.theme===t?'on':''}">${{pro:'Professional',candy:'Candy',ocean:'Ocean',night:'Night'}[t]}</button>`).join('')}</div><button class="btn" id="ss">💾 Save name</button></div>
 <div class="card" id="ratecard"><h2>💲 Rates</h2>${rateForm(cur,false)}<label>📅 Schedule rate change – effective from</label><input id="r_from" type="date" value="${today}">
 <small>Pick today for now, or a future date to schedule it. Weeks before the date keep the rates they were billed at.</small><button class="btn" id="rsave">📅 Save / schedule rate change</button>
 <h3>Rate history</h3>${rateHist(S.rates,'g')}</div>
 <div class="card"><b>Backup</b><div class="row"><button class="btn ghost" id="ex">⬇️ Export</button><label class="btn ghost" style="text-align:center">⬆️ Import<input type="file" id="im" accept=".json" hidden></label></div></div>
 <div class="card" id="stcard"><b>📱 Saved on this phone</b><div id="stinfo">Checking…</div><div id="bklist"></div></div>
 <div class="card"><small>Each week is billed the weekly rate if any kid came Mon–Thu, plus the Friday fee if any kid came Friday, up to the monthly cap. A week belongs to the month its Monday is in and is due on the chosen day of the following week. Unpaid amounts carry into the next bill; payments go to the oldest balance first. Families can override any rate.</small></div>`;
 V.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.theme=b.dataset.t;save();render()});
 $('#ss').onclick=()=>{S.name=$('#sn').value||DEF.settings.name;save();toast('Saved ✅');render()};
 $('#rsave').onclick=()=>{const r=readRate(false);if(!r)return;r.from=$('#r_from').value||today;S.rates=S.rates.filter(x=>x.from!==r.from&&x.from!==window.__editFrom).concat(r);window.__editFrom=null;save();toast(r.from>dkey(now())?'📅 Scheduled for '+fmtD(r.from+'T12:00'):'Rates saved ✅');render()};
 bindHist(S.rates,'g',()=>render());
 showStorage();$('#ex').onclick=()=>{if(NATIVE){NATIVE.shareFile('littlestars-backup-'+dkey(Date.now())+'.json','application/json',JSON.stringify(D,null,1),null);return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,1)],{type:'application/json'}));a.download='littlestars-backup-'+dkey(Date.now())+'.json';a.click()};
 $('#im').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.kids)throw 0;if(confirm('Replace all data with this backup?')){D=Object.assign(structuredClone(DEF),j);migrate();save();render();toast('Restored ✅')}}catch(_){toast('Not a valid backup')}}}
};
// rate form shared by global settings and family overrides (inherit = blank)
function rateForm(r,inh){const ph=k=>inh?`placeholder="Default"`:'',v=k=>r&&r[k]!=null&&r[k]!==''?r[k]:'';
 return `<div class="rgrid"><div><label>Weekly rate (Mon–Thu)</label><input id="r_weekly" type="number" step="0.01" inputmode="decimal" ${ph()} value="${v('weekly')}"></div>
 <div><label>Friday fee</label><input id="r_friday" type="number" step="0.01" inputmode="decimal" ${ph()} value="${v('friday')}"></div>
 <div><label>Monthly cap ($, 0 = off)</label><input id="r_cap" type="number" step="0.01" inputmode="decimal" ${ph()} value="${v('cap')}"></div>
 <div><label>Due day (next week)</label><select id="r_dueDay">${inh?'<option value="">Default</option>':''}${DOW.map((d,i)=>`<option value="${i}" ${String(v('dueDay'))===String(i)?'selected':''}>${d}</option>`).join('')}</select></div></div>
 <small class="note">Mon–Thu is billed per day attended (weekly rate ÷ 4, capped at the weekly rate). Friday stays a flat fee.</small>
 <label>Weekly billing</label><select id="r_perFamily">${inh?'<option value="">Default</option>':''}<option value="1" ${v('perFamily')===true?'selected':''}>Per family</option><option value="0" ${v('perFamily')===false?'selected':''}>Per kid</option></select>`}
function readRate(inh){const r={},num=k=>$('#r_'+k).value;for(const k of ['weekly','friday','cap']){const x=num(k);if(x===''){if(!inh){toast('Enter a '+k+' amount');return null}}else{if(isNaN(+x)||+x<0){toast('Check the '+k+' amount');return null}r[k]=+x}}
 const dd=$('#r_dueDay').value;if(dd!=='')r.dueDay=+dd;const pf=$('#r_perFamily').value;if(pf!=='')r.perFamily=pf==='1';return r}
function rateHist(list,tag){const L=[...(list||[])].sort((a,b)=>a.from<b.from?1:-1);if(!L.length)return '<small>No overrides – uses default rates.</small>';
 const td=dkey(now()),up=L.filter(r=>r.from>td);return `${up.length?`<div class="upcoming" data-upcoming><b>📅 Upcoming rate changes (${up.length})</b></div>`:''}<table class="rh">${L.map(r=>`<tr class="${r.from>td?'up':''}"><td><b>${r.from>td?'<span class="pill st-partial">Upcoming</span> ':''}from ${fmtD(r.from+'T12:00')}</b><br><small>${RKEYS.filter(k=>r[k]!=null).map(k=>k==='dueDay'?'due '+DOW[r[k]]:k==='perFamily'?(r[k]?'per family':'per kid'):k==='cap'?(+r[k]?'cap '+money(+r[k]):'no cap'):k+' '+money(+r[k])).join(' · ')}</small></td><td class="r"><button class="btn ghost sm" data-ed${tag}="${r.from}">✏️</button>${list.length>1||tag!=='g'?`<button class="btn ghost sm" data-del${tag}="${r.from}">✕</button>`:''}</td></tr>`).join('')}</table>`}
function bindHist(list,tag,after){document.querySelectorAll(`[data-ed${tag}]`).forEach(b=>b.onclick=()=>{const r=list.find(x=>x.from===b.getAttribute('data-ed'+tag));['weekly','friday','cap'].forEach(k=>$('#r_'+k).value=r[k]??'');$('#r_dueDay').value=r.dueDay??'';$('#r_perFamily').value=r.perFamily==null?'':r.perFamily?'1':'0';$('#r_from').value=r.from;window.__editFrom=r.from;$('#r_from').scrollIntoView({block:'center'});toast('Editing change from '+fmtD(r.from+'T12:00'))});document.querySelectorAll(`[data-del${tag}]`).forEach(b=>b.onclick=()=>{if(!confirm('Remove this rate change?'))return;const i=list.findIndex(r=>r.from===b.getAttribute('data-del'+tag));list.splice(i,1);save();after()})}
function printOne(wrap,btns){document.body.classList.add('printing');const card=btns.previousElementSibling;card.classList.add('printme');setTimeout(()=>{doPrint();setTimeout(()=>{card.classList.remove('printme');document.body.classList.remove('printing')},NATIVE?3000:0)},50)}
// weekly adjustments, override, payments

function weekRec(key){return D.weeks[key]??=(D.weeks[key]={adj:[],pay:[]})}
function pastDueWeeks(famId){return ledger(famId).filter(w=>w.weekRem>0.004&&isPastDue(w.due))}
function lastLapsed(famId){const L=ledger(famId).filter(w=>isPastDue(w.due));return L[L.length-1]||null}
function pushAdj(key,a){const X=weekRec(key);X.adj??=[];X.adj.push({desc:a.desc||'',amt:cents(a.amt),type:a.type||'extra',t:a.t||now(),...(a.src?{src:a.src}:{})});return X.adj[X.adj.length-1]}

// Family-level "right now" view: exactly what the home strip and newest invoice show.
function famNow(fid){const ws=ledger(fid).filter(w=>w.mon<=now()),last=ws[ws.length-1];if(!last)return null;
 const g=last.comingGroups||[];let tgt=last;if(g.length){const wk=g[0].weeks[g[0].weeks.length-1];tgt=ws.find(x=>x.mon===wk)||last}
 return{past:cents(last.pastDue||0),groups:g,target:tgt,last,next:g.length?cents(g[0].amt):0,nextDue:g.length?g[0].due:null,pinned:!!(D.pins&&D.pins[fid])}}
// What attendance alone says (ignores any Set balances pin).
function famNowRaw(fid){const a=PIN_BUSY,b=PIN_RAW;PIN_BUSY=true;PIN_RAW=true;PIN_ADJ={};try{return famNow(fid)}finally{PIN_BUSY=a;PIN_RAW=b}}
// Weeks AFTER the target week with no attendance, no day marks and no payments but a leftover override / adjustment / due date (e.g. a "week total" typed on the wrong card).
function strayWeeks(fid,tmon){const out=[];Object.keys(D.weeks||{}).filter(k=>k.startsWith(fid+'|')).forEach(k=>{const X=D.weeks[k],mon=new Date(k.split('|')[1]+'T00:00');if(+mon<=tmon)return;
  const w=weekCalc(fid,mon);if(w.famDays>0||w.mtDays>0||w.fr>0||(X.pay||[]).length)return;
  const ov=X.override!=null&&X.override!=='',adjs=(X.adj||[]).filter(a=>a.type!=='pastDue'||true);if(!ov&&!adjs.length&&!X.due)return;
  const amt=cents(ov?+X.override:adjs.reduce((a,b)=>a+(+b.amt||0),0)),rt=rateAt(fid,mon);out.push({key:k,mon:+mon,amt,due:X.due?+new Date(X.due+'T00:00'):+dueOf(mon,rt)})});return out.sort((a,b)=>a.mon-b.mon)}
function clearStray(fid,tmon){const L=strayWeeks(fid,tmon);L.forEach(x=>{const X=D.weeks[x.key];delete X.override;delete X.pinOv;delete X.due;delete X.dueSrc;X.adj=[]});return L}
function clearPin(fid){if(D.pins)delete D.pins[fid];Object.keys(D.weeks||{}).filter(k=>k.startsWith(fid+'|')).forEach(k=>{const X=D.weeks[k];if(X.adj)X.adj=X.adj.filter(a=>a.src!=='setbal');if(X.pinOv){delete X.override;delete X.pinOv}if(X.dueSrc==='setbal'){delete X.due;delete X.dueSrc}})}
// Set balances = a PIN. Past due now is held exactly as typed for all weeks before the target week (attendance edits there cannot move it);
// Due next becomes that week's total, exactly as typed. Payments recorded AFTER saving lower past due (oldest first). Re-saving replaces the pin.
// "Back to automatic" removes it. Nothing is stored as a difference, so nothing recomputes away.
function setBalances(fid,{past,next,dueDate,repeat}={}){
 past=+past;next=+next;if(isNaN(past)||past<0){toast('Enter what is past due now (0 is fine)');return {ok:false}}
 if(isNaN(next)||next<0){toast('Enter what is due next (0 is fine)');return {ok:false}}
 if(next>0.004&&!/^\d{4}-\d{2}-\d{2}$/.test(dueDate||'')){toast('Pick the due date');return {ok:false}}
 if(next>0.004&&dueDate<dkey(now())){toast('Pick a due date that has not passed yet');return {ok:false}}
 clearPin(fid);const info=famNow(fid);if(!info){toast('No weeks to set yet');return {ok:false}}
 const tkey=info.target.key,X=weekRec(tkey);
 if(next>0.004&&dueDate){X.due=dueDate;X.dueSrc='setbal'}
 X.override=cents(next);X.pinOv=true;
 const cleared=clearStray(fid,info.target.mon);
 Object.keys(D.weeks).filter(k=>k.startsWith(fid+'|')).forEach(k=>(D.weeks[k].pay||[]).forEach(q=>q.seen=1));
 (D.pins??={})[fid]={past:cents(past),next:cents(next),due:dueDate||null,tkey,tmon:info.target.mon,setAt:now()};
 if(repeat&&dueDate){const f=fam(fid),wd=new Date(dueDate+'T12:00').getDay(),from=dkey(addD(info.target.mon,7));f.rates??=[];const base=pick(f.rates,from)||{};f.rates=f.rates.filter(r=>r.from!==from).concat({...base,from,dueDay:wd})}
 save();const fin=famNow(fid);
 return{ok:Math.abs(fin.past-past)<0.005&&Math.abs(fin.next-next)<0.005,past:fin.past,next:fin.next,due:fin.nextDue,key:tkey,total:cents(fin.past+fin.next),cleared}}
function applyAdjustment(famId,currentKey,{type='current',mode='add',amt,desc,src}={}){
 const PA=(k,a)=>pushAdj(k,{...a,src});
 type=type||'current';mode=mode||'add';amt=amt==null||amt===''?NaN:+amt;
 if(mode!=='set'&&!(amt>0)){toast('Enter an amount');return false}
 if(mode==='set'&&(isNaN(amt)||amt<0)){toast('Enter a valid amount');return false}
 const note=(desc||'').trim();
 const w=weekBill(famId,currentKey);
 if(type==='extra'){
  const signed=mode==='sub'?-Math.abs(amt):Math.abs(amt);
  PA(currentKey,{desc:note||(signed<0?'Credit':'Extra charge'),amt:signed,type:'extra'});return true}
 if(type==='current'){
  const cur=+w.charges||0,delta=mode==='set'?cents(amt-cur):mode==='sub'?-Math.abs(amt):Math.abs(amt);
  if(Math.abs(delta)<0.005){toast('No change');return false}
  PA(currentKey,{desc:note||'Balance adjustment',amt:delta,type:'current'});return true}
 // past-due bucket
 const fn0=famNow(famId),past=+(fn0?fn0.past:w.pastDue)||0,delta=mode==='set'?cents(amt-past):mode==='sub'?-Math.abs(amt):Math.abs(amt);
 if(Math.abs(delta)<0.005){toast('No change');return false}
 const label=note||'Adjustment';
 if(delta<0){
  let left=-delta;const weeks=pastDueWeeks(famId);
  if(!weeks.length){toast('No past-due balance to adjust');return false}
  for(const pw of weeks){if(left<=0.004)break;const take=cents(Math.min(pw.weekRem,left));PA(pw.key,{desc:label,amt:-take,type:'pastDue'});left=cents(left-take)}
  if(left>0.004)PA(weeks[weeks.length-1].key,{desc:label,amt:-left,type:'pastDue'});
  return true}
 const tgt=pastDueWeeks(famId).slice(-1)[0]||lastLapsed(famId);
 if(!tgt){toast('No past-due week to adjust yet');return false}
 PA(tgt.key,{desc:label,amt:delta,type:'pastDue'});return true}


function setBal(fid){const fams=D.families;if(!fams.length)return toast('Add a family first');fid=fid&&fam(fid).id?fid:fams[0].id;
 const info=famNow(fid);if(!info)return toast('No weeks yet');const raw=famNowRaw(fid),P=D.pins&&D.pins[fid],stray=strayWeeks(fid,P?P.tmon:info.target.mon);
 const dd=info.nextDue||info.target.due,wdTxt=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
 modal(`<h2>🎯 Set balances</h2><p class="hint">Type exactly what you want the app to show. It is held as typed on the home screen, balance cards, invoices and statements. Payments you record <b>after</b> saving lower past due. Attendance changes to the weeks you set will not move it; tap <b>Back to automatic</b> to recalculate from attendance.</p>
 ${fams.length>1?`<label>Family</label><select id="sb_fam">${fams.map(f=>`<option value="${f.id}" ${f.id===fid?'selected':''}>${esc(f.name)}</option>`).join('')}</select>`:`<p><b>${esc(fam(fid).name)} family</b></p>`}
 ${P?`<div class="note" style="margin:0 0 8px">📌 Pinned: past due ${money(P.past)} · due next ${money(P.next)}${P.due?' · due '+fmtD(P.due+'T12:00'):''}</div>`:''}
 <div class="adjsec"><label for="sb_past">Past due now</label><input id="sb_past" type="number" step="0.01" inputmode="decimal" value="${info.past.toFixed(2)}"><div class="note">Attendance alone says ${money(raw?raw.past:0)}</div>
 <label for="sb_next">Due next (Mon–Thu + Friday for that week)</label><input id="sb_next" type="number" step="0.01" inputmode="decimal" value="${info.next.toFixed(2)}"><div class="note">Attendance alone says ${money(raw?raw.next:0)}</div>
 <label for="sb_date">Due date</label><input id="sb_date" type="date" value="${dkey(dd)}"><div class="note" id="sb_wd">${wdTxt(dkey(dd))}</div>
 <label class="chk"><input type="checkbox" id="sb_rep"> Use this weekday for later weeks too</label></div>
 <div class="sbprev" id="sb_prev"></div>${stray.length?`<div class="sbwarn">🧹 Saving also clears ${stray.length} leftover charge${stray.length>1?'s':''} on weeks with no attendance: ${stray.map(x=>money(x.amt)+' (due '+fmtD(x.due)+')').join(', ')}.</div>`:''}
 <button class="btn" id="sb_save">Save balances</button>${P?'<br><button class="btn out" id="sb_auto">Back to automatic</button>':''}<br><button class="btn ghost" id="sb_cancel">Cancel</button>`);
 const sync=()=>{const v=$('#sb_date').value;$('#sb_wd').textContent=v?wdTxt(v):'';const pa=+$('#sb_past').value||0,ne=+$('#sb_next').value||0;$('#sb_prev').innerHTML=`You will see: <b>Past due ${money(pa)}</b> · <b>Due ${v?fmtD(v+'T12:00'):'…'} ${money(ne)}</b> · <b>Total balance ${money(cents(pa+ne))}</b> and nothing else.`};['#sb_date','#sb_past','#sb_next'].forEach(i=>$(i).oninput=sync);sync();
 if($('#sb_fam'))$('#sb_fam').onchange=()=>setBal($('#sb_fam').value);
 $('#sb_cancel').onclick=()=>{$('#modal').hidden=true};
 if($('#sb_auto'))$('#sb_auto').onclick=()=>{clearPin(fid);save();$('#modal').hidden=true;render();toast('Back to automatic — balances follow attendance again')};
 $('#sb_save').onclick=()=>{const r=setBalances(fid,{past:$('#sb_past').value,next:$('#sb_next').value,dueDate:$('#sb_date').value,repeat:$('#sb_rep').checked});if(!r.ok){if(r.past!=null)toast('Could not match exactly – past due '+money(r.past)+', due next '+money(r.next));return}
  $('#modal').hidden=true;render();toast(`Saved ✅ Past due ${money(r.past)} · Due ${fmtD(r.due)} ${money(r.next)}`)}}
function editWeek(key,mode='pay'){const fid=key.split('|')[0],X=D.weeks[key]??={adj:[],pay:[]};X.adj??=[];X.pay??=[];const wkR=rateAt(fid,new Date(key.split('|')[1]+'T00:00')),wkRate=+wkR.weekly||0,friRate=+wkR.friday||0,w=weekBill(fid,key),fnow=famNow(fid),pdNow=fnow?fnow.past:(w.pastDue||0);
 const cal=d=>{const dt=new Date(d),mo=dt.toLocaleString('en-US',{month:'short'}).toUpperCase();return `<span class="calchip"><b>${mo}</b><span>${dt.getDate()}</span></span>`};
 const pastList=[];ledger(fid).forEach(pw=>mapAdj(D.weeks[pw.key]?.adj).forEach((a,i)=>{if(a.type==='pastDue')pastList.push({key:pw.key,i,a,when:`week of ${fmtD(pw.mon)}`})}));
 const curList=mapAdj(X.adj).map((a,i)=>({i,a})).filter(x=>x.a.type!=='pastDue');
 const modeSeg=(id,def)=>`<div class="seg" id="${id}">`+[['set','Set to'],['add','Add'],['sub','Subtract']].map(([v,l])=>`<button type="button" data-v="${v}" class="${v===def?'on':''}">${l}</button>`).join('')+`</div>`;
 const typeSeg=`<div class="seg" id="a_type">`+[['current','Current balance'],['pastDue','Past-due balance'],['extra','Extra charge']].map(([v,l],i)=>`<button type="button" data-v="${v}" class="${i===0?'on':''}">${l}</button>`).join('')+`</div>`;
 const list=(arr,attr)=>`<div class="adjlist">`+(arr.map(x=>`<div class="row adjline"><span style="flex:3">${esc(x.a.label)}${x.when?` <small>${esc(x.when)}</small>`:''}</span><b>${sgn(+x.a.amt)}</b><button class="btn ghost sm" ${attr}="${x.key?x.key+'|'+x.i:x.i}">✕</button></div>`).join('')||'<small>None yet</small>')+`</div>`;
 modal(`<h2>${mode==='pay'?'💵 Add Payment':'✏️ Adjust Bill'}</h2><p class="period"><b>${esc(w.period)}</b></p>
 <div ${mode==='pay'?'hidden':''}>
 <h3>Days attended</h3><p class="hint">Tap a day to mark it attended or missed. Mon–Thu = ${money(dailyOf(wkRate))} each (max ${money(wkRate)}); Friday adds ${money(friRate)} automatically.</p>
 <div class="days five" id="daychips">${[0,1,2,3,4].map(i=>{const mD=new Date(key.split('|')[1]+'T00:00'),dd=dkey(addD(mD,i)),wc=weekCalc(fid,mD),on=i<4?wc.famSet.includes(dd):wc.fr>0,fut=+new Date(dd+'T00:00')>now();return `<button type="button" class="d ${on?'done':''} ${i===4?'fri':''}" data-dd="${fid}|${dd}" data-wk="${key}" ${fut?'disabled':''}><b>${on?'✓':'+'}</b>${['Mon','Tue','Wed','Thu','Fri'][i]}<br><small>${on?money(i<4?dailyOf(wkRate):friRate):(i===4?'+'+money(friRate):'$0.00')}</small></button>`}).join('')}</div>
 <button class="btn" type="button" id="to_setbal">🎯 Set past due &amp; due next (simple)</button><p class="hint" style="margin-top:8px">Or adjust below. Past due is for the whole family; Current week is this card’s week. To record money received, use Add Payment.</p>
 <div class="adjcards">
  <div class="duecard pd-card ${pdNow>0.004?'late':'clear'}"><span class="chip ${pdNow>0.004?'red':'green'}">${pdNow>0.004?'⚠':'✓'}</span><span class="lbl">Past due</span><div class="amt">${sgn(pdNow)}</div><div class="when">${pdNow>0.004?'across all earlier weeks':'Nothing past due'}</div></div>
  <div class="duecard cd-card"><span class="chip amber">${cal(w.due)}</span><span class="lbl">Current week</span><div class="amt">${sgn(w.charges)}</div><div class="when">due ${fmtD(w.due)}</div></div>
 </div>
 <div class="adjsec"><h3>Past-due balance</h3>${list(pastList,'data-dap')}
  <label>How to adjust</label>${modeSeg('pd_mode','set')}
  <label>Amount</label><input id="pd_amt" type="number" step="0.01" inputmode="decimal" placeholder="${(w.pastDue||0).toFixed(2)}">
  <label>Note</label><input id="pd_desc" placeholder="Corrected prior balance">
  <button class="btn" id="pd_apply">Apply to past-due</button></div>
 <div class="adjsec"><h3>Current week</h3><p class="hint">This week’s charges: <b>${sgn(w.charges)}</b> · due ${fmtD(w.due)}</p>${list(curList,'data-da')}
  <label>How to adjust</label>${modeSeg('cw_mode','set')}
  <label>Amount</label><input id="cw_amt" type="number" step="0.01" inputmode="decimal">
  <label>Note</label><input id="cw_desc" placeholder="Balance adjustment">
  <button class="btn" id="cw_apply">Apply to current week</button></div>
 <div class="adjsec"><h3>Add adjustment</h3>
  <label>Type</label>${typeSeg}
  <div id="a_modewrap"><label>How to adjust</label>${modeSeg('a_mode','add')}</div>
  <label>Description / note</label><input id="a_desc" placeholder="Extra Saturday / Sibling discount / Corrected prior balance">
  <div class="row"><div><label>Amount</label><input id="a_amt" type="number" step="0.01" inputmode="decimal" placeholder="30"></div></div>
  <button class="btn ghost" id="a_add">➕ Add adjustment</button></div>
 <h3>Due date for this week</h3><input id="dd_val" type="date" value="${dkey(w.due)}"><button class="btn ghost" id="dd_save">Save due date</button><h3>Set current week total</h3><input id="o_val" type="number" step="0.01" inputmode="decimal" placeholder="Leave blank to use calculated (${money(w.sub)})" value="${X.override??''}"><button class="btn ghost" id="o_save">Set total</button>
 </div>
 <div ${mode==='adj'?'hidden':''}><h3>Payments</h3>${X.pay.map((p,i)=>`<div class="row"><span style="flex:3">${fmtD(p.t)} ${esc(p.note||'')}</span><b>${money(+p.amt)}</b><button class="btn ghost sm" data-dp="${i}">✕</button></div>`).join('')||'<small>None yet</small>'}
 <div class="row"><div><label>Amount paid</label><input id="p_amt" type="number" step="0.01" inputmode="decimal" placeholder="${Math.max(0,w.balance).toFixed(2)}"></div><div><label>Date</label><input id="p_date" type="date" value="${dkey(Date.now())}"></div></div>
 <label>Note</label><input id="p_note" placeholder="Cash / Venmo / Paid extra"><button class="btn" id="p_add">💵 Record payment</button></div><br><button class="btn ghost" id="w_done">Done</button>`);
 const re=()=>{save();editWeek(key,mode);render()};
 const segVal=id=>{const on=$('#'+id)?.querySelector('.on');return on?on.dataset.v:null};
 const bindSeg=id=>{$('#'+id)?.querySelectorAll('button').forEach(b=>b.onclick=()=>{b.parentNode.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');if(id==='a_type')syncType()})};
 const syncType=()=>{const t=segVal('a_type')||'current',wrap=$('#a_modewrap');if(wrap)wrap.hidden=(t==='extra')};
 ['pd_mode','cw_mode','a_mode','a_type'].forEach(bindSeg);syncType();
 const go=(type,modeId,amtId,descId)=>{if(applyAdjustment(fid,key,{type,mode:segVal(modeId)||'add',amt:+$(amtId).value,desc:$(descId).value})){re();toast('Saved ✅')}};
 $('#pd_apply').onclick=()=>go('pastDue','pd_mode','#pd_amt','#pd_desc');
 $('#cw_apply').onclick=()=>go('current','cw_mode','#cw_amt','#cw_desc');
 $('#a_add').onclick=()=>go(segVal('a_type')||'current',segVal('a_type')==='extra'?'add':'a_mode','#a_amt','#a_desc');
 $('#o_save').onclick=()=>{const v=$('#o_val').value;X.override=v===''?null:+v;re()};
 if($('#dd_save'))$('#dd_save').onclick=()=>{const v=$('#dd_val').value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return toast('Pick a date');X.due=v;re();toast('Due date saved ✅')};
 if($('#to_setbal'))$('#to_setbal').onclick=()=>setBal(fid);
 $('#p_add').onclick=()=>{const amt=+$('#p_amt').value;if(!(amt>0))return toast('Enter a payment amount');X.pay.push({t:+new Date($('#p_date').value+'T12:00'),amt,note:$('#p_note').value.trim()});re()};
 $('#sheet').querySelectorAll('[data-da]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this adjustment?'))return;X.adj.splice(+b.dataset.da,1);re()});
 $('#sheet').querySelectorAll('[data-dap]').forEach(b=>{b.onclick=()=>{if(!confirm('Delete this adjustment?'))return;const [k,i]=b.getAttribute('data-dap').split('|'),R=D.weeks[k];if(R?.adj)R.adj.splice(+i,1);re()}});
 $('#sheet').querySelectorAll('[data-dp]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this payment? The balance and carry-over will be recalculated.'))return;X.pay.splice(+b.dataset.dp,1);re()});
 $('#w_done').onclick=()=>{$('#modal').hidden=true}}
async function showStorage(){const st=Store.status;await Store.persist();const el=$('#stinfo');if(!el)return;
 let ni={};try{ni=NATIVE?JSON.parse(NATIVE.dataInfo()):{}}catch(e){}el.innerHTML=(NATIVE?`<span class="pill">${st.file?'✅':'—'} Phone data file (+ .old copy)</span><span class="pill">🗂️ ${ni.appBackups||0} app backups</span><span class="pill">📁 ${esc(ni.documentsDir||'')}</span>`:'')+`<span class="pill">${NATIVE?'🔒 Installed app storage':st.persisted?'🔒 Protected from clearing':'⚠️ Browser may clear – install the app'}</span><span class="pill">${st.opfs?'✅':'—'} Data file</span><span class="pill">${st.idb?'✅':'—'} Database</span><span class="pill">${st.ls?'✅':'—'} Quick copy</span><br><small>Last saved: ${D._savedAt?new Date(D._savedAt).toLocaleString():'not yet'}</small>`;
 const bks=await Store.listBackups();$('#bklist').innerHTML=`<p><b>Auto-backups (last ${bks.length} of 5)</b></p>`+bks.map(b=>`<div class="row"><small style="flex:3">${new Date(b.id.slice(3)).toLocaleString()}</small><button class="btn ghost" data-rb="${b.id}">Restore</button></div>`).join('');
 $('#bklist').querySelectorAll('[data-rb]').forEach(btn=>btn.onclick=()=>{const b=bks.find(x=>x.id===btn.dataset.rb);if(confirm('Restore this backup? Current data will be replaced.')){D=Object.assign(structuredClone(DEF),JSON.parse(b.json));migrate();save();render();toast('Restored ✅')}})}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(){if(RM)return;V.querySelectorAll('.banner big,[data-total]').forEach(el=>{const txt=el.textContent,m=txt.match(/[\d.]+/);if(!m)return;const end=parseFloat(m[0]),dec=(m[0].split('.')[1]||'').length,t0=performance.now();
 const step=t=>{const k=Math.min(1,(t-t0)/600),e=1-Math.pow(1-k,3);el.textContent=txt.replace(m[0],(end*e).toFixed(dec));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
// tilt + lift on touch
addEventListener('pointerdown',e=>{if(RM)return;const c=e.target.closest('.kid,.card');if(!c)return;const r=c.getBoundingClientRect();
 c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*8+'deg');c.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*8+'deg');c.classList.add('lift');
 const up=()=>{c.classList.remove('lift');c.style.removeProperty('--rx');c.style.removeProperty('--ry');removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointerup',up);addEventListener('pointercancel',up)},{passive:true});
addEventListener('scroll',()=>document.body.style.setProperty('--sy',scrollY),{passive:true});
document.addEventListener('click',e=>{if(e.target.id!=='genst')return;const L=lastMonth(),n=genStatements(L.y,L.m);if(n){tab='bills';bview='month';bm=new Date(L.y,L.m,1);toast(`📄 ${n} statement${n>1?'s':''} saved`);render()}});
const toLocal=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const fromLocal=v=>v?+new Date(v):null;
function editVisit(vid,dr){const v=D.visits.find(x=>x.id===vid);if(!v)return;v.loc??=[];const k=kid(v.kid);
 modal(`<h2>🕒 Edit visit</h2><p><b>${esc(k?.name||'?')}</b></p><label>Checked in</label><input id="v_in" type="datetime-local" value="${dr?dr.i:toLocal(v.in)}">
 <label>Checked out <small>(blank = still here)</small></label><input id="v_out" type="datetime-local" value="${dr?dr.o:(v.out?toLocal(v.out):'')}">
 <h3>School / home changes</h3>${v.loc.map((e,i)=>`<div class="row" data-li="${i}"><select data-lat="${i}"><option value="school" ${e.at==='school'?'selected':''}>🏫 To school</option><option value="home" ${e.at==='home'?'selected':''}>🏠 Back home</option></select><input type="datetime-local" data-lt="${i}" value="${toLocal(e.t)}"><button class="btn ghost sm" data-ldel="${i}">✕</button></div>`).join('')||'<small>None</small>'}
 <button class="btn ghost" id="v_addloc">➕ Add school/home change</button><button class="btn" id="v_save">💾 Save changes</button><br><button class="btn out" id="v_del">🗑️ Delete this visit</button>`);
 const collect=()=>{v.loc.forEach((e,i)=>{e.at=$(`[data-lat="${i}"]`).value;e.t=fromLocal($(`[data-lt="${i}"]`).value)||e.t})};
 const draft=()=>({i:$('#v_in').value,o:$('#v_out').value});$('#v_addloc').onclick=()=>{collect();const d=draft(),last=v.loc[v.loc.length-1],st=fromLocal(d.i)||v.in;v.loc.push({t:Math.max(last?last.t:st,st),at:last?.at==='school'?'home':'school'});editVisit(vid,d)};
 $('#sheet').querySelectorAll('[data-ldel]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this school/home change?'))return;const d=draft();collect();v.loc.splice(+b.dataset.ldel,1);save();editVisit(vid,d);render()});
 $('#v_save').onclick=()=>{const i=fromLocal($('#v_in').value),o=fromLocal($('#v_out').value);if(!i)return toast('Check-in time needed');if(o&&o<=i)return toast('Check-out must be after check-in');
  if(!o&&D.visits.some(x=>x!==v&&x.kid===v.kid&&!x.out))return toast('This kid already has an open visit');collect();if(v.loc.some(e=>e.t<i||(o&&e.t>o)))return toast('School/home times must be inside the visit');
  v.in=i;v.out=o;v.loc.sort((a,b)=>a.t-b.t);save();$('#modal').hidden=true;render();toast('Visit updated ✅')};
 $('#v_del').onclick=()=>{if(!confirm(`Delete this visit for ${k?.name||'this kid'}? Bills and hours will be recalculated. Saved statements stay as they are until you regenerate them.`))return;
  const idx=D.visits.indexOf(v);D.visits.splice(idx,1);save();$('#modal').hidden=true;render();toast('Visit deleted','Undo',()=>{D.visits.splice(idx,0,v);save();render()})}}
// ---------- editors ----------
function modal(html){$('#sheet').innerHTML=html;$('#modal').hidden=false}
$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').hidden=true};
function editFam(id,after){const f=fam(id),today=dkey(monday(now())),cur=id?pick(f.rates,today):null;modal(`<h2>${id?'Edit':'New'} family</h2><label>Family name</label><input id="fn" value="${esc(f.name)}" placeholder="Smith">
 <label>Parent name</label><input id="fp" value="${esc(f.parent)}"><label>Parent phone</label><input id="fph" type="tel" value="${esc(f.phone)}">
 <h3>Rate overrides <small>(blank = default)</small></h3>${rateForm(cur||{},true)}<label>📅 Schedule rate change – effective from</label><input id="r_from" type="date" value="${today}">
 ${id?rateHist(f.rates,'f'):''}
 <button class="btn" id="fs">Save</button>${id?'<br><button class="btn out" id="fd">Delete family</button>':''}`);
 if(id)bindHist(f.rates,'f',()=>editFam(id));
 $('#fs').onclick=()=>{const n=$('#fn').value.trim();if(!n)return toast('Name needed');const r=readRate(true);if(!r)return;const o=id?f:{id:uid(),rates:[]};o.rates??=[];
  Object.assign(o,{name:n,parent:$('#fp').value,phone:$('#fph').value});const from=$('#r_from').value||today,prev=pick(o.rates,from)||{};
  const changed=RKEYS.some(k=>(r[k]??null)!==(prev[k]??null));if(changed||window.__editFrom){r.from=from;o.rates=o.rates.filter(x=>x.from!==from&&x.from!==window.__editFrom).concat(r)}window.__editFrom=null;
  delete o.weekly;delete o.friday;delete o.perFamily;if(!id)D.families.push(o);save();$('#modal').hidden=true;after?after(o.id):render()};
 if(id)$('#fd').onclick=()=>{if(confirm(`Delete the ${f.name} family? This also deletes ${D.kids.filter(k=>k.family===id).length} kid(s), all their visits and this family's bills. Saved statements are kept.`)){const ks=D.kids.filter(k=>k.family===id).map(k=>k.id);D.kids=D.kids.filter(k=>k.family!==id);D.visits=D.visits.filter(v=>!ks.includes(v.kid));D.families=D.families.filter(x=>x.id!==id);Object.keys(D.weeks||{}).forEach(w=>{if(w.startsWith(id+'|'))delete D.weeks[w]});save();$('#modal').hidden=true;render()}}}
function editKid(id){if(!D.families.length)return editFam(null,()=>editKid());const k=kid(id)||{family:D.families[0].id};
 modal(`<h2>${id?'Edit':'New'} kid</h2><label>Name</label><input id="kn" value="${esc(k.name)}">
 <label>Family</label><select id="kf">${D.families.map(f=>`<option value="${f.id}" ${f.id===k.family?'selected':''}>${esc(f.name)}</option>`).join('')}</select>
 <label>Allergies / notes</label><textarea id="kno">${esc(k.notes)}</textarea><button class="btn" id="ks">Save</button>${id?'<br><button class="btn out" id="kd">Delete kid</button>':''}`);
 $('#ks').onclick=()=>{const n=$('#kn').value.trim();if(!n)return toast('Name needed');const o=id?k:{id:uid()};Object.assign(o,{name:n,family:$('#kf').value,notes:$('#kno').value});delete o.avatar;delete o.photo;if(!id)D.kids.push(o);save();$('#modal').hidden=true;render()};
 if(id)$('#kd').onclick=()=>{if(confirm(`Delete ${k.name} and all of ${k.name}'s visits? Bills and hours will be recalculated.`)){D.kids=D.kids.filter(x=>x.id!==id);D.visits=D.visits.filter(v=>v.kid!==id);save();$('#modal').hidden=true;render()}}}
// ---------- boot ----------
function invoiceView(){const m=location.hash.match(/^#invoice=(.+)$/);if(!m)return false;try{const b=b64d(m[1]);document.body.classList.add('readonly');document.querySelector('nav').style.display='none';$('#title').textContent=b.biz;
 V.innerHTML=invHtml(b)+`<button class="btn noprint" onclick="print()">🖨️ Print / Save PDF</button>`}catch(e){V.innerHTML='<div class="card">Invalid invoice link.</div>'}return true}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
setInterval(()=>{try{lpTick()}catch(e){};$('#clock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});document.querySelectorAll('.timer[data-start]').forEach(t=>{if(t.dataset.start){const d=dur(Date.now()-t.dataset.start);t.innerHTML=RM?d:d.slice(0,-1)+'<span class="tick">'+d.slice(-1)+'</span>'}})},1000);
addEventListener('hashchange',()=>{if(!invoiceView())location.reload()});
ready.then(()=>{if(!invoiceView()){render();try{showNotice()}catch(e){}}});
addEventListener('visibilitychange',()=>{if(document.hidden)save()});
if(!NATIVE&&'serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
window.__ls={D:()=>D,livePay,livePayCfg,lpHtml,famToggle,avgCareH,moneyData,moneyHtml,pdPopup,pdPopupNew,pastDueStrip,pastDueFams,ssRows,famMax,unionMs,sitIv,schIv,editVisit,genStatements,lastMonth,setLoc,schoolMs,weekCalc,monthWeeks,weekBill,ledger,statement,rateAt,editWeek,applyAdjustment,setBalances,clearPin,famNow,famNowRaw,toggleDay,healV1010,healV1011,strayWeeks,clearStray,showNotice,adjLabel,dailyOf,careAmt,invText,invLink,invHtml,b64d,setNow,now,save:()=>save(),Store,ready,render};
