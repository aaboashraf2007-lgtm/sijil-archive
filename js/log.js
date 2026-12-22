"use strict";
/* سجل الحركات */
function renderLog(){
  const all = [];
  state.files.forEach(f=> f.history.forEach(h=> all.push({f,h})));
  all.sort((a,b)=> b.h.at - a.h.at);
  const list = state.logType==='all' ? all : all.filter(x=>x.h.type===state.logType);
  document.getElementById('logMeta').innerHTML = 'بنعرض <b>'+Math.min(list.length,40)+'</b> من <b>'+list.length+'</b> حركة';
  const meta = {deposit:['archive','var(--blue-bg)','var(--blue)','اتحط في الأرشيف'],
                withdraw:['out','var(--amber-bg)','var(--amber)','اتسحب'],
                return:['back','var(--green-bg)','var(--green)','رجع مكانه'],
                transfer:['swap','var(--blue-bg)','var(--blue)','اتنقل'],
                close:['archive','var(--surface-2)','var(--ink-2)','اتقفل']};
  document.getElementById('logTable').innerHTML = list.length
    ? '<div class="t-head"><span>الطالب</span><span>اللي حصل</span><span>مكان الملف</span><span>إمتى</span><span></span></div>'
      + list.slice(0,40).map(({f,h})=>{
          const fac = facultyById(f.faculty), m = meta[h.type];
          return '<button class="t-row" data-action="open-file" data-id="'+f.id+'">'
            + '<span class="t-student"><span class="feed-ic" style="background:'+m[1]+';color:'+m[2]+'">'+icon(m[0],'sm')+'</span>'
            + '<span style="min-width:0"><span class="t-name" style="display:block">'+esc(f.name)+'</span>'
            + '<span class="t-sub">'+esc(fac.name)+' • '+YEAR_LABEL[f.year]+'</span></span></span>'
            + '<span class="t-cell t-meta"><b>'+m[3]+'</b><br>'+esc(h.by)+(h.note?' • '+esc(h.note):'')+'</span>'
            + '<span class="t-loc"><span class="loc-chip">'+icon('pin','sm')+'دولاب '+f.cabinet+' • رف '+f.shelf+'</span></span>'
            + '<span class="t-cell t-status">'+relDays(h.at)+'<br><span style="font-size:12px">'+fmtDate(h.at)+'</span></span>'
            + icon('chevL','row-chev') + '</button>';
        }).join('')
    : '<div class="empty"><h3>مفيش حركات من النوع ده</h3><p>جرّب تختار نوع تاني من فوق.</p></div>';
}
