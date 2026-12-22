"use strict";
/* عمل ملف Excel وتنزيله */
const CRC_TABLE = (()=>{ const t=[]; for(let n=0;n<256;n++){ let c=n;
  for(let k=0;k<8;k++) c = (c&1) ? (0xEDB88320 ^ (c>>>1)) : (c>>>1); t[n]=c>>>0; } return t; })();
function crc32(bytes){
  let c = 0xFFFFFFFF;
  for(let i=0;i<bytes.length;i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c>>>8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function zipStore(files){
  const enc = new TextEncoder();
  const now = new Date();
  const dosTime = ((now.getHours()&31)<<11) | ((now.getMinutes()&63)<<5) | ((now.getSeconds()>>1)&31);
  const dosDate = (((Math.max(1980,now.getFullYear())-1980)&127)<<9) | (((now.getMonth()+1)&15)<<5) | (now.getDate()&31);
  const chunks = [], central = [];
  let offset = 0;
  files.forEach(file=>{
    const name = enc.encode(file.name), data = enc.encode(file.data), crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0,0x04034b50,true); local.setUint16(4,20,true);
    local.setUint16(6,0x0800,true); local.setUint16(8,0,true);
    local.setUint16(10,dosTime,true); local.setUint16(12,dosDate,true);
    local.setUint32(14,crc,true); local.setUint32(18,data.length,true);
    local.setUint32(22,data.length,true); local.setUint16(26,name.length,true);
    chunks.push(new Uint8Array(local.buffer), name, data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0,0x02014b50,true); cen.setUint16(4,20,true); cen.setUint16(6,20,true);
    cen.setUint16(8,0x0800,true); cen.setUint16(10,0,true);
    cen.setUint16(12,dosTime,true); cen.setUint16(14,dosDate,true);
    cen.setUint32(16,crc,true); cen.setUint32(20,data.length,true);
    cen.setUint32(24,data.length,true); cen.setUint16(28,name.length,true);
    cen.setUint32(42,offset,true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + data.length;
  });
  const centralSize = central.reduce((n,c)=>n+c.length,0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true); end.setUint16(10,files.length,true);
  end.setUint32(12,centralSize,true); end.setUint32(16,offset,true);
  const all = chunks.concat(central, [new Uint8Array(end.buffer)]);
  const out = new Uint8Array(all.reduce((n,c)=>n+c.length,0));
  let pos = 0; all.forEach(c=>{ out.set(c,pos); pos += c.length; });
  return out;
}
function buildReportWorkbook(){
  const now = new Date(), r = reportData(), moves = reportMoveRows();
  const title = 'تقرير أرشيف شؤون الطلاب — ' + fmtDate(now);
  const sub = 'جامعة دمنهور الأهلية — غرفة شؤون الطلاب';

  /* أول ورقة: ملخص اليوم */
  const sumRows = [
    {h:34, cells:[{v:title,s:1},{v:'',s:1}]},
    {h:24, cells:[{v:sub,s:2},{v:'',s:2}]},
    {h:10, cells:[{v:''},{v:''}]},
    {h:28, cells:[{v:'البند',s:3},{v:'العدد',s:3}]}
  ];
  reportSummaryRows().forEach(row=>{
    sumRows.push({h:24, cells:[{v:row[0],s:6},{v:row[1],s:7,k:'n'}]});
  });
  if(r.lateN) sumRows.push({h:26, cells:[
    {v:'تنبيه: فيه ' + r.lateN + ' ملف متأخر، تابعهم بكرة أول حاجة.',s:10},{v:'',s:10}]});
  if(r.missingN) sumRows.push({h:26, cells:[
    {v:'تنبيه: فيه ' + r.missingN + ' ملف ورقه ناقص، كمّل ورقهم من الطلاب.',s:10},{v:'',s:10}]});
  const sumMerges = ['A1:B1','A2:B2'];
  sumRows.forEach((row,i)=>{ if(row.cells[0].s===10) sumMerges.push('A'+(i+1)+':B'+(i+1)); });
  const summarySheet = sheetXml(sumRows, [46,16], {merges:sumMerges});

  /* تاني ورقة: حركات اليوم */
  const heads = ['الوقت','العملية','الطالب','الكلية','الفرقة','المكان','الموظف / الجهة','ميعاد الرجوع','ملاحظات'];
  const moveRows = [
    {h:34, cells:[{v:title,s:1}].concat(heads.slice(1).map(()=>({v:'',s:1})))},
    {h:24, cells:[{v:sub + ' — حركات النهاردة: ' + moves.length + ' حركة',s:2}]
      .concat(heads.slice(1).map(()=>({v:'',s:2})))},
    {h:30, cells:heads.map(h=>({v:h,s:3}))}
  ];
  if(moves.length){
    moves.forEach((m,i)=>{
      const alt = i%2===1;
      moveRows.push({h:26, cells:[
        {v:excelTimeSerial(m.time), s:alt?15:9, k:'time'},
        {v:m.op, s:alt?13:5},
        {v:m.student, s:alt?12:4},
        {v:m.faculty, s:alt?12:4},
        {v:m.year, s:alt?13:5},
        {v:m.loc, s:alt?12:4},
        {v:m.by, s:alt?12:4},
        m.due ? {v:excelDateSerial(m.due), s:alt?14:8, k:'date'} : {v:'—', s:alt?13:5},
        {v:m.note, s:alt?12:4}
      ]});
    });
  } else {
    moveRows.push({h:30, cells:[{v:'مفيش حركات اتسجلت النهاردة لسه.',s:11}]
      .concat(heads.slice(1).map(()=>({v:'',s:11})))});
  }
  const movesSheet = sheetXml(moveRows, [11,15,30,22,16,30,22,16,38], {
    freeze:3, landscape:true,
    merges: moves.length ? ['A1:I1','A2:I2'] : ['A1:I1','A2:I2','A4:I4'],
    filter: moves.length ? 'A3:I' + (3+moves.length) : null
  });

  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
           + 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  return zipStore([
    {name:'[Content_Types].xml', data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
      + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
      + '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
      + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
      + '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
      + '</Types>'},
    {name:'_rels/.rels', data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
      + '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
      + '</Relationships>'},
    {name:'xl/workbook.xml', data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<workbook ' + ns + '><workbookPr/><bookViews><workbookView xWindow="0" yWindow="0"/></bookViews>'
      + '<sheets><sheet name="ملخص اليوم" sheetId="1" r:id="rId1"/>'
      + '<sheet name="حركات اليوم" sheetId="2" r:id="rId2"/></sheets>'
      + '<definedNames><definedName name="_xlnm.Print_Titles" localSheetId="1">'
      + "'حركات اليوم'!$1:$3</definedName></definedNames>"
      + '<calcPr calcId="124519"/></workbook>'},
    {name:'xl/_rels/workbook.xml.rels', data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
      + '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
      + '</Relationships>'},
    {name:'xl/worksheets/sheet1.xml', data:summarySheet},
    {name:'xl/worksheets/sheet2.xml', data:movesSheet},
    {name:'xl/styles.xml', data:workbookStylesXml()},
    {name:'docProps/core.xml', data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
      + 'xmlns:dc="http://purl.org/dc/elements/1.1/" '
      + 'xmlns:dcterms="http://purl.org/dc/terms/" '
      + 'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
      + '<dc:title>' + xmlEsc(title) + '</dc:title><dc:creator>سِجِل — أرشيف شؤون الطلاب</dc:creator>'
      + '<dcterms:created xsi:type="dcterms:W3CDTF">' + now.toISOString() + '</dcterms:created>'
      + '</cp:coreProperties>'},
    {name:'docProps/app.xml', data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">'
      + '<Application>سِجِل</Application><TitlesOfParts><vt:vector '
      + 'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes" size="2" baseType="lpstr">'
      + '<vt:lpstr>ملخص اليوم</vt:lpstr><vt:lpstr>حركات اليوم</vt:lpstr></vt:vector></TitlesOfParts></Properties>'}
  ]);
}
function triggerDownload(blob, filename){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=> URL.revokeObjectURL(a.href), 2000);
}
function downloadReportExcel(){
  const now = new Date();
  const stamp = now.getFullYear() + '-' + pad(now.getMonth()+1) + '-' + pad(now.getDate());
  try{
    const bytes = buildReportWorkbook();
    triggerDownload(new Blob([bytes],
      {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),
      'تقرير-شؤون-الطلاب-' + stamp + '.xlsx');
    toast('نزّلنا تقرير اليوم Excel — هتلاقيه في التنزيلات');
  }catch(err){
    /* لو Excel منفعش ننزل CSV */
    const q = v=>'"' + String(v==null?'':v).replace(/"/g,'""') + '"';
    const lines = [['تقرير أرشيف شؤون الطلاب — ' + fmtDate(now)],[],['البند','العدد']]
      .concat(reportSummaryRows(), [[],['الوقت','العملية','الطالب','الكلية','الفرقة','المكان','الموظف / الجهة','ميعاد الرجوع','ملاحظات']])
      .concat(reportMoveRows().map(m=>[
        pad(m.time.getHours()) + ':' + pad(m.time.getMinutes()), m.op, m.student, m.faculty,
        m.year, m.loc, m.by,
        m.due ? pad(m.due.getDate()) + '/' + pad(m.due.getMonth()+1) + '/' + m.due.getFullYear() : '—',
        m.note
      ]));
    triggerDownload(new Blob(['\ufeff' + lines.map(l=>l.map(q).join(',')).join('\n')],
      {type:'text/csv;charset=utf-8'}), 'تقرير-شؤون-الطلاب-' + stamp + '.csv');
    toast('نزّلنا تقرير اليوم كملف CSV يفتح في Excel');
  }
}
