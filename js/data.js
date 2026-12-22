"use strict";
/* كليات الجامعة وأقسام كل كلية والدواليب */
const FACULTY_GROUPS = [
  {id:'vet',       name:'الطب البيطري', color:'#B54708'},
  {id:'nursing',   name:'التمريض', color:'#0E7490'},
  {id:'computers', name:'الحاسبات والمعلومات والذكاء الاصطناعي', color:'#175CD3'},
  {id:'business',  name:'الأعمال', color:'#363F72'},
  {id:'pharmacy',  name:'الصيدلة', color:'#027A48'},
  {id:'science',   name:'العلوم', color:'#6941C6'}
];
const FACULTIES = [
  {id:'vet',     name:'الطب البيطري', parent:'الطب البيطري', group:'vet', color:'#B54708', cabinets:[1]},
  {id:'nursing', name:'علوم التمريض', parent:'التمريض', group:'nursing', color:'#0E7490', cabinets:[2]},
  {id:'sw',      name:'حوسبة وصناعة البرمجيات', dept:'حوسبة وصناعة البرمجيات', sub:'علوم الحاسب CS', parent:'العلوم', group:'science', color:'#027A48', cabinets:[3]},
  {id:'ai',      name:'الذكاء الاصطناعي والروبوتات', parent:'الحاسبات والمعلومات والذكاء الاصطناعي', group:'computers', color:'#6941C6', cabinets:[4]},
  {id:'cyber',   name:'الأمن السيبراني والأدلة الجنائية', parent:'الحاسبات والمعلومات والذكاء الاصطناعي', group:'computers', color:'#175CD3', cabinets:[5]},
  {id:'acct',    name:'المحاسبة والتمويل', parent:'الأعمال', group:'business', color:'#DC6803', cabinets:[6]},
  {id:'bis',     name:'نظم معلومات الأعمال', parent:'الأعمال', group:'business', color:'#363F72', cabinets:[7]},
  /* الصيدلة والعلوم فتحوا السنة دي، أول دفعة 2026 ولسه مفيش أسماء */
  {id:'pharm',   name:'فارم دي صيدلة إكلينيكية', parent:'الصيدلة', group:'pharmacy', color:'#027A48', cabinets:[8], cohorts:['2026']},
  {id:'labs',    name:'التحاليل البيولوجية والكيميائية التطبيقية', parent:'العلوم', group:'science', color:'#6941C6', cabinets:[9], cohorts:['2026']}
];
function deptName(f){ return f.dept || f.name; }
const GRAD_CABINET = 10;
const CABINETS = {
  1:'الطب البيطري', 2:'علوم التمريض',
  3:'حوسبة وصناعة البرمجيات', 4:'الذكاء الاصطناعي والروبوتات',
  5:'الأمن السيبراني والأدلة الجنائية',
  6:'المحاسبة والتمويل', 7:'نظم معلومات الأعمال',
  8:'فارم دي صيدلة إكلينيكية', 9:'التحاليل البيولوجية والكيميائية التطبيقية',
  10:'ملفات الخريجين'
};
const CABINET_LIST = [1,2,3,4,5,6,7,8,9,10];
const COHORTS = ['2025','2026'];
const SHELF_SLOTS = 100;           /* كل رف يشيل 100 ملف، والدولاب 400 */
const CAB_CAPACITY = SHELF_SLOTS * 4;
const EMPLOYEES = ['أ. منى الشاذلي','أ. كريم عادل','أ. هبة سامي','أ. محمود رضا'];
const REASONS = ['استخراج بيان حالة','مراجعة ملف تحويل','استخراج شهادة قيد','تحديث بيانات الطالب','اعتماد نتيجة','مراجعة ملف التقديم'];
const YEAR_LABEL = {1:'الفرقة الأولى',2:'الفرقة الثانية',3:'الفرقة الثالثة',4:'الفرقة الرابعة','2025':'دفعة 2025','2026':'دفعة 2026',grad:'خريج'};
const STATUS_LABEL = {in:'موجود على الرف', out:'مسحوب', late:'متأخر', closed:'مقفل'};
/* ورق ملف الطالب عند الاستلام */
const DOCS = [
  {id:'birth', label:'شهادة الميلاد'},
  {id:'nomination', label:'بطاقة الترشيح'},
  {id:'photos', label:'صور شخصية'},
  {id:'receipt', label:'إيصال المصروفات'},
  {id:'form', label:'استمارة الالتحاق'},
  {id:'idcopy', label:'صورة البطاقة'}
];
