"use strict";
/* تجهيز بيانات Excel */
function reportSummaryRows(){
  const r = reportData();
  return [
    ['كل ملفات الأرشيف', r.total],
    ['موجودة في مكانها على الرف', r.inN],
    ['مسحوبة ولسه في ميعادها', r.outN],
    ['متأخرة ولازم ترجع', r.lateN],
    ['ورقها ناقص ومحتاج استكمال', r.missingN],
    ['حركات النهاردة كلها', r.moves],
    ['ملفات جديدة اتستلمت النهاردة', r.deposited],
    ['ملفات اتسلمت لموظفين النهاردة', r.withdrawn],
    ['ملفات رجعت النهاردة', r.returned],
    ['ملفات اتنقلت لمكان تاني النهاردة', r.transferred],
    ['ملفات اتقفلت النهاردة', r.closedToday]
  ];
}
function reportMoveRows(){
  const opLabel = {deposit:'إيداع', withdraw:'سحب', return:'إرجاع', transfer:'نقل', close:'إغلاق'};
  return todayMoves().slice().sort((a,b)=> a.h.at - b.h.at).map(({f,h})=>{
    let due = h.dueAt || null;
    if(!due && h.type==='withdraw' && f.dueAt && f.withdrawnAt
       && Math.abs(f.withdrawnAt.getTime() - h.at.getTime()) < 60000) due = f.dueAt;
    let note = h.note || '—';
    if(h.type==='deposit'){
      const miss = missingDocs(f);
      if(miss.length) note += ' — ورق ناقص: ' + miss.map(d=>d.label).join('، ');
    }
    return {
      time:h.at,
      op:opLabel[h.type] || h.type,
      student:f.name,
      faculty:facultyById(f.faculty).name,
      year:YEAR_LABEL[f.year] || String(f.year),
      loc:(h.loc || locText(f)) + ' (' + locCode(f) + ')',
      by:h.by || '—',
      due:due,
      note:note
    };
  });
}
function xmlEsc(s){
  return String(s==null?'':s).replace(/[<>&"']/g, c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
}
function colLetter(n){
  let s=''; n++;
  while(n>0){ const m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); }
  return s;
}
function excelDateSerial(d){
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/86400000 + 25569;
}
function excelTimeSerial(d){
  return (d.getHours()*3600 + d.getMinutes()*60 + d.getSeconds())/86400;
}
/* بنجهز سطور ملف Excel */
function sheetXml(rows, widths, opts){
  opts = opts || {};
  const lastCol = colLetter(widths.length-1);
  let xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
    + '<dimension ref="A1:' + lastCol + rows.length + '"/>'
    + '<sheetViews><sheetView workbookViewId="0" rightToLeft="1" showGridLines="0">'
    + (opts.freeze ? '<pane ySplit="' + opts.freeze + '" topLeftCell="A' + (opts.freeze+1) + '" activePane="bottomLeft" state="frozen"/>' : '')
    + '<selection activeCell="A1" sqref="A1"/></sheetView></sheetViews>'
    + '<sheetFormatPr defaultRowHeight="18"/>'
    + '<cols>' + widths.map((w,i)=>'<col min="' + (i+1) + '" max="' + (i+1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>'
    + '<sheetData>';
  rows.forEach((row, ri)=>{
    xml += '<row r="' + (ri+1) + '"' + (row.h ? ' ht="' + row.h + '" customHeight="1"' : '') + '>';
    row.cells.forEach((cell, ci)=>{
      if(!cell) return;
      const ref = colLetter(ci) + (ri+1);
      const style = cell.s ? ' s="' + cell.s + '"' : '';
      if(cell.k==='n' || cell.k==='date' || cell.k==='time')
        xml += '<c r="' + ref + '"' + style + '><v>' + cell.v + '</v></c>';
      else if(cell.v === '' || cell.v == null)
        xml += '<c r="' + ref + '"' + style + '/>';
      else
        xml += '<c r="' + ref + '"' + style + ' t="inlineStr"><is><t xml:space="preserve">'
             + xmlEsc(cell.v) + '</t></is></c>';
    });
    xml += '</row>';
  });
  xml += '</sheetData>';
  if(opts.filter) xml += '<autoFilter ref="' + opts.filter + '"/>';
  if(opts.merges && opts.merges.length)
    xml += '<mergeCells count="' + opts.merges.length + '">'
         + opts.merges.map(m=>'<mergeCell ref="' + m + '"/>').join('') + '</mergeCells>';
  xml += '<printOptions horizontalCentered="1"/>'
    + '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'
    + '<pageSetup paperSize="9" orientation="' + (opts.landscape ? 'landscape' : 'portrait')
    + '" fitToWidth="1" fitToHeight="0"/>'
    + '</worksheet>';
  return xml;
}
function workbookStylesXml(){
  const font = (sz,color,bold,italic)=>'<font>' + (bold?'<b/>':'') + (italic?'<i/>':'')
    + '<sz val="' + sz + '"/><color rgb="FF' + color + '"/><name val="Calibri"/></font>';
  const fill = color=>'<fill><patternFill patternType="solid"><fgColor rgb="FF' + color
    + '"/><bgColor rgb="FF' + color + '"/></patternFill></fill>';
  const border = '<border><left style="thin"><color rgb="FFD0D5DD"/></left>'
    + '<right style="thin"><color rgb="FFD0D5DD"/></right>'
    + '<top style="thin"><color rgb="FFD0D5DD"/></top>'
    + '<bottom style="thin"><color rgb="FFD0D5DD"/></bottom><diagonal/></border>';
  /* ترتيب الأنماط: 0 افتراضي، 1 عنوان، 2 عنوان فرعي، 3 رأس جدول، 4 نص، 5 وسط،
     6 اسم بند، 7 قيمة، 8 تاريخ، 9 وقت، 10 تنبيه، 11 فارغ، 12-15 نفس 4/5/8/9 بخلفية مختلفة */
  const xf = (fontId, fillId, borderId, align, numFmtId)=>
    '<xf numFmtId="' + (numFmtId||0) + '" fontId="' + fontId + '" fillId="' + fillId
    + '" borderId="' + borderId + '" xfId="0"'
    + (numFmtId ? ' applyNumberFormat="1"' : '') + ' applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'
    + '<alignment horizontal="' + align + '" vertical="center" wrapText="1"/></xf>';
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/>'
    + '<numFmt numFmtId="165" formatCode="hh:mm"/></numFmts>'
    + '<fonts count="7">'
    + font(11,'101828') + font(15,'FFFFFF',true) + font(11,'FFFFFF',true)
    + font(11,'0F2A52',true) + font(11,'475467') + font(11,'B42318',true)
    + font(11,'667085',false,true)
    + '</fonts>'
    + '<fills count="9"><fill><patternFill patternType="none"/></fill>'
    + '<fill><patternFill patternType="gray125"/></fill>'
    + fill('0F2A52') + fill('FFFAEB') + fill('F2F4F7') + fill('FFFFFF')
    + fill('FEF3F2') + fill('DC8A03') + fill('F9FAFB')
    + '</fills>'
    + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' + border + '</borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="16">'
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
    + xf(1,2,0,'right') + xf(4,3,0,'right') + xf(2,2,1,'center')
    + xf(0,5,1,'right') + xf(0,5,1,'center') + xf(3,4,1,'right') + xf(3,5,1,'center')
    + xf(0,5,1,'center',164) + xf(0,5,1,'center',165)
    + xf(5,6,1,'right') + xf(6,5,1,'center')
    + xf(0,8,1,'right') + xf(0,8,1,'center') + xf(0,8,1,'center',164) + xf(0,8,1,'center',165)
    + '</cellXfs>'
    + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
    + '</styleSheet>';
}
