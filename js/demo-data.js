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

  /* أسماء طلبة حوسبة وصناعة البرمجيات */
  const SW_NAMES = ["ابراهيم فارس بشير حماده قطب النجار", "ابراهيم محمد ابراهيم عبدالمقصود عثمان", "احمد حمدى عبيد عبدالعليم عطيه", "احمد رجب محمد محمود فايد", "احمد صلاح الدين محمد على ابراهيم", "احمد عادل محمود محمد حشيش", "احمد علاء احمد احمد النجار", "احمد علاء احمد النوبي محمود", "احمد كمال عبدالمولى عبدالفتاح حسن", "احمد مجاهد محمد سليمان ابوسليمان", "احمد محمد سعد قطب سعيد", "احمد محمد محمود محمد عبدالنبى", "اروة فهد عبدالدايم محمد بدوى", "اروى احمد ماهر على تركى", "اسراء اسلام حمزه احمد السيد", "الاء اشرف بركات زين بركات", "اميرة كيلانى عبدالستار عوض الجهمي", "اميره محمد مجاهد ابراهيم شحاته", "انجى معوض عبدالحميد فتحى هويدى", "انطونيوس ميلاد وهيب حكيم جورجى", "ايمان طارق منصور رمضان منصور حسن", "بسملة محمد الحصافى محمد ابوطور", "بسمه على حامد توفيق محمود", "بلال عبدالجواد محمد عبدالجواد", "بلال فايز حامد محمد ابوطيره", "تقى محمد عبدالفتاح السيد عيسى", "حبيبه محمود محمد محمود ندا", "حنين ربيع أحمد محمود ابراهيم محمود", "حنين محسن نصر فؤاد عبدالقوي", "حنين منصور احمد فتحى سيف الدين", "د.محمد عبدالمنعم", "دنيا احمد صلاح محمد البنبي", "دنيا سامح محمد حسن اللبودى", "رضوى رمضان عرفة علي طلبه", "رواء حسين عبدالفتاح خلف حسن", "روان قاسم عبدالقادر عبدالجليل التاع", "زياد أحمد حمدى محمد منصور", "زياد احمد عبدالمعطى عبدالسلام ابواحمد", "ستيفن هانى جيد شفيق جيد", "سلمى سمير مصطفى مصطفى نصر الدين", "سلمى شعبان موسى محمد موسى الحاج", "سمية عبداللطيف اسماعيل محروس", "سناء اسماعيل مرعى محمود مرعى", "شهد رضا حسيب كامل عوض", "شهد عبدالعظيم غنيمى محمد هلال", "شهد وليد عبدالمجيد قويدر", "عائشه اسامه عبدالسلام محمود حسين", "عبدالرحمن جابر عوض الله عبدالسلام", "عبدالرحمن حامد احمد كامل خضير", "عبدالرحمن محمود سعد حامد احمد", "عبدالعزيز عادل عبدالعزيز ابراهيم دسوقى", "عبدالله ايمن محمد محمد البكساوى", "عبدالله محى على على القماش", "علاء شرف الدين انصارى محمد الخويسكى", "علاء عرفات احمد محمد يوسف الشرقاوى", "على محمد سعد حميدة عبداللطيف", "عمر أسامة حسين رمضان عشبه", "عمر احمد محمد محروس القطوري", "عمر محمد جابر محمد احمد الغرباوى", "فارس عبدالمنعم احمد حسن السقيلى", "فاطمه رفعت فتح الله محمد ذكرى", "فرح محمد ربيع احمد ابراهيم", "كمال محمود كمال عبدالونيس عبدالرؤف", "ليالى سعد محمود محمود عبدالمنعم العضيمى", "مؤمن وليد محمد عبدالهادى حسن", "محمد اشرف بدرى محمد احمد", "محمد اشرف رمضان عبدالنبى مقاليه", "محمد حسن طلعت منصور صبرى", "محمد حسين راوى راغب ابراهيم", "محمد حسين كمال عبدربه الديب", "محمد رمضان عبدالسميع محمد التهامى", "محمد صبرى محمد عبدالخالق حسن", "محمود جمال حسن محمد حسين", "محمود محمد عبدالمقصود علي المغربي", "محمود محمد عيد محمود فيوض", "محمود محى الدين محمد فاضلى", "مديحه ابراهيم عبدالفتاح عبدالغنى", "مروان عبدالهادى جابر عبدالهادى عبدالهادى", "مروه محمد صالح محمود طلب", "مصطفى شعبان نصر ندا سالم ندا", "مصطفى نبيه عثمان احمد عثمان", "منه احمد حامد سليمان قاسم", "منه اشرف فايز يسن عبدالرازق", "منه الله شعبان محمد محمد الششتاوى", "منه على عبدالمحسن عبدالغنى", "مى هشام عصام عبدالقادر ناصر", "نور سعداوي احمد موسي على", "هايدى ياسر عيد عبدالجيد الملاح", "يوسف أحمد محمد صالح زيتون", "يوسف محمد احمد عبدالعظيم شحاته"];
  SW_NAMES.forEach((name,i)=>{
    raw.push({ id:++fileSeq, name, nid:'—', seat:String(5001+i),
      faculty:'sw', year:1, status:'in', holder:null, withdrawnAt:null,
      dueAt:null, reason:null, depositedAt:daysAgo(10), history:[] });
  });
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

  /* ترتيب ملفات حوسبة على رفوف دولاب 9 بالتساوي */
  raw.filter(f=>f.faculty==='sw').forEach((f,i)=>{
    f.cabinet=9; f.shelf=Math.floor(i/23)+1; f.pos=(i%23)+1;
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
