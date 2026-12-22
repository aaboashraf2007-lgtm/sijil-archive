"use strict";
/* بيانات تجريبية للعرض */
const MALE = ['أحمد','محمد','محمود','عمر','يوسف','كريم','علي','حسن','إبراهيم','مصطفى','خالد','طارق','عمرو','زياد','مازن','سيف','آدم','ياسين','وليد','سامح'];
const FEMALE = ['مريم','فاطمة','نور','هبة','سارة','منى','آية','دعاء','رنا','ياسمين','ندى','هاجر','إسراء','ملك','حبيبة','شهد','روان','بسملة','أسماء','دينا'];
const FATHERS = ['محمد','أحمد','محمود','علي','حسن','إبراهيم','السيد','عبد الرحمن','مصطفى','خالد','سامي','عادل','رضا','الشاذلي','فتحي','جمال'];
const FAMILIES = ['الشاذلي','النجار','منصور','الشريف','عثمان','بدوي','الحسيني','الشرقاوي','سالم','فرحات','زيدان','عوض','حماد','الشناوي','الدسوقي','عطية','مرسي','غانم','البحيري','عبد الله'];

let fileSeq = 0;
function makeNid(){
  const yy = 2 + Math.floor(rnd()*6), mm = 1 + Math.floor(rnd()*12), dd = 1 + Math.floor(rnd()*28);
  return '3'+pad(yy)+pad(mm)+pad(dd)+'18'+String(1000+Math.floor(rnd()*9000))+Math.floor(rnd()*10);
}
function makeName(used){
  for(let t=0;t<60;t++){
    const name = (rnd()<0.52?pick(MALE):pick(FEMALE))+' '+pick(FATHERS)+' '+pick(FATHERS)+' '+pick(FAMILIES);
    if(!used.has(name)){ used.add(name); return name; }
  }
  return pick(MALE)+' '+pick(FATHERS)+' '+pick(FAMILIES);
}

const state = {
  files:[], view:'overview', query:'',
  filters:{faculty:'all', year:'all', status:'all'},
  selectedCabinet:1, selectedShelf:null, highlightId:null, openId:null,
  selectedFaculty:null, highlightFaculty:null, searchHint:'', addDocs:{},
  roomMode:'plan', logType:'all', showAllResults:false
};

function buildDemoData(){
  const usedNames = new Set(), usedNids = new Set();
  const plan = [
    {faculty:'dent',count:22},{faculty:'pharm',count:17},{faculty:'eng',count:18},
    {faculty:'cs',count:20},{faculty:'biz',count:15},{faculty:'pt',count:14}
  ];
  let seatBase = 2100;
  const raw = [];
  plan.forEach(p=>{
    for(let i=0;i<p.count;i++){
      let nid = makeNid(); while(usedNids.has(nid)) nid = makeNid(); usedNids.add(nid);
      raw.push({ id:++fileSeq, name:makeName(usedNames), nid,
        seat:String(seatBase += 3+Math.floor(rnd()*9)),
        faculty:p.faculty, year:1+Math.floor(rnd()*4), status:'in',
        holder:null, withdrawnAt:null, dueAt:null, reason:null,
        depositedAt:daysAgo(40+Math.floor(rnd()*320)), history:[] });
    }
  });
  for(let i=0;i<12;i++){
    let nid = makeNid(); while(usedNids.has(nid)) nid = makeNid(); usedNids.add(nid);
    raw.push({ id:++fileSeq, name:makeName(usedNames), nid,
      seat:String(1200+Math.floor(rnd()*400)),
      faculty:pick(FACULTIES).id, year:'grad', status:'in', archive:true,
      holder:null, withdrawnAt:null, dueAt:null, reason:null,
      depositedAt:daysAgo(500+Math.floor(rnd()*500)), history:[] });
  }
  const byCabinet = {};
  raw.forEach(f=>{
    let cab;
    if(f.archive) cab = 8;
    else{
      const cabs = facultyById(f.faculty).cabinets;
      cab = cabs.length===1 ? cabs[0] : (f.year<=2 ? cabs[0] : cabs[1]);
    }
    f.cabinet = cab;
    (byCabinet[cab] = byCabinet[cab]||[]).push(f);
  });
  Object.values(byCabinet).forEach(list=>{
    list.sort((a,b)=> String(a.year).localeCompare(String(b.year)) || a.name.localeCompare(b.name,'ar'));
    const perShelf = Math.ceil(list.length/4), shelfPos = {1:0,2:0,3:0,4:0};
    list.forEach((f,i)=>{
      f.shelf = Math.min(4, Math.floor(i/perShelf)+1);
      shelfPos[f.shelf]++;
      if(rnd()<0.15 && shelfPos[f.shelf]<SHELF_SLOTS-1) shelfPos[f.shelf]++;
      f.pos = shelfPos[f.shelf];
    });
  });
  raw.forEach(f=>{
    f.history.push({type:'deposit', at:f.depositedAt, by:pick(EMPLOYEES), note:'تم وضع الملف في '+locText(f)});
    if(rnd()<0.3){
      const outAt = daysAgo(12+Math.floor(rnd()*70));
      const backAt = new Date(outAt.getTime() + (2+Math.floor(rnd()*6))*DAY);
      const by = pick(EMPLOYEES);
      f.history.push({type:'withdraw', at:outAt, by, note:pick(REASONS)});
      f.history.push({type:'return', at:backAt, by, note:'رجع إلى مكانه'});
    }
  });
  shuffle(raw.filter(f=>!f.archive)).slice(0,12).forEach((f,i)=>{
    const late = i>=8;
    const outDays = late ? 9+Math.floor(rnd()*10) : 1+Math.floor(rnd()*5);
    f.status = 'out'; f.holder = pick(EMPLOYEES); f.reason = pick(REASONS);
    f.withdrawnAt = daysAgo(outDays);
    f.dueAt = late ? daysAgo(1+Math.floor(rnd()*8)) : new Date(Date.now() + (2+Math.floor(rnd()*7))*DAY);
    f.history.push({type:'withdraw', at:f.withdrawnAt, by:f.holder, note:f.reason});
  });
  raw.forEach(f=>{
    f.docs = {};
    DOCS.forEach(d=>{ f.docs[d.id] = f.archive ? true : rnd() > 0.14; });
    if(!f.archive && rnd()<0.55) DOCS.forEach(d=>{ f.docs[d.id] = true; });
  });
  raw.forEach(f=> f.history.sort((a,b)=> b.at - a.at));
  state.files = raw;
}
