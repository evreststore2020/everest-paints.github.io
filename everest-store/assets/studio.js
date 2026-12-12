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
   - 🪄 تحديد: ملء من النقطة اللي اتداس عليها بمسافة اللون (Lab) + وقف عند الحواف
   - التلوين بيحافظ على الضل والنور: بنحط لون جوتن ونحرّك الإضاءة حسب إضاءة الحيطة الأصلية
   ===================================================================== */
const V = (() => {
  const out = $("#stOut"), before = $("#stBefore"), box = $("#stCanvasBox"), octx = out.getContext("2d", {willReadFrequently: true}), bctx = before.getContext("2d");
  let W = 0, H = 0, N = 0, src = null, Lb = null, Ab = null, Bb = null, edge = null, own = null, img = null, Yl = null, CR = null, CG = null, CB = null, fin = "matt";
  /* جدول تحويل من الخطي لـ sRGB (أسرع من الحساب لكل بكسل) */
  const S2 = new Uint8ClampedArray(4097); for (let i = 0; i <= 4096; i++) S2[i] = toSrgb(i / 4096);
  let layers = [], act = 0, mode = "wand", tol = 14, size = 30, hist = [], painting = false, last = null, dirty = false, hintT;
  const MAXL = 5;
  const newLayer = c => ({c: c || cur, mean: 50});
  layers = [newLayer(cur)];

  function load(source) {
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
    own = new Uint8Array(N);   // 0 = مش متلوّن، 1..5 = رقم الحيطة
    layers = [newLayer(layers[act] ? layers[act].c : cur)]; act = 0; hist = [];
    $("#stEmpty").hidden = true; box.hidden = false; $("#stTools").classList.remove("off");
    setCompare(false); draw(); renderLayers(); renderMini(); hint("🪄 دوس على الحيطة اللي عايز تلوّنها");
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
  function draw() {
    if (!src) return;
    const s = src.data, o = img.data; o.set(s);
    const sumY = new Float64Array(MAXL + 1), cnt = new Uint32Array(MAXL + 1);
    for (let i = 0; i < N; i++) { const k = own[i]; if (k) { sumY[k] += Yl[i]; cnt[k]++ } }
    /* متوسط «مقصوص»: بنستبعد أغمق وأفتح بكسلات (مفاتيح، ضل كنبة) عشان اللون يطلع مظبوط */
    const meanY = [0]; for (let k = 1; k <= MAXL; k++) meanY[k] = cnt[k] ? sumY[k] / cnt[k] : .3;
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
      let sh = Yl[i] / meanY[k];
      if (con !== 1) sh = Math.pow(sh, con);
      const hl = sh > 1 ? (sh - 1) * (sh - 1) * spec : 0, p = i * 4;
      const r = soft(t[0] * sh * (1 + CAST * (CR[i] - 1)) + hl), g = soft(t[1] * sh * (1 + CAST * (CG[i] - 1)) + hl), b = soft(t[2] * sh * (1 + CAST * (CB[i] - 1)) + hl);
      const R = S2[Math.min(4096, Math.max(0, Math.round(r * 4096)))], G = S2[Math.min(4096, Math.max(0, Math.round(g * 4096)))], B = S2[Math.min(4096, Math.max(0, Math.round(b * 4096)))];
      if (a >= 1) { o[p] = R; o[p + 1] = G; o[p + 2] = B }
      else { o[p] = s[p] + (R - s[p]) * a; o[p + 1] = s[p + 1] + (G - s[p + 1]) * a; o[p + 2] = s[p + 2] + (B - s[p + 2]) * a }
    }
    octx.putImageData(img, 0, 0); dirty = true; updWa();
  }
  function drawOld() {
    if (!src) return;
    const s = src.data, o = img.data; o.set(s);
    /* لكل حيطة: متوسط إضاءتها، وجدول ألوان حسب إضاءة البكسل (أسرع بكتير من التحويل لكل بكسل) */
    const sum = new Float64Array(MAXL + 1), cnt = new Uint32Array(MAXL + 1);
    for (let i = 0; i < N; i++) { const k = own[i]; if (k) { sum[k] += Lb[i]; cnt[k]++ } }
    const LUT = layers.map((ly, j) => {
      const m = cnt[j + 1] ? sum[j + 1] / cnt[j + 1] : 50, [Lt, at, bt] = LAB(ly.c), T = new Uint8ClampedArray(101 * 3);
      for (let v = 0; v <= 100; v++) {
        /* الضل والنور: فرق إضاءة البكسل عن متوسط الحيطة، متقلّص شوية للألوان الغامقة */
        const k = Lt < 40 ? .55 : Lt < 65 ? .75 : .9, L = Math.max(0, Math.min(100, Lt + (v - m) * k));
        const rgb = lab2rgb(L, at * (L / Math.max(Lt, 1)) ** .15, bt * (L / Math.max(Lt, 1)) ** .15);
        T[v * 3] = rgb[0]; T[v * 3 + 1] = rgb[1]; T[v * 3 + 2] = rgb[2];
      }
      return T;
    });
    for (let i = 0; i < N; i++) {
      const k = own[i]; if (!k) continue; const T = LUT[k - 1]; if (!T) continue;
      const v = Math.max(0, Math.min(100, Math.round(Lb[i]))) * 3, p = i * 4;
      o[p] = T[v]; o[p + 1] = T[v + 1]; o[p + 2] = T[v + 2];
    }
    /* تنعيم حافة التلوين (بكسل واحد) عشان الحدود ما تبقاش مسنّنة */
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, k = own[i];
      if (k === own[i - 1] && k === own[i + 1] && k === own[i - W] && k === own[i + W]) continue;
      const p = i * 4; for (let c = 0; c < 3; c++) o[p + c] = (o[p + c] * 2 + o[p + c - 4] + o[p + c + 4] + o[p + c - W * 4] + o[p + c + W * 4]) / 6;
    }
    octx.putImageData(img, 0, 0); dirty = true; updWa();
  }
  const snap = () => { hist.push(own.slice()); if (hist.length > 12) hist.shift() };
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
    const k = act + 1; let c = 0; for (let i = 0; i < N; i++) if (cl[i]) { own[i] = k; c++ }
    return c;
  }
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
    if (mode === "wand") {
      snap(); box.classList.add("st-busy");
      setTimeout(() => { const n = fill(Math.round(p[0]), Math.round(p[1])); box.classList.remove("st-busy"); if (!n) { hist.pop(); hint("المكان ده صغير أو فيه تفاصيل كتير – جرّب الفرشاة 🖌️") } else { draw(); hint("لو اللون خرج برّه الحيطة قلّل «دقة التحديد» أو امسح بالممحاة") ; track("studio_wand", {}) } }, 10);
      return;
    }
    e.preventDefault(); out.setPointerCapture(e.pointerId); snap(); painting = true; last = p; dab(...p); later();
  });
  out.addEventListener("pointermove", e => { if (!painting) return; const p = pos(e); line(last, p); last = p; later() });
  const up = () => { painting = false; last = null };
  out.addEventListener("pointerup", up); out.addEventListener("pointercancel", up);

  function hint(t) { const h = $("#stHint"); h.textContent = t; h.classList.remove("off"); clearTimeout(hintT); hintT = setTimeout(() => h.classList.add("off"), 5000) }
  let cmp = false;
  function setCompare(on) {
    cmp = on; box.classList.toggle("cmp", on); $("#stSplit").hidden = !on; $("#stCompare").classList.toggle("btn-primary", on);
    if (on) { split(); hint("حرّك الشريط عشان تشوف قبل وبعد") }
  }
  const split = () => { const v = +$("#stSplit").value; before.style.clipPath = `inset(0 ${100 - v}% 0 0)`; box.style.setProperty("--split", v + "%") };
  $("#stSplit").addEventListener("input", split);
  $("#stCompare").onclick = () => src && setCompare(!cmp);
  $("#stMode").addEventListener("click", e => {
    const b = e.target.closest("[data-m]"); if (!b) return; mode = b.dataset.m; chipToggle($("#stMode"), "m", mode);
    box.classList.toggle("paint", mode !== "wand"); $("#stSizeRow").hidden = mode === "wand"; $("#stTol").closest("label").hidden = mode !== "wand";
    if (src) hint(mode === "brush" ? "🖌️ لوّن بصباعك أو بالماوس" : mode === "erase" ? "🧽 امسح اللون من الأماكن الزيادة" : "🪄 دوس على الحيطة");
  });
  const tolTxt = () => $("#stTolV").textContent = tol < 10 ? "دقيق" : tol < 22 ? "متوسط" : "واسع";
  $("#stTol").addEventListener("input", e => { tol = +e.target.value; tolTxt() }); tolTxt();
  $("#stSize").addEventListener("input", e => size = +e.target.value);
  $("#stUndo").onclick = () => { if (!hist.length) return toast("مفيش حاجة نرجعها"); own = hist.pop(); draw() };
  $("#stClear").onclick = () => { if (!src) return; snap(); for (let i = 0; i < N; i++) if (own[i] === act + 1) own[i] = 0; draw() };
  $("#stAddLayer").onclick = () => {
    if (layers.length >= MAXL) return toast(`أقصى عدد ${num(MAXL)} حيطان`);
    const used = new Set(layers.map(l => l.c.c)), nx = favs.map(byCode).find(c => c && !used.has(c.c)) || harmonies(layers[act].c)[1][1][0] || cur;
    layers.push(newLayer(nx)); act = layers.length - 1; renderLayers(); renderMini(); if (src) hint("🪄 دوس على الحيطة التانية");
  };
  $("#stLayers").addEventListener("click", e => {
    const del = e.target.closest("[data-ldel]");
    if (del) { const j = +del.dataset.ldel; if (layers.length < 2) return; snap(); for (let i = 0; i < N; i++) { if (own[i] === j + 1) own[i] = 0; else if (own[i] > j + 1) own[i]-- } layers.splice(j, 1); act = Math.min(act, layers.length - 1); renderLayers(); renderMini(); draw(); return }
    const b = e.target.closest("[data-l]"); if (b) { act = +b.dataset.l; renderLayers(); renderMini() }
  });
  function setColour(c) { if (!c) return; layers[act].c = c; renderLayers(); renderMini(); if (src) draw() }

  /* الحفظ: الصورة + شريط بالألوان وأكوادها */
  function exportCanvas() {
    const used = layers.filter((l, j) => own && own.some(k => k === j + 1)), bar = Math.round(Math.max(70, W * .07)), cv = document.createElement("canvas");
    cv.width = W; cv.height = H + bar; const x = cv.getContext("2d");
    x.drawImage(out, 0, 0); x.fillStyle = "#fff"; x.fillRect(0, H, W, bar);
    const sw = bar * .62, fs = Math.round(bar * .2); x.textBaseline = "middle"; x.direction = "rtl"; x.textAlign = "right";
    let px = W - bar * .2;
    for (const l of (used.length ? used : layers)) { x.fillStyle = l.c.h; x.fillRect(px - sw, H + (bar - sw) / 2, sw, sw); x.strokeStyle = "rgba(0,0,0,.15)"; x.strokeRect(px - sw, H + (bar - sw) / 2, sw, sw); x.fillStyle = "#222"; x.font = `600 ${fs}px "Noto Sans Arabic",sans-serif`; const t = `${l.c.n} ${l.c.c}`; x.fillText(t, px - sw - 8, H + bar / 2); px -= sw + 16 + x.measureText(t).width + bar * .3; if (px < W * .35) break }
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
    if (!src) return; const b = await blob(), f = b && new File([b], "everest-colours.jpg", {type: "image/jpeg"}), text = "جرّبت ألوان جوتن على أوضتي:\n" + colTxt(layers.map(l => l.c.c));
    try { if (f && navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], text}); track("studio_share", {}); return } } catch (e) { if (e && e.name === "AbortError") return }
    $("#stSave").click(); toast("الصورة اتحفظت – ابعتها من المعرض");
  };
  const updWa = () => { $("#stVizWa").href = wa("مرحباً، جرّبت الألوان دي في استوديو الألوان وعايز أستفسر عنها:\n" + colTxt(layers.map(l => l.c.c))) };
  $("#stVizWa").addEventListener("click", () => { track("generate_lead", {lead_type: "colour_studio"}); logEvent("colour_combo", {details: "من استوديو الألوان (تجربة على صورة):\n" + colTxt(layers.map(l => l.c.c))}) });
  $("#stVizOrder").onclick = () => openBuy(layers.map(l => l.c.c));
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
  $("#stDemo").onclick = () => { load(demoRoom()); const k = fill(Math.round(W * .52), Math.round(H * .1)); if (k) draw(); track("studio_demo", {}) };
  $("#stTools").classList.add("off");
  void dirty;
  return {setColour, layers: () => layers, act: () => act, setAct: j => { act = j }};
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
  $("#stLayers").innerHTML = L.map((l, j) => `<button type="button" class="st-layer ${j === a ? "on" : ""}" data-l="${j}"><i style="background:${esc(l.c.h)}"></i><span>حيطة ${num(j + 1)}<small>${esc(l.c.n)} · ${esc(l.c.c)}</small></span>${L.length > 1 ? `<em data-ldel="${j}" title="شيل الحيطة دي" role="button">✕</em>` : ""}</button>`).join("");
  $("#stAddLayer").hidden = L.length >= 5;
}
function renderMini() {
  const L = V.layers(), a = V.act(), cc = L[a] ? L[a].c.c : "";
  const list = [...new Set([cur.c, ...favs, ...harmonies(L[a] ? L[a].c : cur).flatMap(g => g[1].map(x => x.c))])].map(byCode).filter(Boolean).slice(0, 18);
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
