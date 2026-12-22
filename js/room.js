"use strict";
/* رسمة الأوضة */
const PLAN_POS = {
  1:{left:84,top:4,w:13.5,h:21}, 2:{left:69.5,top:4,w:13.5,h:21},
  3:{left:55,top:4,w:13.5,h:21}, 4:{left:40.5,top:4,w:13.5,h:21},
  5:{left:26,top:4,w:13.5,h:21}, 6:{left:11.5,top:4,w:13.5,h:21},
  7:{left:2.5,top:30,w:11,h:18}, 8:{left:2.5,top:51,w:11,h:18},
  9:{left:2.5,top:72,w:11,h:24}, 10:{left:86.5,top:30,w:11,h:27}
};
function guidePathSvg(hl){
  if(!hl) return '';
  const p = PLAN_POS[hl.cabinet];
  const cx = p.left + p.w/2, cy = (p.top + p.h/2) * 0.6;   
  const doorX = 79.5, aisleY = 52;
  const d = 'M '+doorX+' 60 L '+doorX+' '+aisleY+' L '+cx+' '+aisleY+' L '+cx+' '+cy;
  return '<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">'
    + '<path class="guide-path" d="'+d+'"/>'
    + '<circle cx="'+doorX+'" cy="58.5" r="1.4" fill="var(--gold-solid)"/>'
    + '<circle cx="'+cx+'" cy="'+cy+'" r="1.6" fill="var(--gold-solid)" stroke="#fff" stroke-width=".6"/></svg>';
}
function renderRoom(){
  const hl = state.highlightId ? fileById(state.highlightId) : null;
  document.getElementById('modePlan').classList.toggle('active', state.roomMode==='plan');
  document.getElementById('modeHeat').classList.toggle('active', state.roomMode==='heat');

  const banner = document.getElementById('guideBanner');
  if(hl){
    const st = statusOf(hl);
    banner.className = 'guide-banner show';
    banner.innerHTML = '<span class="gb-ic">'+icon('route','lg')+'</span>'
      + '<div style="flex:1;min-width:220px"><b>ملف '+esc(hl.name)+' مكانه '+locText(hl)+'</b>'
      + (st!=='in'
          ? '<div style="color:var(--ink-2);font-size:13.5px;margin-top:2px">بس خلي بالك: الملف مسحوب دلوقتي مع '+esc(hl.holder)
            + (st==='late' ? ' ومتأخر عن ميعاد رجوعه.' : '.') + ' مكانه على الرف محفوظ لحد ما يرجع.</div>'
          : '<div class="guide-steps"><span><i>١</i>ادخل من الباب</span>'
            + '<span><i>٢</i>امشي مع الخط المتقطع</span>'
            + '<span><i>٣</i>افتح دولاب '+hl.cabinet+'</span>'
            + '<span><i>٤</i>رف '+hl.shelf+' — الملف رقم '+hl.pos+' من اليمين</span></div>')
      + '</div>'
      + '<span class="gb-actions"><button class="btn btn-primary btn-sm" data-action="open-file" data-id="'+hl.id+'">بطاقة الملف</button>'
      + '<button class="icon-btn" data-action="clear-highlight" aria-label="إلغاء التحديد">'+icon('x','sm')+'</button></span>';
  } else if(state.highlightFaculty){
    const fac = facultyById(state.highlightFaculty);
    const s = facultyStats(fac.id);
    const cabsTxt = fac.cabinets.length>1 ? 'دواليب '+fac.cabinets.join(' و') : 'دولاب '+fac.cabinets[0];
    banner.className = 'guide-banner show';
    banner.innerHTML = '<span class="gb-ic" style="background:'+fac.color+'">'+icon('cap','lg')+'</span>'
      + '<div style="flex:1;min-width:220px"><b>ملفات '+esc(fac.name)+' منوّرة في '+cabsTxt+'</b>'
      + '<div style="color:var(--ink-2);font-size:13.5px;margin-top:2px">'
      + s.total+' ملف: '+s.inN+' على الرف، '+s.outN+' مسحوب'
      + (s.lateN ? '، و'+s.lateN+' متأخر' : '')
      + '. اضغط الدولاب المنوّر عشان تشوف ملفات البرنامج على الرفوف بإطار ذهبي.</div></div>'
      + '<span class="gb-actions"><button class="btn btn-primary btn-sm" data-action="nav" data-view="faculties">رجوع للكليات والبرامج</button>'
      + '<button class="icon-btn" data-action="clear-highlight" aria-label="إلغاء التحديد">'+icon('x','sm')+'</button></span>';
  } else { banner.className = 'guide-banner'; banner.innerHTML=''; }

  let html = '<svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">'
    + '<path d="M85 60 L85 49.5 A10.5 10.5 0 0 0 74.5 60" fill="none" stroke="var(--wall)" stroke-width=".6" stroke-dasharray="1.6 1.2"/></svg>';
  html += '<span class="plan-label" style="left:75.5%;bottom:4%">الباب</span>';
  html += '<div class="plan-window" style="left:96.7%;top:63%;width:2.4%;height:23%"></div>';
  html += '<span class="plan-label" style="left:91.5%;top:72%">شباك</span>';
  html += '<div class="plan-desk" style="left:35%;top:72%;width:30%;height:19%">'
    + '<span class="pd-t">مكتب شؤون الطلاب</span><span class="pd-s">استلام وتسليم الملفات</span></div>';
  html += guidePathSvg(hl);
  for(let cab=1; cab<=10; cab++){
    const p = PLAN_POS[cab], files = cabinetFiles(cab);
    const outN = files.filter(f=>statusOf(f)!=='in').length;
    const pct = cabinetFill(cab);
    const isHl = hl && hl.cabinet===cab;
    const isFacHl = !hl && state.highlightFaculty
      && facultyById(state.highlightFaculty).cabinets.includes(cab);
    html += '<button class="plan-cab'+(state.selectedCabinet===cab?' selected':'')+((isHl||isFacHl)?' highlight':'')
      + (state.roomMode==='heat' ? ' '+heatClass(pct) : '')+'" '
      + 'style="left:'+p.left+'%;top:'+p.top+'%;width:'+p.w+'%;height:'+p.h+'%" '
      + 'data-action="plan-cab" data-cab="'+cab+'" aria-label="دولاب '+cab+' '+esc(CABINETS[cab])+'">'
      + (isHl ? '<span class="pin">الملف هنا</span>' : '')
      + (isFacHl ? '<span class="pin">ملفات البرنامج هنا</span>' : '')
      + '<span class="pc-name">دولاب '+cab+'</span>'
      + '<span class="pc-fac">'+esc(CABINETS[cab])+'</span>'
      + '<span class="pc-count">'+files.length+' ملف'+(outN?'<span class="pc-out"> • '+outN+' مسحوب</span>':'')
      + (state.roomMode==='heat' ? ' • '+pct+'٪ مليان' : '')+'</span>'
      + '<span class="fillbar"><i style="width:'+pct+'%;background:'+(state.roomMode==='heat'?heatColor(pct):'var(--gold-solid)')+'"></i></span>'
      + '</button>';
  }
  document.getElementById('roomPlan').innerHTML = html;

  document.getElementById('facultyLegend').innerHTML = state.roomMode==='heat'
    ? '<span><span class="dot" style="background:#12B76A"></span>فيه مكان فاضي</span>'
      + '<span><span class="dot" style="background:#F79009"></span>بيقرب يمتلئ</span>'
      + '<span><span class="dot" style="background:#D92D20"></span>مليان على الآخر</span>'
    : FACULTIES.map(f=>'<span><span class="dot" style="background:'+f.color+'"></span>'+esc(f.name)+'</span>').join('')
      + '<span><span class="dot" style="background:transparent;border:1.8px dashed var(--line-2)"></span>مكان ملف مسحوب</span>';
  renderCabinetFront();
}
