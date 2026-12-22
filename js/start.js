"use strict";
/* تشغيل الصفحة */
document.getElementById('gsIcon').innerHTML = icon('search');
document.getElementById('ovRoomBtn').innerHTML = icon('room')+'شوف الأوضة';
document.getElementById('ovAddBtn').innerHTML = icon('plus')+'ضيف ملف جديد';
document.getElementById('addSubmit').innerHTML = icon('plus')+'ضيف الملف للأرشيف';
document.getElementById('csvSummary').innerHTML = icon('upload')+'عندك ملفات كتير؟ ضيفهم مرة واحدة من ملف Excel / CSV';
document.getElementById('csvTemplateBtn').innerHTML = icon('download')+'نزّل القالب';
document.getElementById('csvUploadLbl').innerHTML = icon('upload')+'ارفع الملف';
document.getElementById('reportCopyBtn').innerHTML = icon('copy')+'انسخ التقرير';
document.getElementById('reportExcelBtn').innerHTML = icon('download')+'تنزيل تقرير اليوم Excel';

/* دوس على سِجِل يرجعك للقايمة الرئيسية */
document.getElementById('brandHome').onclick = function(){ switchView('overview'); };

document.getElementById('navBackBtn').innerHTML = icon('arrowR');
document.getElementById('navFwdBtn').innerHTML = icon('arrowL');
document.getElementById('navRefreshBtn').innerHTML = icon('refresh');
document.getElementById('navBackBtn').onclick = navBack;
document.getElementById('navFwdBtn').onclick = navForward;
document.getElementById('navRefreshBtn').onclick = navRefresh;

buildStudents();
populateAddForm();
switchView('overview');
