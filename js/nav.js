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
function switchView(name){
  state.view = name;
  document.querySelectorAll('.view').forEach(v=> v.classList.toggle('active', v.id==='view-'+name));
  renderNav();
  if(name==='overview') renderOverview();
  if(name==='faculties') renderFaculties();
  if(name==='search') renderResults();
  if(name==='room') renderRoom();
  if(name==='log') renderLog();
  window.scrollTo({top:0});
}
