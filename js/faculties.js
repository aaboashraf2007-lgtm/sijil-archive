"use strict";
/* صفحة الكليات والبرامج */
function facultyFiles(id){ return state.files.filter(f=>f.faculty===id && !f.closed); }
function facultyStats(id){
  const list = facultyFiles(id);
  return {
    total:list.length,
    inN:list.filter(f=>statusOf(f)==='in').length,
    outN:list.filter(f=>statusOf(f)==='out' || statusOf(f)==='late').length,
    lateN:list.filter(f=>statusOf(f)==='late').length
  };
}
function renderFaculties(){
  let lastParent = '';
  document.getElementById('facGrid').innerHTML = FACULTIES.map(fac=>{
    const head = fac.parent !== lastParent
      ? '<h3 class="fac-parent">كلية '+esc(fac.parent)+'</h3>' : '';
    lastParent = fac.parent;
    const s = facultyStats(fac.id);
    const cabsTxt = fac.cabinets.length>1
      ? 'دواليب '+fac.cabinets.join(' و')
      : 'دولاب '+fac.cabinets[0];
    return head + '<button class="fac-card'+(state.selectedFaculty===fac.id?' selected':'')+'" '
      + 'data-action="open-faculty" data-fac="'+fac.id+'" aria-label="برنامج '+esc(fac.name)+'">'
      + '<span class="fac-top"><span class="fac-ic" style="background:'+fac.color+'">'+icon('cap','lg')+'</span>'
      + '<span><span class="fac-name" style="display:block">'+esc(fac.name)+'</span>'
      + '<span class="fac-cabs">'+cabsTxt+' في أوضة الشؤون</span></span></span>'
      + '<span class="fac-total"><b>'+s.total+'</b><span>ملف في الأرشيف</span></span>'
      + '<span class="fac-stats">'
      + '<span class="badge st-in">'+s.inN+' على الرف</span>'
      + '<span class="badge st-out">'+s.outN+' مسحوب</span>'
      + (s.lateN ? '<span class="badge st-late">'+s.lateN+' متأخر</span>' : '')
      + '</span></button>';
  }).join('');

  const detail = document.getElementById('facDetail');
  const fac = FACULTIES.find(f=>f.id===state.selectedFaculty);
  if(!fac){
    detail.innerHTML = '<p class="empty-note" style="text-align:center;padding:18px 0">'
      + 'اضغط أي برنامج من فوق عشان تشوف ملفاته هنا.</p>';
    return;
  }
  const s = facultyStats(fac.id);
  const list = facultyFiles(fac.id).slice()
    .sort((a,b)=> String(a.year).localeCompare(String(b.year)) || a.name.localeCompare(b.name,'ar'));
  detail.innerHTML =
    '<div class="view-head" style="margin-bottom:14px"><div>'
    + '<h2 style="font-size:20px">ملفات '+esc(fac.name)+' — كلية '+esc(fac.parent)+'</h2>'
    + '<p class="vh-sub">'+s.total+' ملف: '+s.inN+' على الرف، '+s.outN+' مسحوب'
    + (s.lateN ? '، و'+s.lateN+' متأخر لازم يرجع' : '') + '. اضغط أي ملف عشان تفتح بطاقته.</p></div>'
    + '<div class="vh-actions">'
    + '<button class="btn btn-gold" data-action="faculty-room" data-fac="'+fac.id+'">'+icon('route')+'ورّيني أماكنها في الأوضة</button>'
    + '<button class="btn btn-ghost" data-action="faculty-search" data-fac="'+fac.id+'">'+icon('search')+'دور جواها</button>'
    + '</div></div>'
    + '<div class="table-card">'
    + '<div class="t-head"><span>الطالب</span><span>البرنامج والدفعة</span><span>مكان الملف</span><span>الحالة</span><span></span></div>'
    + (list.length ? list.map(fileRowHtml).join('')
      : '<div class="empty" style="padding:28px">لسه مفيش ملفات مسجلة في البرنامج ده.</div>')
    + '</div>';
}
