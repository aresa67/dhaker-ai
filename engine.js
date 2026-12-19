/* engine.js — content index, generated questions, saved progress, scheduling, mastery, picker.
   No network or AI calls: everything runs from the data files. */
(function(){
const E = window.E = {};
const LECS = E.LECS = COURSE.list.sort((a,b)=>a.n-b.n);
const ITEMS = E.ITEMS = {}, TOPICS = E.TOPICS = {}, QS = E.QS = [], QMAP = E.QMAP = {};

/* ---------- helpers ---------- */
E.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
E.md = s => E.esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
E.norm = s => String(s||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim().toLowerCase();
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
E.rng = seed => {let a=hash(seed)||1;return()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return((a>>>0)%1e6)/1e6}};
E.shuffle = (arr,seed) => {const r=E.rng(seed),a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
E.lab = s => String(s).split(/[:—]/)[0].trim();
E.cleanTerm = t => String(t).replace(/\s*\((?:حسب )?المحاضرة[^)]*\)/g,'').trim();
E.lec = id => LECS.find(l=>l.id===id);

/* ---------- index ---------- */
LECS.forEach(L=>{
  L.topics.forEach(t=>{t.key=L.id+':'+t.id;t.lec=L.id;t.items=[];TOPICS[t.key]=t});
  L.items.forEach(i=>{i.key=L.id+':'+i.id;i.lec=L.id;i.tk=L.id+':'+i.topic;i.pri=TOPICS[i.tk].pri;TOPICS[i.tk].items.push(i.key);ITEMS[i.key]=i});
  L.qs.forEach(q=>{q.key=L.id+':'+q.id;q.lec=L.id;q.item=L.id+':'+q.it;q.origin='file';QS.push(q)});
});

/* ---------- questions generated from slide text (correct by construction) ---------- */
const STOP = new Set(['الذكاء','الاصطناعي','البيانات','الالة','الانظمه','النموذج','النماذج','تعلم']);
const words = s => E.norm(s).split(' ').filter(w=>w.length>=4&&!STOP.has(w));
LECS.forEach(L=>{
  const defs = L.items.filter(i=>i.k==='def' && i.term && !/^(تعريف|المعادلة|القاعدة|التعريف)/.test(i.term));
  defs.forEach(i=>{
    if(defs.length<4) return;
    const core = E.cleanTerm(i.term), coreAr = core.replace(/\s*\(.*\)\s*/,'').trim();
    const pool = defs.filter(d=>d!==i);
    const ranked = E.shuffle(pool,i.key).sort((a,b)=>((i.conf||[]).includes(b.id))-((i.conf||[]).includes(a.id)));
    const opts=[core]; const others=[];
    for(const d of ranked){const t=E.cleanTerm(d.term); if(!opts.some(o=>E.norm(o)===E.norm(t))){opts.push(t);others.push(t)} if(opts.length===4)break}
    if(opts.length<4) return;
    let text = i.text; if(coreAr.length>3) text = text.split(coreAr).join('____');
    const q={key:i.key+':gd',lec:L.id,item:i.key,f:'mcq',d:2,origin:'gen',p:i.p,
      q:'أي مصطلح يطابق هذا الوصف؟\n«'+text+'»',o:opts,w:others.map(t=>'هذا «'+t+'» وله وصف مختلف في الشرائح'),
      why:core+': '+i.text};
    QS.push(q);
  });
  const lists = L.items.filter(i=>i.k==='list' && i.list.length>=3);
  lists.forEach(i=>{
    const labs = i.list.map(E.lab);
    if(new Set(labs.map(E.norm)).size!==labs.length || labs.some(l=>l.length>55)) return;
    const mine = new Set(labs.flatMap(words));
    let pool = L.items.filter(x=>x!==i&&x.k==='list').flatMap(x=>x.list.map(E.lab))
      .filter(s=>s.length<=55 && !labs.some(l=>E.norm(l)===E.norm(s)) && !words(s).some(w=>mine.has(w)));
    pool = [...new Map(pool.map(s=>[E.norm(s),s])).values()];
    if(pool.length<3) return;
    const r=E.rng(i.key+'m'); const miss=Math.floor(r()*labs.length);
    const ds = E.shuffle(pool,i.key+'p').slice(0,3);
    QS.push({key:i.key+':gl',lec:L.id,item:i.key,f:'mcq',d:2,origin:'gen',p:i.p,
      q:'ما العنصر الناقص من قائمة «'+E.cleanTerm(i.term)+'»؟',list:labs.map((l,k)=>k===miss?'؟':l),
      o:[labs[miss],...ds],w:ds.map(()=>'ليس من عناصر هذه القائمة في الشرائح'),why:'القائمة كاملة: '+labs.join('، ')});
  });
  const times = L.items.filter(i=>i.k==='time');
  if(times.length>=4) times.forEach(i=>{
    const ds = E.shuffle(times.filter(t=>t!==i&&t.year!==i.year),i.key).slice(0,3).map(t=>t.year);
    QS.push({key:i.key+':gt',lec:L.id,item:i.key,f:'mcq',d:2,origin:'gen',p:i.p,q:'متى كانت هذه المرحلة؟\n«'+i.term+'»',o:[i.year,...ds],w:ds.map(()=>'تاريخ مرحلة أخرى'),why:i.term+' ('+i.year+'): '+i.text});
  });
});
QS.forEach(q=>QMAP[q.key]=q);
E.qsOfItem = k => QS.filter(q=>q.item===k);
E.qsOfLec = id => QS.filter(q=>q.lec===id);

/* flashcard front/back */
E.front = i => i.q || ({list:'اذكر: '+E.cleanTerm(i.term)+(i.list?' ('+i.list.length+')':''),def:'عرّف: '+E.cleanTerm(i.term),cmp:'قارن: '+E.cleanTerm(i.term),time:(i.year?i.year+' — ':'')+'ماذا حدث في: '+i.term}[i.k] || i.term);

/* ---------- saved progress ---------- */
const KEY='aiStudy.v1';
const fresh = () => ({v:1,items:{},att:[],sess:null,badges:{},exam:null,plan:null,started:Date.now(),onb:false,best:{}});
let S;
try{ S = JSON.parse(localStorage.getItem(KEY)||'null') }catch(e){ try{localStorage.setItem(KEY+'.damaged',localStorage.getItem(KEY))}catch(_){} S=null; E.damaged=true }
if(!S || typeof S!=='object' || S.v!==1) S = Object.assign(fresh(), S&&S.v===1?S:{});
for(const k of Object.keys(fresh())) if(S[k]===undefined) S[k]=fresh()[k];
E.S = S;
E.storageOK = true;
E.save = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)) }catch(e){ E.storageOK=false } };
E.reset = () => { Object.assign(S, fresh(), {onb:true}); E.save() };
E.backup = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
E.restore = code => { const o=JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if(!o||o.v!==1||!o.items) throw 0; Object.keys(S).forEach(k=>delete S[k]); Object.assign(S,fresh(),o); E.save() };
const st = k => S.items[k] || (S.items[k]={seen:0,h:[],due:0,n:0});
E.st = st;
E.markSeen = keys => { keys.forEach(k=>{const s=st(k); if(!s.seen) s.seen=Date.now()}); E.save() };

/* record an answer: fmt = question format or 'card'; conf 0 sure,1 unsure,2 guess; hint bool */
E.record = (itemKey, ok, fmt, conf=0, hint=false, reason='') => {
  const s=st(itemKey), now=Date.now();
  if(!s.seen) s.seen=now;
  s.h.push([now, ok?1:0, fmt, conf, hint?1:0, reason]); if(s.h.length>40) s.h.splice(0, s.h.length-40);
  if(!ok){ s.n=0; s.due=now+5*60e3; }
  else if(conf===0 && !hint){ s.n=(s.n||0)+1; s.due=now+E.interval(30,s.n); }
  else { s.due=now+10*60e3; }
  E.save();
};
/* card rating 0 forgot,1 hard,2 good,3 easy */
E.rate = (itemKey, r) => {
  const s=st(itemKey), now=Date.now(); if(!s.seen) s.seen=now;
  const base=[1,10,30,120][r];
  if(r>=2){ s.n=(s.n||0)+1; s.due=now+E.interval(base,s.n); s.h.push([now,1,'card',0,0,'']) }
  else { s.n=0; s.due=now+base*60e3; s.h.push([now,0,'card',0,0,r===0?'نسيت':'صعب']) }
  if(s.h.length>40) s.h.splice(0,s.h.length-40);
  E.save();
};
E.interval = (baseMin, n) => {
  const days = E.daysLeft();
  let m = baseMin * Math.pow(2.5, Math.max(0,n-1));
  const cap = days===null ? 7*1440 : days>3 ? Math.min(7*1440, days*1440/3) : 6*60;
  return Math.min(m, Math.max(cap, baseMin)) * 60e3;
};

/* ---------- mastery ---------- */
E.STATUS = ['لم يُدرس','تعرّفت عليه','يحتاج تدريب','ضعيف','يتحسن','إتقان مبدئي','متقن'];
E.status = k => {
  const s=S.items[k]; if(!s) return 0;
  const h=s.h; if(!h.length) return s.seen?1:0;
  const last=h[h.length-1], prev=h[h.length-2];
  if(!last[1] && prev && !prev[1]) return 3;
  const good=h.filter(x=>x[1]&&x[3]===0&&!x[4]);
  const fm=new Set(good.map(x=>x[2]));
  if(last[1] && good.length>=3 && fm.size>=2 && (good[good.length-1][0]-good[0][0])>=30*60e3) return 6;
  if(last[1] && good.length>=2 && fm.size>=2) return 5;
  if(last[1] && h.some(x=>!x[1])) return 4;
  return 2;
};
E.recalled = k => E.status(k)>=5;
E.lecStats = id => { const it=E.lec(id).items; const r=it.filter(i=>E.recalled(i.key)).length; const seen=it.filter(i=>S.items[i.key]&&(S.items[i.key].seen||S.items[i.key].h.length)).length; return {total:it.length,recalled:r,seen,pct:it.length?r/it.length:0} };
E.topicScore = t => { const ks=t.items; if(!ks.length) return 1; return ks.reduce((a,k)=>a+[0,.1,.3,0,.5,.8,1][E.status(k)],0)/ks.length };
E.weakTopics = n => Object.values(TOPICS).filter(t=>t.items.some(k=>S.items[k]&&S.items[k].h.length)).sort((a,b)=>E.topicScore(a)-E.topicScore(b)||(a.pri>b.pri?1:-1)).slice(0,n);
E.due = () => Object.keys(S.items).filter(k=>ITEMS[k]&&S.items[k].due&&S.items[k].due<=Date.now()).sort((a,b)=>S.items[a].due-S.items[b].due);
E.confMistakes = () => Object.keys(S.items).filter(k=>{const h=(S.items[k]||{}).h||[];const l=h[h.length-1];return l&&!l[1]&&l[3]===0&&l[2]!=='card'});
E.mistakes = () => Object.keys(S.items).filter(k=>{const h=S.items[k].h;const l=h[h.length-1];return ITEMS[k]&&l&&!l[1]});

/* ---------- exam clock ---------- */
E.daysLeft = () => S.exam && S.exam.at ? (S.exam.at-Date.now())/864e5 : null;

/* ---------- question picking ---------- */
E.pickQs = (itemKeys, n, seed, avoid=[]) => {
  const out=[]; const used=new Set(avoid);
  const per = itemKeys.map(k=>E.shuffle(E.qsOfItem(k),seed+k));
  let round=0;
  while(out.length<n && round<6){ for(const qs of per){ const q=qs.find(q=>!used.has(q.key)); if(q){out.push(q.key);used.add(q.key)} if(out.length>=n)break } round++ }
  return E.shuffle(out,seed+'o');
};
/* the single next best activity */
E.next = () => {
  if(S.sess && S.sess.qs && S.sess.i < S.sess.qs.length) return {kind:'resume',why:'عندك نشاط ما خلصته، كمّل من نفس السؤال.'};
  const dl=E.daysLeft();
  if(dl!==null && dl>0 && dl*24*60<=30) return {kind:'rapid',why:'باقي أقل من نص ساعة على الاختبار: مراجعة سريعة فقط.'};
  const cm=E.confMistakes(); if(cm.length) return {kind:'q',items:cm.slice(0,10),title:'أخطاء كنت متأكد منها',why:'هذي أخطر الأخطاء: جاوبت غلط وأنت متأكد. نصححها أول.'};
  const du=E.due(); if(du.length) return {kind:'cards',items:du.slice(0,15),title:'مراجعات مستحقة',why:'جا وقت مراجعتها قبل ما تنساها ('+du.length+').'};
  const all=Object.values(ITEMS);
  const hasQ=i=>E.qsOfItem(i.key).length>0;
  const weakA=all.filter(i=>i.pri==='A'&&hasQ(i)&&[2,3].includes(E.status(i.key)));
  if(weakA.length) return {kind:'q',items:weakA.slice(0,10).map(i=>i.key),title:'نقاط ضعف مهمة',why:'عناصر أساسية (أولوية A) لسه ضعيفة عندك.'};
  const unseenA=all.filter(i=>i.pri==='A'&&E.status(i.key)<=1);
  if(unseenA.length){ const t=TOPICS[unseenA[0].tk]; return {kind:'topic',topic:t.key,why:'موضوع أساسي ما ذاكرته بعد: «'+t.title+'» من المحاضرة '+E.lec(t.lec).n+'.'} }
  const notMast=all.filter(i=>i.pri==='A'&&hasQ(i)&&E.status(i.key)<6);
  if(notMast.length) return {kind:'q',items:E.shuffle(notMast,'mx'+Date.now()).slice(0,10).map(i=>i.key),title:'اختبار مختلط',why:'خلط مواضيع مختلفة يثبّت الفهم ويقربك من الإتقان.'};
  const B=all.filter(i=>i.pri!=='A'&&hasQ(i)&&E.status(i.key)<5);
  if(B.length) return {kind:'q',items:B.slice(0,10).map(i=>i.key),title:'العناصر الداعمة',why:'خلّصت الأساسيات، نكمل العناصر الداعمة (B و C).'};
  return {kind:'mock',why:'كل شيء متقن تقريبًا. جرّب اختبارًا تجريبيًا كاملًا.'};
};

/* ---------- answers ---------- */
E.isCorrect = (q,a) => {
  if(a===undefined||a===null) return false;
  switch(q.f){
    case 'mcq': return a===0;
    case 'tf': return a===q.a;
    case 'multi': return Array.isArray(a)&&a.length===q.a.length&&q.a.every(x=>a.includes(x));
    case 'order': return Array.isArray(a)&&a.length===q.o.length&&a.every((x,i)=>x===i);
    case 'match': return Array.isArray(a)&&a.length===q.pairs.length&&a.every((x,i)=>x===i);
    case 'fill': return !!(a&&a.ok);
  }
  return false;
};
E.fillAuto = (q,txt) => { const t=E.norm(txt); return q.a.some(x=>E.norm(x)===t) };
E.mockSet = which => {
  const out=[];
  LECS.forEach(L=>{ const fq=E.shuffle(L.qs.map(q=>q.key),'mock-'+L.id); out.push(...(which===1?fq.slice(0,4):fq.slice(4,8))) });
  return E.shuffle(out,'mockorder'+which);
};
})();
