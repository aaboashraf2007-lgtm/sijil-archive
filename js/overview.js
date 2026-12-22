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
          + '<span class="avatar" style="background:'+fac.color+';width:38px;height:38px;font-size:14px">'+esc(initials(f.name))+'</span>'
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
    + [1,2,3,4,5,6,7,8].map(c=>{
        const pct = cabinetFill(c);
        return '<button class="heat-cell" data-action="goto-cabinet" data-cab="'+c+'">'
          + '<span class="hc-name">دولاب '+c+'</span>'
          + '<span class="hc-fac" style="display:block">'+esc(CABINETS[c])+'</span>'
          + '<span class="heat-bar" style="display:block"><i style="width:'+pct+'%;background:'+heatColor(pct)+'"></i></span>'
          + '<span class="hc-pct" style="display:block">'+cabinetFiles(c).length+' ملف • '+pct+'٪ مليان</span></button>';
      }).join('')
    + '</div>';

  const missingN = filesWithMissing().length;
  const tasks = [
    {task:'intake', ic:'plus', t:'استلم ملف طالب جديد', s:'راجع ورقه، وهنقترح مكانه وملصق QR.'},
    {task:'find', ic:'search', t:'فين مكانه؟', s:'دور على ملف بالاسم أو الرقم القومي، وهنقولك مكانه بالظبط.'},
    {task:'handout', ic:'out', t:'سلّم ملف لموظف', s:'سجّل مين خده وميعاد رجوعه.'},
    {task:'receive', ic:'back', t:'استلم ملف راجع', s:'رجّعه مكانه على الرف واقفل السحب.'},
    {task:'late', ic:'alert', t:'تابع المتأخرات', s:lateN ? lateN+' ملف متأخر ولازم يرجع.' : 'مفيش متأخرات دلوقتي.'},
    {task:'missing', ic:'clipboard', t:'راجع الورق الناقص', s:missingN ? missingN+' ملف ورقه مش كامل.' : 'كل الملفات ورقها كامل.'},
    {task:'transfer', ic:'swap', t:'انقل ملف لمكان تاني', s:'غيّر الدولاب أو الرف وسجّل النقل.'},
    {task:'inventory', ic:'room', t:'اجرد دولاب أو رف', s:'عدّ اللي موجود وقارنه بالمسجل.'},
    {task:'graduate', ic:'cap', t:'ملف خريج أو سحب نهائي', s:'انقله لدواليب الخريجين أو اقفله.'},
    {task:'label', ic:'qr', t:'اطبع ملصق QR', s:'ملصق يتلزق على الملف الورقي.'},
    {task:'faculties', ic:'archive', t:'شوف الكليات', s:'ملفات كل كلية ودواليبها.'},
    {task:'report', ic:'report', t:'تقرير آخر اليوم', s:'ملخص اليوم جاهز للنسخ أو التنزيل Excel.'}
  ];
  document.getElementById('quickActions').innerHTML = tasks.map(x=>
    '<button class="qa" data-action="task" data-task="'+x.task+'"><span class="qa-ic">'+icon(x.ic,'lg')+'</span>'
    + '<span><b>'+x.t+'</b><span>'+x.s+'</span></span></button>').join('');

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
          + '<span class="feed-ic" style="background:'+m[1]+';color:'+m[2]+'">'+icon(m[0],'sm')+'</span>'
          + '<span class="mr-main"><span class="mr-name">'+m[3]+' '+esc(f.name)+'</span>'
          + '<span class="mr-sub" style="display:block">'+esc(h.by)+' • '+relDays(h.at)+' • '+locText(f)+'</span></span></button>';
      }).join('');
}
