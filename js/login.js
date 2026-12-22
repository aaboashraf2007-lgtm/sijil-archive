"use strict";
/* الدخول: حسابات تجريبية للعرض */
const USERS = {
  admin:    {pass:'1234', name:'الأدمن',        role:'أدمن',  admin:true},
  employee: {pass:'1234', name:'موظف الشؤون',  role:'موظف',  admin:false}
};
let currentUser = null;
function isAdmin(){ return !!(currentUser && currentUser.admin); }

function showLoginError(msg){
  const box = document.getElementById('loginError');
  box.textContent = msg;
  box.classList.add('show');
}
function enterApp(code){
  const user = USERS[code];
  if(!user) return false;
  currentUser = user;
  try{ sessionStorage.setItem('sijilUser', code); }catch(e){}
  document.body.classList.add('logged-in');
  document.getElementById('sideUserName').textContent = user.name;
  document.getElementById('sideUserRole').textContent = user.role;
  document.querySelector('.u-name').textContent = user.name;
  document.querySelector('.u-role').textContent = user.role;
  /* ارجع لنفس الشاشة اللي في العنوان، عشان التحديث ما يرجعكش للأول */
  applyNav(parseHash());
  const wanted = new URLSearchParams(location.search).get('file');
  if(wanted && fileById(+wanted)) openFile(+wanted);
  return true;
}
function doLogin(){
  const code = document.getElementById('loginCode').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value;
  const user = USERS[code];
  if(!user || user.pass !== pass){
    showLoginError('كود المستخدم أو كلمة المرور غلط، جرّب تاني');
    return;
  }
  enterApp(code);
}
/* التحديث يخليك داخل ونفس الشاشة */
function restoreLogin(){
  let code = null;
  try{ code = sessionStorage.getItem('sijilUser'); }catch(e){}
  if(code) enterApp(code);
}
function doLogout(){
  currentUser = null;
  try{ sessionStorage.removeItem('sijilUser'); }catch(e){}
  closeDrawer(); closeModals(); hideGlobalResults();
  document.body.classList.remove('logged-in');
  document.getElementById('loginPass').value = '';
  document.getElementById('loginCode').focus();
}
document.getElementById('loginBtn').onclick = doLogin;
document.getElementById('loginPass').addEventListener('keydown', function(e){
  if(e.key === 'Enter') doLogin();
});
document.getElementById('loginCode').addEventListener('keydown', function(e){
  if(e.key === 'Enter') document.getElementById('loginPass').focus();
});
document.getElementById('eyeBtn').onclick = function(){
  const pass = document.getElementById('loginPass');
  pass.type = pass.type === 'password' ? 'text' : 'password';
};
document.getElementById('forgotLink').onclick = function(){
  showLoginError('دي نسخة تجريبية، كلّم الأدمن يرجّعلك كلمة المرور');
};
document.getElementById('logoutBtn').onclick = doLogout;
document.getElementById('mobileLogoutBtn').onclick = doLogout;
