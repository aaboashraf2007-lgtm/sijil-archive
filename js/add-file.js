"use strict";
/* إضافة ملف جديد */
function fillPrograms(groupId){
  /* البرامج بتتغير حسب الكلية المختارة */
  const list = FACULTIES.filter(f=>f.group===groupId);
  document.getElementById('inFaculty').innerHTML =
    list.map(f=>'<option value="'+f.id+'">'+esc(f.name)+'</option>').join('');
}
function populateAddForm(){
  document.getElementById('inGroup').innerHTML =
    FACULTY_GROUPS.map(g=>'<option value="'+g.id+'">كلية '+esc(g.name)+'</option>').join('');
  fillPrograms(document.getElementById('inGroup').value);
  document.getElementById('inCabinet').innerHTML =
    CABINET_LIST.map(c=>'<option value="'+c+'">دولاب '+c+' — '+esc(CABINETS[c])+'</option>').join('');
  document.getElementById('facultyFilter').innerHTML =
    '<option value="all">كل البرامج</option>' + FACULTIES.map(f=>'<option value="'+f.id+'">'+esc(f.parent)+' — '+esc(f.name)+'</option>').join('');
  document.getElementById('wdEmployee').innerHTML = EMPLOYEES.map(e=>'<option>'+esc(e)+'</option>').join('');
  document.getElementById('wdReason').innerHTML = REASONS.map(r=>'<option>'+esc(r)+'</option>').join('');
  renderDocChips();
  syncSuggestion(true);
}
function renderDocChips(){
  document.getElementById('docChips').innerHTML = DOCS.map(d=>{
    const on = !!state.addDocs[d.id];
    return '<button type="button" class="doc-chip'+(on?' on':'')+'" data-action="add-doc" data-doc="'+d.id+'" '
      + 'aria-pressed="'+on+'"><span class="dc-box">'+icon('check','sm')+'</span>'+esc(d.label)+'</button>';
  }).join('');
  const missing = DOCS.filter(d=>!state.addDocs[d.id]);
  const note = document.getElementById('docsNote');
  if(missing.length){
    note.style.color = 'var(--amber)';
    note.textContent = 'لسه ناقص: ' + missing.map(d=>d.label).join('، ')
      + '. تقدر تسجل الملف دلوقتي وتكمل الورق بعدين، وهنفكرك بيه.';
  } else {
    note.style.color = 'var(--green)';
    note.textContent = 'تمام، ورق الطالب كامل.';
  }
}
function syncSuggestion(fromFaculty){
  const facultyId = document.getElementById('inFaculty').value;
  const cabSel = document.getElementById('inCabinet'), shelfSel = document.getElementById('inShelf');
  if(fromFaculty){
    const s = suggestLocation(facultyId);
    cabSel.value = String(s.cabinet); shelfSel.value = String(s.shelf);
  }
  const cab = +cabSel.value, shelf = +shelfSel.value, pos = nextPos(cab,shelf);
  const pct = shelfFill(cab,shelf);
  document.getElementById('suggestCard').innerHTML =
    '<h3>'+icon('pin')+'أنسب مكان للملف ده</h3>'
    + '<div class="suggest-loc">دولاب '+cab+' — رف '+shelf+' — موضع '+pos+'</div>'
    + '<p class="suggest-note">دولاب '+cab+' هو دولاب '+esc(CABINETS[cab])+'، ورف '+shelf
    + ' هو أفضى رف فيه دلوقتي ('+shelfFiles(cab,shelf).length+' ملف، '+pct+'٪ مليان). '
    + 'لو عايز مكان تاني، غيّر الدولاب أو الرف من النموذج.</p>'
    + '<div class="heat-bar" style="margin-top:14px"><i style="width:'+pct+'%;background:'+heatColor(pct)+'"></i></div>'
    + '<p class="suggest-note" style="margin-top:10px">بعد ما تضيف الملف، هتظهر لك بطاقته وفيها ملصق QR تطبع وتلزقه على الملف الورقي.</p>';
}
function addFileRecord(data){
  const loc = data.cabinet ? {cabinet:data.cabinet, shelf:data.shelf, pos:nextPos(data.cabinet,data.shelf)}
                           : suggestLocation(data.faculty);
  const f = { id:++fileSeq, name:data.name, nid:data.nid, seat:data.seat||'—',
    faculty:data.faculty, year:data.year, status:'in',
    cabinet:loc.cabinet, shelf:loc.shelf, pos:loc.pos,
    holder:null, withdrawnAt:null, dueAt:null, reason:null,
    docs:data.docs || {}, photo:data.photo || null, depositedAt:new Date(), history:[] };
  f.history.push({type:'deposit', at:new Date(), by:(currentUser?currentUser.name:EMPLOYEES[0]), note:'تم وضع الملف في '+locText(f), loc:locText(f)});
  state.files.push(f);
  return f;
}
function parseCsvLine(line){
  const out=[]; let cur='', inQ=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(inQ){ if(ch==='"'){ if(line[i+1]==='"'){cur+='"';i++;} else inQ=false; } else cur+=ch; }
    else if(ch==='"') inQ=true;
    else if(ch===','){ out.push(cur.trim()); cur=''; }
    else cur+=ch;
  }
  out.push(cur.trim());
  return out;
}
function importCsv(text){
  const lines = text.split(/\r?\n/).filter(l=>l.trim());
  let added=0, skipped=0;
  lines.forEach((line,idx)=>{
    if(idx===0 && /الاسم|name/i.test(line)) return;
    const cols = parseCsvLine(line);
    const name = cols[0], nid = String(cols[1]||'').replace(/\D/g,''), seat = cols[2];
    const facultyName = cols[3], yearRaw = cols[4];
    const code = String(seat||'').trim();
    if(!name || (nid && nid.length!==14) || (nid && state.files.some(f=>f.nid===nid))
       || (code && state.files.some(f=>String(f.seat).toLowerCase()===code.toLowerCase()))){ skipped++; return; }
    const fac = facultyName && FACULTIES.find(f=> normalizeAr(facultyName).includes(normalizeAr(f.name))
                                || normalizeAr(f.name).includes(normalizeAr(facultyName)));
    if(!fac){ skipped++; return; }
    let year = parseInt(String(yearRaw||'').replace(/[^\d]/g,''),10);
    if(year===2025 || year===2026) year = String(year);
    else if(!(year>=1&&year<=4)){
      const y = normalizeAr(yearRaw||'');
      year = y.includes('ثاني')?2 : y.includes('ثالث')?3 : y.includes('رابع')?4 : 1;
    }
    const docs = {}; DOCS.forEach(d=>{ docs[d.id] = true; });
    addFileRecord({name, nid:nid||'—', seat:code||'—', faculty:fac.id, year, docs});
    added++;
  });
  return {added, skipped};
}
