/* =====================================================================
   استوديو الألوان – إفرست للدهانات
   - كتالوج ألوان جوتن: بحث + عائلات + «الإحساس» + «المكان»
   - الألوان اللي بتليق على اللون (تكميلي، متجانس، ثلاثي، درجات، محايد)
   - المفضلة والباليتات (محفوظة على الجهاز + لينك مشاركة ?pal=)
   - تجربة اللون على صورة الأوضة (كله على جهاز العميل – مفيش رفع لأي سيرفر)
   - الطلب بسعر اللون الفوري (نفس تسعير السلة tintUnit)
   بيستخدم window.EVEREST_STUDIO اللي app.js بيجهزه
   ===================================================================== */
(() => {
"use strict";
let started = false;
const boot = () => { if (started || !window.EVEREST_STUDIO) return; started = true; try { init(window.EVEREST_STUDIO) } catch (e) { console.error("Studio:", e) } };
document.addEventListener("everest-studio", boot);
boot();

function init(E) {
const {COLS, FAMS, P, PK, pkKey, CSUF, isWhite, canTint, tintable, tintUnit, normCode, fmt, num, esc, wa, track, logEvent, toast, addToCart, PLOCK, S} = E;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = {get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d } catch (e) { return d } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }};
if (!COLS || !COLS.length) { $("#stApp").insertAdjacentHTML("beforeend", `<div class="st-emptybox">تعذّر تحميل كتالوج الألوان – حدّث الصفحة.</div>`); return }

/* ---------- حسابات الألوان ---------- */
const hex2rgb = h => [1, 3, 5].map(i => parseInt(String(h).slice(i, i + 2), 16) || 0);
const toLin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const toSrgb = v => { v = v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055; return Math.max(0, Math.min(255, Math.round(v * 255))) };
function rgb2lab(r, g, b) {
  r = toLin(r); g = toLin(g); b = toLin(b);
  const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = f((r * .4124 + g * .3576 + b * .1805) / .95047), y = f(r * .2126 + g * .7152 + b * .0722), z = f((r * .0193 + g * .1192 + b * .9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function lab2rgb(L, a, bb) {
  let y = (L + 16) / 116, x = a / 500 + y, z = y - bb / 200;
  const f = t => t ** 3 > .008856 ? t ** 3 : (t - 16 / 116) / 7.787;
  x = f(x) * .95047; y = f(y); z = f(z) * 1.08883;
  return [toSrgb(x * 3.2406 + y * -1.5372 + z * -.4986), toSrgb(x * -.9689 + y * 1.8758 + z * .0415), toSrgb(x * .0557 + y * -.204 + z * 1.057)];
}
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const CX = new Map();  // كود → {lab, hsl}
for (const c of COLS) { const rgb = hex2rgb(c.h); CX.set(c.c, {lab: rgb2lab(...rgb), hsl: rgb2hsl(...rgb)}) }
const LAB = c => CX.get(c.c).lab, HSL = c => CX.get(c.c).hsl;
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const byCode = code => COLS.find(c => c.c === code);
function nearest(lab, skip) {
  let best = null, bd = 1e9;
  for (const c of COLS) { if (skip.has(c.c)) continue; const d = dE(lab, LAB(c)); if (d < bd) { bd = d; best = c } }
  return best;
}
const tone = c => { const L = LAB(c)[0]; return L > 80 ? "فاتح جداً" : L > 65 ? "فاتح" : L > 45 ? "متوسط" : L > 28 ? "غامق" : "غامق جداً" };
const famName = id => (FAMS.find(f => f.id === id) || {}).n || "";

/* الألوان اللي بتليق على اللون: بنحسب اللون المثالي بالـHSL وبعدين نجيب أقرب لون حقيقي من كتالوج جوتن */
function harmonies(c) {
  const [h, s0, l] = HSL(c), s = Math.max(s0, .28), used = new Set([c.c]);
  const pick = list => list.map(([hh, ss, ll]) => { const n = nearest(rgb2lab(...hsl2rgb(hh, ss, ll)), used); if (n) used.add(n.c); return n }).filter(Boolean);
  const lMid = Math.min(Math.max(l, .35), .78);
  return [
    ["درجات من نفس اللون", pick([[h, s0, Math.min(l + .16, .94)], [h, s0, Math.max(l - .16, .14)], [h, s0, Math.max(l - .3, .1)]])],
    ["محايد يريّح العين", pick([[h, Math.min(s0, .1), .9], [h, Math.min(s0, .08), .72], [h, Math.min(s0, .07), .42]])],
    ["متجانس (جنب بعض)", pick([[h - 30, s, lMid], [h + 30, s, lMid], [h + 15, s * .8, Math.min(lMid + .1, .85)]])],
    ["تكميلي (عكسه)", pick([[h + 180, s, lMid], [h + 180, s * .6, Math.min(lMid + .15, .88)]])],
    ["ثلاثي (جريء)", pick([[h + 120, s, lMid], [h + 240, s, lMid]])]
  ];
}

/* ---------- الإحساس والمكان ---------- */
const MOODS = [
  {id: "calm", n: "😌 هادي", f: ([h, s, l]) => l > .6 && s < .35 && (s < .12 || (h >= 140 && h <= 260))},
  {id: "warm", n: "☀️ دافي", f: ([h, s, l]) => (h < 55 || h > 340) && s > .12 && s < .7 && l > .45 && l < .9},
  {id: "lux", n: "✨ فخم", f: ([h, s, l]) => l < .4 && l > .07},
  {id: "nature", n: "🌿 طبيعي", f: ([h, s], c) => ["beige", "brown", "green"].includes(c.f) && s < .45},
  {id: "modern", n: "◻️ مودرن", f: ([h, s, l]) => s < .1 && l > .2},
  {id: "fun", n: "🎈 مبهج", f: ([h, s, l]) => s > .45 && l > .45 && l < .82}
];
const ROOMS = [
  {id: "living", n: "الريسبشن", f: ([h, s, l], c) => l > .5 && s < .45 && (["beige", "grey", "white", "brown"].includes(c.f) || h < 60 || h > 330)},
  {id: "bed", n: "أوضة النوم", f: ([h, s, l]) => l > .55 && s < .35},
  {id: "kids", n: "أوضة الأطفال", f: ([h, s, l]) => l > .55 && s > .28},
  {id: "kitchen", n: "المطبخ", f: ([h, s, l]) => l > .6 && (s < .1 || (h >= 35 && h <= 170))},
  {id: "bath", n: "الحمّام", f: ([h, s, l]) => l > .6 && (s < .08 || (h >= 160 && h <= 250))},
  {id: "accent", n: "حيطة مميزة", f: ([h, s, l]) => l < .55 && (s > .15 || l < .35)}
];

/* ---------- الحالة ---------- */
const FAV_K = "everest-fav-colours", PAL_K = "everest-palettes", PROD_K = "everest-st-prod";
let favs = LS.get(FAV_K, []).filter(byCode);
let pals = LS.get(PAL_K, []).filter(p => p && Array.isArray(p.c));
let fam = "all", mood = "", room = "", q = "", limit = 0;
const PAGE = () => innerWidth < 700 ? 30 : 60;
let cur = COLS.find(c => c.c === "1140") || COLS[0];
const saveFav = () => { LS.set(FAV_K, favs); $("#stFavN").textContent = num(favs.length) };
const isFav = c => favs.includes(c.c);
function toggleFav(code) {
  if (favs.includes(code)) favs = favs.filter(x => x !== code); else { favs.push(code); toast("اتحفظ في «ألواني» ♡") }
  saveFav(); renderGrid(); renderSel(); renderFavs(); renderMini();
}

/* ---------- المنتجات اللي بتتلوّن ---------- */
const whitePacks = p => PK(p).filter(k => isWhite(k) && k.p != null).sort((a, b) => b.s - a.s);
const TP0 = P.filter(p => canTint(p) && whitePacks(p).length), TPi = TP0.filter(p => tintable(p));
/* المنتجات اللي ليها تسعير ألوان فوري (لو مفيش، كل اللي بيتلوّن والسعر بيتأكد) */
const CORD = ["interior", "deco", "exterior", "wood"], CATN = {interior: "دهانات داخلية", deco: "تصميمات ليدي (ديكورات)", exterior: "دهانات خارجية", wood: "الخشب"};
const crank = p => { const i = CORD.indexOf(p.cat); return i < 0 ? 9 : i };
const TP = (TPi.length ? TPi : TP0).slice().sort((a, b) => crank(a) - crank(b));
let prod = null, packK = "";
const colourKey = (p, k) => k + CSUF;
const unitPrice = (p, k, code) => { try { return tintUnit(p, colourKey(p, k), code) } catch (e) { return null } };
/* لكل لون: المنتجات والعبوات اللي بتتعمل بيه بسعر فوري (مثلاً ألوان الخارجي مش كلها بتتعمل في الداخلي) */
const pricedPacks = (p, codes, all) => whitePacks(p).filter(k => codes[all ? "every" : "some"](c => unitPrice(p, pkKey(k), c) != null));
const prodsFor = codes => { let L = TP.filter(p => pricedPacks(p, codes, true).length); if (!L.length) L = TP.filter(p => pricedPacks(p, codes).length); return L.length ? L : TP };
const packsFor = (p, codes) => { let L = pricedPacks(p, codes, true); if (!L.length) L = pricedPacks(p, codes); return L.length ? L : whitePacks(p) };
function fixProd(codes) {
  const L = prodsFor(codes), s = LS.get(PROD_K, "");
  if (!prod || !L.includes(prod)) prod = L.find(p => p.id === s) || L.find(p => p.best && p.cat === "interior") || L[0] || null;
  if (prod) { const K = packsFor(prod, codes); if (!K.some(k => pkKey(k) === packK)) packK = pkKey(K[0]) }
}
const priceHTML = (p, k, code, n = 1) => {
  if (PLOCK()) return `<small>سجّل الأول علشان تشوف الأسعار</small>`;
  const u = unitPrice(p, k, code);
  return u != null ? `${fmt(u * n)}${n > 1 ? `<small>${fmt(u)} للعبوة</small>` : "<small>سعر اللون ده بالمزج – بتدفعه أونلاين على طول</small>"}` : `<small>سعر اللون ده بيتأكد معاك قبل الدفع</small>`;
};
const prodOpts = (sel, L = TP) => { let g = null, h = ""; for (const p of L) { if (p.cat !== g) { h += (g !== null ? "</optgroup>" : "") + `<optgroup label="${esc(CATN[p.cat] || "منتجات تانية")}">`; g = p.cat } h += `<option value="${esc(p.id)}"${sel && sel.id === p.id ? " selected" : ""}>${esc(p.ar)}</option>` } return h + (g !== null ? "</optgroup>" : "") };
const packOpts = (p, sel, L = whitePacks(p)) => L.map(k => `<option value="${esc(pkKey(k))}"${pkKey(k) === sel ? " selected" : ""}>${esc(k.s + " " + k.u)}</option>`).join("");
function addColour(p, k, code, n) { addToCart(`${p.id}|${colourKey(p, k)}|${normCode(code)}`, n, true) }

/* ---------- التابات ---------- */
const setTab = t => {
  $$(".st-tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === t));
  $$(".st-pane").forEach(p => p.classList.toggle("on", p.dataset.pane === t));
  if (t === "viz") { renderLayers(); renderMini() }
  if (t === "fav") renderFavs();
  if (t === "proj") { proj = loadProj(); renderProj() }
  const h = $("#siteHeader"); const top = h ? h.getBoundingClientRect().height : 0;
  if ($(".st-tabs").getBoundingClientRect().top < top) scrollTo({top: $(".st-tabs").offsetTop - top - 6, behavior: "smooth"});
};
$(".st-tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) setTab(b.dataset.tab) });
document.addEventListener("click", e => { const a = e.target.closest("[data-tab-go]"); if (a) { e.preventDefault(); setTab(a.dataset.tabGo) } });
{ const h = $("#siteHeader"); if (h && getComputedStyle(h).position === "sticky") document.documentElement.style.setProperty("--st-top", h.getBoundingClientRect().height + "px") }

/* ---------- الكتالوج ---------- */
$("#stFam").innerHTML = FAMS.map(f => `<button data-f="${f.id}" class="${f.id === fam ? "on" : ""}"><i style="background:${f.c}"></i>${esc(f.n)}</button>`).join("");
$("#stMood").innerHTML = MOODS.map(m => `<button data-m="${m.id}">${m.n}</button>`).join("");
$("#stRoom").innerHTML = ROOMS.map(m => `<button data-r="${m.id}">${m.n}</button>`).join("");
const filtered = () => {
  const M = MOODS.find(m => m.id === mood), R = ROOMS.find(r => r.id === room), qq = q.toLowerCase();
  return COLS.filter(c => (fam === "all" || c.f === fam) && (!qq || c.c.toLowerCase().includes(qq) || String(c.n).toLowerCase().includes(qq)) && (!M || M.f(HSL(c), c)) && (!R || R.f(HSL(c), c)));
};
const swHTML = c => `<button class="st-sw ${cur && cur.c === c.c ? "on" : ""}" data-c="${esc(c.c)}" title="${esc(c.n)} ${esc(c.c)}"><i style="background:${esc(c.h)}"></i><span><b>${esc(c.c)}</b><small>${esc(c.n)}</small></span>${isFav(c) ? `<em class="st-heart" aria-label="في ألواني">♥</em>` : ""}</button>`;
function renderGrid() {
  const L = filtered(); if (!limit) limit = PAGE();
  $("#stGrid").innerHTML = L.slice(0, limit).map(swHTML).join("") || `<div class="st-emptybox" style="grid-column:1/-1">مفيش ألوان مطابقة – جرّب تشيل فلتر.</div>`;
  $("#stCount").textContent = `${num(Math.min(limit, L.length))} من ${num(L.length)} لون`;
  $("#stMore").hidden = L.length <= limit;
}
const chipToggle = (box, attr, val) => $$("button", box).forEach(b => b.classList.toggle("on", b.dataset[attr] === val));
$("#stFam").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; fam = b.dataset.f; limit = 0; chipToggle($("#stFam"), "f", fam); renderGrid() });
$("#stMood").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; mood = mood === b.dataset.m ? "" : b.dataset.m; limit = 0; chipToggle($("#stMood"), "m", mood); renderGrid(); track("studio_filter", {mood}) });
$("#stRoom").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (!b) return; room = room === b.dataset.r ? "" : b.dataset.r; limit = 0; chipToggle($("#stRoom"), "r", room); renderGrid(); track("studio_filter", {room}) });
let qT; $("#stQ").addEventListener("input", e => { clearTimeout(qT); qT = setTimeout(() => { q = normQ(e.target.value); limit = 0; renderGrid() }, 120) });
const normQ = v => String(v || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim();
$("#stMore").onclick = () => { limit += PAGE(); renderGrid() };
$("#stGrid").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) select(byCode(b.dataset.c), true) });

function select(c, scroll) {
  if (!c) return; cur = c;
  $$("#stGrid .st-sw").forEach(x => x.classList.toggle("on", x.dataset.c === c.c));
  renderSel();
  if (scroll && innerWidth <= 980) $("#stSel").scrollIntoView({behavior: "smooth", block: "start"});
  try { history.replaceState(null, "", location.pathname + "?c=" + encodeURIComponent(c.c) + location.hash) } catch (e) {}
}

/* ---------- اللون المختار ---------- */
function renderSel() {
  const c = cur, H = harmonies(c); fixProd([c.c]);
  $("#stSel").innerHTML = `
    <div class="st-big" style="background:${esc(c.h)}"><span class="st-tone">${tone(c)}</span></div>
    <div class="st-info">
      <h2>${esc(c.n)}</h2>
      <div class="muted">كود جوتن <b dir="ltr">${esc(c.c)}</b> · ${esc(famName(c.f))}</div>
      <div class="st-row">
        <button class="btn btn-sm st-ghost" data-act="fav">${isFav(c) ? "♥ في ألواني" : "♡ احفظه"}</button>
        <button class="btn btn-sm st-ghost" data-act="try">📷 جرّبه على صورتك</button>
        <button class="btn btn-sm st-ghost" data-act="sample">🎨 عيّنة</button>
        <button class="btn btn-sm st-ghost" data-act="proj">🏠 حطه في مشروعي</button>
      </div>
      <div class="st-h">ألوان بتليق عليه</div>
      <div class="st-harm">${H.filter(g => g[1].length).map(([t, L]) => `<div><small>${t}</small><div class="st-dots">${L.map(x => `<button class="st-dot" data-c="${esc(x.c)}" title="${esc(x.n)} ${esc(x.c)}" style="background:${esc(x.h)}"><span>${esc(x.c)}</span></button>`).join("")}</div></div>`).join("")}</div>
    </div>
    ${prod ? `<div class="st-buy">
      <b>اطلب اللون ده</b>
      <label for="stProd">المنتج</label><select id="stProd">${prodOpts(prod, prodsFor([c.c]))}</select>
      <div class="st-2"><div><label for="stPack">العبوة</label><select id="stPack">${packOpts(prod, packK, packsFor(prod, [c.c]))}</select></div><div><label for="stQty">العدد</label><input id="stQty" type="number" min="1" max="99" value="1" inputmode="numeric"></div></div>
      <div class="st-price" id="stPrice">${priceHTML(prod, packK, c.c)}</div>
      <button class="btn btn-primary" data-act="buy">🛒 أضف للسلة بلون ${esc(c.c)}</button>
    </div>` : `<div class="st-buy"><a class="btn btn-wa" target="_blank" rel="noopener" href="${esc(wa(`مرحباً، أرغب في لون جوتن ${c.n} (كود ${c.c})`))}">💬 اطلب اللون ده على واتساب</a></div>`}`;
}
const needLogin = () => { toast("سجّل الأول علشان تشوف الأسعار وتطلب 🙂"); window.everestLogin && everestLogin() };
const qty = () => Math.max(1, Math.min(99, parseInt($("#stQty") && $("#stQty").value, 10) || 1));
const updPrice = () => { const el = $("#stPrice"); if (el && prod) el.innerHTML = priceHTML(prod, packK, cur.c, qty()) };
$("#stSel").addEventListener("change", e => {
  if (e.target.id === "stProd") { prod = TP.find(p => p.id === e.target.value) || prod; LS.set(PROD_K, prod.id); const w = packsFor(prod, [cur.c]); if (!w.some(k => pkKey(k) === packK)) packK = pkKey(w[0]); $("#stPack").innerHTML = packOpts(prod, packK, w); updPrice() }
  if (e.target.id === "stPack") { packK = e.target.value; updPrice() }
  if (e.target.id === "stQty") updPrice();
});
$("#stSel").addEventListener("input", e => { if (e.target.id === "stQty") updPrice() });
$("#stSel").addEventListener("click", e => {
  const d = e.target.closest(".st-dot"); if (d) { select(byCode(d.dataset.c)); return }
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "fav") toggleFav(cur.c);
  if (a === "try") { V.setColour(cur); setTab("viz") }
  if (a === "sample") { addToCart("sample|" + cur.c, 1); track("generate_lead", {lead_type: "colour_sample", colour: cur.c}) }
  if (a === "proj") openAssign(cur);
  if (a === "buy") {
    if (PLOCK()) { needLogin(); return }   // بيفتح التسجيل (نفس رسالة السلة)
    addColour(prod, packK, cur.c, qty()); track("studio_add", {colour: cur.c, product: prod.id});
    toast(`اتضاف ${prod.ar} بلون ${cur.c} ✓`, ["عرض السلة ←", () => window.everestOpenCart && everestOpenCart()]);
  }
});

/* ---------- ألواني والباليتات ---------- */
const palUrl = codes => location.origin + location.pathname + "?pal=" + codes.map(encodeURIComponent).join(",");
const strip = codes => codes.map(byCode).filter(Boolean).map(c => `<i style="background:${esc(c.h)}" title="${esc(c.n)} ${esc(c.c)}"></i>`).join("");
const colTxt = codes => codes.map(byCode).filter(Boolean).map(c => `• ${c.n} – كود ${c.c}`).join("\n");
function renderFavs() {
  const F = favs.map(byCode).filter(Boolean);
  $("#stFavs").innerHTML = `
    <div class="st-sec-t">ألواني المحفوظة</div>
    ${F.length ? `<div class="st-grid">${F.map(c => `<button class="st-sw" data-fc="${esc(c.c)}" title="${esc(c.n)} ${esc(c.c)}"><i style="background:${esc(c.h)}"></i><span><b>${esc(c.c)}</b><small>${esc(c.n)}</small></span><em class="st-heart" data-unfav="${esc(c.c)}" role="button" aria-label="شيل من ألواني">✕</em></button>`).join("")}</div>
      <div class="st-fav-bar">
        <input id="stPalName" placeholder="اسم الباليتة (مثلاً: شقة التجمع)" maxlength="40">
        <button class="btn btn-sm btn-primary" data-fa="save">💾 احفظها كباليتة</button>
        <button class="btn btn-sm st-ghost" data-fa="link">🔗 انسخ لينك المشاركة</button>
        <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" data-fa="wa" href="${esc(wa("مرحباً، دي الألوان اللي اخترتها من استوديو الألوان:\n" + colTxt(favs) + "\n" + palUrl(favs)))}">💬 ابعتها لينا</a>
        ${TP.length ? `<button class="btn btn-sm st-ghost" data-fa="order">🛒 اطلبهم</button>` : ""}
        <button class="btn btn-sm st-ghost" data-fa="samples" title="${esc(smpPrice())}">🎨 عيّنات الألوان دي</button>
      </div>`
    : `<div class="st-emptybox">لسه ما حفظتش ألوان. دوس <b>♡ احفظه</b> على أي لون في الكتالوج وهيظهر هنا.</div>`}
    <div class="st-sec-t">الباليتات</div>
    ${pals.length ? `<div class="st-pals">${pals.map((p, i) => `<div class="st-pal"><div class="strip" data-pl="${i}" title="افتحها">${strip(p.c)}</div><div class="ft"><b>${esc(p.n)}</b><button data-pl="${i}">افتح</button><button data-pshare="${i}">لينك</button><button data-pdel="${i}">حذف</button></div></div>`).join("")}</div>`
    : `<div class="st-emptybox">احفظ ألوانك كباليتة باسم – عشان ترجعلها أو تبعتها لحد.</div>`}`;
}
async function copy(t) {
  try { await navigator.clipboard.writeText(t); toast("اتنسخ اللينك ✓") }
  catch (e) { const i = document.createElement("textarea"); i.value = t; document.body.appendChild(i); i.select(); try { document.execCommand("copy"); toast("اتنسخ اللينك ✓") } catch (er) { toast(t) } i.remove() }
}
$("#stFavs").addEventListener("click", e => {
  const un = e.target.closest("[data-unfav]"); if (un) { e.stopPropagation(); toggleFav(un.dataset.unfav); return }
  const fc = e.target.closest("[data-fc]"); if (fc) { select(byCode(fc.dataset.fc)); setTab("pick"); return }
  const pl = e.target.closest("[data-pl]"); if (pl) { const p = pals[+pl.dataset.pl]; if (p) { favs = [...new Set([...p.c.filter(byCode), ...favs])]; saveFav(); renderFavs(); renderGrid(); toast(`اتفتحت «${p.n}» في ألواني`) } return }
  const ps = e.target.closest("[data-pshare]"); if (ps) { const p = pals[+ps.dataset.pshare]; if (p) copy(palUrl(p.c)); return }
  const pd = e.target.closest("[data-pdel]"); if (pd) { pals.splice(+pd.dataset.pdel, 1); LS.set(PAL_K, pals); renderFavs(); return }
  const fa = e.target.closest("[data-fa]"); if (!fa) return;
  if (fa.dataset.fa === "save") { const n = ($("#stPalName").value || "").trim() || "باليتة " + num(pals.length + 1); pals.unshift({n: n.slice(0, 40), c: favs.slice(0, 12)}); pals = pals.slice(0, 20); LS.set(PAL_K, pals); renderFavs(); toast("اتحفظت الباليتة ✓") }
  if (fa.dataset.fa === "link") copy(palUrl(favs));
  if (fa.dataset.fa === "wa") { track("generate_lead", {lead_type: "colour_palette"}); logEvent("colour_combo", {details: "باليتة من استوديو الألوان:\n" + colTxt(favs)}) }
  if (fa.dataset.fa === "order") openBuy(favs);
  if (fa.dataset.fa === "samples") orderSamples(favs, "favourites");
});

/* ---------- عيّنات لأكتر من لون مرة واحدة (السعر من لوحة التحكم: settings.samplePrice / sampleByColour) ---------- */
const SMP_MAX = 8;
const smpPrice = () => S.sampleByColour === true ? "سعر العيّنة حسب اللون – بنأكده معاك" : S.samplePrice == null || !(+S.samplePrice > 0) ? "العيّنات مجاناً" : PLOCK() ? "سعر العيّنة بيظهر بعد التسجيل" : "سعر العيّنة " + fmt(S.samplePrice);
function orderSamples(codes, via) {
  if (PLOCK()) { needLogin(); return }
  const C = [...new Set(codes)].filter(byCode); if (!C.length) return;
  const inCart = LS.get("everest-cart-v2", {}), add = C.filter(c => !inCart["sample|" + c]).slice(0, SMP_MAX);
  if (!add.length) { toast("عيّنات الألوان دي موجودة في السلة فعلاً ✓", ["عرض السلة ←", () => window.everestOpenCart && everestOpenCart()]); return }
  add.forEach(c => addToCart("sample|" + c, 1, true));
  track("generate_lead", {lead_type: "colour_sample", colours: add.length, via});
  toast(`اتضاف للسلة ${num(add.length)} ${add.length === 1 ? "عيّنة" : "عيّنات"} ✓${C.length - add.length > 0 && add.length === SMP_MAX ? ` (أقصى ${num(SMP_MAX)} مرة واحدة)` : ""}`, ["عرض السلة ←", () => window.everestOpenCart && everestOpenCart()]);
}

/* ---------- نافذة طلب أكتر من لون ---------- */
function openBuy(codes) {
  const C = [...new Set(codes)].map(byCode).filter(Boolean); if (!C.length || !TP.length) return;
  const codesC = C.map(c => c.c), PL = prodsFor(codesC);
  let bp = PL.includes(prod) ? prod : PL[0], bk = packsFor(bp, codesC).some(k => pkKey(k) === packK) ? packK : pkKey(packsFor(bp, codesC)[0]);
  const n = {}; C.forEach(c => n[c.c] = 1);
  const draw = () => {
    const tot = PLOCK() ? null : C.reduce((a, c) => { const u = unitPrice(bp, bk, c.c); return a == null || u == null ? null : a + u * n[c.c] }, 0);
    $("#stBuyBody").innerHTML = `
      <label for="stBP">المنتج</label><select id="stBP">${prodOpts(bp, PL)}</select>
      <label for="stBK">العبوة</label><select id="stBK">${packOpts(bp, bk, packsFor(bp, codesC))}</select>
      <div style="margin-top:12px">${C.map(c => { const u = PLOCK() ? null : unitPrice(bp, bk, c.c); return `<div class="st-oline"><i style="background:${esc(c.h)}"></i><div><b>${esc(c.n)}</b> <small class="muted" dir="ltr">${esc(c.c)}</small><br><small class="muted">${PLOCK() ? "" : u != null ? fmt(u) + " للعبوة" : "السعر بيتأكد معاك"}</small></div><input type="number" min="0" max="99" value="${n[c.c]}" data-n="${esc(c.c)}" aria-label="عدد العبوات"></div>` }).join("")}</div>
      ${tot != null ? `<div class="st-tot"><span>الإجمالي</span><span>${fmt(tot)}</span></div>` : `<p class="muted" style="font-size:13px;margin:12px 0">${PLOCK() ? "سجّل الأول علشان تشوف الأسعار." : "بعض الألوان سعرها بيتأكد معاك قبل الدفع."}</p>`}
      <button class="btn btn-primary" style="width:100%" id="stBuyGo">🛒 أضف للسلة</button>`;
  };
  draw(); $("#stBuy").hidden = false;
  const box = $("#stBuy");
  box.onchange = box.oninput = e => {
    if (e.target.id === "stBP") { bp = TP.find(p => p.id === e.target.value) || bp; if (!packsFor(bp, codesC).some(k => pkKey(k) === bk)) bk = pkKey(packsFor(bp, codesC)[0]); draw() }
    else if (e.target.id === "stBK") { bk = e.target.value; draw() }
    else if (e.target.dataset.n && e.type === "change") { n[e.target.dataset.n] = Math.max(0, Math.min(99, parseInt(e.target.value, 10) || 0)); draw() }
  };
  box.onclick = e => {
    if (e.target === box || e.target.closest("[data-x]")) { box.hidden = true; return }
    if (e.target.id === "stBuyGo") {
      $$("[data-n]", box).forEach(i => n[i.dataset.n] = Math.max(0, Math.min(99, parseInt(i.value, 10) || 0)));
      if (PLOCK()) { box.hidden = true; needLogin(); return }
      let k = 0; C.forEach(c => { if (n[c.c] > 0) { addColour(bp, bk, c.c, n[c.c]); k++ } });
      box.hidden = true; if (!k) return;
      track("studio_add", {colours: C.length, product: bp.id});
      window.everestOpenCart ? everestOpenCart() : toast("اتضافوا للسلة ✓");
    }
  };
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#stBuy").hidden) $("#stBuy").hidden = true });

/* =====================================================================
   التجربة على الصورة
   - الصورة بتتصغّر لـ 1400 بكسل كحد أقصى
   - 🪄 تحديد ذكي: موديل SlimSAM بيشتغل على جهاز العميل (assets/worker.js) – دوسة = حيطة/سقف/قطعة، ومشوار بالصباع = القطعة كلها
   - لو الموديل مش شغال (جهاز قديم/نت ضعيف): ملء من النقطة بمسافة اللون (Lab) + وقف عند الحواف
   - الأوضة النموذجية: لقطة من مجسّم assets/room3d.js ومعاها رقم القطعة لكل بكسل
   - التلوين بيحافظ على الضل والنور: بنحط لون جوتن ونحرّك الإضاءة حسب إضاءة الحيطة الأصلية
   ===================================================================== */
const V = (() => {
  const out = $("#stOut"), before = $("#stBefore"), box = $("#stCanvasBox"), octx = out.getContext("2d", {willReadFrequently: true}), bctx = before.getContext("2d");
  let W = 0, H = 0, N = 0, src = null, Lb = null, Ab = null, Bb = null, edge = null, own = null, img = null, Yl = null, CR = null, CG = null, CB = null, fin = "matt";
  /* جدول تحويل من الخطي لـ sRGB (أسرع من الحساب لكل بكسل) */
  const S2 = new Uint8ClampedArray(4097); for (let i = 0; i <= 4096; i++) S2[i] = toSrgb(i / 4096);
  let trail = null, layers = [], act = 0, mode = "wand", tol = 14, size = 30, hist = [], painting = false, last = null, dirty = false, hintT;
  /* الأجزاء: k = wall حيطة / ceil سقف / furn أثاث */
  const MAXL = 8, KN = {wall: "حيطة", ceil: "السقف", furn: "أثاث"}, K1 = {wall: "الحيطان", ceil: "السقف", furn: "الأثاث"};
  const newLayer = (c, k = "wall") => ({c: c || cur, k});
  const white = () => byCode("7236") || COLS.filter(c => LAB(c)[0] > 93).sort((a, b) => Math.hypot(LAB(a)[1], LAB(a)[2]) - Math.hypot(LAB(b)[1], LAB(b)[2]))[0] || cur;
  const preset = c => [newLayer(c, "wall"), newLayer(white(), "ceil"), newLayer(harmonies(c)[3][1][0] || c, "furn")];
  const nameOf = l => { const same = layers.filter(x => x.k === l.k), n = same.indexOf(l); return n ? `${KN[l.k]} ${num(n + 1)}` : K1[l.k] };
  const usedL = () => layers.filter((l, j) => cntL[j + 1] > 0), actual = () => { const u = usedL(); return u.length ? u : [layers[act]] };
  const layTxt = () => actual().map(l => `• ${nameOf(l)}: ${l.c.n} – كود ${l.c.c}`).join("\n");
  let cntL = [], seg = null, segN = 0, ids = null, demo = null, demoYaw = 0;
  layers = preset(cur);

  function load(source, map) {
    ids = map || null; if (!map) demo = null; lastTap = null; $("#stTurn").hidden = !map;
    const MAX = 1700; let w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
    if (!w || !h) return toast("الصورة دي مش مفهومة – جرّب صورة تانية");
    const k = Math.min(1, MAX / Math.max(w, h)); W = Math.round(w * k); H = Math.round(h * k); N = W * H;
    out.width = before.width = W; out.height = before.height = H;
    octx.drawImage(source, 0, 0, W, H); src = octx.getImageData(0, 0, W, H); bctx.putImageData(src, 0, 0);
    img = octx.createImageData(W, H);
    /* Lab لكل بكسل (بعد تنعيم خفيف عشان الحبيبات) + خريطة الحواف */
    const d = src.data, bl = new Float32Array(N * 3);
    const lut = new Float32Array(256); for (let i = 0; i < 256; i++) lut[i] = toLin(i);
    Lb = new Float32Array(N); Ab = new Float32Array(N); Bb = new Float32Array(N); Yl = new Float32Array(N); CR = new Float32Array(N); CG = new Float32Array(N); CB = new Float32Array(N);
    const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    for (let i = 0; i < N; i++) {
      const r = lut[d[i * 4]], g = lut[d[i * 4 + 1]], b = lut[d[i * 4 + 2]];
      const x = f((r * .4124 + g * .3576 + b * .1805) / .95047), y = f(r * .2126 + g * .7152 + b * .0722), z = f((r * .0193 + g * .1192 + b * .9505) / 1.08883);
      Lb[i] = 116 * y - 16; Ab[i] = 500 * (x - y); Bb[i] = 200 * (y - z);
      /* إضاءة البكسل الحقيقية (خطية) + «لون النور» اللي واقع عليه (دافي/بارد) */
      const Y = r * .2126 + g * .7152 + b * .0722 + 1e-4; Yl[i] = Y; CR[i] = r / Y; CG[i] = g / Y; CB[i] = b / Y;
    }
    for (const A of [Lb, Ab, Bb]) blur(A, bl);
    edge = new Float32Array(N);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, gx = Lb[i + 1] - Lb[i - 1], gy = Lb[i + W] - Lb[i - W];
      edge[i] = Math.hypot(gx, gy) + .6 * (Math.abs(Ab[i + 1] - Ab[i - 1]) + Math.abs(Bb[i + W] - Bb[i - W]));
    }
    own = new Uint8Array(N); seg = new Uint8Array(N); segN = 0;   // 0 = مش متلوّن، 1..5 = رقم الحيطة
    if (!map) { layers = layers.slice(0, 3); act = 0 } hist = [];
    $("#stEmpty").hidden = true; box.hidden = false; { const g = $("#stStage"); g.classList.add("has"); g.classList.toggle("wide", W > H * 1.15); box.style.setProperty("--pic-h", out.getBoundingClientRect().height + "px") } $("#stTools").classList.remove("off");
    setCompare(false); draw(); renderLayers(); renderMini(); if (!map) { hint("اختار الجزء من «هتلوّن إيه؟» ودوس عليه في الصورة"); smart.image() } else smart.off();
  }
  function blur(A, tmp) {   // متوسط 3×3 سريع (أفقي ثم رأسي)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; tmp[i] = (A[x > 0 ? i - 1 : i] + A[i] + A[x < W - 1 ? i + 1 : i]) / 3 }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; A[i] = (tmp[y > 0 ? i - W : i] + tmp[i] + tmp[y < H - 1 ? i + W : i]) / 3 }
  }
  /* =================================================================
     التلوين الواقعي:
     - النور والضل بيتنقلوا من الصورة الأصلية بالضرب في الإضاءة الخطية (زي ما الدهان الحقيقي بيتصرف):
       الركن الضلمة بيفضل ضلمة، والجزء اللي عليه شمس بينوّر – واللون في المتوسط = لون جوتن بالظبط
     - ملمس الحيطة (حبيبات المحارة وتعرّجها) بيفضل باين لأننا بنستخدم الإضاءة الخام من غير تنعيم
     - لون الإضاءة (لمبة صفرا / نور نهار) بيأثر على الدهان بنسبة صغيرة زي الحقيقة
     - التشطيب: مطفي / حريري / لامع – الحريري واللامع بيزوّدوا لمعة على أماكن النور
     - حافة ناعمة (feather) بدل الحافة المسنّنة
     ================================================================= */
  /* إضاءة المرجع: «وسط» إضاءة الجزء (من غير أغمق ٢٠٪ وأفتح ٨٪ – ضل ولمعة ومفاتيح) عشان اللون يطلع زي الكود.
     الحيطان والسقف: مرجع واحد للجزء كله (فرق النور بين الحيطان بيفضل). الأثاث: كل دوسة لوحدها (كنبة فاتحة وكرسي غامق) */
  const MAXREG = 250; let LV = null;
  function levels() {
    if (LV && LV.own === own && painting) return LV;
    const reg = new Uint8Array(N), BN = 256, mid = (h, a = .2, z = .92) => { let t = 0; for (const v of h) t += v; if (!t) return .3; let c = 0, s = 0, n = 0; for (let i = 0; i < BN; i++) { const lo = Math.max(c, t * a), hi = Math.min(c + h[i], t * z); if (hi > lo) { s += ((i + .5) / BN) ** 2 * (hi - lo); n += hi - lo } c += h[i] } return Math.max(.004, n ? s / n : .3) };
    const bin = i => Math.min(BN - 1, Math.sqrt(Yl[i]) * BN | 0), all = Array.from({length: MAXL + 1}, () => new Uint32Array(BN)); cntL = new Uint32Array(MAXL + 1);
    for (let i = 0; i < N; i++) { const k = own[i]; if (k) { all[k][bin(i)]++; cntL[k]++ } }
    const ref = new Float32Array(MAXREG + MAXL + 2).fill(.3); for (let k = 1; k <= MAXL; k++) if (cntL[k]) ref[MAXREG + k] = mid(all[k]);
    /* seg = رقم الدوسة اللي حددت البكسل */
    const H2 = {}, S2n = {}; for (let i = 0; i < N; i++) { const k = own[i], g = seg[i]; if (!k || !g || layers[k - 1].k !== "furn") continue; (H2[g] || (H2[g] = new Uint32Array(BN)))[bin(i)]++; S2n[g] = (S2n[g] || 0) + 1 }
    for (const g in H2) if (S2n[g] > N * .0015) ref[g] = mid(H2[g], .3, .94); for (let i = 0; i < N; i++) { const k = own[i], g = seg[i]; if (k && g && layers[k - 1].k === "furn" && S2n[g] > N * .0015) reg[i] = g }
    return LV = {own, ref, reg};
  }
  function draw() {
    if (!src) return;
    const s = src.data, o = img.data; o.set(s);
    const {ref, reg} = levels();
    const tg = layers.map(ly => hex2rgb(ly.c.h).map(toLin));
    /* قناع ناعم: لكل بكسل نسبة التغطية (0..1) بعد تنعيم 3×3 مرتين */
    const A = new Float32Array(N), T = new Float32Array(N);
    for (let i = 0; i < N; i++) A[i] = own[i] ? 1 : 0;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; T[i] = (A[x > 0 ? i - 1 : i] + A[i] + A[x < W - 1 ? i + 1 : i]) / 3 }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; A[i] = (T[y > 0 ? i - W : i] + T[i] + T[y < H - 1 ? i + W : i]) / 3 }
    }
    /* أقرب حيطة للبكسل اللي على الحافة (عشان التنعيم يعرف ياخد لون مين) */
    const near = own.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!near[i] && A[i] > 0) near[i] = own[i - 1] || own[i + 1] || own[i - W] || own[i + W] || own[i - W - 1] || own[i + W + 1] || 0 }
    const spec = fin === "gloss" ? .55 : fin === "silk" ? .28 : 0, con = fin === "gloss" ? 1.08 : fin === "silk" ? 1.04 : 1, CAST = .14;
    const soft = v => v <= .82 ? v : .82 + (v - .82) / (1 + (v - .82) * 5.5);
    for (let i = 0; i < N; i++) {
      const a = A[i]; if (a <= 0) continue; const k = near[i]; if (!k) continue; const t = tg[k - 1]; if (!t) continue;
      let sh = Yl[i] / ref[reg[i] || MAXREG + k];
      if (con !== 1) sh = Math.pow(sh, con);
      const hl = sh > 1 ? (sh - 1) * (sh - 1) * spec : 0, p = i * 4;
      const r = soft(t[0] * sh * (1 + CAST * (CR[i] - 1)) + hl), g = soft(t[1] * sh * (1 + CAST * (CG[i] - 1)) + hl), b = soft(t[2] * sh * (1 + CAST * (CB[i] - 1)) + hl);
      const R = S2[Math.min(4096, Math.max(0, Math.round(r * 4096)))], G = S2[Math.min(4096, Math.max(0, Math.round(g * 4096)))], B = S2[Math.min(4096, Math.max(0, Math.round(b * 4096)))];
      if (a >= 1) { o[p] = R; o[p + 1] = G; o[p + 2] = B }
      else { o[p] = s[p] + (R - s[p]) * a; o[p + 1] = s[p + 1] + (G - s[p + 1]) * a; o[p + 2] = s[p + 2] + (B - s[p + 2]) * a }
    }
    octx.putImageData(img, 0, 0); dirty = true; updWa();
  }
  const nextSeg = () => segN = segN % 249 + 1;
  const snap = () => { hist.push([own.slice(), seg.slice()]); if (hist.length > 12) hist.shift() };
  function fill(x0, y0) {
    const s0 = y0 * W + x0, L0 = Lb[s0], A0 = Ab[s0], B0 = Bb[s0], T = tol, ET = 4 + tol * .6, STEP = .9 + tol * .09;
    const seen = new Uint8Array(N), st = [s0], hit = []; seen[s0] = 1;
    while (st.length) {
      const i = st.pop(); hit.push(i);
      const x = i % W, nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W];
      for (const j of nb) {
        if (j < 0 || j >= N || seen[j]) continue; seen[j] = 1;
        /* الإضاءة بتتسامح أكتر (ضل ونور على نفس الحيطة)، والصبغة أقل */
        const dl = (Lb[j] - L0) * .45, da = Ab[j] - A0, db = Bb[j] - B0;
        /* خطوة محلية: الحيطة بتتغيّر بالراحة (ضل)، لكن حافة السرير أو البرواز بتقفز فجأة – هنا بنقف */
        const sl = Math.abs(Lb[j] - Lb[i]), sc = Math.abs(Ab[j] - Ab[i]) + Math.abs(Bb[j] - Bb[i]);
        if (dl * dl + da * da + db * db <= T * T && edge[j] < ET && sl < STEP && sc < STEP * 1.2) st.push(j);
      }
    }
    if (hit.length < 30) return 0;
    /* سد الخروم الصغيرة (مقابس، بقع) بتمدد وانكماش بكسلين */
    const m = new Uint8Array(N); for (const i of hit) m[i] = 1;
    const dil = morph(morph(m, 1), 1), cl = morph(morph(dil, 0), 0);
    const k = act + 1, g = nextSeg(); let c = 0; for (let i = 0; i < N; i++) if (cl[i]) { own[i] = k; seg[i] = g; c++ }
    return c;
  }
  /* ---------- التحديد الذكي ---------- */
  let lastTap = null;
  const smart = (() => {
    let w = null, state = "off", id = 0, wait = [], iw = 0, ih = 0, t0 = 0, tm = 0, est = LS.get("everest-seg-ms", 12000);
    const ui = $("#stAi"), bar = (p, t) => { ui.hidden = false; ui.classList.remove("ok"); ui.innerHTML = `<b>${t}</b><i><u style="width:${Math.round(p * 100)}%"></u></i>` };
    const stopT = () => { clearInterval(tm); tm = 0 };
    const fail = () => { stopT(); state = "fail"; ui.hidden = true; if (w) { w.terminate(); w = null } box.classList.remove("st-busy"); const q = wait; wait = []; for (const j of q) classic(j.p[0], j.p[1]) };
    const analyse = () => {
      state = "work"; t0 = performance.now(); stopT(); const f = () => bar(Math.min(.96, (performance.now() - t0) / est), "🪄 بنتعرّف على الحيطان والأثاث…"); f(); tm = setInterval(f, 250);
      const k = 1024 / Math.max(W, H); iw = Math.round(W * k); ih = Math.round(H * k); const c = document.createElement("canvas"); c.width = iw; c.height = ih; const x = c.getContext("2d", {willReadFrequently: true}); x.imageSmoothingQuality = "high"; x.drawImage(before, 0, 0, iw, ih);
      const d = x.getImageData(0, 0, iw, ih).data; w.postMessage({t: "img", id, w: iw, h: ih, d}, [d.buffer]);
    };
    const boot = () => {
      state = "load"; bar(0, "⬇️ بنحمّل التحديد الذكي (مرة واحدة بس)…");
      try { w = new Worker("assets/worker.js?v=1") } catch (e) { return fail() }
      w.onerror = fail;
      w.onmessage = e => { const m = e.data;
        if (m.t === "load") { if (state === "load") bar(m.p, "⬇️ بنحمّل التحديد الذكي (مرة واحدة بس)…") }
        else if (m.t === "ready") analyse();
        else if (m.t === "fail") fail();
        else if (m.t === "embedded" && m.id === id) { stopT(); est = m.ms * 1.1; LS.set("everest-seg-ms", est); state = "on"; ui.classList.add("ok"); ui.innerHTML = "<b>✓ جاهز – دوس على أي حيطة أو سقف أو قطعة أثاث</b>"; setTimeout(() => { if (state === "on") ui.hidden = true }, 4500); const q = wait; wait = []; q.forEach(send) }
        else if (m.t === "mask" && m.id === id) { const j = jobs.get(m.n); jobs.delete(m.n); box.classList.remove("st-busy"); if (j && j.k < layers.length) { lastTap = {m, j, own: own.slice(), seg: seg.slice(), g: nextSeg()}; snap(); if (!apply()) { hist.pop(); lastTap = null; hint("ما عرفناش نحدد المكان ده – جرّب الفرشاة 🖌️") } else { hint(j.p.length > 2 ? "تمام ✓ – لو زاد أو نقص حرّك «حجم التحديد»" : layers[j.k].k === "furn" ? "لو اتحدد جزء بس، مشّي صباعك على القطعة كلها" : "لو زاد أو نقص حرّك «حجم التحديد»"); track("studio_smart", {}) } } } };
    };
    const jobs = new Map(); let n = 0;
    const send = j => { box.classList.add("st-busy"); jobs.set(++n, j); const k = iw / W; w.postMessage({t: "pt", id, n, p: j.p.map(v => v * k)}) };
    return {
      image() { id++; wait = []; jobs.clear(); if (!window.Worker || !window.WebAssembly || state === "fail") return;
        const c = navigator.connection || {}; if (!w && (c.saveData || /2g/.test(c.effectiveType || ""))) { state = "ask"; ui.hidden = false; ui.classList.remove("ok"); ui.innerHTML = '<button type="button">🪄 شغّل التحديد الذكي (حوالي ٢٠ ميجا)</button>'; ui.firstChild.onclick = boot; return }
        if (!w) boot(); else if (state !== "load") analyse() },
      off() { id++; wait = []; jobs.clear(); stopT(); if (state !== "fail") state = w ? "idle" : "off"; ui.hidden = true },
      /* true = اتعامل معاها */
      tap(p) { const j = {p, k: act}; if (state === "on") { send(j); return true } if (state === "load" || state === "work") { wait.push(j); hint("ثواني وهتتلوّن لوحدها…"); return true } return false }
    };
  })();
  const boxBlur = (A, w, h, r) => { const T = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += A[o + Math.max(0, Math.min(w - 1, x))]; for (let x = 0; x < w; x++) { T[o + x] = s / n; s += A[o + Math.min(w - 1, x + r + 1)] - A[o + Math.max(0, x - r)] } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += T[Math.max(0, Math.min(h - 1, y)) * w + x]; for (let y = 0; y < h; y++) { A[y * w + x] = s / n; s += T[Math.min(h - 1, y + r + 1) * w + x] - T[Math.max(0, y - r) * w + x] } }
    return A };
  /* بيطبّق آخر تحديد ذكي حسب «حجم التحديد» */
  function apply() {
    const {m, j} = lastTap, M = 256, MM = M * M, kx = M / Math.max(W, H), mw = Math.min(M, Math.ceil(W * kx)), mh = Math.min(M, Math.ceil(H * kx)), kind = layers[j.k].k, lvl = tol < 10 ? 0 : tol < 22 ? 1 : 2;
    /* ١) اختيار الاقتراح: ثقة الموديل × ثبات الحدود × إن كل النقط جواه */
    const cands = (d, iou, P) => [0, 1, 2].map(q => { const v = d.subarray(q * MM, (q + 1) * MM); let a = 0, b = 0, z = 0; for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const t = v[y * M + x]; if (t > 0) z++; if (t > 1) a++; if (t > -1) b++ }
      let inn = 0; for (let i = 0; i < P.length; i += 2) if (v[Math.min(mh - 1, P[i + 1] * kx | 0) * M + Math.min(mw - 1, P[i] * kx | 0)] > 0) inn++; return {v, z, s: iou[q] * Math.sqrt(a / (b || 1)) * (.3 + .7 * inn / (P.length / 2))} }).filter(c => c.z > 12);
    const C = cands(m.d, m.iou, j.p); if (!C.length) return 0; const top = Math.max(...C.map(c => c.s)), by = (f, g) => C.filter(c => c.s > top * f).sort((a, b) => g * (a.z - b.z))[0];
    const best = lvl === 0 ? by(.6, 1) : lvl === 2 ? by(.6, -1) : j.p.length > 2 ? by(.86, -1) : C.find(c => c.s === top);
    /* المشوار: بنضم تحديد كل نقطة لوحدها (لو مش أكبر من القطعة) عشان القماش المنقوش يتحدد كله */
    if (m.each) { best.v = best.v.slice(); m.each.forEach((e, i) => { const D = cands(e.d, e.iou, j.p.slice(i * 2, i * 2 + 2)).filter(c => c.z <= best.z * (lvl === 2 ? 1.3 : 1.05)).sort((a, b) => b.s - a.s)[0]; if (D && D.s > .7) for (let t = 0; t < MM; t++) if (D.v[t] > best.v[t]) best.v[t] = D.v[t] }) }
    /* ٢) تنضيف: شيل الفتافيت وسد الخروم الصغيرة */
    const v = best.v.slice(), lab = new Int32Array(MM), comps = [];
    for (let i = 0; i < MM; i++) { if (lab[i] || i % M >= mw || i >= mh * M) continue; const on = v[i] > 0, L = comps.length + 1, st = [i]; let c = 0, edgeT = false; lab[i] = L; while (st.length) { const t = st.pop(), x = t % M, y = t / M | 0; c++; if (!x || !y || x === mw - 1 || y === mh - 1) edgeT = true; for (const u of [x ? t - 1 : -1, x < mw - 1 ? t + 1 : -1, y ? t - M : -1, y < mh - 1 ? t + M : -1]) if (u >= 0 && !lab[u] && (v[u] > 0) === on) { lab[u] = L; st.push(u) } } comps.push({on, c, edgeT, tap: false}) }
    for (let i = 0; i < j.p.length; i += 2) { const c = comps[lab[Math.min(mh - 1, j.p[i + 1] * kx | 0) * M + Math.min(mw - 1, j.p[i] * kx | 0)] - 1]; if (c) c.tap = true }
    const big = Math.max(1, ...comps.filter(c => c.on).map(c => c.c)), least = kind === "furn" ? Math.max(40, big * .08) : 70;
    for (let i = 0; i < MM; i++) { const c = comps[lab[i] - 1]; if (!c) continue; if (c.on && !c.tap && c.c < least) v[i] = -3; else if (!c.on && !c.edgeT && c.c < 26) v[i] = 2 }
    /* ٣) تكبير لمقاس الصورة */
    const V0 = new Float32Array(N); for (let y = 0; y < H; y++) { const fy = Math.max(0, Math.min(mh - 1.001, (y + .5) * kx - .5)), b = fy | 0, t = fy - b, b2 = Math.min(mh - 1, b + 1); for (let x = 0; x < W; x++) { const fx = Math.max(0, Math.min(mw - 1.001, (x + .5) * kx - .5)), a = fx | 0, s = fx - a, a2 = Math.min(mw - 1, a + 1); V0[y * W + x] = (v[b * M + a] * (1 - s) + v[b * M + a2] * s) * (1 - t) + (v[b2 * M + a] * (1 - s) + v[b2 * M + a2] * s) * t } }
    /* ٤) ظبط الحافة على لون الصورة نفسها: كل بكسل قريب من الحد بينضم للناحية اللي لونها أقرب له */
    const hw = W >> 1, hh = H >> 1, hn = hw * hh, r = Math.max(2, Math.round(Math.max(W, H) / 1024 * 2.6)), B = new Float32Array(hn), hi = (x, y) => Math.min(hh - 1, y >> 1) * hw + Math.min(hw - 1, x >> 1);
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) B[y * hw + x] = V0[2 * y * W + 2 * x] > 0 ? 1 : 0; boxBlur(B, hw, hh, r);
    const side = f => { const A = [0, 1, 2, 3].map(() => new Float32Array(hn)); for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const i = y * hw + x, q = 2 * y * W + 2 * x; if (f(B[i])) { A[0][i] = Lb[q]; A[1][i] = Ab[q]; A[2][i] = Bb[q]; A[3][i] = 1 } } return A.map(a => boxBlur(a, hw, hh, r * 3)) };
    const I = side(b => b > .985), O = side(b => b < .015), R = new Uint8Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, h = hi(x, y); let on = V0[i] > 0; if (B[h] >= .015 && B[h] <= .985 && I[3][h] > .01 && O[3][h] > .01) { const d = A => Math.hypot((Lb[i] - A[0][h] / A[3][h]) * .8, Ab[i] - A[1][h] / A[3][h], Bb[i] - A[2][h] / A[3][h]), a = d(I), b = d(O); on = (b - a) / (a + b + 5) + .3 * Math.max(-1, Math.min(1, V0[i] / 3)) > 0 } R[i] = on ? 1 : 0 }
    let X = Float32Array.from(R); boxBlur(X, W, H, 2); for (let i = 0; i < N; i++) R[i] = X[i] > .5 ? 1 : 0;
    /* ٥) ما بنمسحش جزء تاني متلوّن إلا لو العميل داس عليه هو نفسه */
    const o0 = lastTap.own, from = new Set([0, j.k + 1]); for (let i = 0; i < j.p.length; i += 2) from.add(o0[(j.p[i + 1] | 0) * W + (j.p[i] | 0)]);
    let c = 0; own = o0.slice(); seg = lastTap.seg.slice(); for (let i = 0; i < N; i++) if (R[i] && from.has(own[i])) { own[i] = j.k + 1; seg[i] = lastTap.g; c++ }
    if (c) draw(); return c;
  }
  /* من غير الموديل: الطريقة القديمة */
  function classic(x, y) { lastTap = null; snap(); box.classList.add("st-busy"); setTimeout(() => { const n = fill(Math.round(x), Math.round(y)); box.classList.remove("st-busy"); if (!n) { hist.pop(); hint("المكان ده صغير أو فيه تفاصيل كتير – جرّب الفرشاة 🖌️") } else { draw(); hint("لو اللون خرج برّه قلّل «حجم التحديد» أو امسح بالممحاة"); track("studio_wand", {}) } }, 10) }
  /* الأوضة النموذجية: القطعة معروفة بالظبط */
  function pickId(P) { const S = new Set(); for (let i = 0; i < P.length; i += 2) S.add(ids[(P[i + 1] | 0) * W + (P[i] | 0)]); S.delete(0); if (!S.size) return hint("ده شباك أو تابلو – دوس على حيطة أو قطعة أثاث"); lastTap = null; snap(); for (let i = 0; i < N; i++) if (S.has(ids[i])) { own[i] = act + 1; seg[i] = ids[i] } draw(); hint("جرّب لون تاني، أو اختار جزء تاني ولوّنه") }
  function morph(m, grow) {
    const r = new Uint8Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; let v = m[i];
      if (grow ? !v : v) { const a = x > 0 ? m[i - 1] : m[i], b = x < W - 1 ? m[i + 1] : m[i], c = y > 0 ? m[i - W] : m[i], d = y < H - 1 ? m[i + W] : m[i]; v = grow ? (a | b | c | d) : (a & b & c & d) }
      r[i] = v;
    }
    return r;
  }
  function dab(x, y) {
    const r = size * Math.max(W, H) / 1400, r2 = r * r, k = mode === "erase" ? 0 : act + 1;
    for (let yy = Math.max(0, Math.floor(y - r)); yy <= Math.min(H - 1, Math.ceil(y + r)); yy++)
      for (let xx = Math.max(0, Math.floor(x - r)); xx <= Math.min(W - 1, Math.ceil(x + r)); xx++) {
        if ((xx - x) ** 2 + (yy - y) ** 2 > r2) continue; const i = yy * W + xx;
        if (k) own[i] = k; else if (own[i] === act + 1) own[i] = 0;
      }
  }
  function line(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), st = Math.max(1, size * Math.max(W, H) / 1400 / 3), n = Math.ceil(d / st); for (let t = 1; t <= n; t++) dab(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) }
  const pos = e => { const r = out.getBoundingClientRect(); return [Math.max(0, Math.min(W - 1, (e.clientX - r.left) * W / r.width)), Math.max(0, Math.min(H - 1, (e.clientY - r.top) * H / r.height))] };
  let raf = 0; const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw() }) };
  out.addEventListener("pointerdown", e => {
    if (!src || cmp) return; const p = pos(e);
    if (e.button) return;
    if (mode === "wand") { trail = [p]; try { out.setPointerCapture(e.pointerId) } catch (x) {} return }
    lastTap = null; e.preventDefault(); out.setPointerCapture(e.pointerId); snap(); painting = true; last = p; dab(...p); later();
  });
  out.addEventListener("pointermove", e => { if (trail) { const p = pos(e), q = trail[trail.length - 1], lw = Math.max(W, H) / 160; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < lw * 1.5) return; trail.push(p); if (trail.length > 2) { octx.strokeStyle = "rgba(254,178,6,.9)"; octx.lineWidth = lw; octx.lineCap = "round"; octx.beginPath(); octx.moveTo(...q); octx.lineTo(...p); octx.stroke() } return } if (!painting) return; const p = pos(e); line(last, p); last = p; later() });
  const up = () => { painting = false; last = null };
  out.addEventListener("pointerup", () => {
    up(); const t = trail; trail = null; if (!t || !src) return;
    /* دوسة = نقطة، مشوار = لحد ٦ نقط متوزعة عليه */
    const len = t.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - t[i][0], p[1] - t[i][1]), 0), one = len < Math.max(W, H) * .035, P = one ? t[0] : Array.from({length: 6}, (_, i) => t[Math.round(i * (t.length - 1) / 5)]).flat();
    if (t.length > 2) octx.putImageData(img, 0, 0);
    if (ids) pickId(P); else if (!smart.tap(P)) classic(P[0], P[1]);
  });
  out.addEventListener("pointercancel", () => { up(); if (trail && trail.length > 2) octx.putImageData(img, 0, 0); trail = null });

  function hint(t) { const h = $("#stHint"); h.textContent = t; h.classList.remove("off"); clearTimeout(hintT); hintT = setTimeout(() => h.classList.add("off"), 5000) }
  let cmp = false;
  function setCompare(on) {
    cmp = on; box.classList.toggle("cmp", on); $("#stSplit").hidden = !on; $("#stCompare").classList.toggle("btn-primary", on);
    if (on) { box.style.setProperty("--pic-h", out.getBoundingClientRect().height + "px"); split(); hint("حرّك الشريط عشان تشوف قبل وبعد") }
  }
  const split = () => { const v = +$("#stSplit").value; before.style.clipPath = `inset(0 ${100 - v}% 0 0)`; box.style.setProperty("--split", v + "%") };
  $("#stSplit").addEventListener("input", split);
  $("#stCompare").onclick = () => src && setCompare(!cmp);
  $("#stMode").addEventListener("click", e => {
    const b = e.target.closest("[data-m]"); if (!b) return; mode = b.dataset.m; chipToggle($("#stMode"), "m", mode);
    box.classList.toggle("paint", mode !== "wand"); $("#stSizeRow").hidden = mode === "wand"; $("#stTol").closest("label").hidden = mode !== "wand";
    if (src) hint(mode === "brush" ? "🖌️ لوّن بصباعك أو بالماوس" : mode === "erase" ? "🧽 امسح اللون من الأماكن الزيادة" : "🪄 دوس على الجزء اللي عايز تلوّنه");
  });
  const tolTxt = () => $("#stTolV").textContent = tol < 10 ? "أصغر" : tol < 22 ? "متوسط" : "أكبر";
  $("#stTol").addEventListener("input", e => { const z = v => v < 10 ? 0 : v < 22 ? 1 : 2, a = z(tol); tol = +e.target.value; tolTxt(); if (lastTap && z(tol) !== a && lastTap.j.k < layers.length) apply() }); tolTxt();
  $("#stSize").addEventListener("input", e => size = +e.target.value);
  $("#stUndo").onclick = () => { if (!hist.length) return toast("مفيش حاجة نرجعها"); lastTap = null; [own, seg] = hist.pop(); draw() };
  $("#stClear").onclick = () => { if (!src) return; lastTap = null; snap(); for (let i = 0; i < N; i++) if (own[i] === act + 1) own[i] = 0; draw() };
  $("#stAdd").addEventListener("click", e => {
    const b = e.target.closest("[data-add]"); if (!b) return; const k = b.dataset.add;
    if (layers.length >= MAXL) return toast(`أقصى عدد ${num(MAXL)} أجزاء`);
    const used = new Set(layers.map(l => l.c.c)), nx = favs.map(byCode).find(c => c && !used.has(c.c)) || harmonies(layers[act].c).flatMap(g => g[1]).find(c => !used.has(c.c)) || cur;
    layers.push(newLayer(nx, k)); act = layers.length - 1; renderLayers(); renderMini(); if (src) hint(k === "furn" ? "🪄 دوس على القطعة التانية" : "🪄 دوس على الحيطة التانية");
  });
  $("#stLayers").addEventListener("click", e => {
    const del = e.target.closest("[data-ldel]");
    if (del) { const j = +del.dataset.ldel; if (j < 3) return; lastTap = null; for (let i = 0; i < N; i++) { if (own[i] === j + 1) own[i] = 0; else if (own[i] > j + 1) own[i]-- } layers.splice(j, 1); hist = []; act = Math.min(act, layers.length - 1); renderLayers(); renderMini(); draw(); return }
    const b = e.target.closest("[data-l]"); if (b) { act = +b.dataset.l; renderLayers(); renderMini(); if (src && mode === "wand") hint({wall: "🪄 دوس على الحيطة", ceil: "🪄 دوس على السقف", furn: "🪄 دوس على القطعة، أو مشّي صباعك عليها كلها"}[layers[act].k]) }
  });
  function setColour(c) { if (!c) return; layers[act].c = c; renderLayers(); renderMini(); if (src) draw() }

  /* الحفظ: الصورة + شريط بالألوان وأكوادها */
  function exportCanvas() {
    const used = usedL(), bar = Math.round(Math.max(70, W * .07)), cv = document.createElement("canvas");
    cv.width = W; cv.height = H + bar; const x = cv.getContext("2d");
    x.drawImage(out, 0, 0); x.fillStyle = "#fff"; x.fillRect(0, H, W, bar);
    const sw = bar * .62, fs = Math.round(bar * .2); x.textBaseline = "middle"; x.direction = "rtl"; x.textAlign = "right";
    let px = W - bar * .2;
    for (const l of (used.length ? used : layers)) { x.fillStyle = l.c.h; x.fillRect(px - sw, H + (bar - sw) / 2, sw, sw); x.strokeStyle = "rgba(0,0,0,.15)"; x.strokeRect(px - sw, H + (bar - sw) / 2, sw, sw); x.fillStyle = "#222"; x.font = `600 ${fs}px "Noto Sans Arabic",sans-serif`; const t = `${nameOf(l)}: ${l.c.n} ${l.c.c}`; x.fillText(t, px - sw - 8, H + bar / 2); px -= sw + 16 + x.measureText(t).width + bar * .3; if (px < W * .35) break }
    x.textAlign = "left"; x.fillStyle = "#666"; x.font = `${Math.round(fs * .85)}px "Noto Sans Arabic",sans-serif`; x.fillText("إفرست للدهانات · ألوان جوتن", bar * .2, H + bar / 2);
    return cv;
  }
  const blob = () => new Promise(r => exportCanvas().toBlob(r, "image/jpeg", .9));
  $("#stSave").onclick = async () => {
    if (!src) return; const b = await blob(); if (!b) return;
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "everest-colours.jpg"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500);
    track("studio_save", {}); toast("الصورة اتحفظت ✓");
  };
  $("#stShare").onclick = async () => {
    if (!src) return; const b = await blob(), f = b && new File([b], "everest-colours.jpg", {type: "image/jpeg"}), text = "جرّبت ألوان جوتن على أوضتي:\n" + layTxt();
    try { if (f && navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], text}); track("studio_share", {}); return } } catch (e) { if (e && e.name === "AbortError") return }
    $("#stSave").click(); toast("الصورة اتحفظت – ابعتها من المعرض");
  };
  const updWa = () => { $("#stVizWa").href = wa("مرحباً، جرّبت الألوان دي في استوديو الألوان وعايز أستفسر عنها:\n" + layTxt()) };
  $("#stVizWa").addEventListener("click", () => { track("generate_lead", {lead_type: "colour_studio"}); logEvent("colour_combo", {details: "من استوديو الألوان (تجربة على صورة):\n" + layTxt()}) });
  /* الطلب للحيطان والسقف بس – لون الأثاث للتخيّل */
  $("#stVizOrder").onclick = () => { const l = actual().filter(l => l.k !== "furn"); l.length ? openBuy([...new Set(l.map(x => x.c.c))]) : toast("لوّن حيطة أو سقف الأول") };
  if (!TP.length) $("#stVizOrder").hidden = true;

  /* أي صورة: JPG / PNG / WebP / AVIF / HEIC (آيفون) – والكاميرا مباشرة. الاتجاه بيتظبط من بيانات الكاميرا */
  const isHeic = f => /\.(heic|heif)$/i.test(f.name || "") || /hei[cf]/i.test(f.type || "");
  const decode = blob => new Promise((ok, no) => {
    if (window.createImageBitmap) createImageBitmap(blob, {imageOrientation: "from-image"}).then(ok).catch(() => viaImg());
    else viaImg();
    function viaImg() { const u = URL.createObjectURL(blob), im = new Image(); im.onload = () => { ok(im); setTimeout(() => URL.revokeObjectURL(u), 1000) }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error("x")) }; im.src = u }
  });
  let heicLib = null;
  const heicToJpg = file => (heicLib || (heicLib = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js"; s.onload = () => ok(window.heic2any); s.onerror = no; document.head.appendChild(s) })))
    .then(h => h({blob: file, toType: "image/jpeg", quality: .92})).then(b => Array.isArray(b) ? b[0] : b);
  const fromFile = async file => {
    if (!file) return;
    if (file.type && !/^image\//.test(file.type) && !isHeic(file)) return toast("اختار صورة");
    $("#stEmpty").classList.add("busy");
    try {
      let bmp;
      try { bmp = await decode(file) }
      catch (e) { if (!isHeic(file)) throw e; toast("بنجهّز صورة الآيفون…"); bmp = await decode(await heicToJpg(file)) }
      load(bmp); if (bmp.close) setTimeout(() => bmp.close(), 0); track("studio_photo", {});
    } catch (e) { toast("الصورة دي ما فتحتش – جرّب تصوّر من زرار «صوّر دلوقتي»") }
    $("#stEmpty").classList.remove("busy");
  };
  $("#stFile").onchange = e => { fromFile(e.target.files[0]); e.target.value = "" };
  const cam = $("#stCam"); if (cam) cam.onchange = e => { fromFile(e.target.files[0]); e.target.value = "" };
  /* التشطيب: مطفي / حريري / لامع */
  const fs = $("#stFin"); if (fs) fs.onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; fin = b.dataset.f; $$("[data-f]", fs).forEach(x => x.classList.toggle("on", x === b)); draw() };
  $("#stFile2").onchange = e => { fromFile(e.target.files[0]); e.target.value = "" };
  /* الأوضة النموذجية: 3D – ولو الجهاز ما يقدرش، الرسمة القديمة */
  const paintId = (n, k) => { const v = demo.names[n]; for (let i = 0; i < N; i++) if (ids[i] === v) { own[i] = k; seg[i] = v } };
  $("#stDemo").onclick = async () => {
    track("studio_demo", {}); $("#stEmpty").classList.add("busy");
    try { const m = await import(new URL("assets/room3d.js?v=2", document.baseURI)); const d = await m.shot("assets/room3d.bin?v=1", 1500, 1000), r = d && d.at(d.turn[1]); if (!r) throw 0; demo = d; demoYaw = d.turn[1]; layers = preset(layers[0].c); act = 0; load(r.canvas, r.map); paintId("back", 1); draw(); renderLayers(); hint("اختار «الأثاث» أو «السقف» ودوس عليه في الصورة") }
    catch (e) { demo = null; load(demoRoom()); if (fill(Math.round(W * .52), Math.round(H * .1))) draw() }
    $("#stEmpty").classList.remove("busy");
  };
  $("#stTurn").addEventListener("click", e => {
    const b = e.target.closest("[data-turn]"); if (!b || !demo) return; const y = Math.max(demo.turn[0], Math.min(demo.turn[2], demoYaw + +b.dataset.turn * .2)); if (Math.abs(y - demoYaw) < .01) return hint("دي آخر زاوية من الناحية دي");
    /* كل قطعة بتاخد اللون اللي كان على أغلبها */
    const tot = {}; for (let i = 0; i < N; i++) { const t = tot[ids[i]] || (tot[ids[i]] = new Uint32Array(MAXL + 1)); t[own[i]]++ }
    const r = demo.at(y); if (!r) return; demoYaw = y; const to = {}; for (const k in tot) to[k] = tot[k].indexOf(Math.max(...tot[k]));
    if (cmp) setCompare(false); load(r.canvas, r.map); for (let i = 0; i < N; i++) { own[i] = ids[i] ? to[ids[i]] || 0 : 0; seg[i] = ids[i] } draw();
  });
  $("#stTools").classList.add("off");
  void dirty;
  return {setColour, layers: () => layers, act: () => act, nameOf, setAct: j => { act = j }, max: MAXL};
})();

/* أوضة نموذجية مرسومة (للتجربة من غير صورة) */
function demoRoom() {
  const W = 1200, H = 800, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
  let g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#d9d4ca"); g.addColorStop(.55, "#ece8e0"); g.addColorStop(1, "#dcd7cd");
  x.fillStyle = g; x.fillRect(0, 0, W, 560);
  g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, "rgba(0,0,0,.06)"); g.addColorStop(.3, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, W, 560);
  x.fillStyle = "#f4f2ee"; x.fillRect(0, 548, W, 14);                         // وزرة
  g = x.createLinearGradient(0, 562, 0, H); g.addColorStop(0, "#a27b57"); g.addColorStop(1, "#7a5a3d"); x.fillStyle = g; x.fillRect(0, 562, W, H - 562);
  x.strokeStyle = "rgba(0,0,0,.08)"; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, 580 + i * 26); x.lineTo(W, 580 + i * 26); x.stroke() }
  x.fillStyle = "#fafafa"; x.fillRect(800, 110, 270, 300); x.fillStyle = "#cfe3f2"; x.fillRect(818, 128, 234, 264); // شباك
  x.fillStyle = "#fafafa"; x.fillRect(931, 128, 8, 264); x.fillRect(818, 256, 234, 8);
  x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.moveTo(818, 128); x.lineTo(900, 128); x.lineTo(818, 230); x.fill();
  x.fillStyle = "#f6f6f6"; x.fillRect(150, 130, 300, 190); x.fillStyle = "#c9b79c"; x.fillRect(166, 146, 268, 158);  // لوحة
  x.fillStyle = "#8c9c8f"; x.beginPath(); x.moveTo(166, 304); x.lineTo(260, 210); x.lineTo(330, 270); x.lineTo(380, 230); x.lineTo(434, 304); x.fill();
  x.fillStyle = "rgba(0,0,0,.12)"; x.beginPath(); x.ellipse(380, 640, 330, 34, 0, 0, 7); x.fill();     // ضل الكنبة
  x.fillStyle = "#59636e"; x.fillRect(70, 430, 620, 190); x.fillStyle = "#4a535d"; x.fillRect(70, 400, 620, 70);    // كنبة
  x.fillStyle = "#646f7b"; x.fillRect(40, 450, 70, 180); x.fillRect(650, 450, 70, 180);
  x.fillStyle = "#e3c86e"; x.fillRect(150, 440, 110, 80); x.fillStyle = "#d9d9d6"; x.fillRect(520, 440, 110, 80);   // مخدات
  x.fillStyle = "#6e7f5a"; x.beginPath(); x.ellipse(1080, 470, 70, 110, 0, 0, 7); x.fill();                        // زرعة
  x.fillStyle = "#b9a58a"; x.fillRect(1040, 540, 80, 90);
  return cv;
}

function renderLayers() {
  const L = V.layers(), a = V.act();
  $("#stLayers").innerHTML = L.map((l, j) => `<button type="button" class="st-layer ${j === a ? "on" : ""}" data-l="${j}"><i style="background:${esc(l.c.h)}"></i><span>${V.nameOf(l)}<small>${esc(l.c.n)} · ${esc(l.c.c)}</small></span>${j > 2 ? `<em data-ldel="${j}" title="شيل الجزء ده" role="button">✕</em>` : ""}</button>`).join("");
  $("#stAdd").hidden = L.length >= V.max;
}
function renderMini() {
  const L = V.layers(), a = V.act(), cc = L[a] ? L[a].c.c : "";
  /* السقف: الأبيض والفواتح الأول */
  const lite = L[a] && L[a].k === "ceil" ? COLS.filter(c => LAB(c)[0] > 90).sort((x, y) => LAB(y)[0] - LAB(x)[0]).slice(0, 8).map(c => c.c) : [];
  const list = [...new Set([cc, ...lite, cur.c, ...favs, ...harmonies(L[a] ? L[a].c : cur).flatMap(g => g[1].map(x => x.c))])].map(byCode).filter(Boolean).slice(0, 18);
  $("#stMini").innerHTML = list.map(c => `<button type="button" data-c="${esc(c.c)}" class="${c.c === cc ? "on" : ""}" title="${esc(c.n)} ${esc(c.c)}" style="background:${esc(c.h)}"></button>`).join("");
}
$("#stMini").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) V.setColour(byCode(b.dataset.c)) });

/* =====================================================================
   🏠 مشروعي – ألوان كل أوضة في الشقة
   - نفس قايمة الأوض بتاعة «حاسبة الشقة كلها» (everest-apt-rooms) فبتفضل متزامنة
   - كل أوضة: لون الحيطان + حيطة مميزة (اختياري)
   - ابعته واتساب / لينك مشاركة ?proj= / اطلب كل الألوان / احسب الكميات
   ===================================================================== */
const APT_K = "everest-apt-rooms", RN = ["صالة", "أوضة نوم", "أوضة أطفال", "مطبخ", "حمام", "طرقة", "سفرة", "أخرى"];
const PJ0 = [{n: "صالة", l: 6, w: 4, h: 2.8, d: 1, wi: 2, c: 0}, {n: "أوضة نوم", l: 4, w: 3.5, h: 2.8, d: 1, wi: 1, c: 0}, {n: "أوضة أطفال", l: 3.5, w: 3, h: 2.8, d: 1, wi: 1, c: 0}];
const loadProj = () => { const r = LS.get(APT_K, null); return Array.isArray(r) && r.length ? r.filter(x => x && typeof x === "object").slice(0, 20) : PJ0.map(x => ({...x})) };
let proj = loadProj(), pjT = null;
/* أكتر من مشروع: المشروع المفتوح هو اللي في حاسبة الشقة (everest-apt-rooms) */
const PJS_K = "everest-projects", PJA_K = "everest-proj-active", PJ_MAX = 20;
let PJS = LS.get(PJS_K, null), PJA = LS.get(PJA_K, "");
if (!Array.isArray(PJS) || !PJS.length || !PJS.every(x => x && x.id && Array.isArray(x.rooms))) PJS = [{id: "p1", n: document.documentElement.lang === "en" ? "My project" : "مشروعي", rooms: proj}];
if (!PJS.some(x => x.id === PJA)) PJA = PJS[0].id;
const curPJ = () => PJS.find(x => x.id === PJA) || PJS[0];
const saveProj = () => { LS.set(APT_K, proj); const k = curPJ(); if (k) k.rooms = proj; LS.set(PJS_K, PJS); LS.set(PJA_K, PJA) };
saveProj();
const switchPJ = id => { saveProj(); if (!PJS.some(x => x.id === id)) return; PJA = id; proj = curPJ().rooms.map(r => ({...r})); saveProj(); renderProj() };
const newPJ = (n, rooms) => { saveProj(); if (PJS.length >= PJ_MAX) { toast("وصلت لأقصى عدد مشاريع (" + num(PJ_MAX) + ") – امسح مشروع قديم"); return false }
  const id = "p" + Date.now().toString(36); PJS.push({id, n: String(n || "مشروع " + num(PJS.length + 1)).slice(0, 40), rooms: rooms || PJ0.map(x => ({...x}))}); PJA = id; proj = curPJ().rooms; saveProj(); return true };
const pArea = r => { const L = +r.l || 0, W = +r.w || 0, H = +r.h || 0; return Math.max(0, 2 * (L + W) * H - (+r.d || 0) * 1.9 - (+r.wi || 0) * 1.5 + (r.c ? L * W : 0)) };
const projCodes = () => [...new Set(proj.flatMap(r => [r.wc, r.ac]).filter(c => c && byCode(c)))];
const projTxt = () => `مشروع: ${curPJ().n}\n` + proj.map(r => { const w = byCode(r.wc), a = byCode(r.ac); return `• ${r.n}: ${w ? `الحيطان ${w.n} (كود ${w.c})` : "لسه ما اتحددش"}${a ? ` + حيطة مميزة ${a.n} (كود ${a.c})` : ""}` }).join("\n");
const projUrl = () => location.origin + location.pathname + "?proj=" + encodeURIComponent(proj.map(r => [r.n, r.wc || "", r.ac || ""].join("~")).join("|")) + "&pn=" + encodeURIComponent(curPJ().n);
const pjSlot = (r, i, k, t) => { const c = byCode(r[k]); return `<button type="button" class="pj-slot${c ? " on" : ""}" data-slot="${i}:${k}"><i style="background:${c ? esc(c.h) : "transparent"}"></i><span><small>${t}</small><b>${c ? esc(c.n) : "＋ اختار لون"}</b>${c ? `<em dir="ltr">${esc(c.c)}</em>` : ""}</span></button>` };
function renderProj() {
  const codes = projCodes();
  $("#stProj").innerHTML = `
    <div class="st-sec-t">🏠 مشروعي – ألوان شقتي</div>
    <div class="pj-pbar">
      <label for="pjSel">المشروع</label>
      <select id="pjSel">${PJS.map(x => `<option value="${esc(x.id)}"${x.id === PJA ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select>
      <input id="pjName" maxlength="40" value="${esc(curPJ().n)}" aria-label="اسم المشروع" placeholder="اسم المشروع (مثلاً: شقة أ. محمد)">
      <button type="button" class="btn btn-sm st-ghost" id="pjNew">＋ مشروع جديد</button>
      ${PJS.length > 1 ? `<button type="button" class="btn btn-sm st-ghost pj-delp" id="pjDelP" title="امسح المشروع ده">🗑️ امسح المشروع</button>` : ""}
    </div>
    <p class="muted pj-pro">🏗️ للمقاولين والنقاشين: اعمل مشروع لكل عميل باسمه، وارجعله في أي وقت.</p>
    <p class="muted pj-lead">حدد لون كل أوضة، وابعت المشروع للنقاش أو لينا، أو اطلب كل الألوان مرة واحدة. بيتحفظ على جهازك، ونفس الأوض بتظهر في حاسبة الشقة.</p>
    <div class="pj-rooms">${proj.map((r, i) => `<div class="pj-room">
      <div class="pj-top"><select data-pn="${i}" aria-label="نوع الأوضة">${[...new Set([...RN, r.n])].map(n => `<option value="${esc(n)}"${n === r.n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>${pArea(r) ? `<small class="muted">≈ ${num(Math.round(pArea(r)))} م²</small>` : ""}<button type="button" class="pj-del" data-pdel="${i}" aria-label="شيل الأوضة" title="شيل الأوضة">✕</button></div>
      <div class="pj-slots">${pjSlot(r, i, "wc", "الحيطان")}${pjSlot(r, i, "ac", "حيطة مميزة (اختياري)")}</div>
      ${byCode(r.wc) ? `<button type="button" class="pj-try" data-ptry="${i}">📷 جرّب ألوانها على صورة</button>` : ""}
    </div>`).join("")}
    <button type="button" class="pj-add" id="pjAdd">＋ أضف أوضة</button></div>
    <div class="pj-bar">
      ${codes.length ? `<a class="btn btn-wa" target="_blank" rel="noopener" data-pj="wa" href="${esc(wa("مرحباً، ده مشروعي – ألوان شقتي من استوديو إفرست:\n" + projTxt() + "\n" + projUrl()))}">💬 ابعته على واتساب</a>
      <button type="button" class="btn st-ghost" data-pj="link">🔗 انسخ لينك المشروع</button>
      ${TP.length ? `<button type="button" class="btn btn-primary" data-pj="order">🛒 اطلب ألوان المشروع (${num(codes.length)})</button>` : ""}
      <button type="button" class="btn st-ghost" data-pj="samples" title="${esc(smpPrice())}">🎨 عيّنات ألوان المشروع</button>` : `<p class="muted pj-none">👆 دوس على «＋ اختار لون» في أي أوضة عشان تبدأ.</p>`}
      <a class="btn st-ghost" href="./#calc" data-pj="calc">🧮 احسب كميات الشقة</a>
    </div>`;
}
const pjSw = c => `<button type="button" class="st-sw" data-pk="${esc(c.c)}" title="${esc(c.n)} ${esc(c.c)}"><i style="background:${esc(c.h)}"></i><span><b>${esc(c.c)}</b><small>${esc(c.n)}</small></span></button>`;
function openPick(i, k) {
  pjT = {i, k}; const r = proj[i]; if (!r) return;
  $("#stPjT").textContent = `${r.n} – ${k === "wc" ? "الحيطان" : "الحيطة المميزة"}`;
  const list = qq => { const q = normQ(qq).toLowerCase(); const L = q ? COLS.filter(c => c.c.toLowerCase().includes(q) || String(c.n).toLowerCase().includes(q)).slice(0, 36) : [...new Set([cur && cur.c, ...favs])].map(byCode).filter(Boolean); return L.map(pjSw).join("") || `<div class="st-emptybox" style="grid-column:1/-1">مفيش ألوان مطابقة</div>` };
  $("#stPjBody").innerHTML = `<input class="st-q" id="stPjQ" type="search" placeholder="ابحث بالكود أو الاسم… مثال: 1024 أو ساند" autocomplete="off">
    <div class="muted pj-sub" id="stPjSub">اللون المختار وألوانك المحفوظة:</div><div class="st-grid pj-grid" id="stPjG">${list("")}</div>
    ${r[k] ? `<button type="button" class="btn btn-sm st-ghost" data-pk="">🗑️ شيل اللون</button>` : ""}`;
  $("#stPjQ").oninput = e => { $("#stPjG").innerHTML = list(e.target.value); $("#stPjSub").textContent = e.target.value.trim() ? "نتايج البحث:" : "اللون المختار وألوانك المحفوظة:" };
  $("#stPjM").hidden = false; if (innerWidth > 700) setTimeout(() => $("#stPjQ") && $("#stPjQ").focus(), 50);
}
function openAssign(c) {
  if (!c) return; pjT = null; proj = loadProj();
  $("#stPjT").textContent = `حط ${c.n} (${c.c}) في:`;
  $("#stPjBody").innerHTML = `<div class="pj-assign">${proj.map((r, i) => `<div class="pj-arow"><b>${esc(r.n)}</b><button type="button" class="btn btn-sm st-ghost" data-as="${i}:wc">الحيطان</button><button type="button" class="btn btn-sm st-ghost" data-as="${i}:ac">حيطة مميزة</button></div>`).join("")}</div>
    <button type="button" class="btn btn-sm st-ghost pj-newr" data-as="new">＋ أوضة جديدة بالحيطان دي</button>`;
  $("#stPjM").dataset.c = c.c; $("#stPjM").hidden = false;
}
const pjDone = (i, k, code) => {
  const r = proj[i], c = byCode(code); if (!r) return;
  if (c) r[k] = c.c; else delete r[k];
  saveProj(); $("#stPjM").hidden = true; track("project_set", {room: r.n, slot: k});
  if ($('[data-pane="proj"]').classList.contains("on")) renderProj();
  if (c) toast(`اتحط ${c.n} في ${r.n} ✓`, ["افتح مشروعي ←", () => setTab("proj")]);
};
$("#stPjM").addEventListener("click", e => {
  const M = $("#stPjM");
  if (e.target === M || e.target.closest("[data-x]")) { M.hidden = true; return }
  const p = e.target.closest("[data-pk]"); if (p && pjT) { pjDone(pjT.i, pjT.k, p.dataset.pk); return }
  const a = e.target.closest("[data-as]"); if (!a) return;
  if (a.dataset.as === "new") { const used = new Set(proj.map(r => r.n)); proj.push({n: RN.find(n => !used.has(n)) || "أخرى", l: 3.5, w: 3, h: 2.8, d: 1, wi: 1, c: 0}); pjDone(proj.length - 1, "wc", M.dataset.c); return }
  const [i, k] = a.dataset.as.split(":"); pjDone(+i, k, M.dataset.c);
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#stPjM").hidden) $("#stPjM").hidden = true });
$("#stProj").addEventListener("change", e => {
  if (e.target.id === "pjSel") { switchPJ(e.target.value); return }
  if (e.target.id === "pjName") { const v = e.target.value.trim().slice(0, 40); if (v) { curPJ().n = v; saveProj(); renderProj() } else e.target.value = curPJ().n; return }
  const s = e.target.closest("[data-pn]"); if (s && proj[+s.dataset.pn]) { proj[+s.dataset.pn].n = s.value; saveProj(); renderProj() } });
$("#stProj").addEventListener("click", e => {
  const sl = e.target.closest("[data-slot]"); if (sl) { const [i, k] = sl.dataset.slot.split(":"); openPick(+i, k); return }
  const d = e.target.closest("[data-pdel]"); if (d) { if (proj.length < 2) { toast("لازم أوضة واحدة على الأقل"); return } proj.splice(+d.dataset.pdel, 1); saveProj(); renderProj(); return }
  const t = e.target.closest("[data-ptry]"); if (t) { const r = proj[+t.dataset.ptry], c = byCode(r && r.wc); if (c) { V.setColour(c); setTab("viz") } return }
  if (e.target.closest("#pjNew")) { if (newPJ()) { renderProj(); toast("اتعمل مشروع جديد ✓ – غيّر اسمه لاسم العميل"); const n = $("#pjName"); if (n) { n.focus(); n.select() } } return }
  if (e.target.closest("#pjDelP")) { if (PJS.length < 2) return; if (!confirm(`تمسح مشروع «${curPJ().n}»؟`)) return; PJS = PJS.filter(x => x.id !== PJA); PJA = PJS[0].id; proj = curPJ().rooms.map(r => ({...r})); saveProj(); renderProj(); toast("اتمسح المشروع"); return }
  if (e.target.closest("#pjAdd")) { const used = new Set(proj.map(r => r.n)); proj.push({n: RN.find(n => !used.has(n)) || "أخرى", l: 3.5, w: 3, h: 2.8, d: 1, wi: 1, c: 0}); saveProj(); renderProj(); return }
  const a = e.target.closest("[data-pj]"); if (!a) return;
  const k = a.dataset.pj;
  if (k === "wa") { track("generate_lead", {lead_type: "colour_project"}); logEvent("colour_combo", {details: "مشروع ألوان من الاستوديو:\n" + projTxt()}) }
  if (k === "link") copy(projUrl());
  if (k === "order") openBuy(projCodes());
  if (k === "samples") orderSamples(projCodes(), "project");
  if (k === "calc") LS.set("everest-calc-mode", "apt");
});

/* ---------- البداية: ?c=كود أو ?pal=أكواد ---------- */
{
  const U = new URLSearchParams(location.search), c = byCode(normCode(U.get("c") || "")), pal = String(U.get("pal") || "").split(",").map(normCode).filter(byCode).slice(0, 12);
  if (c) cur = c;
  if (pal.length) { favs = [...new Set([...pal, ...favs])]; cur = byCode(pal[0]); toast("الألوان اللي اتبعتتلك اتضافت في «ألواني» ♡") }
  V.setColour(cur);
  saveFav(); renderGrid(); renderSel(); renderFavs();
  /* مشروع اتبعتله بلينك ?proj= */
  const PJ = String(U.get("proj") || "").split("|").map(s => s.split("~")).filter(x => x[0]).slice(0, 20)
    .map(([n, w, a]) => { const r = {n: RN.includes(n) ? n : "أخرى", l: 3.5, w: 3, h: 2.8, d: 1, wi: 1, c: 0}, wc = byCode(normCode(w || "")), ac = byCode(normCode(a || "")); if (wc) r.wc = wc.c; if (ac) r.ac = ac.c; return r });
  if (PJ.some(r => r.wc || r.ac)) {
    const pn = String(U.get("pn") || "").trim().slice(0, 40) || "مشروع اتبعتلي", cur = curPJ(), empty = !proj.some(r => r.wc || r.ac);
    if (empty && cur) { cur.n = pn; proj = PJ; saveProj(); toast("اتفتح المشروع اللي اتبعتلك ✓") }
    else if (newPJ(pn, PJ)) toast(`اتفتح «${pn}» كمشروع جديد ✓ – مشاريعك القديمة زي ما هي`);
    try { history.replaceState(null, "", location.pathname) } catch (e) {}
  }
  if (PJ.length) setTab("proj"); else if (pal.length) setTab("fav"); else if (U.get("tab") === "viz") setTab("viz"); else if (U.get("tab") === "proj") setTab("proj");
  track("studio_open", {});
}
}
})();

/* «مش عارف تختار؟» بيفتح سؤالين: الإحساس والأوضة */
{ const b = document.getElementById("stHelp"), a = document.getElementById("stAsk");
  if (b && a) b.addEventListener("click", () => { a.hidden = !a.hidden; b.setAttribute("aria-expanded", String(!a.hidden)); b.textContent = a.hidden ? "✨ مش عارف تختار؟ ساعدني" : "✕ اقفل المساعدة" }) }
/* فيديو قصير بيشرح الطريقة: مابيتحمّلش غير لما العميل يدوس عليه */
{ const b = document.getElementById("stVidBtn"), v = document.getElementById("stVid");
  if (b && v) b.addEventListener("click", () => { v.hidden = !v.hidden; b.setAttribute("aria-expanded", String(!v.hidden)); b.textContent = v.hidden ? "▶ شوف الطريقة في ١٥ ثانية" : "✕ اقفل الفيديو"; if (v.hidden) v.pause(); else v.play().catch(() => {}) }) }
