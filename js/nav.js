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
/* التنقل مع أسهم المتصفح نفسه: كل شاشة ليها مكان في تاريخ كروم */
function navSnapshot(){
  return {sijil:1, view:state.view, group:state.selectedGroup, fac:state.selectedFaculty,
    cohort:state.selectedCohort, cab:state.selectedCabinet, shelf:state.selectedShelf};
}
function sameSnap(a,b){
  return !!(a && b && a.view===b.view && a.group===b.group && a.fac===b.fac
    && String(a.cohort||'')===String(b.cohort||'')
    && String(a.cab||'')===String(b.cab||'') && String(a.shelf||'')===String(b.shelf||''));
}
function snapHash(snap){
  let h = '#/' + snap.view;
  if(snap.view==='faculties'){
    if(snap.group) h += '/' + encodeURIComponent(snap.group);
    if(snap.fac) h += '/' + encodeURIComponent(snap.fac);
    if(snap.cohort) h += '/' + encodeURIComponent(snap.cohort);
  }
  if(snap.view==='room' && snap.cab){
    h += '/' + snap.cab;
    if(snap.shelf) h += '/' + snap.shelf;
  }
  return h;
}
function parseHash(){
  const parts = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean)
    .map(x=>{ try{ return decodeURIComponent(x); }catch(e){ return x; } });
  const views = NAV.map(n=>n.id);
  const snap = {sijil:1, view:views.includes(parts[0]) ? parts[0] : 'overview',
    group:null, fac:null, cohort:null, cab:null, shelf:null};
  if(snap.view==='faculties'){
    snap.group = parts[1] || null; snap.fac = parts[2] || null; snap.cohort = parts[3] || null;
  }
  if(snap.view==='room'){
    snap.cab = parts[1] ? +parts[1] : null; snap.shelf = parts[2] ? +parts[2] : null;
  }
  return snap;
}
function recordNav(replace){
  const snap = navSnapshot(), hash = snapHash(snap);
  if(!replace && sameSnap(snap, history.state) && location.hash===hash) return;
  try{
    if(replace) history.replaceState(snap, '', hash);
    else history.pushState(snap, '', hash);
  }catch(e){ if(location.hash!==hash) location.hash = hash; }
}
function applyNav(snap){
  if(!snap) snap = parseHash();
  state.selectedGroup = snap.group || null;
  state.selectedFaculty = snap.fac || null;
  state.selectedCohort = snap.cohort || null;
  state.selectedCabinet = snap.cab || null;
  state.selectedShelf = snap.shelf || null;
  switchView(snap.view || 'overview', true);
}
function initNav(){
  const snap = (history.state && history.state.sijil) ? history.state : parseHash();
  applyNav(snap);
  recordNav(true);
}
window.addEventListener('popstate', function(e){
  applyNav((e.state && e.state.sijil) ? e.state : parseHash());
});
window.addEventListener('hashchange', function(){
  const snap = parseHash();
  if(!sameSnap(snap, navSnapshot())) applyNav(snap);
});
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
  if(!fromHistory) recordNav();
}
