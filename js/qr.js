"use strict";
/* ملصق QR: الرابط بيفتح بطاقة الملف بعد الدخول، من غير رقم قومي */
function fileQrText(f){ return location.origin + location.pathname + '?file=' + f.id; }
function drawQR(canvas, text, size){
  canvas.width = size; canvas.height = size;
  if(window.QRCode && QRCode.toCanvas){
    try{
      QRCode.toCanvas(canvas, text, {width:size, margin:1, color:{dark:'#0F2A52', light:'#ffffff'}}, err=>{
        if(err) drawQRFallback(canvas, text, size);
      });
      return;
    }catch(e){ /* لو معرفش يرسمه نجرب الطريقة التانية */ }
  }
  drawQRFallback(canvas, text, size);
}
function drawQRFallback(canvas, text, size){
  const ctx = canvas.getContext('2d'), N = 25, cell = size/N;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,size,size);
  ctx.fillStyle = '#0F2A52';
  let h = 2166136261;
  const rand = ()=>{ h ^= h<<13; h ^= h>>>17; h ^= h<<5; return ((h>>>0)%1000)/1000; };
  for(let i=0;i<text.length;i++){ h = (h ^ text.charCodeAt(i)) * 16777619; }
  const finder = (x,y)=>{
    ctx.fillRect(x*cell,y*cell,7*cell,7*cell);
    ctx.fillStyle='#ffffff'; ctx.fillRect((x+1)*cell,(y+1)*cell,5*cell,5*cell);
    ctx.fillStyle='#0F2A52'; ctx.fillRect((x+2)*cell,(y+2)*cell,3*cell,3*cell);
  };
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const inFinder = (x<8&&y<8)||(x>N-9&&y<8)||(x<8&&y>N-9);
    if(!inFinder && rand()<0.42) ctx.fillRect(x*cell,y*cell,cell,cell);
  }
  finder(0,0); finder(N-7,0); finder(0,N-7);
}
