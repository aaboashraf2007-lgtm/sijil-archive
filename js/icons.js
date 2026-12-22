"use strict";
/* الأيقونات */
const ICONS = {
  home:'<path d="M4 11.5L12 4l8 7.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.6-4.6"/>',
  room:'<rect x="3" y="3" width="7.5" height="18" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="8" rx="1.5"/><rect x="13.5" y="14" width="7.5" height="7" rx="1.5"/><path d="M6.7 7v3M17.2 6.5v2"/>',
  plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  history:'<path d="M4 5v5h5"/><path d="M4.6 10a8 8 0 1 1-.4 4.5"/><path d="M12 8v4.5l3 1.8"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1.2"/><path d="M5 9v10a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9"/><path d="M10 13.5h4"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15L6 16z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
  qr:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M13.5 13.5h3v3h-3zM20.5 17.5v3h-3M17 20.5h.01"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  chevL:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  alert:'<path d="M12 4L2.8 20h18.4L12 4z"/><path d="M12 10v4.2M12 17.2h.01"/>',
  check:'<path d="M4.5 12.5l5 5L19.5 7"/>',
  pin:'<path d="M12 21.5s-7.2-5.8-7.2-11.3a7.2 7.2 0 0 1 14.4 0C19.2 15.7 12 21.5 12 21.5z"/><circle cx="12" cy="10" r="2.7"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
  printer:'<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 13.5h10v7H7z"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  upload:'<path d="M12 15V4M7 8l5-5 5 5"/><path d="M4 20h16"/>',
  out:'<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13A1.5 1.5 0 0 1 18.5 20H14"/><path d="M3.5 12h11M11 7.5L15.5 12 11 16.5"/>',
  back:'<path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10"/><path d="M20.5 12h-11M13 7.5L8.5 12 13 16.5"/>',
  route:'<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 16.5V12a3 3 0 0 1 3-3h6a3 3 0 0 0 3-3"/>',
  gauge:'<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4.5-5"/><path d="M3 19h18"/>',
  cap:'<path d="M12 5L2.5 9.5 12 14l9.5-4.5L12 5z"/><path d="M6.5 11.5V16c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4.5"/><path d="M21.5 9.5V15"/>',
  swap:'<path d="M4 8h13M13.5 4.5L17 8l-3.5 3.5"/><path d="M20 16H7M10.5 12.5L7 16l3.5 3.5"/>',
  clipboard:'<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5a3 3 0 0 1 6 0"/><path d="M9 12l2 2 4-4.5"/><path d="M9 17.5h6"/>',
  arrowR:'<path d="M4 12h15M13.5 6L19.5 12l-6 6"/>',
  arrowL:'<path d="M20 12H5M10.5 6L4.5 12l6 6"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3.5V8h-4.5"/>',
  report:'<path d="M6 3.5h8L19 8v12.5H6z"/><path d="M13.5 3.5V8.5H19"/><path d="M9 16.5v-3M12 16.5v-5M15 16.5v-2"/>'
};
function icon(name, cls){ return '<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[name]||'')+'</svg>'; }
