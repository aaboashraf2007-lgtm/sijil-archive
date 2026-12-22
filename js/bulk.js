"use strict";
/* إضافة قائمة أسماء كاملة مرة واحدة */
function parseBulkNames(text){
  return String(text||'').split(/\r?\n/).map(line=>{
    let name = line.split(/[\t,;]/)[0].trim();
    name = name.replace(/^[\s\-•*]+/,'');
    name = name.replace(/^[0-9٠-٩]+\s*[-.)ـ:]\s*/,'');
    name = name.replace(/^[0-9٠-٩]+\s+/,'');
    return name.replace(/\s+/g,' ').trim();
  }).filter(name=>name && !/^(الاسم|اسم الطالب|name)$/i.test(name));
}
function bulkPlan(){
  const faculty = document.getElementById('bulkFaculty').value;
  const year = document.getElementById('bulkYear').value;
  const names = parseBulkNames(document.getElementById('bulkNames').value);
  const seen = new Set(state.files
    .filter(f=>f.faculty===faculty && String(f.year)===year && !f.closed)
    .map(f=>normalizeAr(f.name).replace(/\s+/g,' ')));
  const fresh = [], dup = [];
  names.forEach(name=>{
    const key = normalizeAr(name).replace(/\s+/g,' ');
    if(seen.has(key)) dup.push(name);
    else { seen.add(key); fresh.push(name); }
  });
  const fac = facultyById(faculty);
  const room = fac.cabinets.reduce((sum,c)=>sum + Math.max(0, CAB_CAPACITY - cabinetFiles(c).length), 0);
  return {faculty, year, names, fresh, dup, room};
}
function fillBulkPrograms(){
  const groupId = document.getElementById('bulkGroup').value;
  document.getElementById('bulkFaculty').innerHTML =
    FACULTIES.filter(f=>f.group===groupId)
      .map(f=>'<option value="'+f.id+'">'+esc(f.name)+'</option>').join('');
}
function showBulkPreview(){
  const plan = bulkPlan();
  const el = document.getElementById('bulkPreview');
  const btn = document.getElementById('bulkAddBtn');
  if(!plan.names.length){
    el.textContent = 'الصق الأسماء وهنوريك العدد قبل ما نضيف.';
    btn.disabled = true;
    return;
  }
  const fac = facultyById(plan.faculty);
  el.textContent = 'هنضيف ' + Math.min(plan.fresh.length, plan.room) + ' اسم في '
    + fac.parent + ' — ' + fac.name + ' — دفعة ' + plan.year
    + (plan.dup.length ? '، وهنسيب ' + plan.dup.length + ' مكرر' : '')
    + (plan.fresh.length > plan.room ? '، و' + (plan.fresh.length - plan.room) + ' مش هيكفيهم مكان في الدولاب' : '')
    + '. أول أسماء: ' + plan.fresh.slice(0,3).join('، ') + (plan.fresh.length>3 ? '…' : '');
  btn.disabled = !plan.fresh.length || !plan.room;
  btn.textContent = 'ضيف القائمة كلها (' + Math.min(plan.fresh.length, plan.room) + ')';
}
function addBulkList(){
  const plan = bulkPlan();
  const docs = {}; DOCS.forEach(d=>{ docs[d.id] = true; });
  let added = 0;
  plan.fresh.forEach(name=>{
    if(added >= plan.room) return;
    addFileRecord({name, nid:'—', seat:'—', faculty:plan.faculty, year:plan.year, docs});
    added++;
  });
  const skipped = plan.dup.length + Math.max(0, plan.fresh.length - added);
  const el = document.getElementById('bulkResult');
  el.className = 'import-result show';
  el.style.color = added ? 'var(--green)' : 'var(--red)';
  el.textContent = added
    ? 'تمام، ضفنا ' + added + ' ملف ووزعناهم على الرفوف'
      + (skipped ? '، وسيبنا ' + skipped + ' (مكرر أو مفيش مكان).' : '.')
    : 'مضفناش حاجة، كل الأسماء موجودة أصلًا أو مفيش مكان.';
  if(added) document.getElementById('bulkNames').value = '';
  refreshAll(); syncSuggestion(true); showBulkPreview();
  toast('ضفنا ' + added + ' ملف من القائمة');
}
function showAddTab(bulk){
  document.getElementById('bulkPanel').hidden = !bulk;
  document.getElementById('addForm').hidden = bulk;
  document.getElementById('tabBulk').classList.toggle('active', bulk);
  document.getElementById('tabSingle').classList.toggle('active', !bulk);
  if(bulk) showBulkPreview();
}
document.getElementById('bulkGroup').innerHTML =
  FACULTY_GROUPS.map(g=>'<option value="'+g.id+'">كلية '+esc(g.name)+'</option>').join('');
fillBulkPrograms();
document.getElementById('tabBulk').addEventListener('click', ()=>showAddTab(true));
document.getElementById('tabSingle').addEventListener('click', ()=>showAddTab(false));
document.getElementById('bulkGroup').addEventListener('change', ()=>{ fillBulkPrograms(); showBulkPreview(); });
document.getElementById('bulkFaculty').addEventListener('change', showBulkPreview);
document.getElementById('bulkYear').addEventListener('change', showBulkPreview);
document.getElementById('bulkNames').addEventListener('input', showBulkPreview);
document.getElementById('bulkAddBtn').addEventListener('click', addBulkList);
