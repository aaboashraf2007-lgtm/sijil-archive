"use strict";
/* تقرير آخر اليوم */
function todayMoves(){
  const start = new Date(); start.setHours(0,0,0,0);
  const list = [];
  state.files.forEach(f=> f.history.forEach(h=>{ if(h.at >= start) list.push({f,h}); }));
  return list.sort((a,b)=> b.h.at - a.h.at);
}
function reportData(){
  const moves = todayMoves();
  const byType = t => moves.filter(x=>x.h.type===t).length;
  return {
    total: activeFiles().length,
    inN: state.files.filter(f=>statusOf(f)==='in').length,
    outN: state.files.filter(f=>statusOf(f)==='out').length,
    lateN: lateCount(),
    missingN: filesWithMissing().length,
    closedN: state.files.filter(f=>f.closed).length,
    moves: moves.length,
    deposited: byType('deposit'), withdrawn: byType('withdraw'),
    returned: byType('return'), transferred: byType('transfer'), closedToday: byType('close')
  };
}
function openReport(){
  const r = reportData();
  document.getElementById('rpSub').textContent = 'حالة الأرشيف في نهاية يوم ' + fmtDate(new Date()) + '.';
  const rows = [
    ['كل ملفات الأرشيف', r.total],
    ['موجودة في مكانها على الرف', r.inN],
    ['مسحوبة ولسه في ميعادها', r.outN],
    ['متأخرة ولازم ترجع', r.lateN],
    ['ورقها ناقص ومحتاج استكمال', r.missingN],
    ['حركات النهاردة كلها', r.moves],
    ['ملفات جديدة اتستلمت النهاردة', r.deposited],
    ['ملفات اتسلمت لموظفين النهاردة', r.withdrawn],
    ['ملفات رجعت النهاردة', r.returned],
    ['ملفات اتنقلت لمكان تاني النهاردة', r.transferred],
    ['ملفات اتقفلت النهاردة', r.closedToday]
  ];
  document.getElementById('reportBody').innerHTML = '<div class="report-rows">'
    + rows.map(x=>'<div class="report-row"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')
    + '</div>'
    + (r.lateN ? '<p class="docs-note" style="color:var(--red)">خلي بالك: فيه '+r.lateN+' ملف متأخر، تابعهم بكرة أول حاجة.</p>' : '')
    + (r.missingN ? '<p class="docs-note" style="color:var(--amber)">وفيه '+r.missingN+' ملف ورقه ناقص، كمّل ورقهم من الطلاب.</p>' : '');
  openModal('reportModal');
}
function reportText(){
  const r = reportData();
  return 'تقرير أرشيف شؤون الطلاب — ' + fmtDate(new Date()) + '\n'
    + 'كل الملفات: ' + r.total + ' | موجود على الرف: ' + r.inN
    + ' | مسحوبة: ' + r.outN + ' | متأخرة: ' + r.lateN
    + ' | ورقها ناقص: ' + r.missingN + '\n'
    + 'حركات النهاردة: ' + r.moves + ' (جديد ' + r.deposited
    + '، تسليم ' + r.withdrawn + '، إرجاع ' + r.returned
    + '، نقل ' + r.transferred + '، إغلاق ' + r.closedToday + ')';
}
