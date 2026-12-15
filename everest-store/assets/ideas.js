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
