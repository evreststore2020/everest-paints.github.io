/* =====================================================================
   أفكار وإلهام – إفرست للدهانات (ideas.html)
   - صور شغلنا الحقيقي (لوحة التحكم ← صور أعمالنا) وشغل النقاشين الأول، وبعدها صور إلهام مجانية من Pexels
   - settings.projects[].room بيحدد القسم، settings.workRooms[id] لصور النقاشين، settings.ideasOff[قسم] بيخفي صور الإلهام
   - أكواد الألوان جنب صور الإلهام «أقرب لون» بالحساب – مش اللون الأصلي في الصورة
   بيستخدم window.EVEREST_STUDIO اللي app.js بيجهزه
   ===================================================================== */
(() => {
"use strict";
/* [رقم الصورة في Pexels, القسم, العنوان, العرض ÷ الارتفاع, مجموعة اللون, أقرب أكواد جوتن] */
const STOCK = [
  [30798172, "exterior", "صف واجهات باستيل", 1.498, "warm", ""],
  [13441739, "exterior", "مشمشي وأصفر تحت سما صافية", 0.8, "warm", ""],
  [12649716, "exterior", "برتقالي وأصفر ولبني", 0.667, "warm", ""],
  [40316462, "exterior", "شارع ألوان جريئة", 0.75, "warm", ""],
  [39124593, "exterior", "برتقالي على السما", 0.75, "warm", ""],
  [37977976, "exterior", "وردي وبنفسجي", 0.667, "pink", ""],
  [39318477, "exterior", "بلكونات ملونة", 1.498, "warm", ""],
  [16380839, "exterior", "وردي وأبيض وأحمر", 1.498, "pink", ""],
  [34850964, "exterior", "أخضر وفوشيا", 1.333, "green", ""],
  [4652002, "exterior", "تركواز ووردي", 0.667, "blue", ""],
  [30592221, "exterior", "طوبي وكريمي", 1.498, "warm", ""],
  [18781055, "exterior", "أصفر وتركواز وفوشيا", 1.32, "warm", ""],
  [13589067, "exterior", "ألوان على المية", 1.333, "warm", ""],
  [30004040, "exterior", "لبني وأصفر وبنفسجي", 0.563, "blue", ""],
  [18729426, "exterior", "وردي وكريمي كلاسيك", 1.498, "pink", ""],
  [32784207, "exterior", "لبني بيوت تراثية", 0.8, "blue", ""],
  [34635631, "exterior", "طوبي جنب لبني", 0.75, "warm", ""],
  [5098532, "exterior", "وردي ولافندر", 0.667, "pink", ""],
  [5098564, "exterior", "باب وشبابيك وردي", 1.498, "pink", ""],
  [9456510, "exterior", "أخضر ووردي وبرتقالي", 0.667, "green", ""],
  [33254872, "exterior", "أصفر مع أزرق", 0.75, "warm", ""],
  [36408672, "exterior", "تركواز تراثي", 0.667, "blue", ""],
  [29586988, "exterior", "تركواز وأحمر", 0.667, "green", ""],
  [38274335, "exterior", "ألوان جزيرة", 0.75, "pink", ""],
  [29487534, "exterior", "أخضر وأحمر", 1.498, "green", ""],
  [34050971, "exterior", "ممر سماوي", 1.333, "blue", ""],
  [33389227, "exterior", "طوبي وخردلي", 0.75, "warm", ""],
  [17462868, "exterior", "واجهات قديمة ملونة", 0.75, "warm", ""],
  [28668432, "living", "تركواز مع كريمي", 0.667, "blue", ""],
  [5461568, "living", "خردلي مع أحمر", 0.668, "warm", ""],
  [3434513, "living", "بترولي مع وردي", 0.667, "blue", ""],
  [41140351, "living", "فوشيا جريء", 0.75, "pink", ""],
  [37454091, "living", "وردي مع فستقي", 0.667, "pink", ""],
  [19166539, "living", "تيل مع وردي", 0.498, "blue", ""],
  [13466817, "living", "وردي ولافندر", 0.667, "pink", ""],
  [7483527, "living", "بانوهات وردي", 0.816, "pink", ""],
  [6373537, "living", "وردي هادي", 0.667, "pink", ""],
  [4846087, "living", "أبيض مع أخضر زمردي", 0.662, "green", ""],
  [4846097, "living", "كريمي مع كنبة خضرا", 1.498, "beige", ""],
  [13169773, "living", "زيتي مع نبيتي", 0.667, "green", ""],
  [260046, "living", "لمسة فستقي", 1.498, "green", ""],
  [36913639, "living", "أصفر مع أزرق", 0.562, "warm", ""],
  [32672532, "living", "أخضر غامق مع أصفر", 0.667, "green", ""],
  [9914678, "living", "كنبة صفرا مع لوحات ملونة", 0.75, "warm", ""],
  [8583602, "living", "أصفر خردلي مشرق", 1.498, "warm", ""],
  [9089220, "living", "أصفر جريء مع كنبة حمرا", 1.498, "warm", ""],
  [33052445, "living", "أحمر طوبي مع أخضر", 0.667, "warm", ""],
  [7746905, "living", "أزرق مع أبيض وألوان مبهجة", 0.699, "blue", ""],
  [4316737, "living", "كنبة زرقا على أبيض", 0.667, "blue", ""],
  [6127445, "living", "أبيض مع خداديات ملونة", 0.667, "white", ""],
  [39127787, "living", "مشمشي دافي مع لوحة ملونة", 0.666, "warm", ""],
  [13636496, "living", "ورق حائط كحلي غني", 0.667, "blue", ""],
  [9507099, "living", "رمادي فاتح مع مرجاني", 0.668, "grey", ""],
  [34744369, "living", "برتقالي مشمس", 0.563, "warm", ""],
  [10466379, "living", "رمادي مع ساعة حائط", 0.667, "grey", ""],
  [9665320, "living", "رمادي مع سجادة ملونة", 0.667, "grey", ""],
  [27756850, "living", "وردي فاتح مع لوحات", 0.8, "pink", ""],
  [40457230, "living", "فستقي مع مكتبة ملونة", 0.75, "green", ""],
  [3965509, "living", "أبيض مع سجادة هندسية", 0.668, "white", ""],
  [8082242, "living", "كحلي مع بيج كلاسيك", 1.498, "blue", ""],
  [6782370, "living", "رمادي مع سماوي", 1.449, "blue", ""],
  [20604657, "bedroom", "أبيض مع أزرق وأحمر", 1.498, "blue", ""],
  [19866409, "bedroom", "سماوي مع برتقالي", 1.498, "blue", ""],
  [11043289, "bedroom", "أصفر دافي", 0.667, "warm", ""],
  [14737156, "bedroom", "أزرق ملكي جريء", 1.504, "blue", ""],
  [8279958, "bedroom", "أوضة مبهجة بألوان كتير", 1.498, "warm", ""],
  [17495865, "bedroom", "برتقالي للأطفال", 1.498, "warm", ""],
  [31602322, "bedroom", "أصفر هادي", 1.498, "warm", ""],
  [19836803, "bedroom", "بيج مع لوحات", 1.498, "beige", ""],
  [6538890, "bedroom", "ورق حائط وردي مرسوم", 0.709, "pink", ""],
  [6947279, "bedroom", "لبني مع تيل", 1.29, "blue", ""],
  [6758350, "bedroom", "حيطة ورد كبيرة", 1.493, "pink", ""],
  [6538941, "bedroom", "حيطة طوب ملون", 1.498, "beige", ""],
  [8092171, "bedroom", "حجر فاتح ونجفة وردي", 1.498, "beige", ""],
  [7173670, "apartment", "مطبخ بلمسة حمرا", 1.498, "warm", ""],
  [7173661, "apartment", "مطبخ بسيراميك ملون", 1.498, "warm", ""],
  [7147368, "apartment", "مطبخ أخضر تفاحي", 1.498, "green", ""],
  [6956111, "apartment", "ركن سفرة تيل", 1.498, "blue", ""],
  [7533895, "apartment", "مطبخ أبيض ببلاط ملون", 1.498, "white", ""],
  [7058099, "apartment", "مطبخ نعناعي", 1.333, "green", ""],
  [7746589, "apartment", "مطبخ فوشيا مع سلم", 1.498, "warm", ""],
  [18875427, "apartment", "ركن شعبي مبهج", 0.667, "warm", ""],
  [37532770, "apartment", "ركن قعدة مرجاني وتركواز", 0.563, "warm", ""],
  [7587859, "apartment", "صالة مفتوحة بالأزرق", 1.498, "blue", ""],
  [9551392, "apartment", "أزرق غامق محبّب", 1.333, "blue", ""],
  [9551386, "apartment", "طوب سماوي", 1.333, "blue", ""],
  [18781054, "exterior", "أصفر وأحمر وأزرق", 1.498, "warm", ""],
  [5098531, "exterior", "لبني ونعناعي", 1.498, "blue", ""],
  [11646716, "exterior", "واجهات باستيل", 1.498, "warm", ""],
  [18983524, "exterior", "أصفر ومرجاني", 1.498, "warm", ""],
  [20542611, "exterior", "أزرق وأحمر", 1.356, "blue", ""],
  [33445270, "exterior", "برتقالي وتركواز", 1.333, "blue", ""],
  [13097303, "exterior", "أصفر برتقالي", 0.667, "warm", ""],
  [16253612, "exterior", "طوبي مع زيتي", 1.498, "warm", ""],
  [22857372, "exterior", "كريمي ووردي", 0.667, "beige", ""],
  [38456401, "exterior", "موف وأزرق", 0.667, "pink", ""],
  [33448931, "exterior", "أحمر كلاسيك", 0.75, "warm", ""],
  [9551374, "deco", "تأثير معدني تركواز", 1.333, "blue", ""],
  [21038582, "bedroom", "أزرق ملكي مع أبيض", 1.502, "blue", "4224 4395 4081"],
  [19966757, "bedroom", "أخضر ليموني هادي", 1.502, "green", "8596 8601 8318"],
  [7545783, "bedroom", "وردي كلاسيك", 1.497, "pink", "20054 2526 2852"],
  [6585614, "bedroom", "أخضر زمردي غامق", 0.755, "green", ""],
  [32224219, "bedroom", "بيج دافي", 1.502, "beige", "12076 1359 12293"],
  [6438756, "bedroom", "كحلي سادة ورا السرير", 1.497, "blue", ""],
  [36887754, "bedroom", "حيطة خضرا مميزة", 1.497, "green", ""],
  [4469180, "bedroom", "جريج هادي", 1.502, "beige", "12307 20227 12306"],
  [29887427, "bedroom", "زيتوني مع خشب", 0.667, "green", ""],
  [30355552, "bedroom", "أخضر مريمي", 0.667, "green", "7099 7628 7653"],
  [4993094, "bedroom", "كحلي فندقي", 0.667, "blue", ""],
  [41380033, "bedroom", "مربع لون أخضر", 1.502, "green", ""],
  [6670652, "bedroom", "أوضة بنات موف رمادي", 1.502, "pink", "2110 2336 3343"],
  [41248983, "bedroom", "أوضة أطفال بحرية", 1.779, "blue", ""],
  [7746462, "bedroom", "رمادي مع ورق حائط", 0.668, "grey", "9924 7691 9932"],
  [36025794, "bedroom", "أخضر غامق مع مستردة", 1.502, "green", ""],
  [32383875, "living", "برتقالي محروق", 1, "warm", ""],
  [271816, "living", "أزرق بترولي", 1.779, "blue", ""],
  [36777503, "living", "أخضر فاتح مريح", 1.502, "green", "7099 7628 7653"],
  [32631105, "living", "تراكوتا مع بيج", 1, "warm", ""],
  [27460916, "living", "زيتوني فخم", 1.502, "green", ""],
  [39639242, "living", "نيلي عميق", 0.75, "blue", "4081 4395 4956"],
  [6980661, "living", "مرجاني مع كحلي", 1.497, "warm", "2609 3452 2452"],
  [34667836, "living", "سماوي رايق", 1.779, "blue", "3230 20219 1378"],
  [16249172, "living", "أخضر نعناع", 1.497, "green", "7392 7627 7293"],
  [7746979, "living", "أزرق ساحلي", 0.708, "blue", ""],
  [31737838, "living", "كريمي دافي", 1.502, "beige", "1226 10411 10430"],
  [16056400, "living", "تركواز حيوي", 1.779, "blue", ""],
  [32228995, "living", "فستقي مشمس", 0.75, "green", ""],
  [7546648, "living", "رمادي مزرق", 1.497, "blue", "8591 12306 8586"],
  [39355354, "living", "أخضر زمردي", 0.75, "green", "6292 6399 7705"],
  [34733208, "living", "فوشيا جريء", 1.502, "pink", ""],
  [6538933, "living", "أوف وايت عصري", 1.502, "white", "20186 2588 12293"],
  [19878552, "apartment", "سفرة بأزرق ملكي", 1.502, "blue", "4224 4395 4489"],
  [8082197, "apartment", "مطبخ سماوي كلاسيك", 1.497, "blue", "4958 4490 4515"],
  [41491666, "apartment", "صالة وسفرة بالأخضر الهادي", 1.779, "green", ""],
  [2029685, "apartment", "دوبلكس مودرن", 1.502, "white", ""],
  [4469171, "apartment", "ريسبشن رمادي غامق", 1.502, "grey", "7695 9913 12298"],
  [8146332, "apartment", "رمادي فحمي على الأبيض", 1.515, "grey", "4056 9925 9938"],
  [5998120, "apartment", "أبيض كلاسيك فخم", 1.502, "white", "8279 8117 7688"],
  [41491639, "apartment", "بيج نيود", 1.779, "beige", "10961 11068 1623"],
  [26571206, "apartment", "شقة رمادي مودرن", 1.515, "grey", ""],
  [19846360, "apartment", "لمسة طوبي في المطبخ", 1.502, "warm", "10981 2994 2993"],
  [7005296, "apartment", "رمادي خرساني مفتوح", 1.497, "grey", "12311 10835 10291"],
  [7166648, "apartment", "أزرق مع أبيض", 1.404, "blue", "4395 4960 4955"],
  [7587828, "apartment", "مساحة مفتوحة بألوان دافية", 1.497, "warm", ""],
  [41387388, "apartment", "أوف وايت عملي", 1.502, "white", "2573 2105 12078"],
  [36284862, "exterior", "عمارات بألوان الباستيل", 1.502, "blue", "5267 5554 5107"],
  [38001750, "exterior", "برتقالي مع بيج", 1.312, "warm", ""],
  [16573669, "exterior", "فيلا بيج فاتح", 1.502, "beige", ""],
  [18968164, "exterior", "كريمي مع أزرق", 1.502, "blue", "10290 11363 1140"],
  [36284873, "exterior", "أصفر مشمشي", 1.305, "warm", ""],
  [34378030, "exterior", "فيلا رمادي مودرن", 1.73, "grey", "3230 20219 2601"],
  [8912045, "exterior", "مرجاني وأصفر", 1.462, "warm", "2495 20239 2307"],
  [39011061, "exterior", "فيلات كريمي", 0.839, "beige", ""],
  [5505766, "exterior", "أزرق وأخضر", 1.502, "blue", ""],
  [8134847, "exterior", "حجر فاتح مع خشب", 1.497, "beige", ""],
  [30683480, "exterior", "أصفر مع لافندر", 1.502, "warm", "1158 10432 1993"],
  [2079611, "exterior", "بيج رملي", 0.667, "beige", "10007 10005 1007"],
  [37746140, "exterior", "عمارة بالأصفر", 0.924, "warm", "8306 10440 8609"],
  [16583383, "exterior", "ألوان طولية جريئة", 0.75, "blue", "10432 8353 10440"],
  [7031595, "exterior", "رمادي مع خشب", 1.497, "grey", ""],
  [37875605, "exterior", "مشمشي هادي", 0.667, "warm", "2040 2504 2992"],
  [10053099, "deco", "تأثير نحاس معتّق", 0.75, "green", ""],
  [37727444, "deco", "طوبي مع قوس مضيء", 0.667, "warm", ""],
  [3236265, "deco", "تأثير خرساني ناعم", 0.75, "grey", "9905 9930 8094"],
  [39836710, "deco", "ستوكو مرجاني", 1.502, "warm", "20254 20250 20251"],
  [17125483, "deco", "حائط ثلاثي الأبعاد", 1.488, "pink", "3208 3311 4415"],
  [36698782, "deco", "بانوهات كريمي", 0.75, "beige", "1334 1516 1307"],
  [30759134, "deco", "رمادي ترابي", 0.778, "grey", "10964 10835 2732"],
  [27533698, "deco", "خرساني مع انحناءات", 0.75, "grey", "8252 7628 8469"],
  [33939695, "deco", "خشن مستردة", 1.502, "warm", ""],
  [11112253, "deco", "بانوهات أبيض كلاسيك", 0.668, "white", "3003 12038 3229"],
  [7599116, "deco", "أخضر محبّب", 0.667, "green", "7704 6394 7101"],
  [34909557, "deco", "نيود مع لوحات بارزة", 1.529, "beige", "20046 2011 12198"],
  [12998745, "deco", "وردي ترابي", 1.333, "pink", "20184 2169 2201"],
  [4913793, "deco", "ترافرتينو أبيض", 1.502, "white", "4199 4099 4067"],
  [1902415, "deco", "ستوكو أبيض بالسكينة", 1.37, "white", "5276 5195 6024"]
];
const ROOMS = [["bedroom", "غرفة نوم"], ["living", "غرفة المعيشة"], ["apartment", "شقة كاملة"], ["exterior", "الواجهات"], ["deco", "تأثيرات ديكورية"]];
const GROUPS = [["white", "أبيض وفاتح", "#f5f3ee"], ["beige", "بيج وبني", "#cdb393"], ["grey", "رمادي", "#8d9093"], ["blue", "أزرق", "#2f6db0"], ["green", "أخضر", "#5c8a5e"], ["warm", "أصفر وبرتقالي", "#e08a3c"], ["pink", "وردي وبنفسجي", "#cf8fa6"]];
const OWN = "own";
const roomOf = r => r === "kids" ? "bedroom" : ROOMS.some(x => x[0] === r) ? r : "";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const okU = u => /^https:\/\/[^\s"'<>]+$/.test(String(u || ""));
const px = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const U = new URLSearchParams(location.search);
let E = null, S = {}, own = [], room = U.get("room") || "bedroom", grp = "", list = [], cur = -1, box = null, back = null, pushed = false;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const norm = c => E && E.normCode ? E.normCode(c) : String(c).trim().toUpperCase();
const colour = c => ((E && E.COLS) || []).find(x => norm(x.c) === norm(c));

/* مجموعة اللون من الكود (لصور شغلنا) */
function groupOf(h) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(String(h).slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (l > .88) return "white";
  if (d < .07) return "grey";
  let a = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; a = (a * 60 + 360) % 360;
  if (a >= 170 && a < 255) return "blue";
  if (a >= 70 && a < 170) return "green";
  if (a >= 255 && a < 345) return "pink";
  return d < .3 ? "beige" : "warm";
}
const groupsOf = codes => [...new Set(codes.map(colour).filter(Boolean).map(c => groupOf(c.h)))];

const stock = () => STOCK.filter(x => !(S.ideasOff || {})[x[1]]).map(([id, r, t, ratio, g, c]) => ({key: String(id), room: r, title: t, ratio, groups: [g], cols: c ? c.split(" ") : [], src: px(id, 1400), th: px(id, 600), set: `${px(id, 400)} 400w, ${px(id, 600)} 600w, ${px(id, 900)} 900w`}));
const projects = () => (Array.isArray(S.projects) ? S.projects : []).filter(x => x && x.active !== false && okU(x.src)).map((x, i) => {
  const cols = [...new Set(String(x.colours || "").split(/[\s,،]+/).filter(c => /^[0-9A-Za-z-]{2,8}$/.test(c)))].slice(0, 8);
  return {key: String(x.id || "p" + i), own: true, room: roomOf(x.room), title: String(x.title || "من شغلنا"), area: String(x.area || ""), desc: String(x.desc || "").slice(0, 300), groups: groupsOf(cols), cols, src: x.src, th: x.src};
});
const works = G => (G || []).filter(g => g && okU(g.url)).map((g, i) => {
  const id = (String(g.url).match(/\/pros\/([^/?]+)\.\w+(?:\?|$)/) || [])[1] || "w" + i;
  return {key: id, own: true, room: roomOf((S.workRooms || {})[id]), title: String(g.title || "من شغل شركائنا"), area: String(g.area || ""), by: String(g.by || ""), pro: String(g.pro || ""), groups: [], cols: [], src: g.url, th: g.url};
});

function setUrl(p, push) {
  const q = new URLSearchParams(location.search); q.set("room", room); p ? q.set("p", p) : q.delete("p");
  history[push ? "pushState" : "replaceState"](null, "", "?" + q);
}
const all = () => own.concat(stock());

function paint() {
  const A = all(), tabs = ROOMS.slice(); if (own.length) tabs.push([OWN, "من شغلنا"]);
  if (!tabs.some(t => t[0] === room)) room = "bedroom";
  const here = A.filter(p => room === OWN ? p.own : p.room === room), has = GROUPS.filter(g => here.some(p => p.groups.includes(g[0])));
  if (grp && !has.some(g => g[0] === grp)) grp = "";
  list = here.filter(p => !grp || p.groups.includes(grp));
  $("#idTabs").innerHTML = tabs.map(([k, n]) => `<button type="button" data-room="${k}" aria-pressed="${k === room}" class="${k === room ? "on" : ""}">${n}</button>`).join("");
  $("#idCols").innerHTML = has.length > 1 ? `<button type="button" data-grp="" aria-pressed="${!grp}" class="${grp ? "" : "on"}">كل الألوان</button>` + has.map(([k, n, h]) => `<button type="button" data-grp="${k}" aria-pressed="${k === grp}" class="${k === grp ? "on" : ""}"><i style="background:${h}"></i>${n}</button>`).join("") : "";
  $("#idGrid").innerHTML = list.length ? list.map((p, i) => `<button type="button" class="id-card" data-i="${i}" aria-label="${esc(p.title)}">
      <img src="${esc(p.th)}"${p.set ? ` srcset="${esc(p.set)}" sizes="(max-width:640px) 50vw, (max-width:1000px) 33vw, 320px"` : ""} alt="${esc(p.title)}" ${i < 4 ? "" : 'loading="lazy"'} decoding="async" style="aspect-ratio:${p.ratio || "auto"}">
      ${p.own ? `<em>من شغلنا</em>` : ""}<span><b>${esc(p.title)}</b>${p.cols.length ? `<u>${p.cols.slice(0, 3).map(colour).filter(Boolean).map(c => `<i style="background:${esc(c.h)}"></i>`).join("")}</u>` : ""}</span></button>`).join("")
    : `<p class="id-empty">لسه مفيش صور هنا. جرّب قسم تاني.</p>`;
  $$("#idGrid img").forEach(im => im.onerror = () => { const c = im.closest(".id-card"); c && c.remove() });
}

/* ---------- عرض الصورة كبيرة ---------- */
function open(i, push) {
  const p = list[i]; if (!p) return;
  const first = !box; cur = i;
  if (first) {
    back = document.activeElement; box = document.createElement("div"); box.className = "id-lb"; box.tabIndex = -1; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    document.body.appendChild(box); document.body.style.overflow = "hidden";
    box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-x]")) return close(); const n = e.target.closest("[data-go]"); if (n) step(+n.dataset.go) });
    let x0 = null, y0 = 0;
    box.addEventListener("touchstart", e => { x0 = e.touches.length === 1 && e.target.closest(".id-pic") ? e.touches[0].clientX : null; y0 = e.touches[0].clientY }, {passive: true});
    box.addEventListener("touchend", e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step((dx > 0 ? 1 : -1) * (document.documentElement.dir === "ltr" ? -1 : 1)) }, {passive: true});
  }
  const C = p.cols.map(colour).filter(Boolean), c0 = C[0];
  const link = location.origin + location.pathname + "?room=" + encodeURIComponent(room) + "&p=" + encodeURIComponent(p.key);
  const msg = `أهلاً 👋 عجبتني الصورة دي وعايز زيها: ${p.title}${c0 ? `\nاللون: ${c0.n} ${c0.c}` : ""}\n${link}`;
  box.setAttribute("aria-label", p.title);
  box.innerHTML = `<div class="id-box"><button type="button" class="id-x" data-x aria-label="إغلاق">✕</button>
    <div class="id-pic"><img src="${esc(p.src)}" alt="${esc(p.title)}">${list.length > 1 ? `<button type="button" class="id-nav pv" data-go="-1" aria-label="السابق">→</button><button type="button" class="id-nav nx" data-go="1" aria-label="التالي">←</button>` : ""}</div>
    <div class="id-info"><small>${p.own ? "من شغلنا" : "صورة إلهام"}</small><h2>${esc(p.title)}</h2>
      ${p.area ? `<p class="muted">${esc(p.area)}</p>` : ""}${p.by ? `<p class="muted"><span>تنفيذ:</span> ${esc(p.by)}</p>` : ""}${p.desc ? `<p>${esc(p.desc)}</p>` : ""}
      ${C.length ? `<h3>${p.own ? "الألوان المستخدمة" : "أقرب ألوان من كتالوج جوتن"}</h3><div class="id-sw">${C.map(c => `<a href="studio.html?c=${encodeURIComponent(c.c)}"><i style="background:${esc(c.h)}"></i><b>${esc(c.n)}</b><span dir="ltr">${esc(c.c)}</span></a>`).join("")}</div>${p.own ? "" : `<p class="id-note">درجات تقريبية. الإضاءة والتصوير بيغيّروا شكل اللون، فشوف العينة قبل ما تدهن.</p>`}`
        : p.own ? "" : `<p class="id-note">عايز لون زي ده؟ ابعتلنا الصورة ونرشحلك أقرب درجة.</p>`}
      <div class="id-acts">${c0 ? `<a class="btn btn-primary" href="studio.html?tab=viz&c=${encodeURIComponent(c0.c)}">جرّب اللون على صورة بيتك</a>` : `<a class="btn btn-primary" href="studio.html">اختار لونك في الاستوديو</a>`}
        ${E && E.wa && S.whatsapp ? `<a class="btn btn-wa" target="_blank" rel="noopener" href="${esc(E.wa(msg))}">عايز زي دي</a>` : ""}<a class="btn id-bk" href="./#contact">احجز معاينة</a></div></div></div>`;
  setUrl(p.key, first && push); if (first) pushed = !!push;
  (first ? $(".id-x", box) : box).focus?.({preventScroll: true});
  const n = list[(i + 1) % list.length]; if (n && n !== p) new Image().src = n.src;
  if (E && E.track) E.track("select_content", {content_type: p.own ? "own_photo" : "idea_photo", item_id: p.key});
}
const step = d => open((cur + d + list.length) % list.length);
function shut() { if (!box) return; box.remove(); box = null; cur = -1; document.body.style.overflow = ""; back && back.isConnected && back.focus({preventScroll: true}) }
function close() { if (pushed) { pushed = false; history.back() } else { shut(); setUrl("") } }
function fromUrl() { const q = new URLSearchParams(location.search), r = q.get("room"), k = q.get("p"); if (r && r !== room) { room = r; grp = ""; paint() } const i = k ? list.findIndex(x => x.key === k) : -1; if (i >= 0) open(i); else shut() }

addEventListener("popstate", () => { pushed = false; fromUrl() });
addEventListener("keydown", e => {
  if (!box) return; const ltr = document.documentElement.dir === "ltr";
  if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") step(ltr ? -1 : 1); else if (e.key === "ArrowRight") step(ltr ? 1 : -1);
  else if (e.key === "Tab") { const F = $$("a[href],button", box), a = F[0], z = F[F.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === box)) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } }
});
document.addEventListener("click", e => {
  const r = e.target.closest("#idTabs [data-room]"); if (r) { room = r.dataset.room; grp = ""; paint(); setUrl(""); $(`#idTabs [data-room="${room}"]`)?.focus({preventScroll: true}); return }
  const g = e.target.closest("#idCols [data-grp]"); if (g) { grp = g.dataset.grp; paint(); $(`#idCols [data-grp="${grp}"]`)?.focus({preventScroll: true}); return }
  const c = e.target.closest("#idGrid [data-i]"); if (c) open(+c.dataset.i, true);
});

let begun = false;
function begin() { if (window.EVEREST_STUDIO) { E = window.EVEREST_STUDIO; S = E.S || {}; own = projects() } const first = !begun; begun = true; if (!box) { paint(); if (first) fromUrl() } }
document.addEventListener("everest-studio", begin);
document.addEventListener("everest-pub", () => { const P = window.EVEREST_STUDIO && window.EVEREST_STUDIO.PUB; P && P.then(d => { const W = works(d && d.gallery); if (!W.length) return; own = projects().concat(W); if (!box) { paint(); fromUrl() } }).catch(() => {}) });
if (window.EVEREST_STUDIO) begin(); else setTimeout(() => { if (!begun) begin() }, 4000); /* لو البيانات اتأخرت نعرض صور الإلهام على الأقل */
})();
