"use strict";
/* صورة الطالب: لو فيه صورة مرفوعة نعرضها، ولو لا نرسم صورة رمزية بحروف اسمه */
let pendingPhoto = null;
function photoSvg(f){
  const fac = facultyById(f.faculty);
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'>"
    + "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>"
    + "<stop offset='0' stop-color='"+fac.color+"'/><stop offset='1' stop-color='#10243E'/></linearGradient></defs>"
    + "<rect width='96' height='96' fill='url(#g)'/>"
    + "<circle cx='48' cy='38' r='17' fill='rgba(255,255,255,.92)'/>"
    + "<path d='M14 96c5-22 19-32 34-32s29 10 34 32z' fill='rgba(255,255,255,.92)'/>"
    + "<text x='48' y='90' text-anchor='middle' font-family='sans-serif' font-size='17' font-weight='bold' fill='"+fac.color+"'>"+esc(initials(f.name))+"</text></svg>";
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function studentPhoto(f, size){
  const s = size || 42;
  return '<img class="student-photo" src="'+(f.photo || photoSvg(f))+'" alt="صورة '+esc(f.name)+'"'
    + ' width="'+s+'" height="'+s+'" style="width:'+s+'px;height:'+s+'px">';
}
