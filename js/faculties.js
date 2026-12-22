"use strict";
/* صفحة الكليات والبرامج: كلية > برنامج > دفعة > طلبة */
function facultyFiles(id){ return state.files.filter(f=>f.faculty===id && !f.closed); }
function statsOf(list){
  return {
    total:list.length,
    inN:list.filter(f=>statusOf(f)==='in').length,
    outN:list.filter(f=>statusOf(f)==='out' || statusOf(f)==='late').length,
    lateN:list.filter(f=>statusOf(f)==='late').length
  };
}
function facultyStats(id){ return statsOf(facultyFiles(id)); }
function groupPrograms(gid){ return FACULTIES.filter(f=>f.group===gid); }
function groupStats(gid){
  return statsOf(state.files.filter(f=>!f.closed
    && groupPrograms(gid).some(p=>p.id===f.faculty)));
}
function statsBadges(s){
  return '<span class="fac-stats">'
    + '<span class="badge st-in">'+s.inN+' على الرف</span>'
    + '<span class="badge st-out">'+s.outN+' مسحوب</span>'
    + (s.lateN ? '<span class="badge st-late">'+s.lateN+' متأخر</span>' : '')
    + '</span>';
}
function cardHtml(action, data, color, name, sub, total, totalLbl, s){
  return '<button class="fac-card" data-action="'+action+'" '+data
    + ' aria-label="'+esc(name)+'">'
    + '<span class="fac-top"><span class="fac-ic" style="background:'+color+'">'+icon('cap','lg')+'</span>'
    + '<span><span class="fac-name" style="display:block">'+esc(name)+'</span>'
    + '<span class="fac-parent" style="display:block">'+esc(sub)+'</span></span></span>'
    + '<span class="fac-total"><b>'+total+'</b><span>'+totalLbl+'</span></span>'
    + statsBadges(s) + '</button>';
}
/* شريط الطريق: كلية > برنامج > دفعة */
function crumbsHtml(group, fac, cohort){
  let h = '<nav class="crumbs" aria-label="مكانك في الكليات">'
    + '<button data-action="fac-back" data-level="faculties">الكليات</button>';
  if(group) h += '<span>›</span><button data-action="fac-back" data-level="programs">كلية '+esc(group.name)+'</button>';
  if(fac) h += '<span>›</span><button data-action="fac-back" data-level="cohorts">'+esc(fac.name)+'</button>';
  if(cohort) h += '<span>›</span><b>'+esc(YEAR_LABEL[cohort] || ('دفعة '+cohort))+'</b>';
  return h + '</nav>';
}
function backBtn(level, label){
  return '<button class="btn btn-ghost btn-sm" data-action="fac-back" data-level="'+level+'">'
    + icon('back') + label + '</button>';
}

function renderFaculties(){
  const grid = document.getElementById('facGrid');
  const detail = document.getElementById('facDetail');
  const group = FACULTY_GROUPS.find(g=>g.id===state.selectedGroup);
  const fac = FACULTIES.find(f=>f.id===state.selectedFaculty);

  /* ١- الكليات جنب بعض */
  if(!group){
    grid.className = 'fac-grid';
    grid.innerHTML = FACULTY_GROUPS.map(g=>{
      const progs = groupPrograms(g.id), s = groupStats(g.id);
      return cardHtml('open-group', 'data-group="'+g.id+'"', g.color,
        'كلية '+g.name,
        progs.length===1 ? 'برنامج واحد' : progs.length+' برامج',
        s.total, 'ملف في الأرشيف', s);
    }).join('');
    detail.innerHTML = crumbsHtml(null)
      + '<p class="empty-note" style="text-align:center;padding:18px 0">'
      + 'اضغط أي كلية عشان تشوف برامجها.</p>';
    return;
  }

  /* ٢- برامج الكلية جنب بعض */
  if(!fac){
    grid.className = 'fac-grid fac-grid-prog';
    grid.innerHTML = groupPrograms(group.id).map(p=>{
      const s = facultyStats(p.id);
      return cardHtml('open-faculty', 'data-fac="'+p.id+'"', p.color,
        p.name, 'دولاب '+p.cabinets[0]+' في أوضة الشؤون',
        s.total, 'ملف في الأرشيف', s);
    }).join('');
    detail.innerHTML = crumbsHtml(group)
      + '<div class="fac-nav">' + backBtn('faculties','رجوع للكليات') + '</div>'
      + '<p class="empty-note" style="text-align:center;padding:18px 0">'
      + 'اضغط أي برنامج عشان تشوف دفعاته.</p>';
    return;
  }

  /* دفعات البرنامج: دفعاته هو، أو 2025 و2026 للبرامج القديمة */
  const years = (fac.cohorts || COHORTS).slice();
  facultyFiles(fac.id).forEach(f=>{
    if(!years.includes(String(f.year))) years.push(String(f.year));
  });

  /* ٣- دفعات البرنامج */
  if(!state.selectedCohort){
    grid.className = 'fac-grid fac-grid-prog';
    grid.innerHTML = years.map(y=>{
      const list = facultyFiles(fac.id).filter(f=>String(f.year)===y);
      const s = statsOf(list);
      const lbl = YEAR_LABEL[y] || ('دفعة '+y);
      return cardHtml('open-cohort', 'data-cohort="'+esc(y)+'"', fac.color,
        lbl, list.length ? fac.name : 'لسه مفيش ملفات — قريبًا',
        s.total, 'ملف في الأرشيف', s);
    }).join('');
    detail.innerHTML = crumbsHtml(group, fac)
      + '<div class="fac-nav">' + backBtn('programs','رجوع لبرامج الكلية')
      + '<span class="fac-nav-actions">'
      + '<button class="btn btn-gold btn-sm" data-action="faculty-room" data-fac="'+fac.id+'">'+icon('route')+'ورّيني أماكنها في الأوضة</button>'
      + '<button class="btn btn-ghost btn-sm" data-action="faculty-search" data-fac="'+fac.id+'">'+icon('search')+'دور جواها</button>'
      + '</span></div>'
      + '<p class="empty-note" style="text-align:center;padding:18px 0">'
      + 'اضغط أي دفعة عشان تشوف طلبتها.</p>';
    return;
  }

  /* ٤- طلبة الدفعة */
  const cohort = String(state.selectedCohort);
  const list = facultyFiles(fac.id).filter(f=>String(f.year)===cohort)
    .slice().sort((a,b)=> a.name.localeCompare(b.name,'ar'));
  const s = statsOf(list);
  const lbl = YEAR_LABEL[cohort] || ('دفعة '+cohort);
  grid.className = 'fac-grid';
  grid.innerHTML = '';
  detail.innerHTML = crumbsHtml(group, fac, cohort)
    + '<div class="fac-nav">' + backBtn('cohorts','رجوع للدفعات')
    + '<span class="fac-nav-actions">'
    + '<button class="btn btn-gold btn-sm" data-action="faculty-room" data-fac="'+fac.id+'">'+icon('route')+'ورّيني أماكنها في الأوضة</button>'
    + '<button class="btn btn-ghost btn-sm" data-action="faculty-search" data-fac="'+fac.id+'">'+icon('search')+'دور جواها</button>'
    + '</span></div>'
    + '<div class="view-head" style="margin-bottom:14px"><div>'
    + '<h2 style="font-size:20px">'+esc(lbl)+' — '+esc(fac.name)+'</h2>'
    + '<p class="vh-sub">'+s.total+' ملف: '+s.inN+' على الرف، '+s.outN+' مسحوب'
    + (s.lateN ? '، و'+s.lateN+' متأخر لازم يرجع' : '') + '. اضغط أي ملف عشان تفتح بطاقته.</p></div></div>'
    + '<div class="table-card">'
    + '<div class="t-head"><span>الطالب</span><span>البرنامج والدفعة</span><span>مكان الملف</span><span>الحالة</span><span></span></div>'
    + (list.length ? list.map(fileRowHtml).join('')
      : '<div class="empty" style="padding:28px">لسه مفيش ملفات مسجلة في الدفعة دي. '
        + 'أول ما تتسجل هتظهر هنا، أو ضيف ملف جديد من «ضيف ملف جديد».</div>')
    + '</div>';
}
