"use strict";
/* البحث والخانات */
const globalSearch = document.getElementById('globalSearch');
globalSearch.addEventListener('input', ()=>{
  state.query = globalSearch.value;
  state.showAllResults = false;
  renderGlobalResults();
  if(state.view==='search') renderResults();
});
globalSearch.addEventListener('focus', renderGlobalResults);
globalSearch.addEventListener('keydown', e=>{
  if(e.key==='Enter'){ hideGlobalResults(); switchView('search'); }
});
document.getElementById('facultyFilter').addEventListener('change', e=>{
  state.filters.faculty = e.target.value; state.showAllResults = false; renderResults();
});
document.getElementById('yearFilter').addEventListener('change', e=>{
  state.filters.year = e.target.value; state.showAllResults = false; renderResults();
});

document.getElementById('withdrawForm').addEventListener('submit', e=>{
  e.preventDefault();
  const f = fileById(modalFileId); if(!f) return;
  f.status='out';
  f.holder = document.getElementById('wdEmployee').value;
  f.reason = document.getElementById('wdReason').value;
  f.withdrawnAt = new Date();
  const dueVal = document.getElementById('wdDue').value;
  f.dueAt = dueVal ? new Date(dueVal+'T12:00:00') : new Date(Date.now()+7*DAY);
  if(f.dueAt.getTime() < Date.now()-DAY/2){ toast('ميعاد الرجوع عدى خلاص، اختار يوم جاي'); return; }
  f.history.unshift({type:'withdraw', at:new Date(), by:f.holder, note:f.reason, dueAt:f.dueAt, loc:locText(f)});
  closeModals(); refreshAll(); openFile(f.id);
  toast('اتسلّم ملف '+f.name.split(/\s+/).slice(0,2).join(' ')+' إلى '+f.holder
    +'، والمفروض يرجع '+fmtDate(f.dueAt)+' — ومكانه محفوظ في '+locText(f));
});
document.getElementById('rtConfirm').addEventListener('click', ()=>{
  const f = fileById(modalFileId); if(!f) return;
  const holder = f.holder;
  f.status='in'; f.holder=null; f.withdrawnAt=null; f.dueAt=null; f.reason=null;
  f.history.unshift({type:'return', at:new Date(), by:holder||(currentUser?currentUser.name:EMPLOYEES[0]), note:'رجع إلى مكانه في '+locText(f), loc:locText(f)});
  closeModals(); refreshAll(); openFile(f.id);
  toast('رجع الملف مكانه في '+locText(f));
});
document.getElementById('trCabinet').addEventListener('change', syncTransferNote);
document.getElementById('trShelf').addEventListener('change', syncTransferNote);
document.getElementById('transferForm').addEventListener('submit', e=>{
  e.preventDefault();
  const f = fileById(modalFileId); if(!f) return;
  const newCab = +document.getElementById('trCabinet').value;
  const newShelf = +document.getElementById('trShelf').value;
  if(newCab===f.cabinet && newShelf===f.shelf){ toast('الملف أصلًا في المكان ده'); return; }
  if(nextPos(newCab,newShelf)>SHELF_SLOTS){ toast('الرف ده مليان، اختار رف تاني'); return; }
  const from = locText(f);
  f.cabinet = newCab;
  f.shelf = newShelf;
  f.pos = nextPos(f.cabinet, f.shelf);
  f.history.unshift({type:'transfer', at:new Date(), by:(currentUser?currentUser.name:EMPLOYEES[0]),
    note:'اتنقل من '+from+' إلى '+locText(f), loc:locText(f)});
  closeModals(); refreshAll(); openFile(f.id);
  toast('اتنقل ملف '+f.name.split(/\s+/).slice(0,2).join(' ')+' إلى '+locText(f)+' — حدّث الملصق لو لازق عليه المكان القديم');
});
document.getElementById('closeForm').addEventListener('submit', e=>{
  e.preventDefault();
  const f = fileById(modalFileId); if(!f) return;
  if(!isAdmin()){ toast('الإغلاق النهائي للأدمن بس'); return; }
  if(statusOf(f)!=='in'){ toast('الملف مسحوب مع '+f.holder+'، رجّعه الأول وبعدين اقفله'); return; }
  f.closed = true;
  f.closeReason = document.getElementById('clReason').value;
  f.status = 'in'; f.holder = null; f.withdrawnAt = null; f.dueAt = null; f.reason = null;
  f.history.unshift({type:'close', at:new Date(), by:(currentUser?currentUser.name:EMPLOYEES[0]), note:f.closeReason, loc:locText(f)});
  closeModals(); refreshAll(); openFile(f.id);
  toast('اتقفل ملف '+f.name.split(/\s+/).slice(0,2).join(' ')+' ('+f.closeReason+') واتشال من الرف');
});
document.getElementById('reportCopyBtn').addEventListener('click', ()=>{
  const txt = reportText();
  if(navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(txt).then(()=>toast('اتنسخ تقرير آخر اليوم، الصقه في أي مكان')).catch(()=>toast(txt));
  else toast(txt);
});
document.getElementById('reportExcelBtn').addEventListener('click', downloadReportExcel);
document.getElementById('labelPrintBtn').addEventListener('click', ()=> window.print());

document.getElementById('inGroup').addEventListener('change', e=>{
  fillPrograms(e.target.value); syncSuggestion(true);
});
document.getElementById('inFaculty').addEventListener('change', ()=> syncSuggestion(true));
document.getElementById('inCabinet').addEventListener('change', ()=> syncSuggestion(false));
document.getElementById('inShelf').addEventListener('change', ()=> syncSuggestion(false));
document.getElementById('inNid').addEventListener('input', e=>{
  e.target.value = e.target.value.replace(/\D/g,'').slice(0,14);
});
document.getElementById('addForm').addEventListener('submit', e=>{
  e.preventDefault();
  const name = document.getElementById('inName').value.trim();
  const nid = document.getElementById('inNid').value.trim();
  const seat = document.getElementById('inSeat').value.trim();
  let ok = true;
  document.getElementById('f-name').classList.toggle('invalid', !name);
  if(!name) ok=false;
  /* الرقم القومي وكود الطالب اختياريين، بس لو اتكتبوا لازم يكونوا صح ومش مكررين */
  const nidField = document.getElementById('f-nid'), nidErr = document.getElementById('nidErr');
  if(nid && nid.length!==14){
    nidField.classList.add('invalid');
    nidErr.textContent='الرقم القومي لازم يكون 14 رقم. راجعه وكتبه تاني.';
    ok=false;
  } else if(nid && state.files.some(f=>f.nid===nid)){
    const dup = state.files.find(f=>f.nid===nid);
    nidField.classList.add('invalid');
    nidErr.textContent='الطالب ده مسجل عندنا قبل كده باسم '+dup.name+'، وملفه في '+locText(dup)+'.';
    ok=false;
  } else nidField.classList.remove('invalid');
  const seatField = document.getElementById('f-seat'), seatErr = document.getElementById('seatErr');
  const dupSeat = seat && state.files.find(f=>String(f.seat).toLowerCase()===seat.toLowerCase());
  if(dupSeat){
    seatField.classList.add('invalid');
    seatErr.textContent='كود الطالب ده مسجل باسم '+dupSeat.name+'، وملفه في '+locText(dupSeat)+'.';
    ok=false;
  } else seatField.classList.remove('invalid');
  if(!ok) return;
  const chosenCab = +document.getElementById('inCabinet').value;
  const chosenShelf = +document.getElementById('inShelf').value;
  if(nextPos(chosenCab,chosenShelf)>SHELF_SLOTS){
    toast('الرف ده مليان، اختار رف أو دولاب تاني'); return;
  }
  const f = addFileRecord({
    name, nid: nid||'—', seat: seat||'—',
    faculty: document.getElementById('inFaculty').value,
    year: +document.getElementById('inYear').value,
    cabinet: +document.getElementById('inCabinet').value,
    shelf: +document.getElementById('inShelf').value,
    docs: Object.assign({}, state.addDocs), photo: pendingPhoto
  });
  document.getElementById('inName').value='';
  document.getElementById('inNid').value='';
  document.getElementById('inSeat').value='';
  state.addDocs = {}; pendingPhoto = null;
  document.getElementById('inPhoto').value=''; showPhotoPreview();
  renderDocChips();
  syncSuggestion(true);
  refreshAll();
  const miss = missingDocs(f);
  toast('اتستلم ملف '+name.split(/\s+/).slice(0,2).join(' ')+' واتحط في '+locText(f)
    + (miss.length ? ' — ولسه ناقصه '+miss.map(d=>d.label).join('، ') : ' — وورقه كامل')
    + '. اطبع ملصق QR من بطاقته.');
  openFile(f.id);
});

document.getElementById('csvTemplateBtn').addEventListener('click', ()=>{
  const csv = 'الاسم,الرقم القومي,كود الطالب,الكلية,الفرقة\n'
    + 'مثال: طالب أول,30501011800001,2401,حوسبة وصناعة البرمجيات,2025\n'
    + 'مثال: طالبة ثانية,30602021800002,2402,علوم التمريض,2025\n';
  const blob = new Blob(['\ufeff'+csv], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'sijil-template.csv';
  a.click();
  setTimeout(()=> URL.revokeObjectURL(a.href), 2000);
  toast('نزّلنا لك قالب الملف');
});
document.getElementById('csvFile').addEventListener('change', e=>{
  const file = e.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    const r = importCsv(String(reader.result||''));
    const el = document.getElementById('importResult');
    el.className = 'import-result show';
    el.style.color = r.added ? 'var(--green)' : 'var(--red)';
    el.textContent = r.added
      ? 'تمام، ضفنا '+r.added+' ملف ووزعناهم على الدواليب'
        + (r.skipped ? '، وسيبنا '+r.skipped+' سطر عشان الرقم القومي مكرر أو ناقص.' : '.')
      : 'مضفناش أي ملف. اتأكد إن الملف بنفس ترتيب القالب، وإن كل رقم قومي 14 رقم ومش مكرر.';
    refreshAll(); syncSuggestion(true);
    e.target.value='';
  };
  reader.readAsText(file);
});

/* معاينة صورة الطالب قبل الحفظ */
function showPhotoPreview(){
  const name = document.getElementById('inName').value.trim() || 'طالب جديد';
  document.getElementById('photoPreview').innerHTML =
    studentPhoto({name:name, faculty:document.getElementById('inFaculty').value, photo:pendingPhoto}, 64);
}
document.getElementById('inPhoto').addEventListener('change', e=>{
  const file = e.target.files[0]; if(!file) return;
  if(!file.type.startsWith('image/')){ toast('اختار ملف صورة'); e.target.value=''; return; }
  if(file.size > 3*1024*1024){ toast('الصورة كبيرة، اختار صورة أصغر من 3 ميجا'); e.target.value=''; return; }
  const reader = new FileReader();
  reader.onload = ()=>{ pendingPhoto = reader.result; showPhotoPreview(); };
  reader.readAsDataURL(file);
});
document.getElementById('inName').addEventListener('input', showPhotoPreview);
showPhotoPreview();
