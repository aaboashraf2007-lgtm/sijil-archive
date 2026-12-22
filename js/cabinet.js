"use strict";
/* شكل الدولاب والأرفف */
function renderCabinetFront(){
  const cab = state.selectedCabinet;
  const files = cabinetFiles(cab);
  const outN = files.filter(f=>statusOf(f)==='out').length;
  const lateN = files.filter(f=>statusOf(f)==='late').length;
  let html = '<div class="cab-head"><h3>دولاب '+cab+' — '+esc(CABINETS[cab])+'</h3>'
    + '<span class="cab-meta">'+files.length+' ملف ('+cabinetFill(cab)+'٪ مليان)'
    + (outN?' • '+outN+' مسحوب':'') + (lateN?' • '+lateN+' متأخر':'')
    + ' — اضغط أي رف عشان تشوف اللي عليه، أو أي ملف عشان تفتح بطاقته</span>'
    + '<div class="cab-tabs" role="group" aria-label="اختيار الدولاب">'
    + [1,2,3,4,5,6,7,8,9].map(c=>'<button class="cab-tab'+(c===cab?' active':'')+'" data-action="plan-cab" data-cab="'+c+'" aria-label="دولاب '+c+'">'+c+'</button>').join('')
    + '</div></div>';
  html += '<div class="cabinet-front">';
  for(let shelf=1; shelf<=4; shelf++){
    const sFiles = shelfFiles(cab,shelf);
    const byPos = {}; sFiles.forEach(f=> byPos[f.pos]=f);
    const pct = shelfFill(cab,shelf);
    html += '<div class="shelf'+(state.selectedShelf===shelf?' selected':'')+'" data-action="shelf" data-shelf="'+shelf+'" role="button" tabindex="0" aria-label="رف '+shelf+'">'
      + '<div class="shelf-tag">رف '+shelf+'<small>'+sFiles.length+' ملف • '+pct+'٪</small>'
      + '<span class="shelf-heat"><i style="width:'+pct+'%;background:'+heatColor(pct)+'"></i></span></div>'
      + '<div class="shelf-body"><div class="spines">';
    for(let pos=1; pos<=SHELF_SLOTS; pos++){
      const f = byPos[pos];
      if(!f){ html += '<span class="spine ghost" aria-hidden="true"></span>'; continue; }
      const fac = facultyById(f.faculty), st = statusOf(f);
      const isHl = state.highlightId===f.id;
      html += '<button class="spine'+(st!=='in'?' out':'')+(isHl?' highlight':'')
        + (state.highlightFaculty===f.faculty ? ' fac-hl' : '')+'" '
        + (st==='in' ? 'style="background:linear-gradient(180deg,'+fac.color+',color-mix(in srgb,'+fac.color+' 72%,#000))"' : '')
        + ' data-action="open-file" data-id="'+f.id+'" title="'+esc(f.name)+' — موضع '+pos+'" aria-label="ملف '+esc(f.name)+' موضع '+pos+'">'
        + (isHl ? '<span class="sp-label">'+esc(f.name.split(/\s+/).slice(0,2).join(' '))+' — موضع '+pos+'</span>' : '')
        + pos + '</button>';
    }
    html += '</div><div class="shelf-board"></div></div></div>';
  }
  html += '</div>';
  const invIn = files.filter(f=>statusOf(f)==='in').length;
  const invOut = files.filter(f=>statusOf(f)==='out').length;
  const invLate = files.filter(f=>statusOf(f)==='late').length;
  const invMissing = files.filter(f=>missingDocs(f).length).length;
  html += '<div class="card" style="margin-top:16px"><div class="card-head"><div>'
    + '<h3>'+icon('clipboard')+'جرد دولاب '+cab+' — '+esc(CABINETS[cab])+'</h3>'
    + '<p class="card-sub">عدّ الملفات اللي على الرفوف وقارنها بالأرقام دي. الأماكن الفاضية المتقطعة دي ملفات مسحوبة ومكانها محفوظ. اضغط أي رف فوق عشان تجرد رف واحد بس.</p></div>'
    + '<button class="btn btn-ghost btn-sm" data-action="copy-inventory" data-cab="'+cab+'">'+icon('copy','sm')+'انسخ نتيجة الجرد</button></div>'
    + '<div class="inv-grid">'
    + '<div class="inv-cell"><b>'+files.length+'</b><span>ملف مسجل في الدولاب</span></div>'
    + '<div class="inv-cell"><b>'+invIn+'</b><span>موجود على الرف</span></div>'
    + '<div class="inv-cell"><b>'+invOut+'</b><span>مسحوب وفي ميعاده</span></div>'
    + '<div class="inv-cell"><b>'+invLate+'</b><span>متأخر</span></div>'
    + '</div>'
    + (invMissing ? '<p class="docs-note" style="color:var(--amber)">منهم '+invMissing+' ملف ورقه ناقص.</p>' : '')
    + '</div>';
  if(state.selectedShelf){
    const sFiles = shelfFiles(cab, state.selectedShelf);
    html += '<div class="shelf-inventory"><h4>اللي على رف '+state.selectedShelf+' في دولاب '+cab+' ('+sFiles.length+' ملف)</h4>';
    if(!sFiles.length) html += '<div class="table-card"><div class="empty" style="padding:28px">الرف ده فاضي دلوقتي.</div></div>';
    else html += '<div class="table-card">'
      + '<div class="t-head"><span>الطالب</span><span>الكلية والفرقة</span><span>مكان الملف</span><span>الحالة</span><span></span></div>'
      + sFiles.map(fileRowHtml).join('') + '</div>';
    html += '</div>';
  }
  document.getElementById('cabSection').innerHTML = html;
}
function showInRoom(id){
  const f = fileById(id); if(!f) return;
  if(f.closed){ toast('الملف ده مقفل ومش موجود على الرف'); return; }
  state.highlightId = id;
  state.highlightFaculty = null;
  state.selectedCabinet = f.cabinet;
  state.selectedShelf = f.shelf;
  closeDrawer();
  switchView('room');
  setTimeout(()=>{
    const el = document.getElementById('guideBanner');
    if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
  }, 60);
}
