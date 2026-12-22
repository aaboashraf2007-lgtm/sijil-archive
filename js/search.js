"use strict";
/* البحث عن ملف: بالاسم أو كود الطالب أو الرقم القومي، كل واحد لوحده
   ومن غير ما يرتبط بكلية أو دفعة معينة */
function searchFiles(query){
  const q = normalizeAr(query == null ? state.query : query).replace(/\s+/g,' ').trim();
  const qd = q.replace(/\D/g,'');                 /* أرقام بس، للرقم القومي */
  const qc = q.replace(/[\s-]/g,'');              /* كود الطالب من غير مسافات أو شرط */
  const words = q.split(' ').filter(Boolean);
  let list = state.files.map(f=>{
    let score = 9, matched = !q;
    if(q){
      const nameN = normalizeAr(f.name).replace(/\s+/g,' ');
      const nid = String(f.nid||'').replace(/\D/g,'');
      const code = normalizeAr(f.seat).replace(/[\s-]/g,'');
      if(qd && nid && nid===qd){ matched=true; score=0; }
      else if(qc && code && code!=='—' && code===qc){ matched=true; score=1; }
      else if(nameN.startsWith(q)){ matched=true; score=2; }
      else if(nameN.includes(q)){ matched=true; score=3; }
      else if(words.length>1 && words.every(w=>nameN.includes(w))){ matched=true; score=3; }
      else if(qd && nid && nid.includes(qd)){ matched=true; score=4; }
      else if(qc && code && code!=='—' && code.includes(qc)){ matched=true; score=4; }
      else if(locCode(f).toLowerCase().includes(q)){ matched=true; score=5; }
    }
    return {f, matched, score};
  }).filter(x=>x.matched);
  list.sort((a,b)=> a.score-b.score || a.f.name.localeCompare(b.f.name,'ar'));
  return list.map(x=>x.f);
}
function fileRowHtml(f){
  const fac = facultyById(f.faculty), st = statusOf(f);
  return '<button class="t-row" data-action="open-file" data-id="'+f.id+'">'
    + '<span class="t-student">'+studentPhoto(f,42)
    + '<span style="min-width:0"><span class="t-name" style="display:block">'+esc(f.name)+'</span>'
    + '<span class="t-sub">كود الطالب <span class="ltr">'+esc(f.seat)+'</span>'
    + (!f.closed && missingDocs(f).length ? ' • <span style="color:var(--red);font-weight:600">ورقه ناقص ('+missingDocs(f).length+')</span>' : '')
    + '</span></span></span>'
    + '<span class="t-cell t-meta"><b>'+esc(fac.name)+'</b><br>كلية '+esc(fac.parent)+' • '+YEAR_LABEL[f.year]+'</span>'
    + '<span class="t-loc"><span class="loc-chip">'+icon('pin','sm')+'دولاب '+f.cabinet+' • رف '+f.shelf+' • موضع '+f.pos+'</span></span>'
    + '<span class="t-status"><span class="badge st-'+st+'">'+STATUS_LABEL[st]+'</span></span>'
    + icon('chevL','row-chev') + '</button>';
}
function renderResults(){
  let list = searchFiles();
  const flt = state.filters;
  /* لو كاتب بحث، بندور في الكل: الاسم أو الكود أو الرقم القومي لوحده
     يكفي، والفلاتر بتشتغل بس وانت بتتصفح من غير بحث */
  if(!state.query.trim()) list = list.filter(f=>
    (flt.faculty==='all' || f.faculty===flt.faculty) &&
    (flt.year==='all' || String(f.year)===flt.year) &&
    (flt.status==='all' || statusOf(f)===flt.status ||
     (flt.status==='out' && statusOf(f)==='late') ||
     (flt.status==='missing' && !f.closed && missingDocs(f).length))); /* المتأخر محسوب من المسحوب */
  const hint = document.getElementById('searchHint');
  hint.className = 'search-hint' + (state.searchHint ? ' show' : '');
  hint.innerHTML = state.searchHint
    ? icon('clipboard') + '<span style="flex:1">' + esc(state.searchHint) + '</span>'
      + '<button class="icon-btn" data-action="clear-hint" aria-label="اقفل التنبيه">' + icon('x','sm') + '</button>'
    : '';
  document.getElementById('resultsMeta').innerHTML = state.query
    ? 'لقينا <b>'+list.length+'</b> ملف لـ«'+esc(state.query)+'»'
    : 'بنعرض <b>'+list.length+'</b> من <b>'+state.files.length+'</b> ملف';
  const box = document.getElementById('fileTable');
  if(!list.length){
    box.innerHTML = '<div class="empty"><h3>ملقيناش ملف بالبيانات دي</h3>'
      + '<p>اتأكد من الاسم أو الرقم، أو شيل الفلاتر وشوف الكل.</p>'
      + '<button class="btn btn-ghost" data-action="clear-filters" style="margin-top:14px">شيل الفلاتر وشوف الكل</button></div>';
    return;
  }
  const LIMIT = 15;
  const shown = state.showAllResults ? list : list.slice(0,LIMIT);
  box.innerHTML = '<div class="t-head"><span>الطالب</span><span>البرنامج والدفعة</span><span>مكان الملف</span><span>الحالة</span><span></span></div>'
    + shown.map(fileRowHtml).join('')
    + (list.length>LIMIT && !state.showAllResults
        ? '<div class="load-more"><button class="btn btn-ghost" data-action="show-all">شوف باقي النتائج ('+(list.length-LIMIT)+' ملف كمان)</button></div>'
        : '');
}
function renderGlobalResults(){
  const box = document.getElementById('gsResults');
  const q = state.query.trim();
  if(!q){ box.classList.remove('show'); box.innerHTML=''; return; }
  const list = searchFiles().slice(0,6);
  box.innerHTML = list.length
    ? list.map(f=>{
        const fac = facultyById(f.faculty), st = statusOf(f);
        return '<button class="gs-item" data-action="open-file" data-id="'+f.id+'">'
          + studentPhoto(f,38)
          + '<span class="gs-main"><span class="gs-name">'+esc(f.name)+'</span>'
          + '<span class="gs-sub" style="display:block">'+esc(fac.name)+' • '+locText(f)+'</span></span>'
          + '<span class="badge st-'+st+'">'+STATUS_LABEL[st]+'</span></button>';
      }).join('')
      + '<button class="gs-item" data-action="goto-search" style="justify-content:center;font-weight:600;color:var(--gold)">شوف كل النتائج</button>'
    : '<div class="gs-empty">ملقيناش ملف بالبيانات دي. جرّب الاسم أو كود الطالب أو الرقم القومي.</div>';
  box.classList.add('show');
}
function hideGlobalResults(){ document.getElementById('gsResults').classList.remove('show'); }
