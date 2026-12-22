"use strict";
/* الكليات والدواليب والموظفين */
const FACULTIES = [
  {id:'dent',  name:'طب الأسنان',          color:'#175CD3', cabinets:[1,2]},
  {id:'pharm', name:'الصيدلة',             color:'#067647', cabinets:[3]},
  {id:'eng',   name:'الهندسة',             color:'#DC6803', cabinets:[4]},
  {id:'cs',    name:'الحاسبات والمعلومات', color:'#6941C6', cabinets:[5]},
  {id:'biz',   name:'إدارة الأعمال',       color:'#C01048', cabinets:[6]},
  {id:'pt',    name:'العلاج الطبيعي',      color:'#0E7490', cabinets:[7]}
];
const CABINETS = {
  1:'طب الأسنان', 2:'طب الأسنان', 3:'الصيدلة', 4:'الهندسة',
  5:'الحاسبات والمعلومات', 6:'إدارة الأعمال', 7:'العلاج الطبيعي', 8:'ملفات الخريجين'
};
const SHELF_SLOTS = 10;            /* مواضع ظاهرة على كل رف */
const CAB_CAPACITY = SHELF_SLOTS * 4;
const EMPLOYEES = ['أ. منى الشاذلي','أ. كريم عادل','أ. هبة سامي','أ. محمود رضا'];
const REASONS = ['استخراج بيان حالة','مراجعة ملف تحويل','استخراج شهادة قيد','تحديث بيانات الطالب','اعتماد نتيجة','مراجعة ملف التقديم'];
const YEAR_LABEL = {1:'الفرقة الأولى',2:'الفرقة الثانية',3:'الفرقة الثالثة',4:'الفرقة الرابعة',grad:'خريج'};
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
