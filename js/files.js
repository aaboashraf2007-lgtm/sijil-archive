"use strict";
/* التعامل مع الملفات والأماكن */
function fileById(id){ return state.files.find(f=>f.id===id); }
function cabinetFiles(cab){ return state.files.filter(f=>f.cabinet===cab && !f.closed); }
function shelfFiles(cab,shelf){ return state.files.filter(f=>f.cabinet===cab && f.shelf===shelf && !f.closed).sort((a,b)=>a.pos-b.pos); }
function activeFiles(){ return state.files.filter(f=>!f.closed); }
function missingDocs(f){ return DOCS.filter(d=> !(f.docs && f.docs[d.id])); }
function filesWithMissing(){ return activeFiles().filter(f=> missingDocs(f).length); }
function cabinetFill(cab){ return Math.min(100, Math.round(cabinetFiles(cab).length/CAB_CAPACITY*100)); }
function shelfFill(cab,shelf){ return Math.min(100, Math.round(shelfFiles(cab,shelf).length/SHELF_SLOTS*100)); }
function nextPos(cab,shelf){
  const used = new Set(shelfFiles(cab,shelf).map(f=>f.pos));
  let p = 1; while(used.has(p)) p++;
  return p;
}
function leastFullShelf(cab){
  let best=1, bestN=Infinity;
  for(let s=1;s<=4;s++){ const n=shelfFiles(cab,s).length; if(n<bestN){bestN=n;best=s;} }
  return best;
}
/* بنختار أنسب مكان فاضي للملف الجديد */
function suggestLocation(facultyId){
  const cabs = facultyById(facultyId).cabinets;
  let cab = cabs[0], bestN = Infinity;
  cabs.forEach(c=>{ const n=cabinetFiles(c).length; if(n<bestN){bestN=n;cab=c;} });
  const shelf = leastFullShelf(cab);
  return {cabinet:cab, shelf, pos:nextPos(cab,shelf)};
}
function lateCount(){ return state.files.filter(f=>statusOf(f)==='late').length; }
