"use strict";
/* أول صفحة */
function countUp(el, target){
  const start = performance.now(), dur = 600;
  const tick = now=>{
    const p = Math.min(1,(now-start)/dur);
    el.textContent = Math.round(target * (1-Math.pow(1-p,3)));
    if(p<1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function renderOverview(){
  const total = activeFiles().length;
  const inN = state.files.filter(f=>statusOf(f)==='in').length;
  const lateN = lateCount();
  const outN = state.files.filter(f=>statusOf(f)==='out' || statusOf(f)==='late').length; /* كل الملفات المسحوبة */
  document.getElementById('todayLine').textContent =
    'حالة ملفات الطلاب في الأرشيف اليوم — ' + fmtDate(new Date()) + '.';
  const cards = [
    {n:total, lbl:'كل ملفات الأرشيف', ic:'archive', bg:'var(--blue-bg)', fg:'var(--blue)', filter:'all'},
    {n:inN, lbl:'موجودة في مكانها على الرف', ic:'check', bg:'var(--green-bg)', fg:'var(--green)', filter:'in'},
    {n:outN, lbl:'مسحوبة دلوقتي، منها '+lateN+' متأخرة', ic:'out', bg:'var(--amber-bg)', fg:'var(--amber)', filter:'out'},
    {n:lateN, lbl:'متأخرة ولازم ترجع', ic:'alert', bg:'var(--red-bg)', fg:'var(--red)', filter:'late'}
  ];
  document.getElementById('kpiGrid').innerHTML = cards.map(c=>
    '<button class="kpi" data-action="stat-filter" data-filter="'+c.filter+'">'
    + '<span class="k-ic" style="background:'+c.bg+';color:'+c.fg+'">'+icon(c.ic)+'</span>'
    + '<span class="k-num" data-count="'+c.n+'">0</span>'
    + '<span class="k-lbl" style="display:block">'+c.lbl+'</span></button>').join('');
  document.querySelectorAll('.k-num').forEach(el=> countUp(el, +el.dataset.count));

  const late = state.files.filter(f=>statusOf(f)==='late').sort((a,b)=>a.dueAt-b.dueAt);
  document.getElementById('overdueCard').innerHTML =
    '<div class="card-head"><div><h3>'+icon('alert')+'ملفات متأخرة محتاجة متابعة</h3>'
    + '<p class="card-sub">دي ملفات اتسحبت وميعاد رجوعها عدى. اضغط أي ملف عشان تشوف مع مين.</p></div></div>'
    + (late.length ? late.slice(0,5).map(f=>{
        const fac = facultyById(f.faculty);
        const days = Math.max(1, Math.round((Date.now()-f.dueAt.getTime())/DAY));
        return '<button class="mini-row" data-action="open-file" data-id="'+f.id+'">'
          + studentPhoto(f,40)
          + '<span class="mr-main"><span class="mr-name">'+esc(f.name)+'</span>'
          + '<span class="mr-sub" style="display:block">مع '+esc(f.holder)+' • مكانها '+locText(f)+'</span></span>'
          + '<span class="badge st-late">متأخر '+days+' يوم</span></button>';
      }).join('')
      + (late.length>5 ? '<button class="btn btn-ghost btn-sm" data-action="stat-filter" data-filter="late" style="margin-top:12px">شوف كل المتأخرين ('+late.length+')</button>' : '')
      : '<p class="empty-note">مفيش ملفات متأخرة دلوقتي. كل المسحوب لسه في ميعاده.</p>');

  document.getElementById('capacityCard').innerHTML =
    '<div class="card-head"><div><h3>'+icon('gauge')+'الدواليب مليانة قد إيه؟</h3>'
    + '<p class="card-sub">اضغط أي دولاب عشان تشوف رفوفه في الأوضة.</p></div></div>'
    + '<div class="heat-grid">'
    + CABINET_LIST.map(c=>{
        const pct = cabinetFill(c);
        return '<button class="heat-cell" data-action="goto-cabinet" data-cab="'+c+'">'
          + '<span class="hc-name">دولاب '+c+'</span>'
          + '<span class="hc-fac" style="display:block">'+esc(CABINETS[c])+'</span>'
          + '<span class="heat-bar" style="display:block"><i style="width:'+pct+'%;background:'+heatColor(pct)+'"></i></span>'
          + '<span class="hc-pct" style="display:block">'+cabinetFiles(c).length+' ملف • '+pct+'٪ مليان</span></button>';
      }).join('')
    + '</div>';

  renderTodayWork(lateN);
  const feed = [];
  state.files.forEach(f=> f.history.forEach(h=> feed.push({f,h})));
  feed.sort((a,b)=> b.h.at - a.h.at);
  const feedMeta = {deposit:['archive','var(--blue-bg)','var(--blue)','اتحط ملف'], withdraw:['out','var(--amber-bg)','var(--amber)','اتسحب ملف'], return:['back','var(--green-bg)','var(--green)','رجع ملف'], transfer:['swap','var(--blue-bg)','var(--blue)','اتنقل ملف'], close:['archive','var(--surface-2)','var(--ink-2)','اتقفل ملف']};
  document.getElementById('feedCard').innerHTML =
    '<div class="card-head"><div><h3>'+icon('history')+'آخر اللي حصل في الأرشيف</h3></div>'
    + '<button class="btn btn-ghost btn-sm" data-action="nav" data-view="log">السجل كله</button></div>'
    + feed.slice(0,5).map(({f,h})=>{
        const m = feedMeta[h.type];
        return '<button class="mini-row" data-action="open-file" data-id="'+f.id+'">'
          + studentPhoto(f,40)
          + '<span class="mr-main"><span class="mr-name">'+m[3]+' '+esc(f.name)+'</span>'
          + '<span class="mr-sub" style="display:block">'+esc(h.by)+' • '+relDays(h.at)+' • '+locText(f)+'</span></span></button>';
      }).join('');
}

/* شغل النهاردة: بيتبني من حالة الملفات واليوم، مش كروت ثابتة */
function renderTodayWork(lateN){
  const now = new Date();
  const dayNames = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const dow = now.getDay();
  const sameDay = (a,b)=> a && a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
  const dueToday = state.files.filter(f=> statusOf(f)==='out' && sameDay(f.dueAt, now));
  const missing = filesWithMissing();
  const outFiles = state.files.filter(f=> statusOf(f)==='out' && !sameDay(f.dueAt, now));
  const movesToday = (typeof todayMoves==='function') ? todayMoves().length : 0;
  /* دفعات لسه فاضية ومستنية ملفاتها */
  const emptyCohorts = [];
  FACULTIES.forEach(f=>{
    (f.cohorts || COHORTS).forEach(c=>{
      if(!state.files.some(x=> x.faculty===f.id && String(x.year)===String(c) && !x.closed))
        emptyCohorts.push(deptName(f)+' — دفعة '+c);
    });
  });
  const nearFull = CABINET_LIST.filter(c=> cabinetFill(c) >= 70)
    .map(c=> ({cab:c, pct:cabinetFill(c), n:cabinetFiles(c).length}))
    .sort((a,b)=> b.pct-a.pct);
  /* تركيز اليوم حسب يوم الأسبوع */
  const focus = {
    0:'أول الأسبوع: راجع المتأخرات والورق الناقص قبل ما الشغل يتراكم.',
    1:'يوم شغل عادي: خلّص اللي مستنيك الأول، وبعدين استلم الجديد.',
    2:'يوم شغل عادي: خلّص اللي مستنيك الأول، وبعدين استلم الجديد.',
    3:'قرّبنا لآخر الأسبوع: تابع اللي معاده يرجع بكرة والخميس.',
    4:'آخر الأسبوع: رجّع المسحوب، اجرد دولاب، واعمل تقرير الأسبوع قبل الإجازة.',
    5:'إجازة نهاية الأسبوع: لو دخلت، بص على المتأخرات بس وسيب الباقي للأحد.',
    6:'إجازة نهاية الأسبوع: لو دخلت، بص على المتأخرات بس وسيب الباقي للأحد.'
  }[dow];
  /* اللي مستنيك، بالأولوية */
  const pending = [];
  if(lateN) pending.push({task:'late', ic:'alert', tone:'red', n:lateN,
    t:lateN+' ملف متأخر ولازم يرجع', s:'عدّى ميعاد رجوعهم. اضغط عشان تعرف كل ملف مع مين.'});
  if(dueToday.length) pending.push({task:'receive', ic:'clock', tone:'amber', n:dueToday.length,
    t:dueToday.length+' ملف معاد رجوعه النهاردة', s:'استلمهم ورجّعهم مكانهم على الرف قبل آخر اليوم.'});
  if(missing.length) pending.push({task:'missing', ic:'clipboard', tone:'amber', n:missing.length,
    t:missing.length+' ملف ورقه ناقص', s:'كمّل ورقهم من الطلاب وعلّم على اللي استلمته.'});
  if(outFiles.length) pending.push({task:'receive', ic:'out', tone:'blue', n:outFiles.length,
    t:outFiles.length+' ملف مسحوب دلوقتي', s:'لسه في ميعادهم، بس خلي عينك عليهم.'});
  nearFull.forEach(x=> pending.push({task:'inventory', ic:'gauge', tone:'red', n:x.pct+'٪',
    t:'دولاب '+x.cab+' ('+CABINETS[x.cab]+') مليان '+x.pct+'٪',
    s:x.n+' ملف. فكّر تنقل أو توسّع قبل ما يمتلئ على الآخر.'}));
  if(emptyCohorts.length) pending.push({task:'intake', ic:'archive', tone:'blue', n:emptyCohorts.length,
    t:emptyCohorts.length+' دفعة لسه مفيهاش ملفات',
    s:emptyCohorts.slice(0,4).join(' • ') + (emptyCohorts.length>4 ? ' • وغيرهم' : '') + '. أول ما توصل ملفاتهم استلمها من هنا.'});
  if(dow===4) pending.push({task:'report', ic:'report', tone:'blue', n:'الخميس',
    t:'تقرير آخر الأسبوع', s:'لخّص حركات الأسبوع والمتأخرات قبل الإجازة.'});
  if(dow===4) pending.push({task:'inventory', ic:'room', tone:'blue', n:'جرد',
    t:'جرد سريع قبل الإجازة', s:'عدّ دولاب واحد على الأقل وقارنه بالمسجل.'});
  const quick = [
    {task:'find', ic:'search', t:'بحث — فين مكانه؟'},
    {task:'intake', ic:'plus', t:'استلام ملف جديد'},
    {task:'handout', ic:'out', t:'تسليم لموظف'},
    {task:'receive', ic:'back', t:'استلام راجع'},
    {task:'report', ic:'report', t:'تقرير اليوم'}
  ];
  const more = [
    {task:'transfer', t:'نقل ملف'}, {task:'inventory', t:'جرد دولاب'},
    {task:'graduate', t:'خريج / سحب نهائي'}, {task:'label', t:'ملصق QR'},
    {task:'faculties', t:'الكليات والأقسام'}
  ];
  document.getElementById('todayWork').innerHTML =
    '<div class="tasks-head"><h3>شغل النهاردة — '+dayNames[dow]+' '+fmtDate(now)+'</h3>'
    + '<p>'+focus+'</p>'
    + '<p class="today-moves">حركات النهاردة لحد دلوقتي: <b>'+movesToday+'</b>'
    + (movesToday ? '' : ' — لسه مفيش حركة اتسجلت النهاردة.')+'</p></div>'
    + (pending.length
      ? '<div class="pending-list">' + pending.map(x=>
          '<button class="pending tone-'+x.tone+'" data-action="task" data-task="'+x.task+'">'
          + '<span class="qa-ic">'+icon(x.ic)+'</span>'
          + '<span class="p-main"><b>'+esc(x.t)+'</b><span>'+esc(x.s)+'</span></span>'
          + '<span class="p-num">'+x.n+'</span></button>').join('') + '</div>'
      : '<p class="today-clear">'+icon('check')+' مفيش شغل مستنيك النهاردة. كل الملفات في مكانها وورقها كامل.</p>')
    + '<div class="quick-actions quick-small">' + quick.map(x=>
        '<button class="qa qa-small" data-action="task" data-task="'+x.task+'">'
        + '<span class="qa-ic">'+icon(x.ic)+'</span><b>'+x.t+'</b></button>').join('') + '</div>'
    + '<div class="more-actions">' + more.map(x=>
        '<button data-action="task" data-task="'+x.task+'">'+x.t+'</button>').join('') + '</div>';
}
