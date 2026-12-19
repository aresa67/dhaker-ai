/* ui.js — screens. Arabic RTL, mobile first. */
{
const {S,LECS,ITEMS,TOPICS,QMAP,esc,md}=E;
const $=s=>document.querySelector(s);
const V=$('#v'), TTL=$('#ttl'), BACK=$('#back');
const AR='أبجد'.split('');
const KEYS=['أ','ب','ج','د','هـ','و'];
const pageImg=(lec,p)=>`${+lec.slice(1)<=5?'upload-2':'upload-3'}/pages/${lec}/${p}.jpg`;
const ot=s=>/[\u0600-\u06FF]/.test(s)?esc(s):`<bdi dir="ltr">${esc(s)}</bdi>`;
const canon=i=>{const t=E.cleanTerm(i.term||'');const m=t.match(/\(([A-Za-z][^)]*)\)/);return m?m[1].toLowerCase():E.norm(t.replace(/\s*\([^)]*\)/g,''))};
const src=(lec,ps)=>(ps||[]).map(p=>`<button class="chip" data-a="page" data-l="${lec}" data-p="${p}" aria-label="افتح صفحة ${p} من المحاضرة ${E.lec(lec).n}">م${E.lec(lec).n} · ص${p}</button>`).join(' ');
const pri=p=>`<span class="chip p${p}">أولوية ${p}</span>`;
const pct=x=>Math.round(x*100);
const fmtName={mcq:'اختيار من متعدد',tf:'صح أو خطأ',multi:'اختر كل الصحيح',order:'رتّب',match:'وصّل',fill:'أكمل الفراغ',card:'بطاقات',whoami:'مين أنا',twin:'توأم'};
let stack=[], cur=null, tab='home';
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}
function go(name,arg,replace){ if(cur&&!replace) stack.push(cur); cur={name,arg}; draw(); scrollTo(0,0) }
function back(){ cur=stack.pop()||{name:tab}; draw(); scrollTo(0,0) }
function home(t){ tab=t; stack=[]; cur={name:t}; draw(); scrollTo(0,0) }
function title(t){ TTL.textContent=t; BACK.hidden=!stack.length }
function draw(){ stopTimers(); const f=VIEWS[cur.name]; f(cur.arg); drawTabs(); drawCountdown() }
let timers=[]; function stopTimers(){timers.forEach(clearInterval);timers=[]}
function drawCountdown(){ const d=E.daysLeft(); $('#cd').textContent = d===null?'':d<=0?'':d<1?'باقي '+Math.ceil(d*24)+' ساعة':'باقي '+Math.ceil(d)+' يوم' }

/* ---------- tabs ---------- */
const ICON={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',lecs:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-3a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h4z"/>',study:'<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v10"/>',test:'<path d="M9 4h6l1 2h3v15H5V6h3zM8 12l2.5 2.5L16 9"/>',prog:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'};
const TABS=[['home','الرئيسية'],['lecs','المادة'],['study','ذاكر'],['test','اختبر'],['prog','تقدمي']];
function drawTabs(){ $('#tabs').innerHTML=TABS.map(([k,t])=>`<button data-a="tab" data-k="${k}" ${tab===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${ICON[k]}</svg>${t}</button>`).join('') }

/* ---------- page viewer ---------- */
function openPage(lec,p){
  const L=E.lec(lec);
  const m=$('#modal');
  m.innerHTML=`<div class="sheet" data-a="close"><div role="dialog" aria-label="صفحة من المحاضرة">
   <div class="row" style="justify-content:space-between;margin-bottom:10px"><b>المحاضرة ${L.n}: ${esc(L.title)} — صفحة ${p} من ${L.pages}</b><button class="btn sm" data-a="close">إغلاق</button></div>
   <img src="${pageImg(lec,p)}" alt="صفحة ${p} من المحاضرة ${L.n}">
   <div class="row" style="justify-content:space-between;margin-top:10px">
    <button class="btn sm" data-a="page" data-l="${lec}" data-p="${Math.max(1,p-1)}" ${p<=1?'disabled':''}>→ السابقة</button>
    <span class="mut sm">هذه صورة الشريحة الأصلية كما في ملفك</span>
    <button class="btn sm" data-a="page" data-l="${lec}" data-p="${Math.min(L.pages,p+1)}" ${p>=L.pages?'disabled':''}>التالية ←</button></div></div></div>`;
}
function sheet(html){ $('#modal').innerHTML=`<div class="sheet" data-a="close"><div role="dialog">${html}</div></div>` }
function closeSheet(){ $('#modal').innerHTML='' }

/* ================= VIEWS ================= */
const VIEWS={};

/* ---------- home ---------- */
VIEWS.home=()=>{
  title('ذاكر الذكاء الاصطناعي');
  const nx=E.next();
  const total=Object.keys(ITEMS).length, rec=Object.keys(ITEMS).filter(E.recalled).length;
  const weak=E.weakTopics(3), mist=E.mistakes().length, due=E.due().length;
  V.innerHTML=`
  <section class="hero">
    <div class="sm" style="opacity:.8">خطوتك التالية</div>
    <h1 style="color:inherit;margin:2px 0">${nx.kind==='resume'?'كمّل من حيث وقفت':'ابدأ الآن'}</h1>
    <p class="why">${esc(nx.why)}</p>
    <button class="btn hi" data-a="next">${nx.kind==='resume'?'كمّل':'ابدأ الآن'}</button>
    <div class="meta"><span>تذكّرت ${rec} من ${total} عنصر</span><span>مراجعات مستحقة: ${due}</span><span>أخطاء مفتوحة: ${mist}</span></div>
  </section>
  ${S.sess&&S.sess.i<S.sess.qs.length&&nx.kind!=='resume'?'':''}
  <div class="row" style="margin-bottom:16px"><button class="btn" data-a="go" data-v="emergency">وضع الطوارئ</button><button class="btn" data-a="go" data-v="rapid">مراجعة سريعة</button><button class="btn" data-a="go" data-v="sheetv">ورقة الحفظ</button></div>
  <h2>رحلة المادة</h2>
  <p class="mut sm">كل محاضرة محطة، وتمتلئ فقط لما تتذكر عناصرها في الاختبارات (فتح الصفحات ما يُحسب).</p>
  <div class="journey">${LECS.map(L=>{const s=E.lecStats(L.id);return `<button class="st ${S.badges['st-'+L.id]?'done':''}" data-a="lec" data-id="${L.id}" aria-label="المحاضرة ${L.n}: ${esc(L.title)}، ${pct(s.pct)}٪"><i style="height:${pct(s.pct)}%"></i><b>${L.n}</b><span>${pct(s.pct)}٪</span></button>`}).join('')}</div>
  <p class="mut sm">المحطة المحاطة بإطار: اجتزت «تحدي المحطة» فيها.</p>
  <h2 style="margin-top:18px">أضعف ثلاث مواضيع</h2>
  ${weak.length?`<ul class="list">${weak.map(t=>`<li><button class="lnk" data-a="topic" data-k="${t.key}"><span class="no">${E.lec(t.lec).n}</span><span class="grow">${esc(t.title)}<br><span class="mut sm">قوة الموضوع ${pct(E.topicScore(t))}٪</span></span>${pri(t.pri)}</button></li>`).join('')}</ul>`:`<p class="plane">لسه ما جاوبت على أسئلة، فما نقدر نحدد نقاط ضعفك. اضغط «ابدأ الآن» وبنحددها لك بعد أول اختبار.</p>`}
  ${S.exam?'':`<div class="plane" style="margin-top:14px"><b>متى اختبارك؟</b><p class="sm mut">إذا حددت الموعد نرتب المراجعات ونحسب الوقت الباقي.</p><button class="btn sm" data-a="go" data-v="settings">حدد الموعد</button></div>`}`;
  if(!S.onb) onboarding();
};
function onboarding(){
  sheet(`<h2>أهلًا بك</h2>
  <p>هذا تطبيقك لمذاكرة <b>الذكاء الاصطناعي وتطبيقاته</b>: 10 محاضرات، ملخص لكل محاضرة، بطاقات، أسئلة واختبارات، وكل سؤال يفتح لك صفحته الأصلية من المحاضرة.</p>
  <label for="onbd"><b>موعد الاختبار</b> (اختياري)</label>
  <input type="datetime-local" id="onbd">
  <p class="sm mut">تقدّمك يُحفظ على هذا الجهاز وهذا المتصفح فقط. تقدر تاخذ نسخة احتياطية من «تقدمي».</p>
  <button class="btn pri wide" data-a="onbdone">يلا نبدأ</button>`);
}

/* ---------- lectures ---------- */
VIEWS.lecs=()=>{
  title('المادة');
  V.innerHTML=`<div class="row" style="margin-bottom:12px"><input type="search" id="q" placeholder="ابحث في المادة… مثل: التحيز، CNN، GIGO" aria-label="بحث"></div>
  <div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="go" data-v="glossary">قاموس المصطلحات</button><button class="btn sm" data-a="go" data-v="twinsAll">المفاهيم المتشابهة</button><button class="btn sm" data-a="go" data-v="audit">تقرير قراءة الملفات</button></div>
  <ul class="list">${LECS.map(L=>{const s=E.lecStats(L.id);return `<li><button class="lnk" data-a="lec" data-id="${L.id}"><span class="no">${L.n}</span><span class="grow"><b>${esc(L.title)}</b><br><span class="mut sm">${esc(L.sub)}</span><span class="bar" style="margin-top:6px"><i style="width:${pct(s.pct)}%"></i></span><span class="mut sm">تذكّرت ${s.recalled} من ${s.total} · ${L.pages} صفحة</span></span></button></li>`}).join('')}</ul>`;
  $('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim())go('search',e.target.value.trim())});
};
VIEWS.lec=a=>{
  const [id,tb='sum']=Array.isArray(a)?a:[a];const L=E.lec(id); title('المحاضرة '+L.n);
  const tabs=[['sum','الملخص'],['top','المواضيع'],['prac','تدرّب'],['pages','الصفحات']];
  const s=E.lecStats(id);
  let body='';
  if(tb==='sum'){
    body=`<p>${esc(L.brief)}</p>
    <div class="hl"><b>أهم ${L.key.length} نقاط للاختبار</b><ol style="margin:6px 0 0;padding-inline-start:22px">${L.key.map(k=>`<li>${md(k)}</li>`).join('')}</ol></div>
    ${L.summary.map(sc=>`<div class="card"><h3>${esc(sc.h)}</h3><ul style="padding-inline-start:20px;margin:6px 0">${sc.pts.map(p=>`<li style="margin-bottom:6px">${md(p)}</li>`).join('')}</ul><div class="row">${src(id,sc.p)}</div></div>`).join('')}
    ${(L.twins||[]).length?`<h3>مفاهيم يسهل الخلط بينها</h3>${L.twins.map(twinTable).join('')}`:''}
    ${(L.notes||[]).length?`<div class="plane"><b>ملاحظات على الملف</b><ul>${L.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`:''}
    <div class="row" style="margin:14px 0"><button class="btn pri" data-a="quizLec" data-id="${id}">اختبرني في المحاضرة (10)</button><button class="btn" data-a="cardsLec" data-id="${id}">بطاقات المحاضرة</button></div>`;
  } else if(tb==='top'){
    body=`<ul class="list">${L.topics.map(t=>`<li><button class="lnk" data-a="topic" data-k="${t.key}"><span class="grow"><b>${esc(t.title)}</b><br><span class="mut sm">${t.items.length} عناصر · قوة ${pct(E.topicScore(t))}٪ · ص${t.p.join('، ')}</span></span>${pri(t.pri)}</button></li>`).join('')}</ul>`;
  } else if(tb==='prac'){
    const n=E.qsOfLec(id).length;
    body=`<div class="grid">
     ${tile('اختبار قصير','10 أسئلة متنوعة من المحاضرة','quizLec',id)}
     ${tile('كل الأسئلة','حل كل الـ'+n+' سؤال بالترتيب العشوائي','allLec',id)}
     ${tile('بطاقات الحفظ',L.items.length+' بطاقة','cardsLec',id)}
     ${tile('تحدي المحطة','10 أسئلة، تحتاج 8 للنجاح'+(S.badges['st-'+id]?' — اجتزته ✓':''),'station',id)}
     ${(L.twins||[]).length?tile('توأم بس مختلف','افصل بين المفاهيم المتشابهة','twinLec',id):''}
     ${tile('وضع الورقة','حل على الورق بوقت ثم صحح نفسك','paperLec',id)}</div>`;
  } else {
    body=`<p class="mut sm">اضغط أي صفحة لعرضها كاملة.</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr))">${Array.from({length:L.pages},(_,i)=>`<button data-a="page" data-l="${id}" data-p="${i+1}" style="text-align:center"><img src="${pageImg(id,i+1)}" alt="صفحة ${i+1}" loading="lazy" style="width:100%;border-radius:8px;border:1px solid var(--ln);background:#fff"><span class="sm">ص${i+1}</span></button>`).join('')}</div>`;
  }
  V.innerHTML=`<h1>${esc(L.title)}</h1><p class="mut">${esc(L.sub)}</p>
  <div class="row sm mut" style="margin-bottom:10px"><span>تذكّرت ${s.recalled} من ${s.total}</span><span class="bar" style="flex:1;min-width:120px"><i style="width:${pct(s.pct)}%"></i></span></div>
  <div class="seg" role="tablist">${tabs.map(([k,t])=>`<button aria-pressed="${k===tb}" data-a="lectab" data-id="${id}" data-k="${k}">${t}</button>`).join('')}</div>${body}`;
};
const tile=(t,d,a,id,extra='')=>`<button class="card" style="text-align:start;margin:0" data-a="${a}" data-id="${id||''}" ${extra}><b style="font-size:18px">${t}</b><br><span class="mut sm">${d}</span></button>`;
function twinTable(t){
  const A=t.s.filter(x=>x[1]==='a').map(x=>x[0]), B=t.s.filter(x=>x[1]==='b').map(x=>x[0]);
  return `<div class="card"><div class="mgrid"><div><b>${esc(t.a)}</b><ul style="padding-inline-start:18px;margin:4px 0">${A.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><b>${esc(t.b)}</b><ul style="padding-inline-start:18px;margin:4px 0">${B.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></div>`;
}
VIEWS.topic=k=>{
  const t=TOPICS[k], L=E.lec(t.lec); title('المحاضرة '+L.n);
  E.markSeen(t.items);
  V.innerHTML=`<p class="mut sm">المحاضرة ${L.n}: ${esc(L.title)}</p><h1>${esc(t.title)}</h1>
  <div class="row" style="margin-bottom:12px">${pri(t.pri)}<span class="mut sm">سبب الأولوية: ${esc(t.why)}</span></div>
  ${t.items.map(ik=>itemCard(ITEMS[ik])).join('')}
  <div class="plane"><b>الحين ثبّتها</b><div class="row" style="margin-top:8px"><button class="btn pri" data-a="topicQuiz" data-k="${k}">اختبرني في الموضوع</button><button class="btn" data-a="topicCards" data-k="${k}">بطاقات الموضوع</button><button class="btn" data-a="blurt" data-k="${k}">اكتب كل اللي تتذكره</button></div></div>`;
};
function itemCard(i){
  const conf=(i.conf||[]).map(c=>ITEMS[i.lec+':'+c]).filter(Boolean);
  return `<article class="card" id="${i.key.replace(':','-')}">
   <div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(i.q||E.cleanTerm(i.term))}${i.en?` <span class="mut sm en" dir="ltr">${esc(i.en)}</span>`:''}${i.year?` <span class="chip">${esc(i.year)}</span>`:''}</h3><span class="chip">${E.STATUS[E.status(i.key)]}</span></div>
   ${i.list?`<div class="hl"><span class="sm mut">احفظ — ${i.list.length} عناصر${i.ordered?' بالترتيب':''}</span><${i.ordered?'ol':'ul'} style="margin:4px 0;padding-inline-start:22px">${i.list.map(x=>`<li>${md(x)}</li>`).join('')}</${i.ordered?'ol':'ul'}></div>`:''}
   ${i.text?`<div class="hl"><span class="sm mut">${i.k==='def'?'النص المطلوب حفظه':i.k==='cmp'?'المقارنة كما في الشرائح':'من الشرائح'}</span><div>${md(i.text)}</div></div>`:''}
   ${i.simple?`<div class="extra">${esc(i.simple)}</div>`:''}
   ${i.aid?`<div class="extra" style="margin-top:8px"><b>طريقة للحفظ:</b> ${esc(i.aid)}</div>`:''}
   ${conf.length?`<p class="sm" style="margin-top:8px">لا تخلطه مع: ${conf.map(c=>`<b>${esc(E.cleanTerm(c.term||c.q))}</b>`).join('، ')}</p>`:''}
   <div class="row" style="margin-top:8px">${src(i.lec,i.p)}</div></article>`;
}
VIEWS.blurt=k=>{
  const t=TOPICS[k]; title('اكتب ما تتذكره');
  V.innerHTML=`<h2>${esc(t.title)}</h2><p>بدون ما تفتح الملخص: اكتب كل شيء تتذكره عن هذا الموضوع. بعدها نقارن.</p>
  <textarea id="bl" placeholder="اكتب هنا…" aria-label="ما تتذكره"></textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-a="blurtCmp" data-k="${k}">قارن بالشرائح</button></div><div id="blr"></div>`;
};
function blurtCompare(k){
  const t=TOPICS[k];
  const pts=t.items.flatMap(ik=>{const i=ITEMS[ik];return i.list?i.list.map((x,j)=>({ik,txt:E.lab(x)})):[{ik,txt:E.cleanTerm(i.term||i.q)}]});
  $('#blr').innerHTML=`<h3 style="margin-top:16px">علّم على اللي ذكرته</h3><p class="sm mut">كن صادق مع نفسك. اللي ما تعلّم عليه يدخل المراجعة فورًا.</p>
  ${pts.map((p,n)=>`<label class="opt" style="margin-bottom:8px"><input type="checkbox" data-ik="${p.ik}" style="width:22px;height:22px"> <span>${esc(p.txt)}</span></label>`).join('')}
  <button class="btn pri" data-a="blurtDone" data-k="${k}">انتهيت</button>`;
}
VIEWS.search=q=>{
  title('بحث'); const n=E.norm(q);
  const items=Object.values(ITEMS).filter(i=>E.norm([i.term,i.q,i.en,i.text,(i.list||[]).join(' ')].join(' ')).includes(n));
  V.innerHTML=`<input type="search" id="q" value="${esc(q)}" aria-label="بحث"><p class="mut sm">${items.length} نتيجة لـ «${esc(q)}»</p>${items.map(itemCard).join('')||'<p class="plane">ما لقينا شيء. جرّب كلمة أقصر أو المصطلح الإنجليزي.</p>'}`;
  $('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim())go('search',e.target.value.trim(),true)});
};
VIEWS.glossary=()=>{
  title('قاموس المصطلحات');
  const rows=Object.values(ITEMS).filter(i=>i.en).sort((a,b)=>a.en.localeCompare(b.en));
  V.innerHTML=`<p class="mut">${rows.length} مصطلحًا إنجليزيًا وردت في الشرائح مع مقابلها العربي.</p><div class="scroll"><table><thead><tr><th>English</th><th>بالعربي</th><th>المصدر</th></tr></thead><tbody>${rows.map(i=>`<tr><td dir="ltr" style="text-align:left">${esc(i.en)}</td><td><button data-a="topic" data-k="${i.tk}" style="text-align:start;font-weight:600">${esc(E.cleanTerm(i.term||i.q).replace(/\s*\([^)]*\)/,''))}</button></td><td>${src(i.lec,i.p.slice(0,1))}</td></tr>`).join('')}</tbody></table></div>`;
};
VIEWS.twinsAll=()=>{ title('المفاهيم المتشابهة'); V.innerHTML=LECS.filter(L=>(L.twins||[]).length).map(L=>`<h3>المحاضرة ${L.n}</h3>${L.twins.map(twinTable).join('')}`).join('') };
VIEWS.audit=()=>{
  title('تقرير قراءة الملفات');
  const gen=id=>E.qsOfLec(id).filter(q=>q.origin==='gen').length;
  V.innerHTML=`<p>قرأنا كل صفحة نصًا، وفحصنا صور كل الصفحات بالعين لالتقاط الرسوم والملاحظات اللي ما يطلعها استخراج النص.</p>
  <div class="scroll"><table><thead><tr><th>الملف</th><th>النوع</th><th>الصفحات</th><th>المقروء</th><th>المواضيع</th><th>العناصر</th><th>أسئلة الملف</th><th>أسئلة مولّدة من النص</th><th>غير واضح</th><th>الحالة</th></tr></thead><tbody>
  ${LECS.map(L=>`<tr><td>المحاضرة ${L.n}</td><td>محتوى المقرر</td><td>${L.pages}</td><td>${L.pages}</td><td>${L.topics.length}</td><td>${L.items.length}</td><td>${L.qs.length}</td><td>${gen(L.id)}</td><td>${(L.notes||[]).length?'انظر الملاحظات':'—'}</td><td><b>مكتمل</b></td></tr>`).join('')}</tbody></table></div>
  <h3 style="margin-top:16px">صفحات بلا عناصر للحفظ</h3><p>صفحات العنوان في كل المحاضرات، وصفحات «الخاتمة والمراجع» (فيها مراجع فقط)، وصفحات الفهرس في المحاضرتين 5 و 6، والصفحة 14 في المحاضرة 8 لأنها مكررة من المحاضرة 7.</p>
  <h3>تعارضات واختلافات بين الملفات</h3><ul>
   <li>«التحيز الخوارزمي»: المحاضرة 1 (ص17) تصنّفه <b>تحديًا تقنيًا</b>، والمحاضرة 2 (ص15) تصنّفه <b>تحديًا أخلاقيًا واجتماعيًا</b>. الأسئلة تذكر رقم المحاضرة لتجنب الالتباس.</li>
   <li>تسمية VAEs: «المشفرات التباينية» (م8 ص16)، و«المشفرات التلقائية التباينية» (م9 ص7)، و«المشفرات التلقائية» (م9 ص3).</li>
   <li>البرمجة التقليدية: المحاضرة 2 تكتبها «بيانات + برنامج ← نتائج»، والمحاضرة 4 «بيانات + قواعد ← نتائج». المعنى واحد.</li></ul>
  <h3>غير واضح</h3><ul><li>م8 ص4 و م5 ص4: نص باهت «1990s» قرب الخط الزمني لا يتضح لأي مرحلة يعود، فلم نعتمده.</li></ul>
  <h3>ملاحظة على الأسئلة المولّدة</h3><p>إضافة لأسئلة كتبناها من الشرائح، يولّد التطبيق أسئلة من نص الشرائح نفسه (مثل «ما العنصر الناقص من القائمة» و«أي مصطلح يطابق الوصف»). إجابتها مأخوذة حرفيًا من الشريحة، ومصدرها ظاهر تحت كل سؤال.</p>`;
};

/* ---------- study tab ---------- */
VIEWS.study=()=>{
  title('ذاكر');
  const due=E.due().length, mist=E.mistakes().length;
  V.innerHTML=`<h2>احفظ</h2><div class="grid">
   ${tile('المراجعات المستحقة',due?due+' بطاقة جا وقتها':'ما عندك مراجعات مستحقة الحين','cardsDue')}
   ${tile('أخطائي',mist?mist+' عنصر غلطت فيه آخر مرة':'ما عندك أخطاء مفتوحة','mistakes')}
   ${tile('بطاقات محاضرة','اختر محاضرة وراجع بطاقاتها','pickLecCards')}
   ${tile('ورقة الحفظ النهائية','التعاريف والقوائم والمتشابهات وأخطائك','go','',' data-v="sheetv"')}
   ${tile('مراجعة سريعة','5 أو 15 أو 30 أو 60 دقيقة','go','',' data-v="rapid"')}
   ${tile('وضع الطوارئ','خطة ساعة بساعة لين الاختبار','go','',' data-v="emergency"')}</div>
  <h2 style="margin-top:20px">العب</h2><p class="mut sm">جولات قصيرة من 1 إلى 3 دقائق من محتوى الشرائح نفسه.</p><div class="grid">
   ${tile('مين أنا؟','تنكشف الكلمات وحدة وحدة. خمّن المصطلح بدري','game','whoami')}
   ${tile('وصّلها','وصّل كل مصطلح بمعناه','game','match')}
   ${tile('صح ولا فخ؟','احكم على العبارة وشوف التصحيح','game','trap')}
   ${tile('برق','60 ثانية، جاوب أكثر ما تقدر','game','bolt')}
   ${tile('رتّبها','رتّب المراحل والخطوات','game','order')}
   ${tile('توأم بس مختلف','افصل بين مفهومين متشابهين','game','twins')}
   ${tile('الزعيم الأخير','15 سؤالًا من أضعف نقاطك، تحتاج 12'+(S.badges.boss?' — هزمته ✓':''),'game','boss')}</div>`;
};
VIEWS.pickLec=kind=>{ title('اختر محاضرة'); V.innerHTML=`<ul class="list">${LECS.map(L=>`<li><button class="lnk" data-a="${kind}" data-id="${L.id}"><span class="no">${L.n}</span><span class="grow">${esc(L.title)}</span></button></li>`).join('')}</ul>` };

/* ---------- flashcards ---------- */
let CS=null;
function startCards(keys,ttl){ if(!keys.length){toast('ما فيه بطاقات هنا');return} CS={keys:keys.slice(),i:0,flip:false,mask:0,ttl,done:0}; go('cards') }
VIEWS.cards=()=>{
  title(CS.ttl);
  if(CS.i>=CS.keys.length){ V.innerHTML=`<div class="plane" style="text-align:center"><h2>خلصت البطاقات</h2><p>راجعت ${CS.done} بطاقة. البطاقات اللي اخترت فيها «نسيت» أو «صعب» بترجع لك في وقتها.</p><button class="btn pri" data-a="back">رجوع</button></div>`; return }
  const i=ITEMS[CS.keys[CS.i]];
  const back=()=>{
    let body = i.list?`<${i.ordered?'ol':'ul'}>${i.list.map(x=>`<li>${maskTxt(x)}</li>`).join('')}</${i.ordered?'ol':'ul'}>`:`<div>${maskTxt(i.text)}</div>`;
    return body;
  };
  V.innerHTML=`<div class="prog"><span>${CS.i+1} / ${CS.keys.length}</span><span class="bar"><i style="width:${pct(CS.i/CS.keys.length)}%"></i></span></div>
  <div class="fc"><div class="mut sm">المحاضرة ${E.lec(i.lec).n} · ${E.STATUS[E.status(i.key)]}</div><div class="front">${esc(E.front(i))}</div>
  ${CS.flip?`<hr style="border:0;border-top:1px solid var(--ln);width:100%;margin:14px 0">${back()}${i.aid?`<div class="extra" style="margin-top:8px">${esc(i.aid)}</div>`:''}<div class="row" style="margin-top:8px">${src(i.lec,i.p)}</div>`:
   (i.list?`<p class="mut sm" style="margin-top:12px">حاول تتذكرها كلها قبل ما تقلب. عددها ${i.list.length}.</p><button class="btn sm" data-a="firstLetters">تلميح: أول حرف من كل عنصر</button><div id="fl"></div>`:`<p class="mut sm" style="margin-top:12px">قلها بصوتك أو اكتبها، بعدين اقلب.</p>`)}</div>
  ${CS.flip?`<div class="row" style="margin-top:10px"><button class="btn sm" data-a="maskUp">${['اخفِ بعض الكلمات','اخفِ أكثر','اخفِ الكل','أظهر الكل'][CS.mask]}</button><span class="mut sm">تدريب الكلمات المختفية: اضغط الكلمة المخفية لكشفها</span></div>
   <p class="sm" style="margin:12px 0 6px"><b>كيف كانت؟</b></p><div class="row">${['نسيت','صعب','جيد','سهل'].map((t,r)=>`<button class="btn" style="flex:1" data-a="rate" data-r="${r}">${t}</button>`).join('')}</div>`
   :`<button class="btn pri wide" style="margin-top:12px;min-height:56px" data-a="flip">اقلب البطاقة</button>`}`;
};
function maskTxt(s){
  if(!CS.mask||CS.mask===3&&false) return md(s);
  const lv=CS.mask; const w=String(s).split(' ');
  return w.map((x,k)=>{ const hide = lv===3?false : lv===1? k%4===2 : lv===2? k%2===1 : x.length>1; return hide&&x.length>2?`<span class="mask" data-a="unmask">${esc(x)}</span>`:esc(x) }).join(' ');
}

/* ---------- question sessions ---------- */
let T={};
function newSess(o){
  const id='s'+Date.now();
  const perm={};
  o.qs.forEach(k=>{const q=QMAP[k]; if(!q)return; if(q.f==='mcq'||q.f==='multi') perm[k]=E.shuffle(q.o.map((_,i)=>i),id+k); if(q.f==='order') perm[k]=E.shuffle(q.o.map((_,i)=>i),id+k); if(q.f==='match') perm[k]=E.shuffle(q.pairs.map((_,i)=>i),id+k)});
  S.sess=Object.assign({id,i:0,ans:{},conf:{},hint:{},flags:{},perm,start:Date.now(),mode:'practice',right:0,combo:0,best:0,requeued:{}},o);
  E.save(); T={}; go('run');
}
function startQs(keys,title,extra={}){ keys=keys.filter(k=>QMAP[k]); if(!keys.length){toast('ما فيه أسئلة هنا');return} newSess(Object.assign({qs:keys,title},extra)) }
function quizItems(items,n,title,extra){ startQs(E.pickQs(items,n,'q'+Date.now()),title,extra) }

VIEWS.run=()=>{
  const s=S.sess; if(!s){home('test');return}
  title(s.title);
  if(s.mode==='exam') return runExam();
  if(s.i>=s.qs.length) return finishSess();
  const k=s.qs[s.i], q=QMAP[k];
  if(!T.k||T.k!==k) T={k,sel:null,arr:[],msel:null,map:{},hint:0,elim:[],done:false};
  const done=T.done;
  V.innerHTML=`<div class="prog"><span>${s.i+1} / ${s.qs.length}</span><span class="bar"><i style="width:${pct(s.i/s.qs.length)}%"></i></span>${s.combo>=2?`<span class="combo">سلسلة ×${s.combo}</span>`:''}</div>
  <div class="row sm mut" style="margin-bottom:4px"><span class="chip">${fmtName[q.f]}</span><span>المحاضرة ${E.lec(q.lec).n}</span>${q.origin==='gen'?'<span class="chip">مولّد من نص الشريحة</span>':''}</div>
  <div class="q">${esc(q.q)}</div>
  ${q.list?`<ol class="plane" style="padding-inline-start:36px">${q.list.map(x=>`<li>${x==='؟'?'<b>؟ ؟ ؟</b>':esc(x)}</li>`).join('')}</ol>`:''}
  <div id="ans">${ansUI(q,s,done)}</div>
  ${done?feedback(q,s):hintBar(q)}`;
};
function hintBar(q){
  const s=S.sess;const i=ITEMS[q.item];const t=TOPICS[i.tk];
  const hs=[`الموضوع: «${t.title}»`, i.aid?`تلميح: ${i.aid}`:(i.term?`يتعلق بـ: ${E.cleanTerm(i.term)}`:'ارجع لفكرة الموضوع'), q.f==='mcq'?'شلنا خيارين خطأ':'راجع الشريحة: ص'+q.p.join('، ')];
  return `${T.hint?`<div class="extra" style="margin-top:12px">${hs.slice(0,T.hint).map(esc).join('<br>')}</div>`:''}
  <div class="conf" id="conf">${confRow(q)}</div>
  <div class="row" style="margin-top:12px"><button class="btn sm" data-a="hint" ${T.hint>=3?'disabled':''}>تلميح (${T.hint}/3)</button><button class="btn sm" data-a="idk">ما أعرف</button><button class="btn sm" data-a="quit">إنهاء الجلسة</button></div>`;
}
function ready(q){ return q.f==='mcq'||q.f==='tf'?T.sel!==null: q.f==='multi'?T.arr.length>0: q.f==='order'?T.arr.length===q.o.length: q.f==='match'?Object.keys(T.map).length===q.pairs.length: q.f==='fill'?!!($('#fillin')&&$('#fillin').value.trim()) :false }
function confRow(q){ const r=ready(q); return `<p class="sm" style="margin:6px 0">${r?'<b>تحقق — مدى تأكدك من إجابتك؟</b>':'<span class="mut">اختر إجابتك، بعدها حدد مدى تأكدك.</span>'}</p><div class="row">${['متأكد','متردد','تخمين'].map((t,c)=>`<button class="btn ${c===0?'pri':''}" data-a="submit" data-c="${c}" ${r?'':'disabled'}>${t}</button>`).join('')}</div>` }
function ansUI(q,s,done){
  const p=s.perm[q.key]; const a=s.ans[q.key];
  if(q.f==='mcq') return `<div class="opts">${p.map((oi,n)=>{let c='';if(done){c=oi===0?'ok':(a===oi?'bad':'off')}else{if(T.sel===oi)c='sel';if(T.elim.includes(oi))c='off'}return `<button class="opt ${c}" data-a="pick" data-v="${oi}" ${done||T.elim.includes(oi)?'disabled':''}><span class="k">${KEYS[n]}</span><span>${ot(q.o[oi])}${done&&oi===0?' <span class="mark ok">✓ الصحيحة</span>':''}${done&&a===oi&&oi!==0?' <span class="mark bad">✗ إجابتك</span>':''}</span></button>`}).join('')}</div>`;
  if(q.f==='tf') return `<div class="opts" style="grid-template-columns:1fr 1fr">${[[true,'صح'],[false,'خطأ']].map(([v,t])=>{let c='';if(done){c=v===q.a?'ok':(a===v?'bad':'off')}else if(T.sel===v)c='sel';return `<button class="opt ${c}" data-a="pick" data-v="${v}" ${done?'disabled':''} style="justify-content:center;font-size:20px;font-weight:700">${t}${done&&v===q.a?' ✓':''}</button>`}).join('')}</div>`;
  if(q.f==='multi') return `<p class="sm mut">قد يكون أكثر من خيار صحيح.</p><div class="opts">${p.map((oi,n)=>{const on=done?(a||[]).includes(oi):T.arr.includes(oi);const okk=q.a.includes(oi);let c=done?(okk?'ok':on?'bad':'off'):(on?'sel':'');return `<button class="opt ${c}" data-a="tog" data-v="${oi}" ${done?'disabled':''} aria-pressed="${on}"><span class="k">${on?'✓':''}</span><span>${esc(q.o[oi])}${done&&okk?' <span class="mark ok">✓</span>':''}${done&&on&&!okk?' <span class="mark bad">✗</span>':''}</span></button>`}).join('')}</div>`;
  if(q.f==='order'){
    const arr=done?(a||[]):T.arr;
    return `<p class="sm mut">اضغط العناصر بالترتيب الصحيح. اضغط عنصرًا مرتبًا لإرجاعه.</p><div class="ord">${arr.map((oi,n)=>`<button class="slot opt ${done?(oi===n?'ok':'bad'):''}" data-a="unord" data-n="${n}" ${done?'disabled':''}><span class="pair-tag">${n+1}</span>${esc(q.o[oi])}</button>`).join('')}</div>
    ${done?`<p style="margin-top:10px"><b>الترتيب الصحيح:</b></p><ol>${q.o.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:`<div class="opts" style="margin-top:10px">${p.filter(oi=>!arr.includes(oi)).map(oi=>`<button class="opt" data-a="ord" data-v="${oi}">${esc(q.o[oi])}</button>`).join('')}</div>`}`;
  }
  if(q.f==='match'){
    const map=done?(a||[]):T.map;
    return `<p class="sm mut">اضغط عنصرًا من اليمين ثم معناه من اليسار.</p><div class="mgrid"><div class="opts">${q.pairs.map((pr,i)=>{const m=done?map[i]:map[i];return `<button class="opt ${!done&&T.msel===i?'sel':''} ${done?(m===i?'ok':'bad'):''}" data-a="mL" data-v="${i}" ${done?'disabled':''}><span class="pair-tag">${i+1}</span><span>${esc(pr[0])}</span></button>`}).join('')}</div>
    <div class="opts">${p.map(ri=>{const who=Object.keys(map).find(l=>map[l]===ri);return `<button class="opt ${who!==undefined&&!done?'sel':''}" data-a="mR" data-v="${ri}" ${done?'disabled':''}>${who!==undefined?`<span class="pair-tag">${+who+1}</span>`:''}<span>${esc(q.pairs[ri][1])}</span></button>`}).join('')}</div></div>
    ${done?`<p style="margin-top:10px"><b>التوصيل الصحيح:</b></p><ul>${q.pairs.map(pr=>`<li>${esc(pr[0])} ← ${esc(pr[1])}</li>`).join('')}</ul>`:''}`;
  }
  if(q.f==='fill') return done?`<div class="opt ${a&&a.ok?'ok':'bad'}">إجابتك: ${esc(a?a.t:'')}</div><p><b>الإجابة النموذجية:</b> ${esc(q.a[0])}${q.a.length>1?` <span class="mut sm">(نقبل أيضًا: ${q.a.slice(1).map(esc).join('، ')})</span>`:''}</p>`
    :`<input type="text" id="fillin" autocomplete="off" placeholder="اكتب الإجابة" aria-label="الإجابة" value="${esc(T.ft||'')}">`;
  return '';
}
function feedback(q,s){
  const a=s.ans[q.key], ok=E.isCorrect(q,a), i=ITEMS[q.item];
  const needSelf = q.f==='fill' && a && a.pending;
  let wrongNote='';
  if(q.f==='mcq'&&q.w){ wrongNote=`<details style="margin-top:6px"><summary>لماذا الخيارات الأخرى خطأ؟</summary><ul>${q.o.slice(1).map((o,n)=>`<li><b>${esc(o)}</b>: ${esc(q.w[n]||'')}</li>`).join('')}</ul></details>`; if(!ok&&a>0) wrongNote=`<p><b>خيارك «${esc(q.o[a])}»:</b> ${esc(q.w[a-1]||'')}</p>`+wrongNote }
  return `${needSelf?`<div class="fb"><h3>قريبة؟ احكم أنت</h3><p>إجابتك ما طابقت حرفيًا. قارنها بالنموذجية: هل هي نفس المعنى؟</p><div class="row"><button class="btn" data-a="selfj" data-v="1">نعم، صحيحة</button><button class="btn" data-a="selfj" data-v="0">لا، خطأ</button></div></div>`:
  `<div class="fb ${ok?'ok':'bad'}"><h3>${ok?'✓ صح':'✗ خطأ'}${T.hinted&&ok?' <span class="sm">(بمساعدة تلميح، ما تُحسب إتقانًا)</span>':''}${s.conf[q.key]===2&&ok?' <span class="sm">(تخمين، ما يُحسب إتقانًا)</span>':''}</h3>
   ${q.f==='tf'&&q.fix?`<p><b>التصحيح:</b> ${esc(q.fix)}</p>`:''}
   ${q.why?`<p>${esc(q.why)}</p>`:''}${wrongNote}
   <div class="row">${src(q.lec,q.p)}<button class="chip" data-a="topic" data-k="${i.tk}">افتح الموضوع</button></div></div>
   ${!ok?`<div class="plane" id="why"><b>ليش غلطت؟</b><div class="row" style="margin-top:6px">${['نسيت','خلطت','ما فهمت','قرأت السؤال غلط'].map(t=>`<button class="btn sm" data-a="reason" data-v="${t}">${t}</button>`).join('')}</div><div id="treat"></div></div>`:''}
   <button class="btn pri wide" style="margin-top:12px;min-height:56px" data-a="nextQ">${s.i+1<s.qs.length?'التالي':'عرض النتيجة'}</button>`}`;
}
function submitPractice(c){
  const s=S.sess,k=s.qs[s.i],q=QMAP[k];
  let a;
  if(q.f==='mcq'||q.f==='tf') a=T.sel; else if(q.f==='multi') a=T.arr.slice().sort(); else if(q.f==='order') a=T.arr.slice(); else if(q.f==='match') a=q.pairs.map((_,i)=>T.map[i]);
  else if(q.f==='fill'){ const t=$('#fillin').value.trim(); const auto=E.fillAuto(q,t); a={t,ok:auto,pending:!auto} }
  s.ans[k]=a; s.conf[k]=c; s.hint[k]=T.hint>0; T.hinted=T.hint>0; T.done=true;
  if(!(q.f==='fill'&&a.pending)) scoreOne(q,a,c);
  E.save(); draw();
}
function scoreOne(q,a,c){
  const s=S.sess, ok=E.isCorrect(q,a);
  if(ok){s.right++;s.combo++;s.best=Math.max(s.best,s.combo)}else{s.combo=0; if(!s.requeued[q.key]&&s.mode==='practice'&&!s.game){ const alt=E.pickQs([q.item],1,'alt'+Date.now(),[q.key])[0]; if(alt&&!s.qs.includes(alt)&&s.qs.length<60){s.qs.push(alt)} s.requeued[q.key]=1 } }
  E.record(q.item, ok, q.f, c, T.hint>0);
}
const TREAT={'نسيت':'رجعناه لمراجعاتك بعد دقائق. افتح الموضوع واقرأ النص المطلوب حفظه مرة وحدة بصوتك.','خلطت':'شوف «لا تخلطه مع» في بطاقة الموضوع، والعب «توأم بس مختلف» لهذي المحاضرة.','ما فهمت':'افتح الموضوع واقرأ الشرح المبسط، وبنرجع لك سؤال ثاني بصياغة مختلفة في نهاية الجلسة.','قرأت السؤال غلط':'خذ نفس: اقرأ آخر كلمة في السؤال مرتين قبل ما تختار (مثل «ليس» أو «كل»).'};

function finishSess(){
  const s=S.sess; const res=saveAttempt(s);
  if(s.game==='station'&&res.score>=8) S.badges['st-'+s.lec]=Date.now();
  if(s.game==='boss'&&res.score>=12) S.badges.boss=Date.now();
  S.sess=null; E.save();
  go('review',res.id,true);
}
function saveAttempt(s){
  const qs=s.qs; const score=qs.filter(k=>E.isCorrect(QMAP[k],s.ans[k])).length;
  const att={id:s.id,ts:Date.now(),title:s.title,mode:s.mode,qs,ans:s.ans,conf:s.conf,perm:s.perm,flags:s.flags,score,total:qs.length,dur:Date.now()-s.start,game:s.game||'',lec:s.lec||'',best:s.best||0};
  S.att.unshift(att); if(S.att.length>40) S.att.length=40; E.save(); return att;
}

/* ---------- exam mode ---------- */
function runExam(){
  const s=S.sess, q=QMAP[s.qs[s.i]];
  const left=s.dur?Math.max(0,s.start+s.dur-Date.now()):null;
  if(left===0) return submitExam(true);
  if(!T.k||T.k!==q.key){ T={k:q.key,sel:null,arr:[],msel:null,map:{},hint:0,elim:[],done:false}; const a=s.ans[q.key]; if(a!==undefined){ if(q.f==='mcq'||q.f==='tf')T.sel=a; else if(q.f==='multi'||q.f==='order')T.arr=a.slice(); else if(q.f==='match')a.forEach((r,i)=>{if(r!==undefined)T.map[i]=r}); else if(q.f==='fill')T.ft=a.t } }
  V.innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><b>سؤال ${s.i+1} من ${s.qs.length}</b><span id="clock" class="chip" style="font-size:16px">${left!==null?clock(left):'بدون وقت'}</span></div>
  <div class="row sm mut" style="margin-bottom:4px"><span class="chip">${fmtName[q.f]}</span>${q.f==='fill'?'<span>الإجابات المكتوبة تُصحَّح آليًا عند التطابق، وتقدر تراجعها بعد التسليم</span>':''}</div>
  <div class="q">${esc(q.q)}</div>${q.list?`<ol class="plane" style="padding-inline-start:36px">${q.list.map(x=>`<li>${x==='؟'?'<b>؟ ؟ ؟</b>':esc(x)}</li>`).join('')}</ol>`:''}
  <div id="ans">${ansUI(q,s,false)}</div>
  <div class="row" style="margin-top:14px;justify-content:space-between"><button class="btn" data-a="exPrev" ${s.i===0?'disabled':''}>→ السابق</button><button class="btn sm" data-a="flag">${s.flags[q.key]?'إلغاء العلامة':'علّم للمراجعة'}</button><button class="btn pri" data-a="exNext">${s.i+1<s.qs.length?'التالي ←':'مراجعة قبل التسليم'}</button></div>
  <details style="margin-top:14px"><summary>خريطة الأسئلة (${Object.keys(s.ans).length} مجاب)</summary><div class="navg">${s.qs.map((k,n)=>`<button class="${s.ans[k]!==undefined?'ans':''} ${n===s.i?'cur':''} ${s.flags[k]?'fl':''}" data-a="exGo" data-n="${n}" aria-label="سؤال ${n+1}">${n+1}</button>`).join('')}</div></details>
  <button class="btn wide" style="margin-top:14px" data-a="exSubmit">سلّم الاختبار</button>`;
  if(left!==null) timers.push(setInterval(()=>{const l=Math.max(0,s.start+s.dur-Date.now());const c=$('#clock');if(c)c.textContent=clock(l);if(l===0){submitExam(true)}},1000));
}
const clock=ms=>{const t=Math.ceil(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function storeExamAns(){
  const s=S.sess,q=QMAP[s.qs[s.i]]; let a;
  if(q.f==='mcq'||q.f==='tf') a=T.sel; else if(q.f==='multi') a=T.arr.length?T.arr.slice().sort():null; else if(q.f==='order') a=T.arr.length===q.o.length?T.arr.slice():null; else if(q.f==='match') a=Object.keys(T.map).length?q.pairs.map((_,i)=>T.map[i]):null;
  else if(q.f==='fill'){const el=$('#fillin');const t=el?el.value.trim():'';a=t?{t,ok:E.fillAuto(q,t)}:null}
  if(a===null||a===undefined) delete s.ans[q.key]; else s.ans[q.key]=a; E.save();
}
function submitExam(auto){
  const s=S.sess; if(!s) return; stopTimers();
  if(!auto){ storeExamAns(); }
  s.qs.forEach(k=>{const q=QMAP[k];E.record(q.item,E.isCorrect(q,s.ans[k]),q.f,0,false)});
  const res=saveAttempt(s); S.sess=null; E.save(); T={};
  if(auto) toast('انتهى الوقت وسلّمنا الاختبار تلقائيًا');
  go('review',res.id,true);
}

/* ---------- review (the core of "أقدر أراجع للاختبار") ---------- */
VIEWS.review=a=>{
  const [id,filt='all']=Array.isArray(a)?a:[a];
  const r=S.att.find(x=>x.id===id); if(!r){home('test');return}
  title('مراجعة: '+r.title);
  const wrong=r.qs.filter(k=>!E.isCorrect(QMAP[k],r.ans[k]));
  const byLec={}; r.qs.forEach(k=>{const q=QMAP[k];const L=E.lec(q.lec);byLec[L.n]=byLec[L.n]||[0,0];byLec[L.n][1]++;if(E.isCorrect(q,r.ans[k]))byLec[L.n][0]++});
  const show=r.qs.filter(k=>filt==='all'||(filt==='wrong'&&wrong.includes(k))||(filt==='flag'&&r.flags[k]));
  V.innerHTML=`<div class="hero" style="padding:18px"><div class="sm" style="opacity:.8">${new Date(r.ts).toLocaleString('ar-u-nu-latn',{dateStyle:'medium',timeStyle:'short'})} · ${Math.round(r.dur/60000)} دقيقة</div>
   <div class="stat" style="font-size:40px">${r.score} / ${r.total}</div><div>${pct(r.score/r.total)}٪ ${r.game==='station'?(r.score>=8?'— اجتزت المحطة ✓':'— تحتاج 8 لاجتياز المحطة'):''}${r.game==='boss'?(r.score>=12?'— هزمت الزعيم ✓':'— تحتاج 12 لهزيمة الزعيم'):''}${r.best>=3?' · أطول سلسلة ×'+r.best:''}</div></div>
  <h3>حسب المحاضرة</h3><div style="display:grid;gap:6px;margin-bottom:14px">${Object.entries(byLec).sort((a,b)=>a[0]-b[0]).map(([n,[c,t]])=>`<div class="row sm"><span style="width:84px">المحاضرة ${n}</span><span class="bar" style="flex:1"><i style="width:${pct(c/t)}%"></i></span><span>${c}/${t}</span></div>`).join('')}</div>
  ${wrong.length?`<button class="btn pri wide" data-a="retryWrong" data-id="${id}">أعد اختباري في أخطائي (${wrong.length}) بصياغة مختلفة</button>`:'<p class="plane">ولا خطأ. ممتاز!</p>'}
  <div class="seg" style="margin-top:14px">${[['all','الكل ('+r.total+')'],['wrong','أخطائي ('+wrong.length+')'],['flag','المعلّمة ('+Object.keys(r.flags||{}).length+')']].map(([k,t])=>`<button aria-pressed="${k===filt}" data-a="revf" data-id="${id}" data-k="${k}">${t}</button>`).join('')}</div>
  ${show.map(k=>reviewCard(QMAP[k],r,r.qs.indexOf(k))).join('')||'<p class="mut">لا شيء هنا.</p>'}`;
};
function reviewCard(q,r,n){
  const a=r.ans[q.key], ok=E.isCorrect(q,a), i=ITEMS[q.item];
  return `<article class="card" style="border-inline-start:5px solid ${ok?'var(--ok)':'var(--no)'}"><div class="row sm mut"><b class="mark ${ok?'ok':'bad'}">${ok?'✓ صح':a===undefined?'— لم تُجب':'✗ خطأ'}</b><span>سؤال ${n+1}</span><span class="chip">${fmtName[q.f]}</span><span>المحاضرة ${E.lec(q.lec).n}</span>${r.flags&&r.flags[q.key]?'<span class="chip">معلّم</span>':''}</div>
  <p style="font-weight:600;font-size:18px;white-space:pre-line;margin:6px 0">${esc(q.q)}</p>
  ${q.list?`<p class="sm mut">${q.list.map(x=>x==='؟'?'؟؟؟':esc(x)).join(' · ')}</p>`:''}
  ${a!==undefined&&!ok?`<p><b>إجابتك:</b> <span class="mark bad">${ansTxt(q,a)}</span></p>`:''}
  <p><b>الصحيحة:</b> <span class="mark ok">${corrTxt(q)}</span></p>
  ${q.fix&&q.f==='tf'?`<p><b>التصحيح:</b> ${esc(q.fix)}</p>`:''}${q.why?`<p class="sm">${esc(q.why)}</p>`:''}
  ${!ok&&q.f==='mcq'&&a>0&&q.w?`<p class="sm"><b>لماذا «${esc(q.o[a])}» خطأ:</b> ${esc(q.w[a-1]||'')}</p>`:''}
  <div class="row">${src(q.lec,q.p)}<button class="chip" data-a="topic" data-k="${i.tk}">افتح الموضوع</button></div></article>`;
}
function ansTxt(q,a){
  if(a===undefined||a===null) return 'لم تُجب';
  if(q.f==='mcq') return esc(q.o[a]); if(q.f==='tf') return a?'صح':'خطأ';
  if(q.f==='multi') return a.map(x=>esc(q.o[x])).join('، ')||'—';
  if(q.f==='order') return a.map(x=>esc(q.o[x])).join(' ← ');
  if(q.f==='match') return a.map((x,i)=>esc(q.pairs[i][0])+' ← '+(x===undefined?'—':esc(q.pairs[x][1]))).join('؛ ');
  if(q.f==='fill') return esc(a.t);
}
function corrTxt(q){
  if(q.f==='mcq') return esc(q.o[0]); if(q.f==='tf') return q.a?'صح':'خطأ';
  if(q.f==='multi') return q.a.map(x=>esc(q.o[x])).join('، ');
  if(q.f==='order') return q.o.map(esc).join(' ← ');
  if(q.f==='match') return q.pairs.map(p=>esc(p[0])+' ← '+esc(p[1])).join('؛ ');
  if(q.f==='fill') return esc(q.a[0]);
}

/* ---------- test tab ---------- */
VIEWS.test=()=>{
  title('اختبر');
  V.innerHTML=`<div class="grid">
   ${tile('اختبار سريع','10 أسئلة مختلطة من كل المادة مع تصحيح فوري','quick')}
   ${tile('اختبار محاضرة','اختر محاضرة: 10 أسئلة','pickLecQuiz')}
   ${tile('الاختبار التجريبي 1','40 سؤالًا من كل المحاضرات · 40 دقيقة · التصحيح بعد التسليم','mock','1')}
   ${tile('الاختبار التجريبي 2','40 سؤالًا مختلفة عن الأول · 40 دقيقة','mock','2')}
   ${tile('اختبار مخصص','اختر المحاضرات والعدد والنوع والوقت','go','',' data-v="custom"')}
   ${tile('وضع الورقة','حل بالقلم مع مؤقت، ثم اكشف الإجابات وصحح','pickLecPaper')}</div>
  <h2 style="margin-top:20px">اختباراتي السابقة</h2><p class="mut sm">افتح أي اختبار وراجع كل سؤال: إجابتك، الصحيحة، الشرح، وصفحة المصدر.</p>
  ${S.att.length?`<ul class="list">${S.att.map(r=>`<li><button class="lnk" data-a="review" data-id="${r.id}"><span class="no" style="width:56px">${pct(r.score/r.total)}٪</span><span class="grow"><b>${esc(r.title)}</b><br><span class="mut sm">${r.score}/${r.total} · ${new Date(r.ts).toLocaleDateString('ar-u-nu-latn',{day:'numeric',month:'short'})}</span></span></button></li>`).join('')}</ul>`:'<p class="plane">ما سويت اختبار للحين. ابدأ باختبار سريع.</p>'}`;
};
VIEWS.custom=()=>{
  title('اختبار مخصص');
  V.innerHTML=`<h3>المحاضرات</h3><div class="row" id="cl">${LECS.map(L=>`<label class="chip" style="min-height:44px;padding:4px 12px"><input type="checkbox" value="${L.id}" checked> م${L.n}</label>`).join('')}</div>
  <div class="grid" style="margin-top:12px"><label>عدد الأسئلة<input type="number" id="cn" min="5" max="80" value="20"></label><label>الوقت بالدقائق (0 = بدون)<input type="number" id="ct" min="0" max="180" value="20"></label>
  <label>الصعوبة<select id="cd2"><option value="0">الكل</option><option value="1">سهلة</option><option value="2">متوسطة</option><option value="3">صعبة</option></select></label>
  <label>الطريقة<select id="cm"><option value="exam">اختبار (التصحيح بعد التسليم)</option><option value="practice">تدريب (تصحيح فوري)</option></select></label></div>
  <h3 style="margin-top:12px">أنواع الأسئلة</h3><div class="row" id="cf">${Object.entries(fmtName).filter(([k])=>!['card','whoami','twin'].includes(k)).map(([k,t])=>`<label class="chip" style="min-height:44px;padding:4px 12px"><input type="checkbox" value="${k}" checked> ${t}</label>`).join('')}</div>
  <button class="btn pri wide" style="margin-top:16px" data-a="customGo">ابدأ</button>`;
};
function startMock(n){ newSess({qs:E.mockSet(n),title:'الاختبار التجريبي '+n,mode:'exam',dur:40*60e3}) }

/* ---------- paper mode ---------- */
VIEWS.paper=a=>{
  const [ttl,keys]=a; title('وضع الورقة');
  if(!T.paper||T.paper.ttl!==ttl) T.paper={ttl,start:Date.now(),show:false};
  const P=T.paper, mins=Math.max(10,keys.length);
  V.innerHTML=`<div class="row noprint" style="justify-content:space-between"><b>${esc(ttl)}</b><span class="chip" id="pclock"></span></div>
  <p class="noprint mut sm">جهّز ورقة وقلم. حل كل الأسئلة خلال ${mins} دقيقة بدون ما تفتح الملخص، بعدها اكشف الإجابات وصحح نفسك.</p>
  <ol>${keys.map(k=>{const q=QMAP[k];return `<li class="card" style="list-style-position:inside"><b style="white-space:pre-line">${esc(q.q)}</b>${q.list?`<div class="sm">${q.list.map(esc).join(' · ')}</div>`:''}
   ${q.f==='mcq'||q.f==='multi'?`<ol type="a">${E.shuffle(q.o.map((_,i)=>i),P.ttl+k).map(i=>`<li>${esc(q.o[i])}</li>`).join('')}</ol>`:''}${q.f==='tf'?'<p>صح / خطأ</p>':''}${q.f==='order'?`<p class="sm">${E.shuffle(q.o,P.ttl+k).map(esc).join(' · ')}</p>`:''}${q.f==='match'?`<p class="sm">${q.pairs.map(p=>esc(p[0])).join(' · ')} ⟷ ${E.shuffle(q.pairs.map(p=>p[1]),P.ttl+k).map(esc).join(' · ')}</p>`:''}
   ${P.show?`<div class="fb ok"><b>الإجابة:</b> ${corrTxt(q)}${q.fix?' — '+esc(q.fix):''}<br><span class="sm">درجة السؤال: 1 · ${src(q.lec,q.p)}</span></div>`:''}</li>`}).join('')}</ol>
  ${P.show?`<label class="noprint">كم سؤال صح عندك؟<input type="number" id="pscore" min="0" max="${keys.length}"></label><button class="btn pri wide noprint" style="margin-top:10px" data-a="back">انتهيت</button>`:`<button class="btn pri wide noprint" data-a="paperShow">اكشف الإجابات وصحح</button>`}`;
  const tick=()=>{const l=Math.max(0,P.start+mins*60e3-Date.now());const c=$('#pclock');if(c)c.textContent=l?'باقي '+clock(l):'انتهى الوقت'};tick();timers.push(setInterval(tick,1000));
};

/* ---------- games ---------- */
function game(kind){
  const all=Object.values(ITEMS);
  const seenFirst=arr=>{const s=arr.filter(i=>S.items[i.key]&&(S.items[i.key].seen||S.items[i.key].h.length));return s.length>=8?s:arr};
  if(kind==='trap'){ const qs=E.shuffle(E.QS.filter(q=>q.f==='tf'),'tr'+Date.now()).slice(0,10).map(q=>q.key); return startQs(qs,'صح ولا فخ؟',{game:'trap'}) }
  if(kind==='order'){ const qs=E.shuffle(E.QS.filter(q=>q.f==='order'),'or'+Date.now()).slice(0,6).map(q=>q.key); return startQs(qs,'رتّبها',{game:'order'}) }
  if(kind==='boss'){ let w=E.mistakes().concat(E.weakTopics(10).flatMap(t=>t.items)); w=[...new Set(w)]; if(w.length<5) w=E.shuffle(all.filter(i=>i.pri==='A'),'b'+Date.now()).slice(0,15).map(i=>i.key); return quizItems(w,15,'الزعيم الأخير',{game:'boss'}) }
  if(kind==='match'){
    const pool=E.shuffle(seenFirst(all.filter(i=>i.k==='def'&&i.text&&!/^(تعريف|المعادلة|القاعدة|التعريف)/.test(i.term))),'m'+Date.now());
    const pick=[],seenC=new Set();for(const i of pool){const t=E.cleanTerm(i.term).replace(/\s*\([^)]*\)/,'');const c=canon(i);if(!seenC.has(c)&&!pick.some(p=>p[0]===t)){seenC.add(c);pick.push([t,shortDef(i),i.key])}if(pick.length===5)break}
    const q={key:'g:match:'+Date.now(),f:'match',q:'وصّل كل مصطلح بمعناه',pairs:pick.map(p=>[p[0],p[1]]),items:pick.map(p=>p[2]),lec:ITEMS[pick[0][2]].lec,p:[],item:pick[0][2],origin:'game'};
    G={kind,q,perm:E.shuffle([0,1,2,3,4],q.key),map:{},msel:null,done:false}; return go('game');
  }
  if(kind==='whoami'){ const pool=[...new Map(E.shuffle(seenFirst(all.filter(i=>i.k==='def'&&i.text&&!/^(تعريف|المعادلة|القاعدة|التعريف)/.test(i.term))),'w'+Date.now()).map(i=>[canon(i),i])).values()].slice(0,6); G={kind,pool,i:0,score:0,stage:3,done:false}; return go('game') }
  if(kind==='bolt'){ const qs=E.shuffle(seenFirst(all).flatMap(i=>E.qsOfItem(i.key)).filter(q=>(q.f==='mcq'||q.f==='tf')&&!q.list),'bo'+Date.now()); G={kind,qs,i:0,score:0,end:Date.now()+60e3,done:false,last:null}; return go('game') }
  if(kind==='twins'){ const ts=LECS.flatMap(L=>(L.twins||[]).map(t=>Object.assign({lec:L.id},t))); const t=E.shuffle(ts,'t'+Date.now())[0]; return startTwin(t) }
}
let G=null;
const shortDef=i=>{const t=i.text.split(/[.،:]/)[0];return t.length>90?t.slice(0,88)+'…':t};
function startTwin(t){ G={kind:'twins',t,s:E.shuffle(t.s,'s'+Date.now()),i:0,score:0,last:null}; go('game') }
VIEWS.game=()=>{
  stopTimers();
  if(!G){home('study');return}
  if(G.kind==='match'){ title('وصّلها'); const q=G.q;
    const done=G.done; const fake={perm:{[q.key]:G.perm},ans:{[q.key]:q.pairs.map((_,i)=>G.map[i])}};
    T={k:q.key,map:G.map,msel:G.msel};
    V.innerHTML=`<div class="q">${esc(q.q)}</div>${ansUI(q,fake,done)}${done?`<div class="fb ${E.isCorrect(q,fake.ans[q.key])?'ok':'bad'}"><h3>${q.pairs.filter((_,i)=>G.map[i]===i).length} / 5 صح</h3></div><div class="row"><button class="btn pri" data-a="game" data-id="match">جولة ثانية</button><button class="btn" data-a="back">رجوع</button></div>`:`<button class="btn pri wide" style="margin-top:12px" data-a="gMatchCheck" ${Object.keys(G.map).length<5?'disabled':''}>تحقق</button>`}`;
    return;
  }
  if(G.kind==='whoami'){ title('مين أنا؟');
    if(G.i>=G.pool.length){ V.innerHTML=`<div class="plane" style="text-align:center"><h2>نقاطك: ${G.score}</h2><p>كل ما خمّنت بدري زادت نقاطك.</p><div class="row" style="justify-content:center"><button class="btn pri" data-a="game" data-id="whoami">جولة ثانية</button><button class="btn" data-a="back">رجوع</button></div></div>`; return }
    const i=G.pool[G.i]; const w=i.text.split(' '); const shown=Math.ceil(w.length*(4-G.stage)/4);
    if(!G.opts||G.opts.k!==i.key){ const others=[...new Map(E.shuffle(Object.values(ITEMS).filter(x=>x.k==='def'&&canon(x)!==canon(i)&&x.term&&!/^(تعريف|المعادلة|القاعدة|التعريف)/.test(x.term)),'o'+i.key).map(x=>[canon(x),x])).values()].slice(0,3); G.opts={k:i.key,o:E.shuffle([i,...others],'p'+i.key+Date.now())} }
    V.innerHTML=`<div class="prog"><span>${G.i+1} / ${G.pool.length}</span><span>نقاط: ${G.score}</span></div>
    <div class="fc"><div class="mut sm">أنا مصطلح من المحاضرة ${E.lec(i.lec).n}…</div><div style="font-size:19px">${esc(w.slice(0,shown).join(' '))}${shown<w.length?' <span class="mut">…</span>':''}</div></div>
    ${G.res?`<div class="fb ${G.res==='ok'?'ok':'bad'}"><b>${G.res==='ok'?'✓ صح':'✗ أنا «'+esc(E.cleanTerm(i.term))+'»'}</b><div class="row" style="margin-top:6px">${src(i.lec,i.p)}</div></div><button class="btn pri wide" data-a="gWhoNext">التالي</button>`:
    `<div class="opts" style="margin-top:12px">${G.opts.o.map(o=>`<button class="opt" data-a="gWho" data-k="${o.key}">${esc(E.cleanTerm(o.term))}</button>`).join('')}</div><button class="btn wide" style="margin-top:10px" data-a="gReveal" ${G.stage<=1?'disabled':''}>اكشف كلمات أكثر (−1 نقطة)</button>`}`;
    return;
  }
  if(G.kind==='bolt'){ title('برق');
    const left=Math.max(0,G.end-Date.now());
    if(!left||G.i>=G.qs.length){ G.done=true; S.best.bolt=Math.max(S.best.bolt||0,G.score); E.save(); V.innerHTML=`<div class="plane" style="text-align:center"><h2>${G.score} إجابة صحيحة في 60 ثانية</h2><p>أفضل نتيجة لك: ${S.best.bolt}</p><div class="row" style="justify-content:center"><button class="btn pri" data-a="game" data-id="bolt">مرة ثانية</button><button class="btn" data-a="back">رجوع</button></div></div>`; return }
    const q=G.qs[G.i]; const perm=q.f==='mcq'?E.shuffle([0,1,2,3],'b'+q.key+G.i):null;
    V.innerHTML=`<div class="row" style="justify-content:space-between"><span class="chip" id="bclock" style="font-size:18px">${Math.ceil(left/1000)}</span><b>صح: ${G.score}</b></div>${G.last?`<p class="mark ${G.last[0]?'ok':'bad'}">${G.last[0]?'✓':'✗ الصحيحة: '+esc(G.last[1])}</p>`:''}<div class="q" style="font-size:20px">${esc(q.q)}</div>
    <div class="opts">${q.f==='mcq'?perm.map((oi,n)=>`<button class="opt" data-a="gBolt" data-v="${oi}"><span class="k">${KEYS[n]}</span><span>${ot(q.o[oi])}</span></button>`).join(''):`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="opt" data-a="gBolt" data-v="true" style="justify-content:center">صح</button><button class="opt" data-a="gBolt" data-v="false" style="justify-content:center">خطأ</button></div>`}</div>`;
    timers.push(setInterval(()=>{const l=Math.max(0,G.end-Date.now());const c=$('#bclock');if(c)c.textContent=Math.ceil(l/1000);if(!l)draw()},250));
    return;
  }
  if(G.kind==='twins'){ const t=G.t; title('توأم بس مختلف');
    if(G.i>=G.s.length){ V.innerHTML=`<div class="plane" style="text-align:center"><h2>${G.score} / ${G.s.length}</h2>${twinTable(t)}<div class="row" style="justify-content:center"><button class="btn pri" data-a="game" data-id="twins">زوج آخر</button><button class="btn" data-a="back">رجوع</button></div></div>`; return }
    const x=G.s[G.i];
    V.innerHTML=`<div class="prog"><span>${G.i+1} / ${G.s.length}</span><span>صح: ${G.score}</span></div><p class="mut">لمن تنتمي هذه العبارة؟ <span class="sm">(المحاضرة ${E.lec(t.lec).n})</span></p>
    <div class="fc" style="min-height:140px"><div class="front">${esc(x[0])}</div></div>${G.last?`<p class="mark ${G.last[0]?'ok':'bad'}">${G.last[0]?'✓ صح':'✗ كانت لـ «'+esc(G.last[1])+'»'}</p>`:''}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button class="btn pri" style="min-height:64px" data-a="gTwin" data-v="a">${esc(t.a)}</button><button class="btn pri" style="min-height:64px" data-a="gTwin" data-v="b">${esc(t.b)}</button></div><div class="row" style="margin-top:10px">${src(t.lec,t.p)}</div>`;
  }
};

/* ---------- memory sheet ---------- */
VIEWS.sheetv=()=>{
  title('ورقة الحفظ');
  const mist=E.mistakes().map(k=>ITEMS[k]);
  const hid=x=>`<span class="mask" data-a="unmask">${x}</span>`;
  V.innerHTML=`<div class="row noprint" style="margin-bottom:10px"><button class="btn sm" data-a="unmaskAll">اكشف الكل</button><button class="btn sm" data-a="print">اطبع (A4)</button></div>
  <p class="mut sm noprint">الإجابات مخفية: اضغط أي مربع رمادي لكشفه. حاول تتذكر قبل الكشف.</p>
  ${mist.length?`<h2>أخطائي (${mist.length})</h2>${mist.map(i=>`<p><b>${esc(E.front(i))}</b><br>${hid(i.list?i.list.map(x=>esc(E.lab(x))).join(' · '):esc(i.text))}</p>`).join('')}`:''}
  ${LECS.map(L=>`<h2 style="margin-top:16px">المحاضرة ${L.n}: ${esc(L.title)}</h2>
   ${L.items.filter(i=>i.pri==='A'&&(i.k==='def'||i.k==='list'||i.k==='time')).map(i=>`<p style="margin:6px 0"><b>${esc(E.front(i))}</b><br>${hid(i.list?i.list.map(x=>esc(E.lab(x))).join(' · '):esc(i.text))}</p>`).join('')}
   ${(L.twins||[]).map(t=>`<p class="sm"><b>${esc(t.a)}</b> مقابل <b>${esc(t.b)}</b>: ${hid(t.s.map(s=>esc(s[0])+' ← '+(s[1]==='a'?esc(t.a):esc(t.b))).join('؛ '))}</p>`).join('')}`).join('')}`;
};

/* ---------- rapid review ---------- */
VIEWS.rapid=m=>{
  title('مراجعة سريعة');
  if(!m){ V.innerHTML=`<h2>كم دقيقة عندك؟</h2><div class="grid">${[[5,'أهم 5 نقاط من كل محاضرة'],[15,'النقاط + المفاهيم المتشابهة'],[30,'+ أخطائك وتعاريف الأولوية A'],[60,'+ ملخص أضعف 4 محاضرات واختبار 15 سؤال']].map(([n,d])=>tile(n+' دقيقة',d,'go','',` data-v="rapid" data-arg="${n}"`)).join('')}</div>`; return }
  m=+m; const end=Date.now()+m*60e3;
  const weakL=LECS.slice().sort((a,b)=>E.lecStats(a.id).pct-E.lecStats(b.id).pct).slice(0,4);
  V.innerHTML=`<div class="row" style="justify-content:space-between;position:sticky;top:56px;background:var(--bg);padding:6px 0;z-index:2"><b>مراجعة ${m} دقيقة</b><span class="chip" id="rclock"></span></div>
  ${LECS.map(L=>`<div class="card"><b>المحاضرة ${L.n}: ${esc(L.title)}</b><ol style="padding-inline-start:20px;margin:6px 0">${L.key.map(k=>`<li>${md(k)}</li>`).join('')}</ol></div>`).join('')}
  ${m>=15?`<h2>المفاهيم المتشابهة</h2>${LECS.flatMap(L=>(L.twins||[]).map(twinTable)).join('')}`:''}
  ${m>=30?`<h2>أخطائك</h2>${E.mistakes().map(k=>itemCard(ITEMS[k])).join('')||'<p class="mut">ما عندك أخطاء مفتوحة.</p>'}<h2>تعاريف الأولوية A</h2>${Object.values(ITEMS).filter(i=>i.pri==='A'&&i.k==='def').map(i=>`<p><b>${esc(E.cleanTerm(i.term))}:</b> ${esc(i.text)}</p>`).join('')}`:''}
  ${m>=60?`<h2>ملخص أضعف 4 محاضرات</h2>${weakL.map(L=>`<h3>المحاضرة ${L.n}</h3>${L.summary.map(sc=>`<div class="card"><b>${esc(sc.h)}</b><ul style="padding-inline-start:20px">${sc.pts.map(p=>`<li>${md(p)}</li>`).join('')}</ul></div>`).join('')}`).join('')}<button class="btn pri wide" data-a="quick15">اختبار 15 سؤال الحين</button>`:''}`;
  const tick=()=>{const l=Math.max(0,end-Date.now());const c=$('#rclock');if(c)c.textContent=l?'باقي '+clock(l):'انتهى الوقت'};tick();timers.push(setInterval(tick,1000));
};

/* ---------- emergency plan ---------- */
VIEWS.emergency=()=>{
  title('وضع الطوارئ');
  const P=S.plan;
  const toLocal=t=>{const d=new Date(t);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
  V.innerHTML=`<p>نبني لك خطة بالساعة من الحين لين الاختبار: الأساسيات (A) أول ثم الداعمة (B)، بدون ما نقص من نومك، وآخر صباح للأخطاء والمراجعة الأساسية.</p>
  <div class="grid"><label>موعد الاختبار<input type="datetime-local" id="ex" value="${S.exam?toLocal(S.exam.at):''}"></label><label>وقت النوم<input type="time" id="sl" value="${P?P.sl:'23:30'}"></label><label>وقت الصحيان<input type="time" id="wk" value="${P?P.wk:'07:00'}"></label></div>
  <button class="btn pri wide" style="margin-top:12px" data-a="mkPlan">اصنع الخطة</button><div id="plan">${P?planHTML(P):''}</div>`;
};
function buildPlan(at,sl,wk){
  const blocks=[]; let t=new Date(Math.ceil(Date.now()/(15*60e3))*15*60e3);
  const inSleep=d=>{const m=d.getHours()*60+d.getMinutes();const [sh,sm]=sl.split(':').map(Number),[wh,wm]=wk.split(':').map(Number);const s=sh*60+sm,w=wh*60+wm;return s>w?(m>=s||m<w):(m>=s&&m<w)};
  const topics=Object.values(TOPICS).sort((a,b)=>(a.pri>b.pri?1:a.pri<b.pri?-1:0)||E.topicScore(a)-E.topicScore(b)).filter(t=>t.pri!=='C'||true);
  const finalStart=at-2*3600e3; let ti=0; let guard=0;
  while(t.getTime()+25*60e3<=at && guard++<400){
    if(inSleep(t)){ blocks.push({at:t.getTime(),kind:'sleep'}); while(inSleep(t)&&t.getTime()<at) t=new Date(t.getTime()+15*60e3); continue }
    if(t.getTime()>=finalStart){ blocks.push({at:t.getTime(),kind:'final'}); break }
    const tp=topics[ti%topics.length]; ti++;
    blocks.push({at:t.getTime(),kind:'topic',k:tp.key}); t=new Date(t.getTime()+30*60e3);
  }
  return blocks;
}
function planHTML(P){
  const f=t=>new Date(t).toLocaleString('ar-u-nu-latn',{weekday:'short',hour:'numeric',minute:'2-digit'});
  const topicsN=P.blocks.filter(b=>b.kind==='topic').length;
  return `<h3 style="margin-top:16px">خطتك (${topicsN} جلسة تركيز × 25 دقيقة + 5 راحة)</h3>${topicsN<Object.keys(TOPICS).length?`<p class="plane sm">الوقت ما يكفي لكل المواضيع (${Object.keys(TOPICS).length}). رتبناها: الأساسية الأضعف أول. البقية في «مراجعة سريعة».</p>`:''}
  <ul class="list">${P.blocks.map(b=>b.kind==='sleep'?`<li class="mut" style="padding:10px 0">${f(b.at)} — نوم كامل. لا تقص منه.</li>`:b.kind==='final'?`<li style="padding:10px 0"><b>${f(b.at)} — آخر ساعتين:</b> أخطائي + ورقة الحفظ + مراجعة سريعة 30 دقيقة. <button class="btn sm" data-a="go" data-v="rapid" data-arg="30">ابدأ</button></li>`:
  `<li><button class="lnk" data-a="topic" data-k="${b.k}"><span class="sm" style="width:92px">${f(b.at)}</span><span class="grow">${esc(TOPICS[b.k].title)}<br><span class="mut sm">المحاضرة ${E.lec(TOPICS[b.k].lec).n} · اقرأ ← اختبر نفسك</span></span>${pri(TOPICS[b.k].pri)}</button></li>`).join('')}</ul>`;
}

/* ---------- progress / settings ---------- */
VIEWS.prog=()=>{
  title('تقدمي');
  const all=Object.keys(ITEMS); const dist=E.STATUS.map((_,i)=>all.filter(k=>E.status(k)===i).length);
  const fm={}; Object.values(S.items).forEach(s=>s.h.forEach(h=>{fm[h[2]]=fm[h[2]]||[0,0];fm[h[2]][1]++;if(h[1])fm[h[2]][0]++}));
  const rec=all.filter(E.recalled).length;
  const nx=E.next();
  V.innerHTML=`<div class="hero" style="padding:18px"><div class="sm" style="opacity:.8">الجاهزية (عناصر تذكرتها فعلًا في الاختبارات)</div><div class="stat" style="font-size:40px">${rec} / ${all.length}</div><div class="sm">أكثر خطوة تفيدك الحين: ${esc(nx.why)}</div><button class="btn hi" style="margin-top:10px;min-height:48px;font-size:16px" data-a="next">نفّذها</button></div>
  <p class="mut sm">ما نتوقع لك درجة. هذي أرقام حقيقية من إجاباتك فقط.</p>
  <h2>حسب المحاضرة</h2><div style="display:grid;gap:8px">${LECS.map(L=>{const s=E.lecStats(L.id);return `<button class="row sm" data-a="lec" data-id="${L.id}" style="text-align:start"><span style="width:90px">م${L.n} ${S.badges['st-'+L.id]?'✓':''}</span><span class="bar" style="flex:1"><i style="width:${pct(s.pct)}%"></i></span><span style="width:56px">${s.recalled}/${s.total}</span></button>`}).join('')}</div>
  <h2 style="margin-top:16px">حالة العناصر</h2><div class="scroll"><table><tbody>${E.STATUS.map((t,i)=>`<tr><td>${t}</td><td>${dist[i]}</td></tr>`).join('')}</tbody></table></div>
  <p class="sm mut">«إتقان مبدئي»: إجابتين صحيحتين بدون تخمين أو تلميح وبنوعين مختلفين. «متقن»: 3 إجابات صحيحة بنوعين على الأقل، بينها 30 دقيقة أو أكثر، وآخر إجابة صحيحة.</p>
  <h2>دقتك حسب نوع السؤال</h2>${Object.keys(fm).length?`<div class="scroll"><table><tbody>${Object.entries(fm).map(([k,[c,t]])=>`<tr><td>${fmtName[k]||k}</td><td>${c}/${t}</td><td>${pct(c/t)}٪</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">ما فيه بيانات للحين.</p>'}
  <h2>أوسمة</h2><p>${LECS.filter(L=>S.badges['st-'+L.id]).map(L=>`<span class="chip pA">محطة ${L.n}</span>`).join(' ')||''} ${S.badges.boss?'<span class="chip pA">هازم الزعيم</span>':''} ${S.best.bolt?`<span class="chip">أفضل برق: ${S.best.bolt}</span>`:''}${!Object.keys(S.badges).length&&!S.best.bolt?'<span class="mut">تُكسب بالاسترجاع الصحيح فقط.</span>':''}</p>
  <button class="btn wide" style="margin-top:12px" data-a="go" data-v="settings">الإعدادات والنسخ الاحتياطي</button>`;
};
VIEWS.settings=()=>{
  title('الإعدادات');
  const toLocal=t=>{const d=new Date(t);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
  V.innerHTML=`<h2>موعد الاختبار</h2><input type="datetime-local" id="exd" value="${S.exam?toLocal(S.exam.at):''}"><div class="row" style="margin-top:8px"><button class="btn pri" data-a="saveExam">احفظ</button>${S.exam?'<button class="btn" data-a="clearExam">امسح الموعد</button>':''}</div>
  <h2 style="margin-top:18px">حفظ التقدم</h2><p>تقدمك محفوظ على <b>هذا الجهاز وهذا المتصفح فقط</b>. ${E.storageOK?'':'<b style="color:var(--no)">تنبيه: المتصفح هنا لا يسمح بالحفظ، فتقدمك يضيع إذا أغلقت الصفحة. خذ نسخة احتياطية.</b>'}${E.damaged?'<br><b>لقينا بيانات تالفة وبدأنا من جديد، واحتفظنا بنسخة منها.</b>':''}</p>
  <button class="btn" data-a="mkBackup">انسخ رمز النسخة الاحتياطية</button><textarea id="bk" readonly style="margin-top:8px;min-height:80px" aria-label="رمز النسخة"></textarea>
  <h3 style="margin-top:12px">استرجاع</h3><textarea id="rs" placeholder="الصق رمز النسخة هنا" aria-label="رمز الاسترجاع" style="min-height:80px"></textarea><button class="btn" style="margin-top:8px" data-a="restore">استرجع</button>
  <h2 style="margin-top:18px">البداية من جديد</h2><button class="btn" data-a="reset">امسح كل التقدم</button>`;
};

/* ================= events ================= */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]'); if(!b) return;
  const a=b.dataset.a, d=b.dataset;
  const s=S.sess;
  switch(a){
    case 'tab': home(d.k); break;
    case 'back': back(); break;
    case 'close': if(e.target===b||b.tagName==='BUTTON') closeSheet(); break;
    case 'page': openPage(d.l,+d.p); break;
    case 'go': go(d.v,d.arg); break;
    case 'lec': go('lec',d.id); break;
    case 'lectab': cur.arg=[d.id,d.k]; draw(); break;
    case 'topic': closeSheet(); go('topic',d.k); break;
    case 'onbdone': { const v=$('#onbd').value; if(v) S.exam={at:new Date(v).getTime()}; S.onb=true; E.save(); closeSheet(); draw(); break }
    case 'next': { const n=E.next();
      if(n.kind==='resume'){ T={}; go('run') } else if(n.kind==='cards') startCards(n.items,n.title); else if(n.kind==='q') quizItems(n.items,Math.min(10,n.items.length*2),n.title);
      else if(n.kind==='topic') go('topic',n.topic); else if(n.kind==='rapid') go('rapid',30); else startMock(1); break }
    case 'quizLec': quizItems(E.lec(d.id).items.map(i=>i.key),10,'اختبار المحاضرة '+E.lec(d.id).n); break;
    case 'allLec': startQs(E.shuffle(E.qsOfLec(d.id).map(q=>q.key),'all'+Date.now()),'كل أسئلة المحاضرة '+E.lec(d.id).n); break;
    case 'cardsLec': startCards(E.lec(d.id).items.map(i=>i.key),'بطاقات المحاضرة '+E.lec(d.id).n); break;
    case 'station': startQs(E.shuffle(E.qsOfLec(d.id).filter(q=>q.origin==='file'),'st'+Date.now()).slice(0,10).map(q=>q.key),'تحدي المحطة '+E.lec(d.id).n,{game:'station',lec:d.id}); break;
    case 'twinLec': { const L=E.lec(d.id); startTwin(Object.assign({lec:L.id},E.shuffle(L.twins,'tw'+Date.now())[0])); break }
    case 'paperLec': T.paper=null; go('paper',['ورقة المحاضرة '+E.lec(d.id).n,E.shuffle(E.lec(d.id).qs.map(q=>q.key),'pp'+Date.now()).slice(0,15)]); break;
    case 'pickLecCards': go('pickLec','cardsLec'); break;
    case 'pickLecQuiz': go('pickLec','quizLec'); break;
    case 'pickLecPaper': go('pickLec','paperLec'); break;
    case 'topicQuiz': quizItems(TOPICS[d.k].items,Math.min(10,TOPICS[d.k].items.length*2),TOPICS[d.k].title); break;
    case 'topicCards': startCards(TOPICS[d.k].items,TOPICS[d.k].title); break;
    case 'blurt': go('blurt',d.k); break;
    case 'blurtCmp': blurtCompare(d.k); break;
    case 'blurtDone': { const miss=new Set(); document.querySelectorAll('#blr input[type=checkbox]').forEach(c=>{if(!c.checked)miss.add(c.dataset.ik)}); miss.forEach(k=>{const st=E.st(k);st.due=Date.now();if(!st.seen)st.seen=Date.now()}); E.save(); toast(miss.size?'أضفنا '+miss.size+' عنصر لمراجعاتك المستحقة':'ممتاز! تذكرت كل شيء'); back(); break }
    case 'cardsDue': startCards(E.due(),'المراجعات المستحقة'); break;
    case 'mistakes': quizItems(E.mistakes(),Math.min(20,E.mistakes().length*2),'أخطائي'); break;
    case 'flip': CS.flip=true; draw(); break;
    case 'maskUp': CS.mask=(CS.mask+1)%4; draw(); break;
    case 'unmask': b.classList.remove('mask'); b.removeAttribute('data-a'); break;
    case 'unmaskAll': document.querySelectorAll('.mask').forEach(m=>m.classList.remove('mask')); break;
    case 'print': try{window.print()}catch(_){} toast('إذا ما ظهرت نافذة الطباعة: افتح الصفحة في تبويب كامل واطبعها من المتصفح'); break;
    case 'firstLetters': { const i=ITEMS[CS.keys[CS.i]]; $('#fl').innerHTML='<p>'+i.list.map(x=>esc(E.lab(x).replace(/^ال/,'')[0]||'')).join(' · ')+'</p>'; break }
    case 'rate': { const k=CS.keys[CS.i], r=+d.r; E.rate(k,r); CS.done++; if(r===0&&CS.keys.length<200) CS.keys.splice(Math.min(CS.i+4,CS.keys.length),0,k); CS.i++; CS.flip=false; CS.mask=0; draw(); break }
    /* practice */
    case 'pick': { const v=d.v==='true'?true:d.v==='false'?false:+d.v; T.sel=v; if(s.mode==='exam'){storeExamAns()} draw(); break }
    case 'tog': { const v=+d.v; T.arr=T.arr.includes(v)?T.arr.filter(x=>x!==v):[...T.arr,v]; if(s.mode==='exam')storeExamAns(); draw(); break }
    case 'ord': T.arr.push(+d.v); if(s.mode==='exam')storeExamAns(); draw(); break;
    case 'unord': T.arr.splice(+d.n,1); if(s.mode==='exam')storeExamAns(); draw(); break;
    case 'mL': if(cur.name==='game'){G.msel=+d.v} else T.msel=+d.v; draw(); break;
    case 'mR': { const tgt=cur.name==='game'?G:T; if(tgt.msel===null||tgt.msel===undefined){toast('اختر عنصرًا من اليمين أولًا');break} const r=+d.v; Object.keys(tgt.map).forEach(l=>{if(tgt.map[l]===r)delete tgt.map[l]}); tgt.map[tgt.msel]=r; tgt.msel=null; if(cur.name!=='game'&&s.mode==='exam')storeExamAns(); draw(); break }
    case 'submit': submitPractice(+d.c); break;
    case 'selfj': { const q=QMAP[s.qs[s.i]]; const a=s.ans[q.key]; a.ok=d.v==='1'; delete a.pending; scoreOne(q,a,s.conf[q.key]); E.save(); draw(); break }
    case 'hint': { T.hint++; const q=QMAP[s.qs[s.i]]; if(T.hint===3&&q.f==='mcq'){ T.elim=E.shuffle([1,2,3],q.key+'h').slice(0,2) } draw(); break }
    case 'idk': { const q=QMAP[s.qs[s.i]]; s.ans[q.key]=null; s.conf[q.key]=0; T.done=true; s.combo=0; E.record(q.item,false,q.f,0,false,'ما أعرف'); const alt=E.pickQs([q.item],1,'idk'+Date.now(),[q.key])[0]; if(alt&&!s.qs.includes(alt))s.qs.push(alt); E.save(); draw(); toast('ولا يهمك. اقرأ الشرح، وبيرجع لك سؤال ثاني عن نفس الفكرة بعدين'); break }
    case 'reason': { const q=QMAP[s.qs[s.i]]; const st=E.st(q.item); const l=st.h[st.h.length-1]; if(l) l[5]=d.v; E.save(); $('#treat').innerHTML=`<p style="margin-top:8px">${esc(TREAT[d.v])}</p>`; document.querySelectorAll('#why .btn').forEach(x=>x.classList.toggle('pri',x===b)); break }
    case 'nextQ': s.i++; T={}; E.save(); draw(); break;
    case 'quit': if(s){ if(Object.keys(s.ans).length){ s.qs=s.qs.slice(0,s.i+(T.done?1:0)); finishSess() } else { S.sess=null; E.save(); back() } } break;
    /* exam */
    case 'exNext': storeExamAns(); if(s.i+1<s.qs.length){s.i++;T={};E.save();draw()} else { const un=s.qs.filter(k=>s.ans[k]===undefined).length; sheet(`<h2>جاهز تسلّم؟</h2><p>${un?`عندك <b>${un}</b> سؤال بدون إجابة.`:'جاوبت على كل الأسئلة.'} ${Object.keys(s.flags).length?'وعلّمت '+Object.keys(s.flags).length+' للمراجعة.':''}</p><div class="row"><button class="btn pri" data-a="exSubmitNow">سلّم</button><button class="btn" data-a="close">ارجع للأسئلة</button></div>`) } break;
    case 'exPrev': storeExamAns(); s.i--; T={}; E.save(); draw(); break;
    case 'exGo': storeExamAns(); s.i=+d.n; T={}; E.save(); draw(); break;
    case 'flag': { const k=s.qs[s.i]; if(s.flags[k]) delete s.flags[k]; else s.flags[k]=1; storeExamAns(); draw(); break }
    case 'exSubmit': storeExamAns(); { const un=s.qs.filter(k=>s.ans[k]===undefined).length; sheet(`<h2>تسليم الاختبار؟</h2><p>${un?`باقي <b>${un}</b> سؤال بدون إجابة.`:'جاوبت على كل الأسئلة.'}</p><div class="row"><button class="btn pri" data-a="exSubmitNow">سلّم</button><button class="btn" data-a="close">كمّل</button></div>`) } break;
    case 'exSubmitNow': closeSheet(); submitExam(false); break;
    /* review & tests */
    case 'review': go('review',d.id); break;
    case 'revf': cur.arg=[d.id,d.k]; draw(); break;
    case 'retryWrong': { const r=S.att.find(x=>x.id===d.id); const wr=r.qs.filter(k=>!E.isCorrect(QMAP[k],r.ans[k])); const items=[...new Set(wr.map(k=>QMAP[k].item))]; let qs=E.pickQs(items,wr.length,'rw'+Date.now(),wr); if(qs.length<wr.length) qs=qs.concat(wr.filter(k=>!qs.includes(k))).slice(0,wr.length); startQs(qs,'إعادة الأخطاء'); break }
    case 'quick': quizItems(E.shuffle(Object.keys(ITEMS),'qk'+Date.now()).slice(0,10),10,'اختبار سريع'); break;
    case 'quick15': quizItems(E.shuffle(Object.keys(ITEMS),'qk'+Date.now()).slice(0,15),15,'اختبار 15 سؤال'); break;
    case 'mock': startMock(+d.id); break;
    case 'customGo': { const ls=[...document.querySelectorAll('#cl input:checked')].map(x=>x.value), fs=[...document.querySelectorAll('#cf input:checked')].map(x=>x.value); const n=Math.max(5,Math.min(80,+$('#cn').value||20)), tm=Math.max(0,+$('#ct').value||0), df=+$('#cd2').value, md2=$('#cm').value;
      let pool=E.QS.filter(q=>ls.includes(q.lec)&&fs.includes(q.f)&&(!df||q.d===df)); if(!pool.length){toast('ما فيه أسئلة بهذي الشروط');break}
      const qs=E.shuffle(pool,'c'+Date.now()).slice(0,n).map(q=>q.key); newSess({qs,title:'اختبار مخصص ('+qs.length+')',mode:md2,dur:md2==='exam'&&tm?tm*60e3:0}); break }
    case 'paperShow': T.paper.show=true; draw(); break;
    /* games */
    case 'game': game(d.id); break;
    case 'gMatchCheck': { G.done=true; const q=G.q; q.items.forEach((ik,i)=>E.record(ik,G.map[i]===i,'match',0,false)); draw(); break }
    case 'gReveal': G.stage=Math.max(0,G.stage-1); draw(); break;
    case 'gWho': { const i=G.pool[G.i]; const ok=d.k===i.key; G.res=ok?'ok':'bad'; if(ok) G.score+=G.stage+1; E.record(i.key,ok,'whoami',0,false); draw(); break }
    case 'gWhoNext': G.i++; G.stage=3; G.res=null; draw(); break;
    case 'gBolt': { const q=G.qs[G.i]; const v=d.v==='true'?true:d.v==='false'?false:+d.v; const ok=E.isCorrect(q,v); if(ok)G.score++; G.last=[ok,q.f==='mcq'?q.o[0]:(q.a?'صح':'خطأ')]; E.record(q.item,ok,q.f,1,false); G.i++; draw(); break }
    case 'gTwin': { const x=G.s[G.i]; const ok=d.v===x[1]; if(ok)G.score++; G.last=[ok,x[1]==='a'?G.t.a:G.t.b]; G.i++; draw(); break }
    /* plan & settings */
    case 'mkPlan': { const ex=$('#ex').value, sl=$('#sl').value, wk=$('#wk').value; if(!ex){toast('حدد موعد الاختبار');break} const at=new Date(ex).getTime(); if(at<=Date.now()){toast('الموعد لازم يكون بعد الحين');break} S.exam={at}; S.plan={sl,wk,blocks:buildPlan(at,sl,wk)}; E.save(); $('#plan').innerHTML=planHTML(S.plan); drawCountdown(); break }
    case 'saveExam': { const v=$('#exd').value; if(!v){toast('اختر التاريخ');break} S.exam={at:new Date(v).getTime()}; E.save(); toast('حفظنا الموعد'); draw(); break }
    case 'clearExam': S.exam=null; E.save(); draw(); break;
    case 'mkBackup': { const c=E.backup(); $('#bk').value=c; try{navigator.clipboard.writeText(c).then(()=>toast('نسخنا الرمز. احفظه في مكان آمن'),()=>toast('حدد النص وانسخه يدويًا'))}catch(_){toast('حدد النص وانسخه يدويًا')} break }
    case 'restore': try{E.restore($('#rs').value);toast('رجعنا تقدمك');home('prog')}catch(_){toast('الرمز غير صحيح')} break;
    case 'reset': sheet(`<h2>متأكد؟</h2><p>بنمسح كل إجاباتك وبطاقاتك واختباراتك من هذا المتصفح. ما يمكن التراجع.</p><div class="row"><button class="btn pri" data-a="resetNow">امسح</button><button class="btn" data-a="close">إلغاء</button></div>`); break;
    case 'resetNow': E.reset(); closeSheet(); home('home'); break;
  }
});
document.addEventListener('input',e=>{ if(e.target.id==='fillin'){ T.ft=e.target.value; const c=$('#conf'); if(c&&S.sess&&S.sess.mode!=='exam'){ c.innerHTML=confRow(QMAP[S.sess.qs[S.sess.i]]) } } });
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select')) return;
  if(cur&&cur.name==='run'&&S.sess){ const btns=[...document.querySelectorAll('#ans .opt:not([disabled])')]; if(/^[1-6]$/.test(e.key)&&btns[+e.key-1]){btns[+e.key-1].click()} else if(e.key==='Enter'){const n=document.querySelector('[data-a=nextQ]')||document.querySelector('[data-a=submit]:not([disabled])');if(n)n.click()} }
  if(cur&&cur.name==='cards'){ if(e.key===' '){e.preventDefault();const f=document.querySelector('[data-a=flip]');if(f)f.click()} else if(/^[1-4]$/.test(e.key)){const r=document.querySelector(`[data-a=rate][data-r="${+e.key-1}"]`);if(r)r.click()} }
  if(e.key==='Escape') closeSheet();
});
BACK.addEventListener('click',back);
addEventListener('claude:export',ev=>{ try{ ev.detail.setRows && ev.detail.setRows('main', Object.values(ITEMS).map(i=>({'المحاضرة':E.lec(i.lec).n,'العنصر':E.cleanTerm(i.term||i.q),'النص':i.text||(i.list||[]).join('؛ '),'الصفحات':i.p.join('، ')}))) }catch(_){} });
home('home');
}
