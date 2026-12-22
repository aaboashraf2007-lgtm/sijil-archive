"use strict";
/* بطاقة الملف */
function openFile(id){
  const f = fileById(id); if(!f) return;
  state.openId = id;
  hideGlobalResults();
  const fac = facultyById(f.faculty), st = statusOf(f);
  const crumbs = ['أوضة الشؤون','دولاب '+f.cabinet,'رف '+f.shelf]
    .map(c=>'<span class="crumb">'+c+'</span>').join('<span class="crumb-sep">'+icon('chevL','sm')+'</span>')
    + '<span class="crumb-sep">'+icon('chevL','sm')+'</span><span class="crumb big">موضع '+f.pos+'</span>';
  let holderHtml = '';
  if(f.closed){
    holderHtml = '<div class="holder-panel out">'+icon('archive','lg')
      + '<div>الملف ده <b>مقفل</b> ('+esc(f.closeReason||'سحب نهائي')+') ومش موجود على الرف. '
      + 'لو احتجته تاني، افتحه من زرار «افتح الملف تاني» تحت.</div></div>';
  } else if(st!=='in'){
    const overdueDays = Math.max(0, Math.round((Date.now()-f.dueAt.getTime())/DAY));
    holderHtml = '<div class="holder-panel '+st+'">'+icon(st==='late'?'alert':'clock','lg')
      + '<div>الملف ده مسحوب دلوقتي مع <b>'+esc(f.holder)+'</b> من '+fmtDate(f.withdrawnAt)+' ('+relDays(f.withdrawnAt)+')'
      + '<br>سبب السحب: '+esc(f.reason||'—')
      + '<br>'+(st==='late'
          ? '<b>وكان المفروض يرجع '+fmtDate(f.dueAt)+' — متأخر '+overdueDays+' يوم</b>'
          : 'المفروض يرجع '+fmtDate(f.dueAt))
      + '</div></div>';
  }
  const tlIcon = {deposit:['archive','var(--blue-bg)','var(--blue)'], withdraw:['out','var(--amber-bg)','var(--amber)'], return:['back','var(--green-bg)','var(--green)'], transfer:['swap','var(--blue-bg)','var(--blue)'], close:['archive','var(--surface-2)','var(--ink-2)']};
  const tlTitle = {deposit:'الملف اتحط في الأرشيف', withdraw:'الملف اتسحب', return:'الملف رجع مكانه', transfer:'الملف اتنقل', close:'الملف اتقفل'};
  const timeline = f.history.map(h=>{
    const m = tlIcon[h.type];
    return '<div class="tl-item"><span class="tl-dot" style="background:'+m[1]+';color:'+m[2]+'">'+icon(m[0],'sm')+'</span>'
      + '<div class="tl-body"><div class="tl-title">'+tlTitle[h.type]+' — '+esc(h.by)+'</div>'
      + '<div class="tl-sub">'+fmtDate(h.at)+' ('+relDays(h.at)+')'+(h.note?' • '+esc(h.note):'')+'</div></div></div>';
  }).join('');
  document.getElementById('drawer').innerHTML =
    '<div class="drawer-head">'
    + studentPhoto(f,64)
    + '<div style="flex:1;min-width:0"><h3>'+esc(f.name)+'</h3>'
    + '<div class="dh-sub">كلية '+esc(fac.parent)+' • '+esc(fac.name)+' • '+YEAR_LABEL[f.year]+'</div>'
    + '<span class="badge st-'+st+'" style="margin-top:6px">'+STATUS_LABEL[st]+'</span></div>'
    + '<button class="icon-btn" data-action="close-drawer" aria-label="اقفل">'+icon('x')+'</button></div>'
    + '<div class="loc-panel"><div class="lp-title">'+icon('pin','sm')+'مكان الملف في الأوضة</div>'
    + '<div class="loc-crumbs">'+crumbs+'</div>'
    + '<div class="loc-code">كود الملف: <b class="mono ltr">'+locCode(f)+'</b></div>'
    + '<button class="btn btn-gold btn-block" data-action="show-in-room" data-id="'+f.id+'">'+icon('route')+'ورّيني مكانه في الأوضة</button></div>'
    + holderHtml
    + '<div class="info-grid">'
    + '<div class="info-cell"><div class="ic-lbl">الرقم القومي</div><div class="ic-val"><span class="ltr mono">'+f.nid+'</span>'
    + '<button class="copy-btn" data-action="copy-nid" data-nid="'+f.nid+'" aria-label="انسخ الرقم القومي">'+icon('copy','sm')+'</button></div></div>'
    + '<div class="info-cell"><div class="ic-lbl">كود الطالب</div><div class="ic-val"><span class="ltr">'+esc(f.seat)+'</span></div></div>'
    + '<div class="info-cell"><div class="ic-lbl">الكلية / البرنامج / الدفعة</div><div class="ic-val" style="font-size:14px">كلية '+esc(fac.parent)+'<br>'+esc(fac.name)+' • '+YEAR_LABEL[f.year]+'</div></div>'
    + '<div class="info-cell"><div class="ic-lbl">الملف دخل الأرشيف</div><div class="ic-val" style="font-size:14px">'+fmtDate(f.depositedAt)+'</div></div>'
    + '</div>'
    + '<div class="docs-panel"><h4>ورق الملف'
    + (missingDocs(f).length
        ? ' — ناقص '+missingDocs(f).length+' ورقة'
        : ' — كامل') + '</h4>'
    + DOCS.map(d=>{
        const ok = f.docs && f.docs[d.id];
        return '<button class="doc-row '+(ok?'ok':'miss')+'" data-action="toggle-doc" data-id="'+f.id+'" data-doc="'+d.id+'" '
          + 'style="width:100%;text-align:right" aria-label="'+esc(d.label)+(ok?' موجودة':' ناقصة')+'">'
          + '<span class="dr-ic">'+icon(ok?'check':'x','sm')+'</span><span style="flex:1">'+esc(d.label)+'</span>'
          + '<span style="font-size:12.5px;font-weight:600">'+(ok?'موجودة':'ناقصة — اضغط لو استلمتها')+'</span></button>';
      }).join('')
    + '</div>'
    + '<div class="qr-row"><canvas id="qrCanvas" width="164" height="164" aria-label="رمز QR للملف"></canvas>'
    + '<div class="qr-txt"><b>ملصق يتلزق على الملف الورقي</b><span>امسح الرمز بالموبايل وهيفتح بطاقة الملف ومكانه على طول.</span>'
    + '<div style="margin-top:10px"><button class="btn btn-ghost btn-sm" data-action="label" data-id="'+f.id+'">'+icon('printer','sm')+'اطبع الملصق</button></div></div></div>'
    + '<div class="drawer-actions">'
    + (f.closed
        ? (isAdmin() ? '<button class="btn btn-primary" data-action="reopen" data-id="'+f.id+'">'+icon('back')+'افتح الملف تاني</button>' : '')
        : (st==='in'
            ? '<button class="btn btn-primary" data-action="withdraw" data-id="'+f.id+'">'+icon('out')+'سلّم الملف لموظف</button>'
            : '<button class="btn btn-green" data-action="return" data-id="'+f.id+'">'+icon('back')+'استلم الملف الراجع</button>')
          + '<button class="btn btn-ghost" data-action="transfer" data-id="'+f.id+'">'+icon('swap')+'انقله لمكان تاني</button>'
          /* الإغلاق النهائي وملف الخريج للأدمن بس */
          + (isAdmin() && f.year!=='grad'
              ? '<button class="btn btn-ghost" data-action="graduate" data-id="'+f.id+'">'+icon('cap')+'ملف خريج</button>'
              : '')
          + (isAdmin()
              ? '<button class="btn btn-ghost" data-action="close-file" data-id="'+f.id+'">'+icon('archive')+'إغلاق / سحب نهائي</button>'
              : ''))
    + '</div>'
    + '<div class="timeline"><h4>الملف ده حصل له إيه قبل كده؟</h4>'+timeline+'</div>';
  drawQR(document.getElementById('qrCanvas'), fileQrText(f), 164);
  document.getElementById('drawer').classList.add('open');
  document.getElementById('overlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeDrawer(){
  state.openId = null;
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
  document.body.style.overflow = '';
}
function refreshAll(){
  renderNav();
  if(state.view==='overview') renderOverview();
  if(state.view==='faculties') renderFaculties();
  if(state.view==='search') renderResults();
  if(state.view==='room') renderRoom();
  if(state.view==='log') renderLog();
}
