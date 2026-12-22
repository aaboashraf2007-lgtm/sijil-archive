"use strict";
/* القائمة والتنقل بين الصفحات */
const NAV = [
  {id:'overview', label:'نظرة عامة',    icon:'home'},
  {id:'faculties',label:'الكليات والأقسام',      icon:'cap'},
  {id:'search',   label:'فين مكانه؟',  icon:'search'},
  {id:'room',     label:'أوضة الشؤون',  icon:'room'},
  {id:'add',      label:'ضيف ملف جديد', icon:'plus'},
  {id:'log',      label:'سجل الحركات',  icon:'history'}
];
function renderNav(){
  const late = lateCount();
  document.getElementById('sideNav').innerHTML = NAV.map(n=>
    '<button class="nav-item'+(state.view===n.id?' active':'')+'" data-action="nav" data-view="'+n.id+'">'
    + icon(n.icon) + esc(n.label)
    + (n.id==='overview' && late ? '<span class="cnt alert" title="ملفات متأخرة">'+late+'</span>' : '')
    + (n.id==='faculties' ? '<span class="cnt">'+FACULTY_GROUPS.length+'</span>' : '')
    + (n.id==='search' ? '<span class="cnt">'+state.files.length+'</span>' : '')
    + '</button>').join('');
  document.getElementById('mobileNav').innerHTML = NAV.map(n=>
    '<button class="'+(state.view===n.id?'active':'')+'" data-action="nav" data-view="'+n.id+'">'
    + icon(n.icon) + esc(n.label)
    + (n.id==='overview' && late ? '<span class="m-cnt">'+late+'</span>' : '')
    + '</button>').join('');
  document.getElementById('bellBtn').innerHTML = icon('bell')
    + (late ? '<span class="bell-dot">'+late+'</span>' : '');
}
/* أزرار رجوع وتقديم وتحديث زي المتصفح */
let navStack = [], navPos = -1;
function navSnapshot(){
  return {view:state.view, group:state.selectedGroup, fac:state.selectedFaculty,
    cohort:state.selectedCohort, cab:state.selectedCabinet, shelf:state.selectedShelf};
}
function sameSnap(a,b){ return a && b && JSON.stringify(a)===JSON.stringify(b); }
function updateNavBtns(){
  const b=document.getElementById('navBackBtn'), f=document.getElementById('navFwdBtn');
  if(b) b.disabled = navPos<=0;
  if(f) f.disabled = navPos>=navStack.length-1;
}
function recordNav(){
  const snap = navSnapshot();
  if(sameSnap(snap, navStack[navPos])){ updateNavBtns(); return; }
  navStack = navStack.slice(0, navPos+1);
  navStack.push(snap); navPos++;
  if(navStack.length>60){ navStack.shift(); navPos--; }
  updateNavBtns();
}
function applyNav(snap){
  state.selectedGroup=snap.group; state.selectedFaculty=snap.fac;
  state.selectedCohort=snap.cohort; state.selectedCabinet=snap.cab; state.selectedShelf=snap.shelf;
  switchView(snap.view, true);
  updateNavBtns();
}
function navBack(){ if(navPos>0){ navPos--; applyNav(navStack[navPos]); } }
function navForward(){ if(navPos<navStack.length-1){ navPos++; applyNav(navStack[navPos]); } }
function navRefresh(){
  const btn=document.getElementById('navRefreshBtn');
  if(btn){ btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin'); }
  switchView(state.view, true);
}
function switchView(name, fromHistory){
  state.view = name;
  document.querySelectorAll('.view').forEach(v=> v.classList.toggle('active', v.id==='view-'+name));
  renderNav();
  if(name==='overview') renderOverview();
  if(name==='faculties') renderFaculties();
  if(name==='search') renderResults();
  if(name==='room') renderRoom();
  if(name==='log') renderLog();
  window.scrollTo({top:0});
  if(!fromHistory) recordNav(); else updateNavBtns();
}
