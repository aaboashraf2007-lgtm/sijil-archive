"use strict";
/* سحب ونقل وقفل الملف */
function openModal(id){ document.getElementById(id).classList.add('show'); }
function closeModals(){ document.querySelectorAll('.modal-wrap').forEach(m=>m.classList.remove('show')); }
let modalFileId = null;
function openWithdraw(id){
  const f = fileById(id); if(!f) return;
  modalFileId = id;
  document.getElementById('wdSub').textContent =
    'هتسحب ملف '+f.name+' من '+locText(f)+'. مكان الملف على الرف هيفضل محفوظ لحد ما يرجع.';
  document.getElementById('wdDue').value = new Date(Date.now()+7*DAY).toISOString().slice(0,10);
  openModal('withdrawModal');
}
function openReturn(id){
  const f = fileById(id); if(!f) return;
  modalFileId = id;
  document.getElementById('rtSub').textContent =
    'هترجّع ملف '+f.name+' مكانه في '+locText(f)+'، وهنقفل سجل السحب اللي مع '+f.holder+'.';
  openModal('returnModal');
}
function openLabel(id){
  const f = fileById(id); if(!f) return;
  const fac = facultyById(f.faculty);
  document.getElementById('labelCard').innerHTML =
    '<div class="lc-uni">جامعة دمنهور الأهلية — شؤون الطلاب • أرشيف الملفات</div>'
    + '<div class="lc-name">'+esc(f.name)+'</div>'
    + '<div class="lc-sub">'+esc(fac.name)+' • '+YEAR_LABEL[f.year]+' • رقم جلوس <span class="ltr">'+esc(f.seat)+'</span></div>'
    + '<canvas id="labelQr" width="300" height="300"></canvas>'
    + '<div class="lc-loc">'+locText(f)+'</div>'
    + '<div class="lc-code mono ltr">'+locCode(f)+'</div>';
  drawQR(document.getElementById('labelQr'), 'SIJIL|'+locCode(f)+'|'+f.name+'|'+f.nid, 300);
  openModal('labelModal');
}

/* نقل الملف وقفله */
function openTransfer(id){
  const f = fileById(id); if(!f) return;
  modalFileId = id;
  document.getElementById('trSub').textContent =
    'ملف '+f.name+' دلوقتي في '+locText(f)+'. اختار مكانه الجديد وهنسجل النقل في سجل الحركات.';
  document.getElementById('trCabinet').innerHTML =
    [1,2,3,4,5,6,7,8].map(c=>'<option value="'+c+'"'+(c===f.cabinet?' selected':'')+'>دولاب '+c+' — '+esc(CABINETS[c])+'</option>').join('');
  document.getElementById('trShelf').value = String(leastFullShelf(f.cabinet));
  syncTransferNote();
  openModal('transferModal');
}
function syncTransferNote(){
  const cab = +document.getElementById('trCabinet').value;
  const shelf = +document.getElementById('trShelf').value;
  document.getElementById('trNote').textContent =
    'الملف هيتحط في موضع '+nextPos(cab,shelf)+' على رف '+shelf+' (الرف فيه '+shelfFiles(cab,shelf).length+' ملف دلوقتي).';
}
function openCloseFile(id){
  const f = fileById(id); if(!f) return;
  modalFileId = id;
  document.getElementById('clSub').textContent =
    'هتقفل ملف '+f.name+' نهائيًا وهيتشال من مكانه في '+locText(f)
    + '. هيفضل باين في البحث والسجل، وتقدر تفتحه تاني لو احتجته.';
  openModal('closeModal');
}
