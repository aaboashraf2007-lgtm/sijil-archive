"use strict";
/* دوال صغيرة بنستخدمها كتير */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd = mulberry32(20261218);
function pick(arr){ return arr[Math.floor(rnd()*arr.length)]; }
function shuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function pad(n){ return String(n).padStart(2,'0'); }
const DAY = 86400000;
function daysAgo(n){ return new Date(Date.now() - n*DAY); }
function fmtDate(d){
  try{ return new Intl.DateTimeFormat('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'}).format(d); }
  catch(e){ return d.toLocaleDateString(); }
}
function relDays(d){
  const diff = Math.round((Date.now() - d.getTime())/DAY);
  if(diff<=0) return 'اليوم';
  if(diff===1) return 'منذ يوم';
  if(diff===2) return 'منذ يومين';
  if(diff<=10) return 'منذ '+diff+' أيام';
  return 'منذ '+diff+' يومًا';
}
/* بنظبط الحروف عشان البحث يلاقي الاسم حتى لو مكتوب بشكل تاني */
function normalizeAr(s){
  return String(s||'')
    .replace(/[ً-ٰٟ]/g,'')
    .replace(/[إأآا]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ـ/g,'')
    .replace(/[٠-٩]/g, d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .trim().toLowerCase();
}
function facultyById(id){ return FACULTIES.find(f=>f.id===id) || FACULTIES[0]; }
function locCode(f){ return 'SH-'+pad(f.cabinet)+'-'+f.shelf+'-'+pad(f.pos); }
function locText(f){ return 'دولاب '+f.cabinet+'، رف '+f.shelf+'، موضع '+f.pos; }
function statusOf(f){
  if(f.closed) return 'closed';
  if(f.status!=='out') return 'in';
  return (f.dueAt && f.dueAt.getTime() < Date.now()-DAY/2) ? 'late' : 'out';
}
function initials(name){ const p=name.trim().split(/\s+/); return (p[0][0]||'')+(p[1]?p[1][0]:''); }
function heatColor(pct){ return pct>=70 ? '#D92D20' : pct>=45 ? '#F79009' : '#12B76A'; }
function heatClass(pct){ return pct>=70 ? 'heat-high' : pct>=45 ? 'heat-mid' : 'heat-low'; }
