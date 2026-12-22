"use strict";
/* الحفظ على Firebase: نفس مشروع التحضير، في مجموعة لوحدها اسمها sijil */
/* لو النت قطع أو القواعد لسه ما اتفعلتش، الموقع يشتغل بالبيانات اللي جواه عادي */
let fbDoc = null;          /* مكان الحفظ في Firestore */
let fbReady = false;       /* خلصنا التحميل الأول؟ */
let fbBlocked = false;     /* القواعد منعت الحفظ؟ */
let lastSavedText = '';    /* آخر نسخة اتحفظت، عشان ما نحفظش على الفاضي */

/* نحول التواريخ لنص قبل الحفظ، ونرجعها تواريخ بعد التحميل */
function filesToText(){
  return JSON.stringify(state.files, function(k, v){
    return (this[k] instanceof Date) ? {__date: this[k].toISOString()} : v;
  });
}
function filesFromText(text){
  return JSON.parse(text, function(k, v){
    return (v && v.__date) ? new Date(v.__date) : v;
  });
}

/* نحفظ كل الملفات والحركات مرة واحدة */
function saveToFirebase(){
  if(!fbReady || !fbDoc || fbBlocked) return;
  const text = filesToText();
  if(text === lastSavedText) return;
  lastSavedText = text;
  fbDoc.set({filesText: text, fileSeq: fileSeq, count: state.files.length,
             updatedAt: new Date().toISOString()})
    .catch(function(err){
      fbBlocked = true;
      console.warn('Firebase save blocked:', err && err.code);
      if(typeof toast === 'function')
        toast('الحفظ على Firebase لسه محتاج تفعيل القواعد من الكونسول');
    });
}

/* أول ما الصفحة تفتح: نجيب البيانات من Firebase، ولو فاضية نرفع الـ677 */
function loadFromFirebase(){
  if(typeof firebase === 'undefined' || !firebase.firestore){
    console.warn('Firebase SDK not loaded, working offline');
    return;
  }
  try{
    if(!firebase.apps.length) return; /* init.js ما اشتغلش */
    fbDoc = firebase.firestore().collection('sijil').doc('state');
  }catch(e){ console.warn('Firebase init failed', e); return; }

  const start = function(){
    fbDoc.get().then(function(snap){
      if(snap.exists && snap.data().filesText){
        const loaded = filesFromText(snap.data().filesText);
        if(Array.isArray(loaded) && loaded.length){
          state.files = loaded;
          fileSeq = snap.data().fileSeq || loaded.length;
          lastSavedText = snap.data().filesText;
          console.log('Sijil loaded from Firebase:', loaded.length, 'files');
        }
      }else{
        console.log('Sijil Firebase empty, seeding built-in data');
      }
      fbReady = true;
      saveToFirebase(); /* لو كانت فاضية، دي أول نسخة بتترفع */
      switchView(state.view, true);
      const wanted = new URLSearchParams(location.search).get('file');
      if(wanted && currentUser && fileById(+wanted)) openFile(+wanted);
    }).catch(function(err){
      fbBlocked = true;
      console.warn('Firebase load blocked:', err && err.code);
    });
  };

  /* دخول مجهول زي طلبة التحضير، عشان القواعد تقبلنا */
  if(firebase.auth){
    firebase.auth().signInAnonymously().then(start).catch(function(err){
      console.warn('Anonymous auth failed:', err && err.code);
      start();
    });
  }else start();

  /* أي تعديل (إضافة، قائمة، سحب، إرجاع) بيتحفظ لوحده كل 3 ثواني */
  setInterval(saveToFirebase, 3000);
  window.addEventListener('beforeunload', saveToFirebase);
}
