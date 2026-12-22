"use strict";
/* الضغط على الزراير */
let toastTimer = null;
function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> el.classList.remove('show'), 3600);
}

/* لما ندوس على أي زرار */
document.addEventListener('click', e=>{
  if(e.target.classList && e.target.classList.contains('modal-wrap')) closeModals();
  if(e.target.closest('[data-close-modal]')) closeModals();
  const t = e.target.closest('[data-action]');
  if(!t){
    if(!e.target.closest('.global-search')) hideGlobalResults();
    return;
  }
  const action = t.dataset.action, id = t.dataset.id ? +t.dataset.id : null;
  if(action==='nav'){ state.searchHint=''; switchView(t.dataset.view); }
  else if(action==='open-group'){
    state.selectedGroup = t.dataset.group;
    state.selectedFaculty = null; state.selectedCohort = null;
    renderFaculties(); window.scrollTo({top:0}); recordNav();
  }
  else if(action==='open-faculty'){
    state.selectedFaculty = t.dataset.fac;
    state.selectedCohort = null;
    const fac = facultyById(t.dataset.fac);
    if(fac) state.selectedGroup = fac.group;
    renderFaculties(); window.scrollTo({top:0}); recordNav();
  }
  else if(action==='open-cohort'){
    state.selectedCohort = t.dataset.cohort;
    renderFaculties(); window.scrollTo({top:0}); recordNav();
  }
  else if(action==='fac-back'){
    const level = t.dataset.level;
    if(level==='cohorts'){ state.selectedCohort = null; }
    else if(level==='programs'){ state.selectedFaculty = null; state.selectedCohort = null; }
    else { state.selectedGroup = null; state.selectedFaculty = null; state.selectedCohort = null; }
    renderFaculties(); window.scrollTo({top:0}); recordNav();
  }
  else if(action==='faculty-room'){
    const fac = facultyById(t.dataset.fac);
    state.highlightFaculty = fac.id;
    state.highlightId = null;
    state.selectedCabinet = fac.cabinets[0];
    state.selectedShelf = null;
    switchView('room');
  }
  else if(action==='faculty-search'){
    state.filters.faculty = t.dataset.fac;
    state.showAllResults = false;
    document.getElementById('facultyFilter').value = t.dataset.fac;
    switchView('search');
  }
  else if(action==='focus-search'){
    document.getElementById('globalSearch').focus();
    document.getElementById('globalSearch').scrollIntoView({behavior:'smooth', block:'center'});
  }
  else if(action==='goto-search'){ hideGlobalResults(); state.showAllResults=false; switchView('search'); }
  else if(action==='open-file') openFile(id);
  else if(action==='close-drawer') closeDrawer();
  else if(action==='show-in-room') showInRoom(id);
  else if(action==='clear-highlight'){ state.highlightId=null; state.highlightFaculty=null; renderRoom(); }
  else if(action==='plan-cab'){ state.selectedCabinet = +t.dataset.cab; renderRoom(); }
  else if(action==='goto-cabinet'){
    state.selectedCabinet = +t.dataset.cab; state.selectedShelf = null; state.highlightId = null; state.highlightFaculty = null;
    switchView('room');
    setTimeout(()=> document.getElementById('cabSection').scrollIntoView({behavior:'smooth'}), 60);
  }
  else if(action==='shelf'){ state.selectedShelf = +t.dataset.shelf; renderCabinetFront(); }
  else if(action==='room-mode'){ state.roomMode = t.dataset.mode; renderRoom(); }
  else if(action==='status-seg'){
    state.filters.status = t.dataset.status; state.showAllResults = false;
    document.querySelectorAll('#statusSeg button').forEach(b=> b.classList.toggle('active', b===t));
    renderResults();
  }
  else if(action==='log-seg'){
    state.logType = t.dataset.type;
    document.querySelectorAll('#logSeg button').forEach(b=> b.classList.toggle('active', b===t));
    renderLog();
  }
  else if(action==='clear-filters'){
    state.query=''; state.filters={faculty:'all',year:'all',status:'all'}; state.showAllResults=false;
    document.getElementById('globalSearch').value='';
    document.getElementById('facultyFilter').value='all';
    document.getElementById('yearFilter').value='all';
    document.querySelectorAll('#statusSeg button').forEach(b=> b.classList.toggle('active', b.dataset.status==='all'));
    renderResults();
  }
  else if(action==='show-all'){ state.showAllResults = true; renderResults(); }
  else if(action==='stat-filter'){
    state.filters.status = t.dataset.filter; state.showAllResults = false;
    document.querySelectorAll('#statusSeg button').forEach(b=> b.classList.toggle('active', b.dataset.status===t.dataset.filter));
    switchView('search');
  }
  else if(action==='withdraw') openWithdraw(id);
  else if(action==='return') openReturn(id);
  else if(action==='label') openLabel(id);
  else if(action==='copy-nid'){
    const nid = t.dataset.nid;
    if(navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(nid).then(()=>toast('اتنسخ الرقم القومي')).catch(()=>toast('الرقم القومي: '+nid));
    else toast('الرقم القومي: '+nid);
  }
  else if(action==='clear-hint'){ state.searchHint=''; renderResults(); }
  else if(action==='add-doc'){
    state.addDocs[t.dataset.doc] = !state.addDocs[t.dataset.doc];
    renderDocChips();
  }
  else if(action==='toggle-doc'){
    const f = fileById(id); if(!f) return;
    if(f.closed){ toast('الملف مقفل، افتحه تاني الأول'); return; }
    f.docs = f.docs || {};
    f.docs[t.dataset.doc] = !f.docs[t.dataset.doc];
    const doc = DOCS.find(d=>d.id===t.dataset.doc);
    refreshAll(); openFile(f.id);
    toast(f.docs[t.dataset.doc]
      ? 'تمام، استلمنا '+doc.label+' لملف '+f.name.split(/\s+/).slice(0,2).join(' ')
        + (missingDocs(f).length ? ' — ولسه ناقص '+missingDocs(f).length+' ورقة.' : ' — وكده ورقه بقى كامل.')
      : 'علّمنا إن '+doc.label+' ناقصة في ملف '+f.name.split(/\s+/).slice(0,2).join(' '));
  }
  else if(action==='transfer') openTransfer(id);
  else if(action==='close-file'){ if(isAdmin()) openCloseFile(id); else toast('الإغلاق النهائي للأدمن بس'); }
  else if(action==='graduate'){
    if(!isAdmin()){ toast('ملف الخريج للأدمن بس'); return; }
    const f = fileById(id); if(!f) return;
    if(statusOf(f)!=='in'){ toast('الملف مسحوب دلوقتي، رجّعه الأول وبعدين اعمله ملف خريج'); return; }
    if(nextPos(GRAD_CABINET, leastFullShelf(GRAD_CABINET))>SHELF_SLOTS){ toast('دولاب الخريجين مليان، محتاج مكان جديد'); return; }
    const from = locText(f);
    f.year = 'grad'; f.archive = true;
    f.cabinet = GRAD_CABINET; f.shelf = leastFullShelf(GRAD_CABINET); f.pos = nextPos(GRAD_CABINET, f.shelf);
    f.history.unshift({type:'transfer', at:new Date(), by:(currentUser?currentUser.name:EMPLOYEES[0]),
      note:'ملف خريج — اتنقل من '+from+' إلى '+locText(f), loc:locText(f)});
    refreshAll(); openFile(f.id);
    toast('بقى ملف خريج واتنقل إلى '+locText(f)+' في دولاب ملفات الخريجين');
  }
  else if(action==='reopen'){
    if(!isAdmin()){ toast('فتح الملف المقفل للأدمن بس'); return; }
    const f = fileById(id); if(!f) return;
    f.closed = false; f.closeReason = null;
    f.pos = nextPos(f.cabinet, f.shelf);
    f.history.unshift({type:'deposit', at:new Date(), by:(currentUser?currentUser.name:EMPLOYEES[0]),
      note:'الملف اتفتح تاني واتحط في '+locText(f), loc:locText(f)});
    refreshAll(); openFile(f.id);
    toast('اتفتح الملف تاني واتحط في '+locText(f));
  }
  else if(action==='copy-inventory'){
    const cab = +t.dataset.cab, files = cabinetFiles(cab);
    const txt = 'جرد دولاب '+cab+' ('+CABINETS[cab]+') — '+fmtDate(new Date())+'\n'
      + 'مسجل: '+files.length+' ملف | موجود على الرف: '+files.filter(f=>statusOf(f)==='in').length
      + ' | مسحوب: '+files.filter(f=>statusOf(f)==='out').length
      + ' | متأخر: '+files.filter(f=>statusOf(f)==='late').length
      + ' | ورقه ناقص: '+files.filter(f=>missingDocs(f).length).length;
    if(navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(txt).then(()=>toast('اتنسخت نتيجة جرد دولاب '+cab)).catch(()=>toast(txt));
    else toast(txt);
  }
  else if(action==='task'){
    const task = t.dataset.task;
    const goSearch = (status, hint)=>{
      state.filters.status = status; state.showAllResults = false; state.searchHint = hint;
      document.querySelectorAll('#statusSeg button').forEach(b=> b.classList.toggle('active', b.dataset.status===status));
      switchView('search');
    };
    if(task==='intake') switchView('add');
    else if(task==='find'){
      document.getElementById('globalSearch').focus();
      document.getElementById('globalSearch').scrollIntoView({behavior:'smooth', block:'center'});
    }
    else if(task==='handout') goSearch('in','هتسلّم ملف لموظف: دور على الطالب واضغط ملفه، وبعدين «سلّم الملف لموظف» وحدد مين خده وميعاد رجوعه.');
    else if(task==='receive') goSearch('out','هتستلم ملف راجع: دي الملفات المسحوبة دلوقتي. اضغط الملف اللي رجع وبعدين «استلم الملف الراجع».');
    else if(task==='late') goSearch('late','دي الملفات المتأخرة عن ميعاد رجوعها. اضغط أي ملف عشان تعرف مع مين ومن إمتى.');
    else if(task==='missing') goSearch('missing','دي ملفات ورقها ناقص. اضغط أي ملف وعلّم على الورقة اللي استلمتها من الطالب.');
    else if(task==='transfer') goSearch('all','هتنقل ملف لمكان تاني: دور على الطالب واضغط ملفه، وبعدين «انقله لمكان تاني» واختار الدولاب والرف الجديد.');
    else if(task==='graduate') goSearch('all','ملف خريج أو سحب نهائي: دور على الطالب واضغط ملفه، وبعدين «ملف خريج» عشان يروح دولاب الخريجين، أو «إغلاق / سحب نهائي».');
    else if(task==='label') goSearch('all','هتطبع ملصق QR: دور على الطالب واضغط ملفه، وبعدين «اطبع الملصق» والصقه على الملف الورقي.');
    else if(task==='inventory'){
      state.searchHint = '';
      switchView('room');
      setTimeout(()=> document.getElementById('cabSection').scrollIntoView({behavior:'smooth'}), 60);
      toast('اختار الدولاب من الخريطة أو الأرقام، وهتلاقي نتيجة جرده تحت الرفوف');
    }
    else if(task==='faculties') switchView('faculties');
    else if(task==='report') openReport();
  }
});
document.getElementById('overlay').addEventListener('click', closeDrawer);
document.getElementById('bellBtn').addEventListener('click', ()=>{
  if(lateCount()){
    state.filters.status = 'late'; state.showAllResults = false;
    document.querySelectorAll('#statusSeg button').forEach(b=> b.classList.toggle('active', b.dataset.status==='late'));
    switchView('search');
  } else toast('مفيش ملفات متأخرة دلوقتي');
});
document.addEventListener('keydown', e=>{
  if(e.altKey && e.key==='ArrowRight'){ e.preventDefault(); navBack(); }
  if(e.altKey && e.key==='ArrowLeft'){ e.preventDefault(); navForward(); }
  if((e.key==='F5' || ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='r'))
     && document.body.classList.contains('logged-in')){ e.preventDefault(); navRefresh(); }
  if(e.key==='Escape'){ closeModals(); closeDrawer(); hideGlobalResults(); }
  if(e.key==='/' && document.body.classList.contains('logged-in') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){
    e.preventDefault(); document.getElementById('globalSearch').focus();
  }
  if(e.key==='Enter' && e.target.classList && e.target.classList.contains('shelf')){
    state.selectedShelf = +e.target.dataset.shelf; renderCabinetFront();
  }
});
