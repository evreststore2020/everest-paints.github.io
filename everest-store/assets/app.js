/* =====================================================================
   إفرست للدهانات – منطق المتجر
   البيانات كلها في data/store.json (تُعدّل من admin.html) و data/colours.json
   ===================================================================== */
try { if (localStorage.getItem("everest-theme") === "dark") document.documentElement.classList.add("dark") } catch (e) {}
(async function () {
const BASE = new URL("..", document.currentScript ? document.currentScript.src : location.href).href;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
/* ---------- 🌐 اللغة: عربي (الأساسي) أو English (?lang=en أو زرار EN) ---------- */
const EN = (() => { const q = new URLSearchParams(location.search).get("lang"); if (q === "en" || q === "ar") store.set("everest-lang", q); return store.get("everest-lang", "ar") === "en" })();
const LOC = EN ? "en-GB" : "ar-EG";
const num = n => (+n).toLocaleString(LOC);
const fmt = n => EN ? "EGP " + Math.round(n).toLocaleString(LOC) : Math.round(n).toLocaleString(LOC) + " ج.م";
if (EN) {
  const H = document.documentElement; H.lang = "en"; H.dir = "ltr"; H.classList.add("lang-en", "i18n-wait");
  const unhide = () => H.classList.remove("i18n-wait"); setTimeout(unhide, 4000);
  try {
    await new Promise((ok, no) => { const s = document.createElement("script"); s.src = BASE + "assets/i18n-en.js?v=19"; s.onload = ok; s.onerror = no; document.head.appendChild(s) });
    window.everestI18n.start();
  } catch (e) { console.warn("English:", e) }
  requestAnimationFrame(unhide);
}
/* زرار تغيير اللغة: جنب السلة + جوه القايمة (في كل الصفحات) */
(() => {
  const go = () => { store.set("everest-lang", EN ? "ar" : "en"); const u = new URL(location.href); u.searchParams.delete("lang"); location.href = u.href };
  const mk = (cls, txt) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("data-noi18n", ""); b.lang = EN ? "ar" : "en"; b.innerHTML = `<span aria-hidden="true">🌐</span> ${txt}`; b.title = EN ? "اعرض الموقع بالعربي" : "View the site in English"; b.setAttribute("aria-label", b.title); b.onclick = go; return b };
  const box = document.querySelector(".nav-icons");
  if (box) box.insertBefore(mk("lang-sw", EN ? "عربي" : "EN"), box.querySelector(".cart-btn") || box.firstChild);
  const nav = document.getElementById("nav");
  if (nav) nav.insertBefore(mk("lang-sw lang-nav", EN ? "اعرض الموقع بالعربي" : "English version"), nav.firstChild);
})();
/* لو الزائر لسه ما سجّلش: المتجر بيبان مقفول من أول لحظة لحد ما شاشة التسجيل تظهر */
/* التصفح حر من أول لحظة (التسجيل اختياري من زرار «تسجيل الدخول») */
document.documentElement.classList.remove("cust-gate");

/* ---------- تحميل البيانات ---------- */
let DATA;
const preview = new URLSearchParams(location.search).has("preview") && store.get("everest-admin-draft", null);
try { DATA = preview || await fetch(BASE + "data/store.json", {cache: "no-cache"}).then(r => r.json()); }
catch (e) { document.body.insertAdjacentHTML("afterbegin", '<p style="background:#c8102e;color:#fff;padding:12px;text-align:center">تعذّر تحميل بيانات المتجر. يجب تشغيل الموقع من خادم ويب (وليس بفتح الملف مباشرة).</p>'); return; }
/* لو Supabase متوصّل: المنتجات والإعدادات بتيجي منه، والطلبات بتتسجل فيه */
const SB = window.Supa && window.supaConfigured && window.supaConfigured() ? window.Supa(window.EVEREST_CONFIG) : null;
if (SB && !preview) {
  try { const live = await SB.loadAll(false); if (live.products.length) DATA = live } catch (e) { console.warn("Supabase:", e.message) }
}
if (DATA.settings) DATA.settings.apiUrl = "";
let PAGES = null; try { PAGES = new Set(await fetch(BASE + "data/pages.json").then(r => r.json())) } catch (e) {}
if (preview) document.body.insertAdjacentHTML("afterbegin", '<p style="background:#d9a441;color:#0b2a4a;padding:8px;text-align:center;font-weight:700">وضع المعاينة – هذه بيانات المسودة من لوحة التحكم وليست المنشورة</p>');

const S = DATA.settings;
if (EN && window.everestI18n) everestI18n.add(Object.fromEntries((DATA.products || []).filter(p => p.ar && p.en).map(p => [p.ar, p.en])));
/* ---------- 🚧 وضع الصيانة (من اللوحة): إيقاف الطلبات بس، أو قفل الموقع كله ---------- */
const MT = (() => { const m = S.maint || {}, u = m.until ? new Date(m.until) : null; return ["orders", "full"].includes(m.mode) && !(u && !isNaN(u) && u <= new Date()) ? {mode: m.mode, msg: String(m.msg || "").slice(0, 200), until: u && !isNaN(u) ? u : null} : null })();
const mtWhen = d => d ? d.toLocaleString(LOC, {weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit"}) : "";
if (MT && MT.mode === "full" && !preview) {
  document.documentElement.classList.remove("cust-gate");
  document.title = "تحت التحديث – إفرست للدهانات";
  document.body.innerHTML = `<div class="mt-page"><div class="mt-box"><img src="${BASE}assets/everest-logo-h.png" alt="إفرست للدهانات" width="180" height="104"><div class="mt-ic">🚧</div><h1>الموقع تحت التحديث</h1><p>${esc(MT.msg || "بنجهّز حاجات جديدة علشانك – راجعين قريب جداً.")}</p>${MT.until ? `<p class="mt-when">⏰ راجعين ${esc(mtWhen(MT.until))}</p>` : ""}${S.whatsapp ? `<a class="mt-wa" href="https://wa.me/${esc(S.whatsapp)}" target="_blank" rel="noopener">💬 محتاج حاجة دلوقتي؟ كلّمنا واتساب</a>` : ""}</div></div>`;
  if (MT.until) setTimeout(() => location.reload(), Math.min(2147483000, Math.max(30000, MT.until - Date.now() + 5000)));
  return;
}
/* ---------- أبلكيشن إفرست (PWA): أيقونة على الشاشة الرئيسية + ملء الشاشة ---------- */
{
  const H = document.head, add = (tag, at) => { const e = document.createElement(tag); for (const k in at) e.setAttribute(k, at[k]); H.appendChild(e) };
  if (!H.querySelector('link[rel="manifest"]')) add("link", {rel: "manifest", href: BASE + "manifest.webmanifest"});
  if (!H.querySelector('link[rel="apple-touch-icon"]')) add("link", {rel: "apple-touch-icon", href: BASE + "assets/apple-touch-icon.png"});
  if (!H.querySelector('meta[name="theme-color"]')) add("meta", {name: "theme-color", content: "#003087"});
  add("meta", {name: "apple-mobile-web-app-capable", content: "yes"}); add("meta", {name: "mobile-web-app-capable", content: "yes"}); add("meta", {name: "apple-mobile-web-app-title", content: "إفرست"});
  if ("serviceWorker" in navigator && !preview && location.protocol === "https:") navigator.serviceWorker.register(BASE + "sw.js", {scope: BASE}).catch(() => {});
  window.__evInstall = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); window.__evInstall = e; document.querySelectorAll("[data-install]").forEach(b => b.hidden = false) });
  addEventListener("appinstalled", () => { window.__evInstall = null; document.querySelectorAll("[data-install]").forEach(b => b.hidden = true); try { gtag("event", "app_installed") } catch (e) {} });
}
/* ---------- 🔒 إخفاء الأسعار عن غير المسجّلين (مفتاح من اللوحة) ---------- */
const regd = () => { const c = store.get("everest-customer", null); return !!(c && c.name && c.email && c.type && c.phone && c.area) };
/* لينك جوجل شوبينج (صفحة منتج فيها ?pack=) لازم يظهر فيه السعر حتى لو «إخفاء الأسعار» شغّال – شرط جوجل */
const FEEDV = /\/(product\.html|p\/[^/]+\.html)$/.test(location.pathname) && new URLSearchParams(location.search).has("pack");
const PLOCK = () => S.hidePrices === true && !preview && !regd() && !FEEDV;
/* منتجات «خلصانة حالياً» من اللوحة (settings.oos) – بتظهر بزرار «نبّهني لما يتوفر» */
const OOS = p => !!p && Array.isArray(S.oos) && S.oos.includes(p.id);
const plockTxt = () => { const w = S.welcome || {}; return "🔒 سجّل وشوف السعر" + (w.on && w.code && +w.pct > 0 ? ` – وخد خصم ${num(w.pct)}٪` : "") };
if (PLOCK()) document.documentElement.classList.add("price-lock");
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-plock]"); if (b) { e.preventDefault(); e.stopPropagation(); window.everestLogin && window.everestLogin() } }, true);
const isApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
/* زرار «ثبّت الأبلكيشن»: أندرويد/كمبيوتر بيظهر نافذة التثبيت، والآيفون بيظهر الخطوات */
async function installApp() {
  if (window.__evInstall) { const e = window.__evInstall; window.__evInstall = null; e.prompt(); try { await e.userChoice } catch (x) {} document.querySelectorAll("[data-install]").forEach(b => b.hidden = true); return }
  const d = document.createElement("div"); d.className = "inst-ios";
  d.innerHTML = `<div class="inst-box" role="dialog" aria-label="تثبيت الأبلكيشن"><button class="inst-x" type="button" aria-label="إغلاق">✕</button><img src="${BASE}assets/app-icon-192.png" alt="" width="64" height="64"><h3>ثبّت أبلكيشن إفرست</h3>
    ${isIOS ? `<ol><li>افتح الموقع من <b>Safari</b></li><li>اضغط زرار المشاركة <b>⬆️</b> تحت</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b></li><li>اضغط <b>«إضافة»</b></li></ol>`
      : `<ol><li>افتح قايمة المتصفح <b>⋮</b> فوق</li><li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b></li><li>اضغط <b>«تثبيت»</b></li></ol>`}</div>`;
  document.body.appendChild(d); const bye = () => d.remove();
  d.onclick = e => { if (e.target === d || e.target.closest(".inst-x")) bye() };
}
window.everestInstall = installApp;
/* ---------- برنامج الداعمين ---------- */
const REFC = Object.assign({on: true, newPct: 3}, S.referral || {});
const phoneDigits = s => String(s || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[^\d+]/g, "");
{ const r = phoneDigits(new URLSearchParams(location.search).get("ref")); if (REFC.on !== false && /^\+?\d{10,14}$/.test(r)) store.set("everest-sponsor", r) }
const P = DATA.products.filter(p => p.active !== false);
const byId = id => DATA.products.find(p => p.id === id);
const J = "https://www.jotun.com/eg-ar/decorative/products/";
const IMG = (id, w = 440) => `https://cdn-pim.jotun.com/images/ProductImages/${id}/1300x1334/${id}.png?format=webp&width=${w}&quality=70`;
const JOTUN_LOGO = "https://www.jotun.com/siteassetsjot03/jotun-logo-new.svg";
const wa = t => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(String(t).replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "").replace(/[ \t]{2,}/g, " ").trim())}`;
/* الوحدة بتتكتب من اللوحة (لتر، كجم، قطعة، كرتونة، شيكارة، برميل…) */
const uName = u => String(u || "لتر").trim() || "لتر";
const uBy = u => uName(u) === "كجم" ? "كيلو" : uName(u);   // «يُباع بالكيلو / بالقطعة / بالكرتونة»
const unitWord = p => uName(p.u);
/* العبوات: كل عبوة {s: الحجم, u: الوحدة, p: سعر العبوة, v: النوع (أبيض/ألوان خاصة...)}
   المنتجات القديمة اللي ليها سعر للتر + أحجام بتتحول تلقائياً */
const PK = p => p.packs && p.packs.length ? p.packs : (p.sizes || []).map(s => ({s, u: p.u, p: p.price != null ? +(p.price * s).toFixed(2) : null}));
const pkKey = k => `${k.s}${k.u}${k.v ? "~" + k.v : ""}`;
const pkLabel = k => `${num(k.s)} ${uName(k.u)}${k.v ? " – " + k.v : ""}`;
const isWhite = k => !k.v || k.v === "أبيض";
const unitPrice = p => { const L = PK(p).filter(k => k.p != null && isWhite(k)); return L.length ? Math.min(...L.map(k => k.p / k.s)) : (p.packs && p.packs.length ? null : p.price ?? null) };
const hasPrice = p => PK(p).some(k => k.p != null) || (!PK(p).length && p.price != null);
/* «لون»: عبوة بيضا بتتلوّن في الماكينة – سعرها مش في قايمة جوتن، فبيتأكد مع العميل.
   مفتاحها في السلة = مفتاح العبوة البيضا + «~لون». المنتجات اللي مبتتلوّنش بتتقفل من اللوحة (settings.noTint) */
const COLOR = "لون", CSUF = "~لون";
/* الماركة: فاضية = جوتن. المنتجات التانية (مستلزمات وأدوات) بتظهر بماركتها ومن غير «أبيض / لون» */
const isJ = p => !p.brand || /^(jotun|جوتن)$/i.test(String(p.brand).trim());
const brandOf = p => isJ(p) ? "Jotun" : String(p.brand).trim();
const canTint = p => { if (!isJ(p)) return false; const L = PK(p); if (!L.some(k => isWhite(k) && k.p != null) || L.some(k => k.v === "ألوان خاصة")) return false; return Array.isArray(S.noTint) ? !S.noTint.includes(p.id) : p.cat !== "prep" && ["لتر", "كجم"].includes(uName(p.u)) };
const findPk = (p, key) => {
  key = String(key || "");
  if (key.endsWith(CSUF)) { const b = PK(p).find(k => pkKey(k) === key.slice(0, -CSUF.length)); return b && isWhite(b) && canTint(p) ? {s: b.s, u: b.u, v: COLOR, p: null} : undefined }
  return PK(p).find(k => pkKey(k) === key);
};
const packPrice = (p, key) => { if (!key) return p.price ?? null; const k = findPk(p, key); return k ? k.p : null };
const unitLabel = (p, key) => { const k = key && findPk(p, key); return k ? pkLabel(k) : unitWord(p) };
/* ---------- الدفع: إنستاباي وفودافون كاش ----------
   المنتجات اللي سعرها ثابت (أبيض / ألوان جاهزة / أي عبوة ليها سعر ومش "ألوان خاصة") بتتدفع فوراً،
   والمنتجات اللي بتتلوّن أو ملهاش سعر بتتدفع بعد ما المحل يأكد السعر.
   مفتاح "الدفع الفوري" في لوحة التحكم بيحوّل كل الطلبات لـ"بعد التأكيد" وقت تغيّر الأسعار. */
const PAY_DEF = {instant: true, instapay: true, vf: true, cod: false, instapayUrl: "https://ipn.eg/S/hanynagehgreece/instapay/9oN3kI", instapayId: "", vfUrl: "http://vf.eg/vfcash?id=mt&qrId=cKYVtm", vfNumber: ""};
const PAY = Object.assign({}, PAY_DEF, S.pay || {});
if (!PAY.instapayId) { const m = String(PAY.instapayUrl || "").match(/\/S\/([^/]+)\/instapay/i); if (m) PAY.instapayId = m[1] + "@instapay" }
const okUrl = u => /^https?:\/\/[^\s"'<>]+$/.test(String(u || ""));
const METHODS = [
  ["instapay", "إنستاباي", PAY.instapay !== false && (okUrl(PAY.instapayUrl) || PAY.instapayId)],
  /* المفتاح فاضل "vf" عشان الطلبات القديمة، بس الطريقة بقت: أي محفظة تحوّل على رقم المحفظة (المحافظ في مصر بتحوّل لبعض) */
  ["vf", "محفظة إلكترونية", PAY.vf !== false && (PAY.vfNumber || okUrl(PAY.vfUrl))],
  /* الدفع عند الاستلام: بيشتغل من مفتاح في اللوحة (الإعدادات ← الدفع) */
  ["cod", "كاش عند الاستلام", PAY.cod === true]
].filter(m => m[2]);
const METHOD_NAME = Object.fromEntries(METHODS.map(m => [m[0], m[1]]));
const TINT = "ألوان خاصة";
/* ---------- تسعير الألوان الفوري ----------
   DATA.tint = {on, b: {منتج: {A: [9 لتر, 3 لتر, 1 لتر]}}, c: {كود: [حرف القاعدة, تكلفة الصبغة لعبوة 9 لتر]}}
   السعر = سعر القاعدة + تكلفة الصبغة × (حجم العبوة ÷ 9)، ومتقرّب لفوق لأقرب جنيه (ونفس الحسبة على السيرفر) */
const TT = DATA.tint && typeof DATA.tint === "object" && !Array.isArray(DATA.tint) && DATA.tint.on !== false ? DATA.tint : null;
const tintable = p => !!(TT && TT.b && TT.b[p.id] && canTint(p));
const normCode = c => String(c || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\s+/g, "").toUpperCase().slice(0, 12);
function tintUnit(p, size, code) {
  if (!TT || !code || !size || !String(size).endsWith(CSUF) || !tintable(p)) return null;
  /* الإنامل: تركيبة مختلفة لبعض الألوان، والعبوة الكبيرة صبغتها محسوبة على 10 لتر (زي JCM) */
  const cd = normCode(code), isE = Array.isArray(TT.eg) && TT.eg.includes(p.id), en = isE && TT.e && TT.e[cd];
  /* الخارجي (جوتاشيلد): المنتج تبع مجموعة ليها تركيباتها – 0 = نفس تركيبة الداخلي، ولو اللون مش في المجموعة يبقى مش متاح للمنتج ده */
  const gk = TT.g && typeof TT.g === "object" ? TT.g[p.id] : null, xv = gk && TT.x && TT.x[gk] ? TT.x[gk][cd] : undefined;
  const ten = (Array.isArray(TT.t10) ? TT.t10 : TT.eg || []).includes(p.id);
  const w = PK(p).find(k => pkKey(k) === size.slice(0, -CSUF.length)), e = gk ? (xv === 0 ? TT.c && TT.c[cd] : xv) : Array.isArray(en) ? en : TT.c && TT.c[cd];
  if (!w || !Array.isArray(e)) return null;
  const nl = w.s >= 6 ? 9 : w.s >= 2 ? 3 : 1, b = ((TT.b[p.id] || {})[e[0]] || [])[nl === 9 ? 0 : nl === 3 ? 1 : 2];
  /* rl: منتجات JCM بيحسب صبغتها على اللترات الحقيقية للعبوة (زي رومانو 4 و10 لتر) */
  const f = Array.isArray(TT.rl) && TT.rl.includes(p.id) ? +w.s : ten && nl === 9 ? 10 : nl;
  return +b > 0 && +e[1] >= 0 ? Math.ceil(+b + +e[1] * f / 9 - 1e-9) : null;
}
/* «ألوان خاصة» اللي ليها سعر في الليستة (الخارجي): سعر ثابت لأي لون، بيتدفع فوراً (من مفتاح في اللوحة) */
const fxPk = (p, key) => { if (!TT || TT.fx !== true || !p || !key || String(key).endsWith(CSUF)) return false; const k = findPk(p, key); return !!(k && k.v === TINT && k.p != null) };
const tinted = (p, key) => { const k = key && findPk(p, key); return !!(k && (k.v === TINT || k.v === COLOR)) && !fxPk(p, key) };
const payTag = (p, key) => packPrice(p, key) == null ? "" : tinted(p, key) ? `<small class="paytag tint">🎨 يتلوّن حسب طلبك – نأكد السعر قبل الدفع</small>` : PAY.instant !== false ? `<small class="paytag fixed">✓ سعر ثابت – ادفع أونلاين فوراً</small>` : "";
/* سعر عيّنة اللون: ثابت، أو «حسب اللون» (بيتأكد مع العميل) */
const sampleTxt = () => !PLOCK() && S.samplePrice != null && +S.samplePrice > 0 ? `حسب اللون (يبدأ من ${fmt(S.samplePrice)})` : "حسب اللون";
/* العبوة الافتراضية: أكبر عبوة بيضا ليها سعر */
const defKey = p => { const L = PK(p); if (!L.length) return ""; const W = L.filter(k => isWhite(k) && k.p != null), A = (W.length ? W : L).slice().sort((a, b) => b.s - a.s); return pkKey(A[0]) };
const pageUrl = p => PAGES && !PAGES.has(p.id) ? `${BASE}product.html?id=${encodeURIComponent(p.id)}` : `${BASE}p/${p.id}.html`;
/* تسجيل الطلبات والحجوزات في جوجل شيت (لو مربوط) */
/* «نبّهني لما يتوفر»: بيتسجل كـ«تواصل» في الطلبات (مفيش جدول جديد) */
const NT_K = "everest-notify";
function notifyMe(p) {
  if (!p) return; const pn = EN && p.en ? p.en : p.ar;
  const done = store.get(NT_K, []) || [];
  if (done.includes(p.id)) { toast(`طلبك متسجّل – هنبلّغك أول ما ${pn} يتوفر ✓`); return }
  const me = store.get("everest-customer", null) || {};
  let box = $("#ntModal");
  if (!box) {
    document.body.insertAdjacentHTML("beforeend", `<div class="amodal nt-m" id="ntModal" hidden><div class="abox" role="dialog" aria-modal="true" aria-labelledby="ntT"><button class="aclose" type="button" data-ntx aria-label="إغلاق">✕</button><div id="ntBody"></div></div></div>`);
    box = $("#ntModal"); box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-ntx]")) box.hidden = true });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) box.hidden = true });
  }
  $("#ntBody").innerHTML = `<h3 id="ntT">🔔 نبّهني لما يتوفر</h3>
    <p class="muted nt-p"><b>${esc(pn)}</b> خلصان حالياً. سيب رقمك وهنبعتلك على واتساب أول ما يرجع.</p>
    <form id="ntF" class="nt-f" novalidate>
      <div class="field"><label for="ntN">الاسم</label><input id="ntN" name="name" maxlength="80" autocomplete="name" value="${esc(me.name || "")}"></div>
      <div class="field"><label for="ntP">رقم الموبايل (واتساب) <b class="req">*</b></label><input id="ntP" name="phone" type="tel" dir="ltr" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="01xxxxxxxxx" value="${esc(me.phone || "")}"></div>
      <button class="btn btn-primary" type="submit">🔔 نبّهني</button>
    </form>`;
  box.hidden = false;
  $("#ntF").onsubmit = async e => {
    e.preventDefault();
    const F = new FormData(e.target), ph = String(F.get("phone") || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d+]/g, "");
    if (ph.replace(/\D/g, "").length < 10) { toast("اكتب رقم موبايل صحيح"); $("#ntP").focus(); return }
    const b = e.target.querySelector("button"); b.disabled = true;
    const ok = await logEvent("contact", {name: F.get("name"), phone: ph, details: `🔔 نبّهني لما يتوفر: ${p.ar} (${p.id})`});
    b.disabled = false;
    if (!ok && SB && !preview) { toast("ما اتسجلش – جرّب تاني أو كلمنا واتساب"); return }
    store.set(NT_K, [...new Set([...done, p.id])].slice(-50)); box.hidden = true;
    track("generate_lead", {lead_type: "back_in_stock", product: p.id});
    toast(`تمام ✓ هنبلّغك أول ما ${pn} يتوفر`);
  };
}
function logEvent(type, o = {}) {
  if (!SB) return Promise.resolve(false);
  const clip = (v, n) => v == null || v === "" ? null : String(v).trim().slice(0, n);
  const cust = type === "signup" || type === "login", me = store.get("everest-customer", null);
  let det = o.details || "";
  if (!cust && me && me.email && !det.includes(me.email)) det += (det ? "\n" : "") + "إيميل العميل: " + me.email;
  const row = {type, page: clip(location.pathname, 200), name: clip(o.name || (me && me.name), 80), phone: clip(o.phone || (me && me.phone), 20), area: clip(o.area, 160), total: isFinite(+o.total) && o.total !== "" && o.total != null ? +o.total : null, details: clip(det, 3000)};
  if (o.pay) row.pay = o.pay;
  /* لو قاعدة البيانات لسه ما اتحدثتش (عمود الدفع أو نوع "تسجيل عميل")، الطلب بيتسجل برضو:
     بيانات الدفع موجودة في التفاصيل، والعميل بيتسجل كـ"تواصل" بعلامة واللوحة بتفهمها */
  return SB.insert("orders", row).catch(e => {
    if (e.status !== 400) throw e;
    if (row.pay && e.code === "PGRST204") { const r = Object.assign({}, row); delete r.pay; return SB.insert("orders", r) }
    if (cust && e.code === "23514") return SB.insert("orders", Object.assign({}, row, {type: "contact", details: clip((type === "signup" ? "👤 تسجيل عميل" : "🔑 دخول عميل") + "\n" + (row.details || ""), 3000)}));
    throw e;
  }).then(() => true).catch(e => { console.warn("order log:", e.message); return false });
}

/* ---------- 👣 عداد الزوار: رقم عشوائي للجهاز من غير أي بيانات، وزيارة كل 6 ساعات على الأكتر ---------- */
if (SB && /(^|\.)everest-paints\.com$/.test(location.hostname) && !navigator.webdriver && window.crypto && crypto.randomUUID) {
  const reg = !!store.get("everest-customer", null), last = store.get("everest-vis", null) || {};
  if (Date.now() - (last.at || 0) > 6 * 3600e3 || (reg && !last.reg)) {
    const vid = last.vid || crypto.randomUUID();
    store.set("everest-vis", {vid, at: Date.now(), reg});
    SB.rpc("site_visit", {p_vid: vid, p_reg: reg}).catch(() => {});
  }
}

/* ---------- التتبع: Google Analytics 4 و Facebook Pixel ---------- */
if (S.ga4Id) {
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(S.ga4Id); document.head.appendChild(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments) }; gtag("js", new Date()); gtag("config", S.ga4Id);
}
if (S.fbPixelId) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq("init", S.fbPixelId); fbq("track", "PageView");
}
const EV = {add_to_cart: "AddToCart", begin_checkout: "InitiateCheckout", generate_lead: "Lead", view_item: "ViewContent", search: "Search", purchase: "Purchase", sign_up: "CompleteRegistration"};
/* فيسبوك بيفهم المنتجات بصيغة content_ids / contents (مش items بتاعة جوجل) */
function fbP(p) {
  const o = {}; if (p.value != null) o.value = +p.value || 0; if (p.currency) o.currency = p.currency;
  const I = Array.isArray(p.items) ? p.items.filter(i => i && i.item_id) : [];
  if (I.length) { o.content_ids = I.map(i => String(i.item_id)); o.contents = I.map(i => ({id: String(i.item_id), quantity: +i.quantity || 1})); o.content_type = "product"; o.num_items = I.reduce((a, i) => a + (+i.quantity || 1), 0) }
  if (p.search_term) o.search_string = p.search_term; if (p.lead_type) o.content_category = p.lead_type;
  return o;
}
function track(ev, params = {}) {
  try { if (window.gtag) gtag("event", ev, params); if (window.fbq) EV[ev] ? fbq("track", EV[ev], fbP(params)) : fbq("trackCustom", ev, params); } catch (e) {}
}
const gaItems = L => L.filter(l => l.p).map(l => ({item_id: l.p.id, item_name: l.p.en || l.p.ar, quantity: l.n, price: l.sum != null ? Math.round(l.sum / l.n) : undefined}));

/* ---------- عام ---------- */
let tt; function toast(t, act) { const el = $("#toast"); if (!el) return; el.textContent = t;
  if (act) { const b = document.createElement("button"); b.type = "button"; b.className = "toast-act"; b.textContent = act[0]; b.onclick = () => { el.classList.remove("on"); act[1]() }; el.appendChild(b) }
  el.classList.toggle("has-act", !!act); el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), act ? 4500 : 2200) }
const logo = $("#jotunLogo");
if (logo) { logo.onerror = function () { if (this.src !== JOTUN_LOGO) this.src = JOTUN_LOGO; else this.replaceWith(Object.assign(document.createElement("span"), {className: "jotun-word", textContent: "JOTUN"})) }; if (logo.complete && !logo.naturalWidth) logo.onerror(); }
/* زرار القايمة في الموبايل: مكتوب عليه «القايمة» + نبضة خفيفة لحد ما العميل يفتحها أول مرة + بيتحول لـ ✕ وهي مفتوحة */
if ($("#menuBtn")) {
  const mb = $("#menuBtn"), nav = $("#nav"), SEEN = "everest-menu-seen";
  mb.innerHTML = `<span class="mb-ic" aria-hidden="true"><i></i><i></i><i></i></span><span class="mb-lbl">القايمة</span>`;
  if (!store.get(SEEN, false)) mb.classList.add("pulse");
  const set = o => { nav.classList.toggle("open", o); mb.classList.toggle("on", o); mb.setAttribute("aria-expanded", o); mb.querySelector(".mb-lbl").textContent = o ? "إغلاق" : "القايمة" };
  mb.onclick = () => { set(!nav.classList.contains("open")); mb.classList.remove("pulse"); store.set(SEEN, true) };
  nav.addEventListener("click", e => { if (e.target.closest("a")) set(false) });
  document.addEventListener("click", e => { if (nav.classList.contains("open") && !e.target.closest("#nav,#menuBtn")) set(false) });
}
/* لينك لقسم مش موجود في الصفحة دي (زي #shop في product.html) → يروح للقسم في الصفحة الرئيسية */
if (!document.querySelector("section.hero")) for (const x of $$('a[href^="#"]')) {
  const h = x.getAttribute("href"); if (/^#(colours|shop|packages|calc|viz|services|projects|videos|reviews|pro|contact|faq)$/.test(h) && !$(h)) x.href = BASE + h;
}
/* القايمة في كل الصفحات: «الرئيسية» أول لينك + «المزيد» (من نحن، مقالات، اتعلم النقاشة…) – في الموبايل اللينكات بتبان كلها تحت بعض */
if ($("#nav") && $("#nav a")) {
  const nav = $("#nav"), home = !!document.querySelector("section.hero"), here = location.pathname.split("/").pop();
  const L = (h, ar, en) => `<a href="${h}" data-noi18n${h === BASE + here && here ? ' aria-current="page"' : ""}>${EN ? en : ar}</a>`;
  nav.querySelector("a").insertAdjacentHTML("beforebegin", L(home ? "#top" : BASE, "الرئيسية", "Home"));
  nav.insertAdjacentHTML("beforeend", `<div class="nav-more"><button type="button" class="nm-btn" aria-expanded="false" aria-haspopup="true" data-noi18n>${EN ? "More" : "المزيد"} <i aria-hidden="true">▾</i></button><div class="nm-box">${L(BASE + "about.html", "من نحن", "About us")}${L(BASE + "tips.html", "مقالات ونصايح", "Articles & tips")}${L(BASE + "learn.html", "اتعلم النقاشة", "Learn painting")}${L(BASE + "ideas.html", "أفكار وإلهام", "Ideas")}${L((home ? "" : BASE) + "#faq", "الأسئلة الشائعة", "FAQ")}</div></div>`);
  const more = nav.querySelector(".nav-more"), bt = more.querySelector(".nm-btn"), box = more.querySelector(".nm-box");
  /* الفيديوهات وآراء العملاء جوه «المزيد» علشان الشريط يفضل سطر واحد */
  for (const h of ["#videos", "#reviews"]) { const x = nav.querySelector(`a[href$="${h}"]`); if (x) box.insertBefore(x, box.lastElementChild) }
  const set = o => { more.classList.toggle("open", o); bt.setAttribute("aria-expanded", String(o)) };
  bt.onclick = e => { e.stopPropagation(); set(!more.classList.contains("open")) };
  box.addEventListener("click", () => set(false));
  document.addEventListener("click", e => { if (!more.contains(e.target)) set(false) });
  addEventListener("keydown", e => { if (e.key === "Escape" && more.classList.contains("open")) { set(false); bt.focus() } });
}
/* الأسئلة الشائعة: أقسام + بحث */
if ($("#faqTabs")) {
  const tabs = $("#faqTabs"), q = $("#faqQ"), D = $$("#faq details"), none = $("#faqNone");
  const nz = s => String(s).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[\u064b-\u0652]/g, "");
  if (EN) q.placeholder = "Search the questions…";
  let cur = "top";
  const show = () => {
    const W = nz(q.value).split(/\s+/).filter(Boolean); let n = 0;
    for (const d of D) { const on = W.length ? W.every(w => nz(d.textContent).includes(w)) : d.dataset.c.split(" ").includes(cur); d.hidden = !on; if (!on) d.open = false; n += on }
    tabs.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(!W.length && b.dataset.c === cur)));
    none.hidden = !!n;
  };
  tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cur = b.dataset.c; q.value = ""; show() });
  q.addEventListener("input", show); show();
}
if ($("#yr")) {
  $("#yr").textContent = new Date().getFullYear();
}
if ($("#fab")) $("#fab").href = wa("مرحباً، أرغب في الاستفسار عن دهانات جوتن.");

/* ---------- صفحات التواصل الاجتماعي في الشريط الأزرق ----------
   كل منصة مكانها ثابت؛ لو مفيش رابط في الإعدادات بتظهر باهتة ومش بتفتح */
const SOCIAL = [
  ["facebook", "فيسبوك", "M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.7-.6Z"],
  ["instagram", "إنستجرام", "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5.3-4.1a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z"],
  ["tiktok", "تيك توك", "M16.5 2h-3.3v13.2a2.9 2.9 0 1 1-2-2.8V9a6.2 6.2 0 1 0 5.3 6.2V8.8a7.6 7.6 0 0 0 4.5 1.4V6.9a4.5 4.5 0 0 1-4.5-4.9Z"],
  ["youtube", "يوتيوب", "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.1V8.9l5.4 3.1-5.4 3.1Z"],
  ["whatsapp", "واتساب", "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z"],
  ["x", "إكس (تويتر)", "M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.3l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"],
  ["snapchat", "سناب شات", "M12 2.5c3.1 0 5.3 2.4 5.3 5.4v2.2l1.6-.6c.6-.2 1.1.5.6.9-.8.6-1.9 1-2.4 1.2.6 1.9 2.1 3.6 4 4.2.4.1.4.7 0 .9-.9.4-2 .5-2.3.8-.2.3-.1 1-.4 1.2-.5.3-1.6-.2-2.8.1-1.1.3-1.8 1.7-3.6 1.7s-2.5-1.4-3.6-1.7c-1.2-.3-2.3.2-2.8-.1-.3-.2-.2-.9-.4-1.2-.3-.3-1.4-.4-2.3-.8-.4-.2-.4-.8 0-.9 1.9-.6 3.4-2.3 4-4.2-.5-.2-1.6-.6-2.4-1.2-.5-.4 0-1.1.6-.9l1.6.6V7.9c0-3 2.2-5.4 5.3-5.4Z"],
  ["threads", "ثريدز", "M12.2 22c-5.6 0-9.4-3.8-9.4-10S6.6 2 12.2 2c4.6 0 7.8 2.4 8.9 6.5l-2.3.6c-.8-3.1-3.1-4.8-6.6-4.8-4.2 0-6.9 2.9-6.9 7.7s2.7 7.7 6.9 7.7c3 0 5.1-1.4 5.1-3.6 0-1.2-.7-2.1-1.9-2.6-.3 2.6-1.9 4.1-4.3 4.1-2.1 0-3.6-1.3-3.6-3.1 0-2.2 2-3.4 5.5-3.3.1-1.4-.6-2.2-2-2.2-1 0-1.8.4-2.3 1.1l-1.8-1.3c.9-1.2 2.3-1.9 4.1-1.9 2.7 0 4.3 1.7 4.3 4.5v.3c2.3.8 3.9 2.6 3.9 4.9 0 3.6-3 5.8-7.4 5.8Zm-.6-8.4c-2 0-3.1.5-3.1 1.4 0 .7.7 1.2 1.6 1.2 1.3 0 2.3-.9 2.4-2.6h-.9Z"],
  ["telegram", "تيليجرام", "M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.3 13 1.5 11.5c-1-.3-1-1 .2-1.5L20.5 2.8c.9-.3 1.6.2 1.4 1.5Z"],
  ["linkedin", "لينكد إن", "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4V9.5Z"],
  ["pinterest", "بنترست", "M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.3-5.4s-.3-.7-.3-1.6c0-1.5.9-2.7 2-2.7.9 0 1.4.7 1.4 1.6 0 1-.6 2.4-.9 3.7-.3 1.1.6 2 1.7 2 2 0 3.5-2.1 3.5-5.2 0-2.7-2-4.6-4.8-4.6-3.3 0-5.2 2.5-5.2 5 0 1 .4 2.1.9 2.7.1.1.1.2.1.3l-.3 1.3c-.1.2-.2.3-.4.2-1.5-.7-2.4-2.8-2.4-4.6 0-3.7 2.7-7.2 7.9-7.2 4.1 0 7.3 2.9 7.3 6.9 0 4.1-2.6 7.4-6.2 7.4-1.2 0-2.3-.6-2.7-1.4l-.7 2.8c-.3 1-1 2.3-1.5 3.1A10 10 0 1 0 12 2Z"]
];
window.EVEREST_SOCIAL = SOCIAL;
function socialHTML() {
  const L = {}; for (const [k, v] of Object.entries(S.social || {})) L[k] = String(v || "").trim();
  return SOCIAL.map(([k, name, d]) => {
    const url = k === "whatsapp" ? (L.whatsapp && /^https:\/\//.test(L.whatsapp) ? L.whatsapp : (S.whatsapp ? `https://wa.me/${S.whatsapp}` : "")) : (/^https:\/\/[^\s"'<>]+$/.test(L[k] || "") ? L[k] : "");
    const svg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
    return url ? `<a href="${esc(url)}" target="_blank" rel="noopener" title="${name}" aria-label="${name}">${svg}</a>`
               : `<span title="${name} – قريباً" aria-label="${name} – قريباً">${svg}</span>`;
  }).join("");
}
if ($("#socials")) {
  $("#socials").innerHTML = socialHTML();
  if ($("#nav")) $("#nav").insertAdjacentHTML("beforeend", `<div class="socials m">${socialHTML()}</div>`);
  // على الكمبيوتر: أيقونات التواصل في الشريط العلوي عشان الشريط الأزرق يكفي القوائم وزرار اللغة والسلة
  const ul = $("header.main .util-links"); if (ul) ul.insertAdjacentHTML("afterbegin", `<div class="socials u">${socialHTML()}</div>`);
}
window.canHTML = id => { const p = byId(id) || {}; const c = p.col || "#0b2a4a"; return `<div class="can"><div class="band" style="background:${c}">JOTUN</div><div class="nm">${esc(p.en)}</div></div>` };
const SRC = p => p.img ? IMG(p.img) : p.image ? (/^https?:/.test(p.image) ? p.image : BASE + p.image) : "";
const thumb = p => SRC(p) ? `<img loading="lazy" src="${esc(SRC(p))}" alt="${esc(p.en)} – ${esc(p.ar)}" onerror="this.onerror=null;this.outerHTML=canHTML('${p.id}')">` : canHTML(p.id);
function cairoNow() { return new Date(new Date().toLocaleString("en-US", {timeZone: "Africa/Cairo"})) }
/* مواعيد العمل من اللوحة: مواعيد عامة + مواعيد خاصة لأي يوم (settings.dayHours) + أيام الإجازة.
   الساعة رقم عشري: 9 = 9 الصبح، 21.5 = 9:30 بالليل. لو الإغلاق أصغر من الفتح يبقى بعد نص الليل */
const DAYN = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const hoursOf = d => { if ((S.closedDays || []).includes(d)) return null; const x = (S.dayHours || {})[d] || {}; return {o: +(x.o ?? S.openHour ?? 9), c: +(x.c ?? S.closeHour ?? 21)} };
const hTxt = h => { h = ((+h % 24) + 24) % 24; const H = Math.floor(h), M = Math.round((h - H) * 60); return `${H % 12 || 12}${M ? ":" + String(M).padStart(2, "0") : ""} ${H < 12 ? "ص" : "م"}` };
function hoursSummary() {
  const W = [6, 0, 1, 2, 3, 4, 5], key = d => { const h = hoursOf(d); return h ? h.o + "-" + h.c : "off" }, G = [];
  for (const d of W) { const g = G[G.length - 1]; if (g && g.k === key(d)) g.to = d; else G.push({k: key(d), from: d, to: d}) }
  return G.map(g => `${DAYN[g.from]}${g.to !== g.from ? " – " + DAYN[g.to] : ""}: ${g.k === "off" ? "إجازة" : hTxt(hoursOf(g.from).o) + " – " + hTxt(hoursOf(g.from).c)}`).join("<br>");
}
function openState() {
  const n = cairoNow(), d = n.getDay(), t = n.getHours() + n.getMinutes() / 60, y = (d + 6) % 7, h = hoursOf(d), p = hoursOf(y);
  if (p && p.c < p.o && t < p.c) return {open: true, until: p.c};   // لسه مفتوح من امبارح بعد نص الليل
  if (!h) return {open: false};
  if (h.c > h.o ? t >= h.o && t < h.c : t >= h.o) return {open: true, until: h.c};
  return {open: false, next: t < h.o ? h.o : null};
}
if ($("#openNow")) {
  const box = $("#openNow").parentElement; if (box) box.innerHTML = hoursSummary() + '<br><span id="openNow"></span>';
  const s = openState(); $("#openNow").innerHTML = s.open ? `<b style="color:var(--ok)">● مفتوح الآن</b> <small>– بيقفل ${hTxt(s.until)}</small>` : `<b style="color:var(--accent)">● مغلق الآن</b>${s.next != null ? ` <small>– بيفتح ${hTxt(s.next)}</small>` : ""}`;
}

/* ---------- الألوان ---------- */
const FAMS = [
  {id: "all", n: "الكل", c: "conic-gradient(#de7569,#f3bf53,#86a0b1,#717e79,#de7569)"},
  {id: "white", n: "أبيض", c: "#f3f4ee"}, {id: "grey", n: "رمادي وأسود", c: "#9e9f9d"},
  {id: "beige", n: "بيج", c: "#d9cfb9"}, {id: "brown", n: "بني", c: "#9f7d6b"},
  {id: "yellow", n: "أصفر", c: "#f3c080"}, {id: "orange", n: "برتقالي وخوخي", c: "#eb895c"},
  {id: "red", n: "أحمر", c: "#ac4546"}, {id: "pink", n: "وردي", c: "#e794a0"},
  {id: "purple", n: "بنفسجي", c: "#957aa1"}, {id: "blue", n: "أزرق", c: "#4486c4"}, {id: "green", n: "أخضر", c: "#6baa77"}
];
const famName = id => (FAMS.find(f => f.id === id) || {}).n || "";
let COLS = [];
if ($("#swatches") || $("#palette") || document.body.dataset.studio || Object.keys(store.get("everest-cart-v2", {})).some(k => k.startsWith("sample|"))) { try { COLS = await fetch(BASE + "data/colours.json").then(r => r.json()) } catch (e) {} }
const colByCode = c => COLS.find(x => x.c === c);

/* ---------- السلة ---------- */
const CART_KEY = "everest-cart-v2";
let cart = store.get(CART_KEY, {});
let disc = store.get("everest-disc", null);
let cartT;
const syncCart = () => { clearTimeout(cartT); cartT = setTimeout(async () => {
  const me = window.everestMe && everestMe(); if (!me || !SB || preview) return;
  const items = Object.keys(cart).map(k => { const i = k.indexOf("|"), id = k.slice(0, i), kk = k.slice(i + 1), p = byId(id); return {id, k: kk, n: cart[k], name: id === "sample" ? "عيّنة لون " + kk : p ? p.ar : id} });
  let total = 0; try { total = totals().sub } catch (e) {}
  try { await SB.rpc("save_cart", {p_phone: me.phone, p_name: me.name, p_items: items, p_total: total}) } catch (e) {}
}, 4000) };
const save = () => { store.set(CART_KEY, cart); store.set("everest-disc", disc); syncCart() };
let REFD = null, refKey = "";
/* الخصم المستخدم = الأكبر بين كود الخصم وخصم أول طلب (مش بيتجمعوا) */
const DISC = () => REFD && (!disc || REFD.percent > disc.percent) ? REFD : disc;
async function refCheck() {
  const ref = window.everestRef && everestRef(), ph = phoneDigits(($("#oPhone") && $("#oPhone").value) || (store.get("everest-customer", {}) || {}).phone || "");
  const k = ref && ph.length >= 10 && REFC.on !== false ? ref + "|" + ph : "";
  if (k === refKey) return; refKey = k; const had = !!REFD; REFD = null;
  if (k && SB && !preview) { try { const r = await SB.rpc("check_ref", {p_ref: ref, p_phone: ph}); if (r && +r.pct > 0) REFD = {code: null, percent: +r.pct, label: "خصم أول طلب (عن طريق داعم)"} } catch (e) {} }
  if (had || REFD) renderCart();
}
document.addEventListener("change", e => { if (e.target && e.target.id === "oPhone") renderCart() });
function addToCart(key, n, silent) {
  if (n > 0) { const p0 = byId(key.split("|")[0]); if (OOS(p0)) { notifyMe(p0); return } }
  if (n > 0 && PLOCK()) { toast("سجّل الأول علشان تشوف الأسعار وتطلب 🙂"); window.everestLogin && window.everestLogin(); return }
  cart[key] = (cart[key] || 0) + n; if (cart[key] <= 0) delete cart[key]; save(); renderCart();
  if (n > 0) { const [id, s] = key.split("|"); const p = byId(id); track("add_to_cart", {currency: "EGP", value: p ? (packPrice(p, s || null) || 0) * n : 0, items: [{item_id: id, item_name: p ? p.en : "colour sample " + s}]}); if (!silent) toast("تمت الإضافة للسلة ✓", ["عرض السلة ←", () => window.everestOpenCart && window.everestOpenCart()]) }
}
window.everestAdd = addToCart;
function focusCode() { setTimeout(() => { const i = [...document.querySelectorAll("[data-cck]")].find(x => !x.value); if (i) { i.focus(); i.scrollIntoView({block: "center"}) } }, 350) }
function setCode(k, code) {
  const [id, s] = k.split("|"), c = normCode(code), nk = id + "|" + s + (c ? "|" + c : "");
  if (nk === k || !cart[k]) return; cart[nk] = (cart[nk] || 0) + cart[k]; delete cart[k]; save(); renderCart();
  const L = cartLines().find(l => l.k === nk); if (L && L.tu != null) toast(`لون ${c}: ${fmt(L.tu)} للعبوة ✓`);
}
document.addEventListener("change", e => { const i = e.target.closest && e.target.closest("[data-cck]"); if (i) setCode(i.dataset.cck, i.value) });
document.addEventListener("keydown", e => { const i = e.target.closest && e.target.closest("[data-cck]"); if (i && e.key === "Enter") { e.preventDefault(); setCode(i.dataset.cck, i.value) } });
function cartLines() {
  return Object.keys(cart).map(k => {
    const [id, s] = k.split("|");
    if (id === "sample") { const c = colByCode(s), byC = S.sampleByColour === true; const sum = byC || S.samplePrice == null ? null : S.samplePrice * cart[k]; return {k, sample: true, byC, code: s, name: c ? c.n : "", hex: c ? c.h : "#ddd", n: cart[k], sum, fixed: PAY.instant !== false && sum != null} }
    const p = byId(id); if (!p) return null; const size = s && findPk(p, s) ? s : null; if (s && !size) return null;
    const cc = size && (String(size).endsWith(CSUF) || fxPk(p, size)) ? normCode(k.split("|")[2]) : "", tu = cc ? tintUnit(p, size, cc) : null, unit = tu != null ? tu : packPrice(p, size);
    /* "ثابت" = ليه سعر ومش بيتلوّن (أو لون متسعّر)، والدفع الفوري مفتوح */
    return {k, p, size, cc, tu, n: cart[k], sum: unit == null ? null : unit * cart[k], fixed: PAY.instant !== false && unit != null && (!tinted(p, size) || tu != null)};
  }).filter(Boolean);
}
function totals() {
  const L = cartLines(); let sub = 0, unknown = false, cnt = 0, fixedSub = 0, fixedN = 0, pendN = 0, pendSub = 0;
  L.forEach(l => {
    cnt += l.n; if (l.sum == null) unknown = true; else sub += l.sum;
    if (l.fixed) { fixedSub += l.sum; fixedN++ } else { pendN++; if (l.sum != null) pendSub += l.sum }
  });
  let DD = DISC(); if (DD && DD.min && sub < DD.min) DD = REFD;
  const pct = DD ? DD.percent / 100 : 0, d = Math.round(sub * pct), fixedNet = fixedSub - Math.round(fixedSub * pct);
  const mode = !L.length ? "none" : !pendN ? "instant" : !fixedN ? "confirm" : "mixed";
  return {L, sub, d, tot: sub - d, unknown, cnt, fixedSub, fixedNet, fixedN, pendN, pendSub, mode};
}
/* اختيارات الدفع بتتحفظ على الجهاز */
const PAYSTATE = Object.assign({method: METHODS[0] ? METHODS[0][0] : "cod", split: "now"}, store.get("everest-pay", {}));
if (!METHOD_NAME[PAYSTATE.method] && METHODS[0]) PAYSTATE.method = METHODS[0][0];
/* التوصيل: سعر ثابت لكل منطقة من اللوحة (settings.delivery = {zones: [{n, p}], free, pickup}) – السيرفر بيحسبه بنفس الطريقة */
const DLV = () => { const d = S.delivery; return d && Array.isArray(d.zones) && d.zones.some(z => z && z.n) ? d : null };
let ZONE = store.get("everest-zone", "");
/* منع البيانات العشوائية: حروف مفهومة، مش خبط على الكيبورد، ومش حرف متكرر */
const KB_ROWS = [["ضصثقفغعهخحجد", 5], ["شسيبلاتنمكط", 5], ["ئءؤرلاىةوزظ", 5], ["qwertyuiop", 4], ["asdfghjkl", 4], ["zxcvbnm", 4]];
const mashed = v => {
  const s = String(v || "").toLowerCase();
  if (/([^\d\s])\1\1\1/.test(s) || /([^\d\s]{2,3})\1\1/.test(s) || /[^\s\d]{19,}/.test(s)) return true;
  return KB_ROWS.some(([row, n]) => [row, [...row].reverse().join("")].some(r => { for (let i = 0; i + n <= r.length; i++) if (s.includes(r.slice(i, i + n))) return true; return false }));
};
const words = v => (String(v || "").match(/[\u0621-\u064Aa-zA-Z]{2,}/g) || []);
const okName = v => !mashed(v) && words(v).join("").length >= 3 && !/\d/.test(v);
const okAddr = v => !mashed(v) && words(v).length >= 2 && words(v).join("").length >= 6;
const AREAS = ["المرج", "المرج الجديدة", "عزبة النخل", "عين شمس", "المطرية", "السلام", "النهضة", "الخانكة", "العبور", "شبرا الخيمة", "شبرا", "الزيتون", "حدائق القبة", "مصر الجديدة", "النزهة", "مدينة نصر", "العباسية", "وسط البلد", "المقطم", "المعادي", "حلوان", "التجمع والقاهرة الجديدة", "الرحاب", "مدينتي", "الشروق", "بدر", "الجيزة", "الهرم وفيصل", "إمبابة", "6 أكتوبر", "الشيخ زايد", "قليوب", "القليوبية", "محافظة تانية"];
const splitArea = v => { const s = String(v || ""), a = AREAS.find(x => s === x || s.startsWith(x + " – ")); return a ? [a, s.slice(a.length + 3)] : ["", s] };
/* ميعاد التوصيل المفضّل: بيتكتب في تفاصيل الطلب (مفيش تغيير في قاعدة البيانات)
   الإعدادات اختيارية من settings.slots = {days: 7, from: 1, off: [5], periods: ["..."], off_msg} */
const SLOTS = () => { const s = S.slots || {}; if (s.enabled === false) return null;
  return {days: Math.min(14, Math.max(1, +s.days || 7)), from: Math.min(3, Math.max(0, s.from == null ? 1 : +s.from)), off: Array.isArray(s.off) ? s.off.map(Number) : [5],   /* 5 = الجمعة */
    periods: Array.isArray(s.periods) && s.periods.filter(Boolean).length ? s.periods.filter(Boolean).map(String) : ["الصبح", "بعد الضهر", "بالليل"]} };
const slotDays = () => { const C = SLOTS(); if (!C) return []; const out = [], d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + C.from);
  for (let i = 0; out.length < C.days && i < 30; i++, d.setDate(d.getDate() + 1)) if (!C.off.includes(d.getDay())) out.push(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"));
  return out };
const dayLbl = (iso, loc) => { const [y, m, dd] = iso.split("-").map(Number); return new Date(y, m - 1, dd, 12).toLocaleDateString(loc || LOC, {weekday: "long", day: "numeric", month: "long"}) };
let SLOT = store.get("everest-slot", {d: "", p: ""}); if (!SLOT || typeof SLOT !== "object") SLOT = {d: "", p: ""};
const slotTxt = () => { const C = SLOTS(); if (!C || !SLOT.d || !slotDays().includes(SLOT.d)) return ""; return `${ZONE === "__p" ? "ميعاد الاستلام المفضّل" : "ميعاد التوصيل المفضّل"}: ${dayLbl(SLOT.d, "ar-EG")}${SLOT.p && C.periods.includes(SLOT.p) ? " – " + SLOT.p : ""}` };
function dlvFee(T) {
  const d = DLV(); if (!d) return null;
  if (ZONE === "__o") return {other: true};
  if (ZONE === "__p" && d.pickup) return {fee: 0, pick: true};
  const z = d.zones.find(z => z && z.n === ZONE && +z.p >= 0 && z.p !== "" && z.p != null); if (!z) return {none: true};
  const free = +d.free > 0 && +z.p > 0 && T.tot >= +d.free; return {fee: free ? 0 : +z.p, free, left: +d.free > 0 && !free && +z.p > 0 ? +d.free - T.tot : 0};
}
const dueNow0 = T => PAYSTATE.method === "cod" ? 0 : T.mode === "instant" ? T.fixedNet : T.mode === "mixed" && PAYSTATE.split === "now" ? T.fixedNet : 0;
const dueNow = T => { const b = dueNow0(T), f = dlvFee(T); return b > 0 && f && f.fee != null ? b + f.fee : b };
const MODE_TXT = {instant: "دفع فوري", confirm: "الدفع بعد التأكيد", mixed: "مخلوط (جزء فوري وجزء بعد التأكيد)"};
function payBoxHTML(T) {
  if (!T.L.length) return "";
  const head = T.mode === "instant" ? `<div class="pb-note ok">✓ كل منتجاتك سعرها ثابت – تقدر تدفع دلوقتي وطلبك يتجهز على طول.</div>`
    : T.mode === "confirm" ? `<div class="pb-note tint">${PAY.instant === false ? "🔄 الأسعار بتتحدّث حالياً." : "🎨 طلبك فيه منتجات بتتلوّن حسب طلبك أو سعرها بيتأكد."} هنأكد معاك السعر النهائي واللون على واتساب، وبعدها تدفع.</div>`
    : `<div class="pb-split">
        <div><span>✓ جاهز للدفع الآن <small>(${num(T.fixedN)} ${T.fixedN > 1 ? "منتجات" : "منتج"})</small></span><b>${fmt(T.fixedNet)}</b></div>
        <div><span>🎨 بعد التأكيد <small>(${num(T.pendN)} ${T.pendN > 1 ? "منتجات" : "منتج"} – بتتلوّن أو سعرها بيتأكد)</small></span><b>${T.pendSub ? "≈ " + fmt(T.pendSub - Math.round(T.pendSub * (DISC() ? DISC().percent / 100 : 0))) : "يتحدد"}</b></div>
      </div>
      <div class="pb-opts" role="radiogroup" aria-label="طريقة تقسيم الدفع">
        <label><input type="radio" name="pbSplit" value="now" ${PAYSTATE.split === "now" ? "checked" : ""}><span><b>ادفع الجاهز دلوقتي</b><small>${fmt(T.fixedNet)} الآن، والباقي بعد ما نأكد السعر</small></span></label>
        <label><input type="radio" name="pbSplit" value="later" ${PAYSTATE.split === "later" ? "checked" : ""}><span><b>ادفع كله مرة واحدة</b><small>بعد ما نأكد معاك السعر النهائي</small></span></label>
      </div>`;
  const due = dueNow(T);
  return `${head}
    <div class="pb-methods"><span class="pb-lbl">هتدفع إزاي؟</span>
      <div class="pb-m" role="radiogroup" aria-label="طريقة الدفع">${METHODS.map(([k, n]) => `<label class="m-${k}"><input type="radio" name="pbMethod" value="${k}" ${PAYSTATE.method === k ? "checked" : ""}><span>${k === "instapay" ? "⚡ " : k === "vf" ? "📱 " : "💵 "}${n}${k === "vf" ? `<small class="pb-sub">أي محفظة: فودافون، أورانج، اتصالات، WE</small>` : ""}</span></label>`).join("")}</div>
    </div>
    ${due > 0 ? `<div class="pb-due"><span>المطلوب دفعه الآن</span><b>${fmt(due)}</b></div>` : ""}`;
}
function renderCart() {
  if (!$("#items")) return;
  const T = totals();
  /* «ما تنساش»: مستلزمات بتتقترح لما في السلة دهان (المنتجات اللي اتعلّمت في اللوحة) */
  { const SG = (Array.isArray(S.suggest) ? S.suggest : []).map(byId).filter(p => p && hasPrice(p)), inCart = new Set(T.L.filter(l => l.p).map(l => l.p.id));
    const show = T.L.some(l => l.p && !SG.includes(l.p)) ? SG.filter(p => !inCart.has(p.id)).slice(0, 4) : [];
    let box = $("#cSug"); if (!box && $("#items")) { $("#items").insertAdjacentHTML("afterend", '<div class="csug" id="cSug" hidden></div>'); box = $("#cSug"); box.addEventListener("click", e => { const b = e.target.closest("[data-sug]"); if (b) { addToCart(b.dataset.sug, 1, true); toast("اتضافت ✓") } }) }
    if (box) { box.hidden = !show.length; box.innerHTML = show.length ? `<b>${esc(S.suggestTitle || "ما تنساش مستلزمات الدهان")}</b><div class="csug-l">${show.map(p => { const k = defKey(p), pr = packPrice(p, k || null); return `<div class="csug-i">${SRC(p) ? `<img src="${esc(SRC(p))}" alt="">` : `<i style="background:${esc(p.col || "#ccc")}"></i>`}<span>${esc(p.ar)}<small>${pr != null ? fmt(pr) + (k ? " / " + unitLabel(p, k) : "") : "السعر عند الطلب"}</small></span><button type="button" data-sug="${esc(p.id + "|" + k)}">＋ أضف</button></div>` }).join("")}</div>` : "" } }
  $("#items").innerHTML = T.L.length ? T.L.map(l => {
    const th = l.sample ? `<i class="th" style="background:${l.hex}"></i>` : SRC(l.p) ? `<img class="th" src="${esc(SRC(l.p))}" alt="">` : `<i class="th" style="background:${l.p.col}"></i>`;
    const title = l.sample ? `عيّنة لون ${esc(l.code)} ${esc(l.name)}` : esc(l.p.ar);
    const sub = l.sample ? "عيّنة لون" : l.size ? `عبوة ${unitLabel(l.p, l.size)}` : `بال${uBy(l.p.u)}`;
    const isF = !!(l.p && l.size && fxPk(l.p, l.size)), isC = l.p && l.size && (String(l.size).endsWith(CSUF) || isF), col = isC && l.cc ? colByCode(l.cc) : null;
    const cin = isC ? `<div class="ccode"><i style="background:${col ? esc(col.h) : "repeating-linear-gradient(45deg,#eee 0 4px,#fff 4px 8px)"}"></i><input data-cck="${esc(l.k)}" value="${esc(l.cc || "")}" placeholder="اكتب كود اللون (مثلاً 1140)" maxlength="12" autocomplete="off" aria-label="كود اللون"><small>${!l.cc ? (tintable(l.p) ? "اكتب الكود وهيظهر السعر النهائي فوراً" : isF ? "السعر ثابت لأي لون – اكتب الكود بس" : "") : isF ? `✓ ${col ? esc(col.n) + " – " : ""}سعر ثابت` : l.tu != null ? `✓ ${col ? esc(col.n) + " – " : ""}سعر نهائي` : tintable(l.p) ? "اللون ده لسه مش متسعّر أونلاين – هنأكد السعر معاك" : (col ? esc(col.n) : "")}</small></div>` : "";
    const tag = l.p && OOS(l.p) ? '<span class="ltag oos">⛔ خلصان حالياً – شيله من السلة</span>' : l.tu != null || (isF && l.cc && l.fixed) ?`<span class="ltag fixed">🎨 لون ${esc(l.cc)} – سعر ثابت</span>` : l.sample && l.byC ? `<span class="ltag tint">🎨 السعر حسب اللون – بنأكده معاك</span>` : l.sample && l.sum == null ? `<span class="ltag fixed">🎁 عيّنة مجانية</span>` : l.fixed ? `<span class="ltag fixed">سعر ثابت</span>` : `<span class="ltag tint">${l.p && tinted(l.p, l.size) ? "🎨 يتلوّن – السعر بعد التأكيد" : l.sum == null ? "السعر بعد التأكيد" : "الدفع بعد التأكيد"}</span>`;
    return `<div class="ci">${th}<div class="t"><b>${title}</b><small>${sub} · ${l.sum == null ? (l.sample ? (l.byC ? sampleTxt() : "مجاناً") : "السعر عند التأكيد") : fmt(l.sum)}</small>${tag}</div>
      <div class="qty"><button data-k="${esc(l.k)}" data-d="1" aria-label="زيادة">+</button><span>${num(l.n)}</span><button data-k="${esc(l.k)}" data-d="-1" aria-label="نقص">−</button></div>${cin}</div>`;
  }).join("") : `<p style="color:var(--muted);text-align:center;padding:40px 0">السلة فارغة</p>`;
  { const oc = $("#oColor"), need = T.L.some(l => l.p && l.size && (String(l.size).endsWith(CSUF) || fxPk(l.p, l.size)) && !l.cc); if (oc) { oc.classList.toggle("need", need); oc.placeholder = need ? "🎨 اكتب كود اللون (مثلاً 1024 أو اسمه) – مهم" : oc.dataset.ph || oc.placeholder; if (!oc.dataset.ph && !need) oc.dataset.ph = oc.placeholder } }
  $("#subtotal").textContent = fmt(T.sub);
  { const D0 = DISC(), low = D0 && D0.min && T.sub < D0.min, DD = low ? REFD : D0; $("#discRow").hidden = !DD && !low; if (DD) { $("#discLabel").textContent = `${DD.label} (${num(DD.percent)}٪)`; $("#discVal").textContent = "− " + fmt(T.d) } else if (low) { $("#discLabel").textContent = `${D0.label}: بيتطبق على الطلبات فوق ${fmt(D0.min)}`; $("#discVal").textContent = "" } }
  refCheck();
  const F = dlvFee(T), FEE = F && F.fee != null ? F.fee : 0;
  { const tl = $("#total") && $("#total").previousElementSibling; if (tl) tl.textContent = T.unknown ? "الإجمالي التقريبي" : F && F.fee != null ? "الإجمالي شامل التوصيل" : "الإجمالي (من غير التوصيل)" }
  if (!$("#dlvRow") && $("#total")) $("#total").parentElement.insertAdjacentHTML("afterend", `<div class="sub dlv" id="dlvRow"><span>🚚 التوصيل</span><span></span></div>`);
  { const r = $("#dlvRow"); if (r) r.lastElementChild.innerHTML = !F ? esc(S.deliveryNote || "حسب المنطقة – هنأكده معاك")
      : F.pick ? "استلام من المحل – مجاناً" : F.fee != null ? (F.fee ? fmt(F.fee) : "مجاناً 🎉") + (F.left > 0 ? `<small style="display:block;font-size:12px;color:#0a7a3e">ضيف ${fmt(F.left)} والتوصيل يبقى مجاناً</small>` : "")
      : F.other ? "هنأكده معاك" : "اختار منطقتك تحت ⬇" }
  /* اختيار منطقة التوصيل (بيظهر لو فيه مناطق متسجّلة في اللوحة) */
  { const D0 = DLV(), ad = $("#oAddr"), ad0 = ad && ad.closest(".field");
    if (D0 && ad0 && !$("#oZone")) {
      ad0.insertAdjacentHTML("beforebegin", `<div class="field full" id="zoneF"><label>منطقة التوصيل <b class="req">*</b></label><select id="oZone"><option value="">اختار منطقتك…</option>${D0.zones.filter(z => z && z.n && +z.p >= 0 && z.p !== "" && z.p != null).map(z => `<option value="${esc(z.n)}">${esc(z.n)} – ${+z.p ? fmt(+z.p) : "مجاناً"}</option>`).join("")}${D0.pickup ? `<option value="__p">استلام من المحل – مجاناً</option>` : ""}<option value="__o">منطقة تانية – هنأكد التوصيل معاك</option></select></div>`);
      const sel = $("#oZone"); if ([...sel.options].some(o => o.value === ZONE)) sel.value = ZONE; else ZONE = "";
      sel.addEventListener("change", () => { ZONE = sel.value; store.set("everest-zone", ZONE); sel.style.borderColor = ""; renderCart() });
    } }
  /* ميعاد التوصيل المفضّل (اختياري) */
  { const C = SLOTS(), ad = $("#oAddr"), ad0 = ad && ad.closest(".field"), D = slotDays();
    if (C && ad0 && !MT && !$("#slotF")) {
      ad0.insertAdjacentHTML("afterend", `<div class="field full slot-f" id="slotF"><label id="slotL">ميعاد التوصيل المفضّل <small class="muted">(اختياري)</small></label><div class="slot-2"><select id="oDay" aria-labelledby="slotL"><option value="">أقرب ميعاد متاح</option>${D.map(d => `<option value="${d}">${esc(dayLbl(d))}</option>`).join("")}</select><select id="oPer" aria-label="الفترة"><option value="">أي وقت</option>${C.periods.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join("")}</select></div><small class="muted slot-n">هنأكد الميعاد معاك على واتساب.</small></div>`);
      const dS = $("#oDay"), pS = $("#oPer");
      if (D.includes(SLOT.d)) dS.value = SLOT.d; else SLOT.d = "";
      if (C.periods.includes(SLOT.p)) pS.value = SLOT.p; else SLOT.p = "";
      pS.disabled = !SLOT.d;
      const upd = () => { SLOT = {d: dS.value, p: dS.value ? pS.value : ""}; if (!dS.value) pS.value = ""; pS.disabled = !dS.value; store.set("everest-slot", SLOT) };
      dS.addEventListener("change", upd); pS.addEventListener("change", upd);
    }
    const sl = $("#slotL"); if (sl && sl.firstChild) sl.firstChild.nodeValue = ZONE === "__p" ? "ميعاد الاستلام المفضّل " : "ميعاد التوصيل المفضّل ";
    const sf = $("#slotF"); if (sf) sf.hidden = !T.L.length; }
  $("#total").textContent = fmt(T.tot + FEE); $("#cartCount").textContent = num(T.cnt); $("#cartCount").hidden = !T.cnt; { const fc = $("#fcart"); if (fc) { fc.hidden = !T.cnt; fc.querySelector("b").textContent = num(T.cnt) } } $("#totNote").style.display = T.unknown ? "block" : "none";
  const pb = $("#payBox"); if (pb) pb.innerHTML = payBoxHTML(T);
  const due = dueNow(T), btn = $("#checkout");
  if (btn) btn.textContent = MT ? "📲 ابعت طلبك على واتساب" : !T.L.length ? "إرسال الطلب" : due > 0 ? `تأكيد الطلب والدفع (${fmt(due)})` : "تأكيد الطلب";
  const hint = $("#checkoutHint"); if (hint) hint.textContent = !T.L.length ? "" : due > 0 ? `بعد التأكيد هتظهرلك بيانات ${METHOD_NAME[PAYSTATE.method] || "الدفع"} ورقم طلبك.` : PAYSTATE.method === "cod" && T.mode === "instant" ? "هتدفع كاش وقت الاستلام." : "هنتواصل معاك على واتساب نأكد السعر النهائي والتوصيل.";
}
const copyTxt = async (t, b) => { try { await navigator.clipboard.writeText(t); if (b) { const o = b.textContent; b.textContent = "✓ اتنسخ"; setTimeout(() => b.textContent = o, 1500) } } catch (e) { prompt("انسخ:", t) } };
function orderNo() { const d = new Date(), p = n => String(n).padStart(2, "0"); return `EV-${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}` }
/* شاشة "تم استلام طلبك" + بيانات الدفع */
function showSuccess(o) {
  const online = o.due > 0, m = o.method;
  const payCard = !online ? "" : `
    <div class="os-pay">
      <div class="os-amount"><span>⏳ المطلوب تحويله</span><b>${fmt(o.due)}</b><button class="cp" data-copy="${o.due}">نسخ المبلغ</button></div>
      ${m === "instapay" ? `
        ${PAY.instapayId ? `<div class="os-row"><span>عنوان إنستاباي</span><b dir="ltr">${esc(PAY.instapayId)}</b><button class="cp" data-copy="${esc(PAY.instapayId)}">نسخ</button></div>` : ""}
        ${okUrl(PAY.instapayUrl) ? `<a class="btn os-go ip" href="${esc(PAY.instapayUrl)}" target="_blank" rel="noopener">⚡ ادفع بإنستاباي</a>` : ""}`
      : `
        ${PAY.vfNumber ? `<div class="os-row"><span>رقم المحفظة</span><b dir="ltr">${esc(PAY.vfNumber)}</b><button class="cp" data-copy="${esc(PAY.vfNumber)}">نسخ</button></div>
        <p class="os-wallet">📱 افتح <b>أي محفظة</b> عندك (فودافون كاش، أورانج كاش، اتصالات كاش، WE Pay) أو أبلكيشن البنك أو إنستاباي، واختار <b>«تحويل لمحفظة»</b> وحوّل على الرقم ده.</p>` : ""}
        ${okUrl(PAY.vfUrl) ? `<a class="${PAY.vfNumber ? "os-alt" : "btn os-go vf"}" href="${esc(PAY.vfUrl)}" target="_blank" rel="noopener">${PAY.vfNumber ? "عندك فودافون كاش؟ ادفع بالرابط المباشر ↗" : "📱 ادفع بالمحفظة"}</a>` : ""}`}
      <ol class="os-steps">
        <li>حوّل <b>${fmt(o.due)}</b> بالظبط.</li>
        <li>اكتب رقم الطلب <b dir="ltr">${o.no}</b> في ملاحظة التحويل لو متاح.</li>
        <li>ابعتلنا صورة التحويل على واتساب وطلبك يتجهز.</li>
      </ol>
      <a class="btn os-send" href="${wa(`طلب رقم ${o.no}\nتم التحويل بمبلغ ${fmt(o.due)} عن طريق ${METHOD_NAME[m]}.\n(مرفق صورة التحويل)`)}" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg> بعد التحويل: ابعت صورة الإيصال</a>
      ${o.mode === "mixed" ? `<p class="os-note">🎨 باقي طلبك (المنتجات اللي بتتلوّن) هنأكد سعرها معاك على واتساب ونبعتلك المبلغ المتبقي.</p>` : ""}
    </div>`;
  const later = online ? "" : `<p class="os-msg">${m === "cod" && o.mode === "instant" ? "💵 هتدفع <b>كاش وقت الاستلام</b>. هنتواصل معاك على واتساب نأكد ميعاد التوصيل." : `${PAY.instant === false ? "🔄" : "🎨"} هنتواصل معاك على واتساب نأكد <b>السعر النهائي${PAY.instant === false ? "" : " واللون"}</b>، وبعدها ${m === "cod" ? "تدفع كاش وقت الاستلام" : `نبعتلك المبلغ وتدفع بـ${METHOD_NAME[m]}`}.`}</p>
    <a class="btn os-send" href="${wa(o.msg)}" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg> ابعت تفاصيل الطلب على واتساب</a>`;
  const box = document.createElement("div"); box.className = "osuccess"; box.id = "oSuccess";
  box.innerHTML = `<div class="os-in">
    ${online ? `<div class="os-status wait"><span class="os-ic">⏳</span><div><b>طلبك اتسجّل – في انتظار الدفع</b><small>طلبك محجوز باسمك. حوّل المبلغ وابعتلنا صورة التحويل عشان نبدأ التجهيز.</small></div></div>`
      : `<div class="os-status info"><span class="os-ic">📝</span><div><b>طلبك اتسجّل – في انتظار تأكيد السعر</b><small>هنتواصل معاك على واتساب قريب نأكد السعر النهائي وبعدها تدفع.</small></div></div>`}
    <ol class="os-track">${(online ? [["done", "اتسجّل"], ["now", "الدفع"], ["", "التجهيز"], ["", "التوصيل"]] : [["done", "اتسجّل"], ["now", "تأكيد السعر"], ["", "الدفع"], ["", "التوصيل"]]).map(([c, t], i) => `<li class="${c}"><i>${c === "done" ? "✓" : i + 1}</i><span>${t}</span></li>`).join("")}</ol>
    <div class="os-no"><span>رقم الطلب</span><b dir="ltr">${o.no}</b><button class="cp" data-copy="${o.no}">نسخ</button></div>
    ${payCard}${later}
    ${online ? `<a class="os-link" href="${wa(o.msg)}" target="_blank" rel="noopener">ابعت تفاصيل الطلب كاملة على واتساب</a>` : ""}
    <a class="os-link" href="#track">📦 تابع حالة طلبك في أي وقت</a>
      <a class="os-link" href="#myorders">📒 طلباتي وألواني (اتحفظ على جهازك)</a>
    <button class="os-close" type="button">متابعة التسوق</button>
  </div>`;
  $("#drawer").appendChild(box);
  box.addEventListener("click", e => { const c = e.target.closest("[data-copy]"); if (c) copyTxt(c.dataset.copy, c); if (e.target.closest(".os-close")) box.remove() });
}
if ($("#items")) {
  $("#items").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) addToCart(b.dataset.k, +b.dataset.d, true) });
  /* صندوق الدفع قبل زرار الطلب (بيتضاف لكل الصفحات من هنا) */
  $("#checkout").insertAdjacentHTML("beforebegin", `<div class="paybox" id="payBox"></div>`);
  $("#checkout").parentElement.insertAdjacentHTML("beforeend", `<small class="apolicy">بتأكيد الطلب أنت موافق على <a href="${BASE}policies.html#terms" target="_blank">الشروط</a> و<a href="${BASE}policies.html#returns" target="_blank">سياسة الاسترجاع</a>.</small>`);
  const hintEl = $("#checkout").nextElementSibling; if (hintEl && hintEl.tagName === "SMALL") hintEl.id = "checkoutHint";
  $("#checkout").classList.remove("btn-wa"); $("#checkout").classList.add("btn-primary", "btn-pay");
  $("#payBox").addEventListener("change", e => {
    if (e.target.name === "pbMethod") PAYSTATE.method = e.target.value;
    if (e.target.name === "pbSplit") PAYSTATE.split = e.target.value;
    store.set("everest-pay", {method: PAYSTATE.method, split: PAYSTATE.split}); renderCart();
  });
  const openC = () => { if (PLOCK()) { toast("سجّل الأول علشان تشوف الأسعار وتطلب 🙂"); return window.everestLogin && window.everestLogin() } $("#drawer").classList.add("on"); $("#overlay").classList.add("on"); { const t = $("#toast"); if (t) t.classList.remove("on") } };
  const closeC = () => { $("#drawer").classList.remove("on"); $("#overlay").classList.remove("on"); const s = $("#oSuccess"); if (s) s.remove() };
  window.everestOpenCart = openC;
  /* سلة عايمة على الموبايل: بتظهر أول ما يبقى فيه منتجات */
  if (!$("#fcart")) { document.body.insertAdjacentHTML("beforeend", `<button type="button" class="fcart" id="fcart" hidden aria-label="افتح السلة"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6h15l-1.5 9h-12L6 6Zm0 0L5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg><b>0</b></button>`); $("#fcart").onclick = openC; try { const T0 = totals(); $("#fcart").hidden = !T0.cnt; $("#fcart b").textContent = num(T0.cnt) } catch (e) {} }
  $("#openCart").onclick = openC; $("#closeCart").onclick = closeC; $("#overlay").onclick = closeC;
  if (location.hash === "#cart") openC();
  $("#codeIn").placeholder = "كود خصم";
  if (disc) $("#codeIn").value = disc.code;
  $("#codeBtn").onclick = async () => {
    const v = $("#codeIn").value.trim().toUpperCase();
    if (!v) { disc = null; save(); renderCart(); return }
    /* الأكواد مش بتوصل للمتصفح: قاعدة البيانات بتتأكد من الكود الواحد */
    let c = null;
    if (SB && !preview) { try { c = await SB.rpc("check_discount", {p_code: v}) } catch (e) { return toast("تعذّر التأكد من الكود، حاول تاني") } if (c && c.limited) return toast("محاولات كتير، جرّب بعد 10 دقايق") }
    else c = (DATA.discountCodes || []).find(x => x.active && x.code.toUpperCase() === v);
    if (!c && SB && !preview) {
      const ph = phoneDigits((($("#oPhone") || {}).value) || ((window.everestMe && everestMe()) || {}).phone || "");
      let k = null; try { k = await SB.rpc("check_campaign", {p_code: v, p_phone: ph.length >= 10 ? ph : null}) } catch (e) { return toast("تعذّر التأكد من الكود، حاول تاني") }
      if (k && k.limited) return toast("محاولات كتير، جرّب بعد 10 دقايق");
      if (k && k.err) { disc = null; save(); renderCart(); return toast({inactive: "الكود ده موقوف حالياً", expired: "الكود ده انتهت صلاحيته", used: "الكود ده اتستخدم العدد المسموح بيه", first: "الكود ده لأول طلب بس", phone: "إنت استخدمت الكود ده قبل كده", type: `الكود ده مخصص لـ«${k.type || ""}» بس – اتأكد إنك مسجّل بنفس الرقم`}[k.err] || "الكود غير صالح") }
      if (k && k.code) c = {code: k.code, percent: +k.percent, label: k.label || "خصم خاص", min: k.min != null ? +k.min : null};
    }
    if (!c) { disc = null; save(); renderCart(); return toast("الكود غير صحيح أو غير مفعّل") }
    disc = {code: c.code, percent: c.percent, label: c.label, min: c.min || null}; save(); renderCart(); toast(disc.min ? `تم تطبيق الخصم ✓ (على الطلبات فوق ${fmt(disc.min)})` : "تم تطبيق الخصم ✓");
  };
  /* كود الترحيب بيتطبق على السلة تلقائي بعد التسجيل */
  window.everestApplyCode = code => { $("#codeIn").value = code; $("#codeBtn").click() };
  let sending = false;
  $("#checkout").onclick = async () => {
    if (sending) return;
    const T = totals(); if (!T.L.length) return toast("السلة فارغة");
    { const o = T.L.find(l => l.p && OOS(l.p)); if (o) return toast(`${EN && o.p.en ? o.p.en : o.p.ar} خلصان حالياً – شيله من السلة الأول`) }
    const name = $("#oName").value.trim(), phone = $("#oPhone").value.trim(), addr = $("#oAddr").value.trim();
    if (!name || !phone) return toast("من فضلك اكتب الاسم ورقم الهاتف");
    if (!okName(name)) { $("#oName").focus(); return toast("من فضلك اكتب اسمك الحقيقي بالحروف") }
    const ph = phone.replace(/[\s()-]/g, "").replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
    if (/(\d)\1{7}/.test(ph) || !(/^(\+?20)?0?1[0125]\d{8}$/.test(ph) || /^\+(?!20)\d{9,15}$/.test(ph))) { $("#oPhone").focus(); return toast("من فضلك اكتب رقم موبايل صحيح (مثال: 01012345678)") }
    const F = dlvFee(T), FEE = F && F.fee != null ? F.fee : 0;
    if (addr && !AREAS.includes(addr) && !okAddr(addr)) { $("#oAddr").focus(); return toast("العنوان مش واضح: اكتبه صح، أو سيب الخانة فاضية") }
    if (F && F.none && !MT) { const z = $("#oZone"); if (z) { z.style.borderColor = "#b5179e"; z.focus() } return toast("من فضلك اختار منطقة التوصيل") }
    const where = F && F.pick ? "" : locTxt();
    const dlvTxt = [!F ? "" : F.pick ? "الاستلام: من المحل" : F.other ? "التوصيل: منطقة تانية – هيتأكد" : `التوصيل (${ZONE}): ${FEE ? fmt(FEE) : "مجاناً"}`, where].filter(Boolean).join("\n");
    const no = orderNo(), method = PAYSTATE.method, due = dueNow(T);
    const sTxt = slotTxt();
    /* السعر بيتحفظ مع الطلب وقت عمله – لو الأسعار اتغيرت بعدين الطلب بيفضل بسعره */
    const lines = T.L.map(l => (l.sample ? `• عيّنة لون ${l.code} ${l.name} × ${l.n}` : `• ${l.p.ar} — ${l.size ? `عبوة ${unitLabel(l.p, l.size)}${l.cc ? " كود " + l.cc : ""} × ${l.n}` : `${l.n} ${l.p.u}`}`) + ` = ${l.sum == null ? "السعر عند التأكيد" : fmt(l.sum)} ${l.fixed ? "[سعر ثابت]" : "[بعد التأكيد]"}`);
    const color = $("#oColor").value.trim();
    const payTxt = [`طريقة الدفع: ${METHOD_NAME[method] || "-"}`, `نوع الطلب: ${MODE_TXT[T.mode]}`, due > 0 ? `المطلوب الآن: ${fmt(due)}` : (T.mode === "mixed" && method !== "cod" ? "الدفع: كله بعد التأكيد" : "")].filter(Boolean).join("\n");
    if (MT) {
      const m2 = `أهلاً، عايز أطلب من متجر إفرست 🛒\n\n${lines.join("\n")}\n\nالمجموع التقريبي: ${fmt(T.sub)}${color ? `\nكود اللون: ${color}` : ""}\n\nالاسم: ${name}\nالهاتف: ${phone}\nالعنوان: ${addr || "-"}${where ? "\n" + where : ""}`;
      window.open(wa(m2), "_blank"); const h = $("#checkoutHint"); if (h) h.textContent = "⏳ الطلب أونلاين متوقف مؤقتاً – كمّل طلبك على واتساب وهنرد عليك."; return;
    }
    const msg = `طلب جديد من متجر إفرست 🛒\nرقم الطلب: ${no}\n\n${lines.join("\n")}\n\nالمجموع: ${fmt(T.sub)}${DISC() ? `\nخصم ${DISC().label}${DISC().code ? ` (${DISC().code})` : ""}: − ${fmt(T.d)}` : ""}${dlvTxt ? "\n" + dlvTxt : ""}${sTxt ? "\n" + sTxt : ""}\nالإجمالي التقريبي: ${fmt(T.tot + FEE)}${T.unknown ? " + منتجات سعرها عند التأكيد" : ""}${color ? `\nكود اللون: ${color}` : ""}\n${payTxt}\n\nالاسم: ${name}\nالهاتف: ${phone}\nالعنوان: ${addr || "-"}`;
    track("begin_checkout", {currency: "EGP", value: T.tot + FEE, coupon: disc ? disc.code : undefined, payment_type: method, items: gaItems(T.L)});
    sending = true; $("#checkout").disabled = true; $("#checkout").textContent = "جاري إرسال الطلب…";
    const saved = await logEvent("order", {name, phone, area: [F && F.fee != null && !F.pick ? ZONE : "", addr].filter(Boolean).join(" – "), total: T.tot + FEE,
      details: `رقم الطلب: ${no}\n${lines.join("\n")}` + (dlvTxt ? "\n" + dlvTxt : "") + (sTxt ? "\n" + sTxt : "") + (window.everestRef && everestRef() ? `\nرقم الداعم: ${everestRef()}` : "") + (DISC() ? `\n${DISC().code ? "كود خصم: " + DISC().code : DISC().label} (${DISC().percent}٪)` : "") + (color ? `\nكود اللون: ${color}` : "") + `\n${payTxt}`,
      pay: {zone: F && !F.none ? ZONE : null, ref: (window.everestRef && everestRef()) || null, items: T.L.map(l => { const i = l.k.indexOf("|"); return Object.assign({id: l.k.slice(0, i), k: l.sample ? l.code : l.size || "", n: l.n}, l.cc ? {c: l.cc} : {}) }), code: disc ? disc.code : null, no, mode: T.mode, method, split: T.mode === "mixed" ? PAYSTATE.split : null, due_now: due, fixed: T.fixedNet, pending_items: T.pendN, status: "لم يدفع", paid: 0, final: T.unknown || T.mode !== "instant" || (F && F.fee == null) ? null : T.tot + FEE}});
    sending = false; $("#checkout").disabled = false;
    /* لو الطلب ما اتسجلش: مانقولش "تم الاستلام" ومانطلبش فلوس، والسلة بتفضل زي ما هي */
    if (!saved) { renderCart(); toast("الطلب ما اتسجلش – ابعته لينا على واتساب"); const h = $("#checkoutHint"); if (h) h.innerHTML = `⚠ الطلب ما اتسجلش. <a class="os-link" href="${wa(msg)}" target="_blank" rel="noopener">ابعته على واتساب</a> واستنى ردنا قبل أي تحويل.`; return }
    store.set("everest-last-order", {no, phone});
    /* سجل «طلباتي وألواني» على جهاز العميل */
    try { const H = store.get("everest-my-orders", []) || []; H.unshift({no, phone, at: Date.now(), total: T.tot + FEE, unknown: !!T.unknown, color,
      items: T.L.map(l => l.sample ? {k: "sample|" + l.code, t: "عيّنة لون", c: l.code, n: l.n} : {k: l.k, t: l.p.ar, pk: l.size ? unitLabel(l.p, l.size) : "", c: l.cc || "", n: l.n})});
      store.set("everest-my-orders", H.slice(0, 30)) } catch (e) {}
    /* الطلب اتسجّل: «شراء» لجوجل وفيسبوك (عشان الإعلانات تتعلم مين بيشتري) */
    track("purchase", {transaction_id: no, currency: "EGP", value: T.tot + FEE, shipping: FEE, coupon: disc ? disc.code : undefined, items: gaItems(T.L)});
    showSuccess({no, due, method, mode: T.mode, msg}); setTimeout(() => window.everestConfetti && everestConfetti(), 250);
    SLOT = {d: "", p: ""}; store.set("everest-slot", SLOT); { const x = $("#slotF"); if (x) x.remove() }
    cart = {}; disc = null; REFD = null; refKey = ""; $("#codeIn").value = ""; save(); renderCart();
  };
  renderCart();
}

/* ---------- المتجر ---------- */
const CATS = [
  {id: "all", name: "كل المنتجات", img: null},
  {id: "interior", name: "داخلية", img: 209770}, {id: "deco", name: "تأثيرات ديكورية", img: 202622},
  {id: "exterior", name: "خارجية", img: 220575}, {id: "prep", name: "تأسيس ومعاجين", img: 199487},
  {id: "wood", name: "دهانات أخشاب", img: null},
  {id: "industrial", name: "صناعية ومعادن", img: null}
];
if (Array.isArray(S.cats) && S.cats.length) {
  const DEF = Object.fromEntries(CATS.map(c => [c.id, c]));
  CATS.splice(1, CATS.length - 1, ...S.cats.filter(c => c && c.id && c.id !== "all" && !c.hide).map(c => ({id: String(c.id), name: String(c.name || (DEF[c.id] || {}).name || c.id), img: /^https?:\/\//.test(c.image || "") ? null : (DEF[c.id] || {}).img || null, image: /^https?:\/\//.test(c.image || "") ? c.image : null})));
}
const catLabel = id => (CATS.find(c => c.id === id) || {}).name || id;
/* لينكات الأقسام في القايمة الزرقا */
{
  const nav = document.querySelector("header nav .nav-more"), L = (Array.isArray(S.cats) ? S.cats : []).filter(c => c && c.nav && !c.hide);
  if (nav && L.length) nav.insertAdjacentHTML("beforebegin", L.map(c => `<a href="${document.querySelector("#shop") ? "" : BASE}?cat=${encodeURIComponent(c.id)}#shop" data-goto-cat="${esc(c.id)}">${esc(c.name || c.id)}</a>`).join(""));
}
const colorOn = {};
const keyOf = p => sel[p.id] == null ? "" : sel[p.id] + (colorOn[p.id] && canTint(p) ? CSUF : "");
const sel = {}; P.forEach(p => { const L = PK(p), W = L.filter(isWhite); const d = (W.length ? W : L).slice().sort((a, b) => b.s - a.s)[0]; sel[p.id] = d ? pkKey(d) : null });
function cardPrice(p) {
  if (PLOCK()) return `<div class="price"><button type="button" class="plock" data-plock>${plockTxt()}</button></div>`;
  if (colorOn[p.id] && tintable(p)) return `<div class="price"><span class="ask">السعر حسب اللون</span> <small>/ ${unitLabel(p, keyOf(p))}</small><small class="paytag fixed">🎨 اكتب كود اللون في السلة وشوف السعر النهائي فوراً</small></div>`;
  if (colorOn[p.id] && canTint(p)) return `<div class="price"><span class="ask">السعر بعد التأكيد</span> <small>/ ${unitLabel(p, keyOf(p))}</small><small class="paytag tint">🎨 بيتلوّن في الماكينة – نأكد السعر معاك قبل الدفع</small></div>`;
  const pr = packPrice(p, sel[p.id]);
  if (pr == null) return `<div class="price"><span class="ask">السعر عند الطلب</span></div>`;
  return `<div class="price"><b>${num(Math.round(pr))}</b> <small>ج.م / ${unitLabel(p, sel[p.id])}</small>${payTag(p, sel[p.id])}</div>`;
}
function sizesHTML(p) {
  const L = PK(p);
  return L.length ? `<small>العبوة:</small>` + L.map(k => `<button data-pack="${esc(pkKey(k))}" class="${sel[p.id] === pkKey(k) ? "on" : ""}">${pkLabel(k)}</button>`).join("")
    : `<small>يُباع بال${esc(uBy(p.u))} — اسأل عن العبوات المتاحة</small>`;
}
const colorHTML = p => canTint(p) ? `<div class="tintsw" role="group" aria-label="اللون"><button type="button" data-color="0" class="${colorOn[p.id] ? "" : "on"}">⚪ أبيض</button><button type="button" data-color="1" class="${colorOn[p.id] ? "on" : ""}">🎨 لون</button></div>` : "";
/* لو اختار «لون» وهو على عبوة مش بيضا، بنرجعه لأكبر عبوة بيضا */
function pickColor(p, on) {
  colorOn[p.id] = on;
  const k = findPk(p, sel[p.id]);
  if (on && !(k && isWhite(k))) { const W = PK(p).filter(x => isWhite(x) && x.p != null).sort((a, b) => b.s - a.s)[0]; if (W) sel[p.id] = pkKey(W) }
}
function pickPack(p, key) { sel[p.id] = key; const k = findPk(p, key); if (!(k && isWhite(k))) colorOn[p.id] = false }
function addSel(p) {
  const key = keyOf(p);
  if (key.endsWith(CSUF)) { addToCart(p.id + "|" + key, 1, true); if (window.everestOpenCart) { everestOpenCart(); focusCode() } else toast("تمت الإضافة ✓ – اكتب كود اللون في السلة") }
  else addToCart(p.id + "|" + key, 1);
}
/* ---------- بحث أذكى + التشطيب + تكلفة المتر ----------
   البحث بيتجاهل الهمزات والتاء المربوطة وبيفهم المرادفات (مط = مطفي = matt …) */
const normAr = s => String(s || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
const SYN = [["مط", "مطفي", "matt"], ["حريري", "سيلك", "silk", "ستان"], ["لامع", "جلوس", "gloss"], ["سيمي", "نصف لامع", "نص لامع", "semi"], ["خارجي", "واجهه", "واجهات", "exterior", "جوتاشيلد"], ["داخلي", "interior", "حوائط"], ["برايمر", "اساس", "تاسيس", "primer"], ["معجون", "putty", "تنعيم"], ["خشب", "اخشاب", "wood", "ورنيش", "صبغه"], ["حديد", "معادن", "صدا", "metal"], ["ارضيات", "ارضيه", "floor"], ["ديكور", "ديكوري", "تاثيرات", "deco"]].map(g => g.map(normAr));
/* درجة التطابق: الاسم أهم من المميزات، والمميزات أهم من الوصف (0 = مش مطابق) */
const hasW = (T, w) => w.length <= 2 ? (" " + T.replace(/[/،,()–-]/g, " ")).includes(" " + w) : T.includes(w);
const wIn = (T, w) => hasW(T, w) || SYN.some(g => g.includes(w) && g.some(x => hasW(T, x)));
function qScore(p, q) {
  const W = normAr(q).split(/\s+/).filter(Boolean); if (!W.length) return 1;
  const N = normAr([p.ar, p.en, p.line, brandOf(p)].join(" ")), Fe = normAr((p.f || []).join(" ") + " " + catLabel(p.cat)), D = normAr(p.d);
  let s = 0; for (const w of W) { const v = wIn(N, w) ? 3 : wIn(Fe, w) ? 2 : wIn(D, w) ? 1 : 0; if (!v) return 0; s += v } return s;
}
const qMatch = (p, q) => qScore(p, q) > 0;
const FINS = [["matt", "مطفي"], ["silk", "حريري"], ["semi", "نصف لامع"], ["gloss", "لامع"], ["tex", "ملمس ديكوري"]];
function finOf(p) {
  const t = normAr([p.ar, p.en, (p.f || []).join(" ")].join(" ")), F = new Set();
  if (/سيمي|semi|نصف لامع/.test(t)) F.add("semi"); else if (/جلوس|gloss|لامع/.test(t)) F.add("gloss");
  if (/مطفي|(^|[\s/])مط($|[\s/])|matt/.test(t)) F.add("matt");
  if (/حريري|سيلك|silk/.test(t)) F.add("silk");
  if (/ملمس|تكس|tex|زخرف|ستوكو|رخامي|شامواه|مخملي|ترافرتين|حجري|روماني|لؤلؤي|معدني/.test(t)) F.add("tex");
  return F;
}
/* أرخص تكلفة لدهان متر مربع طبقة واحدة (من أوفر عبوة بيضا) */
const m2Cost = p => { if (!(+p.cov > 0)) return null; const L = PK(p).filter(k => k.p != null && isWhite(k) && +k.s > 0); return L.length ? Math.min(...L.map(k => k.p / (k.s * p.cov))) : null };
/* ---------- المقارنة (لحد 3 منتجات) ---------- */
const CMP_K = "everest-cmp";
let CMP = (store.get(CMP_K, []) || []).filter(id => byId(id)).slice(0, 3);
const cmpBtn = p => `<button type="button" class="cmp-b ${CMP.includes(p.id) ? "on" : ""}" data-cmp="${esc(p.id)}" aria-pressed="${CMP.includes(p.id)}" title="قارن">⇄<span>قارن</span></button>`;
const cardHTML = p => `
      <article class="card" data-id="${p.id}">${cmpBtn(p)}
        <a class="vis" href="${pageUrl(p)}">${OOS(p) ? '<span class="tag oos">خلصان حالياً</span>' : p.best ? '<span class="tag">الأكثر طلباً</span>' : p.isNew ? '<span class="tag">جديد</span>' : ""}${thumb(p)}</a>
        <div class="body">
          <div class="line">${isJ(p) ? esc(p.line) : esc(brandOf(p)) + (p.line && p.line !== brandOf(p) ? " · " + esc(p.line) : "")}</div>
          <h3><a href="${pageUrl(p)}">${esc(p.ar)}</a></h3><div class="en">${esc(p.en)}</div>
          <div class="feats">${(p.f || []).map(x => `<span>${esc(x)}</span>`).join("")}</div>
          <div class="sizes">${sizesHTML(p)}</div>${colorHTML(p)}
          <div class="links"><a class="spec" href="${pageUrl(p)}">التفاصيل</a>${p.url ? `<a class="spec" href="${J + p.url}" target="_blank" rel="noopener">المواصفات على موقع جوتن ↗</a>` : ""}</div>
          <div class="foot">${cardPrice(p)}${OOS(p) ? '<button class="add oos-b" data-add>🔔 نبّهني لما يتوفر</button>' : `<button class="add" data-add>${!hasPrice(p) ? "أضف لطلب السعر" : "أضف للسلة"}</button>`}</div>
        </div>
      </article>`;
/* نقرات بطاقات المنتجات في أي مكان (الشبكة أو السلايدر) */
document.addEventListener("click", e => {
  const card = e.target.closest(".card[data-id]"); if (!card) return; const p = byId(card.dataset.id); if (!p) return;
  const sb = e.target.closest("[data-pack]");
  const cb = e.target.closest("[data-color]");
  if (sb || cb) {
    if (sb) pickPack(p, sb.dataset.pack); else pickColor(p, cb.dataset.color === "1");
    $$(`.card[data-id="${p.id}"]`).forEach(c => { c.querySelectorAll("[data-pack]").forEach(x => x.classList.toggle("on", x.dataset.pack === sel[p.id])); c.querySelectorAll("[data-color]").forEach(x => x.classList.toggle("on", (x.dataset.color === "1") === !!colorOn[p.id])); c.querySelector(".foot .price").outerHTML = cardPrice(p) });
    return;
  }
  if (e.target.closest("[data-add]")) { if (OOS(p)) notifyMe(p); else addSel(p) }
});
/* ---------- «عايز تدهن إيه؟» – مساعد اختيار بسيط للعميل العادي ---------- */
if ($("#guide")) {
  const t = (ar, en) => EN ? en : ar, box = $("#gdFlow"), doors = $("#gdDoors");
  const Q = (ar, en, key, opts) => ({q: t(ar, en), key, opts});
  const O = (v, ar, en, sub, subEn) => ({v, l: t(ar, en), s: sub ? t(sub, subEn) : ""});
  const size = [O(30, "أوضة صغيرة", "Small room", "حوالي ٣×٣ متر", "about 3×3 m"), O(40, "أوضة متوسطة", "Medium room", "حوالي ٤×٤ متر", "about 4×4 m"), O(52, "صالة كبيرة", "Large living room", "حوالي ٤×٦ متر", "about 4×6 m"), O(280, "شقة كاملة", "Whole flat", "حوالي ١٠٠ متر", "about 100 m²")];
  const FLOWS = {
    in: [
      Q("هتدهن إيه جوه البيت؟", "What are you painting?", "place", [O("room", "أوضة نوم أو صالة", "Bedroom or living room"), O("kids", "أوضة أطفال", "Kids room", "بتتمسح بسهولة", "easy to wipe"), O("wet", "مطبخ أو حمام", "Kitchen or bathroom", "بخار وبقع", "steam and stains"), O("ceil", "السقف", "Ceiling")]),
      Q("عايز الحيطة شكلها إيه؟", "How should the wall look?", "look", [O("matt", "مطفية", "Matt", "من غير لمعة، وبتداري العيوب", "no shine, hides flaws"), O("silk", "فيها لمعة خفيفة", "Soft sheen", "أسهل في المسح", "easier to clean")]),
      Q("المكان مساحته قد إيه؟", "How big is it?", "area", size)],
    out: [
      Q("عايز الواجهة ملمسها إيه؟", "What texture?", "look", [O("smooth", "ناعمة", "Smooth"), O("tex", "محببة (خشنة)", "Textured", "بتداري الشروخ البسيطة", "hides fine cracks")]),
      Q("مساحة الواجهة أو السور قد إيه؟", "How big is the wall?", "area", [O(50, "صغيرة", "Small", "حوالي ٥٠ م²", "about 50 m²"), O(100, "متوسطة", "Medium", "حوالي ١٠٠ م²", "about 100 m²"), O(200, "كبيرة", "Large", "حوالي ٢٠٠ م²", "about 200 m²")])],
    deco: [
      Q("أنهي شكل عاجبك؟", "Which look do you like?", "look", [O("ld-velvet", "قطيفة", "Velvet", "ملمس مخملي ناعم", "soft velvet touch"), O("ld-pearl", "لؤلؤي", "Pearl", "لمعة هادية", "gentle shimmer"), O("ld-suede", "شامواه", "Suede", "مطفي مصقول", "brushed matt"), O("ld-stucco", "رخام قديم", "Antique marble", "ستوكو", "stucco"), O("ld-romano", "حجر روماني", "Roman stone", "ببريق خفيف", "with sparkle"), O("ld-metallic-sand", "معدني رملي", "Metallic sand", "ملمس رملي لامع", "sandy metallic")]),
      Q("مساحة الحيطة المميزة قد إيه؟", "Feature wall size?", "area", [O(10, "حيطة صغيرة", "Small wall", "حوالي ١٠ م²", "about 10 m²"), O(15, "حيطة متوسطة", "Medium wall", "حوالي ١٥ م²", "about 15 m²"), O(25, "حيطة كبيرة", "Large wall", "حوالي ٢٥ م²", "about 25 m²")])],
    wood: [
      Q("هتدهن إيه؟", "What are you painting?", "what", [O("wi", "خشب جوه البيت", "Indoor wood", "باب، دولاب", "doors, cupboards"), O("wo", "خشب بره", "Outdoor wood", "بيشوف شمس ومطر", "sun and rain"), O("metal", "حديد", "Metal", "باب، شباك، سور", "gates, windows, fences")])]
  };
  /* ترشيحات المحل: [الأفضل، الأوفر] */
  const PICK = {
    "room-matt": ["wonderwall-lux-copy", "durosan-matt"], "room-silk": ["wonderwall-life", "durosan-silk"],
    "kids-matt": ["myhome-rich-matt", "durosan-enamel-matt"], "kids-silk": ["wonderwall-life", "myhome-smooth-silk"],
    "wet-matt": ["fenomastic-enamel-matt", "durosan-enamel-matt"], "wet-silk": ["fenomastic-enamel-semigloss", "durosan-action-semigloss"],
    "ceil-matt": ["julifix-white", "durosan-action-pro"], "ceil-silk": ["julifix-white", "durosan-action-pro"],
    smooth: ["js-eterna", "easycoat-plus-matt"], tex: ["js-tex-medium", "easycoat-medium-tex"],
    wi: ["woodshield-varnish-int", "woodshield-stain-int"], wo: ["woodshield-varnish-ext", "woodshield-stain-ext"], metal: ["fenomastic-enamel-gloss", "durosan-enamel-gloss"]
  };
  if (EN) {
    $("#guide .title").textContent = "What are you painting?";
    const D = {in: ["Inside the house", "Rooms, kitchen, ceiling"], out: ["Facade or fence", "Sun and rain exposure"], deco: ["A feature wall", "Velvet, pearl, marble"], wood: ["Wood or metal", "Doors, windows, gates"]};
    for (const [k, v] of Object.entries(D)) { const d = $(`#guide [data-gd="${k}"]`); d.querySelector("b").textContent = v[0]; d.querySelector("small").textContent = v[1] }
    $("#guide .gd-help").innerHTML = "🤔 Not sure? <b>Ask the assistant</b>";
  }
  let flow = null, step = 0, ans = {};
  /* رسمة صغيرة لكل اختيار علشان العميل يفهم من غير ما يقرا كتير */
  const em = e => `<i class="gd-ic">${e}</i>`, ball = c => `<i class="gd-ic gd-ball ${c}"></i>`, sq = n => `<i class="gd-ic"><i class="gd-sq" style="width:${n}px;height:${n}px"></i></i>`;
  const ART = {room: em("🛏️"), kids: em("🧸"), wet: em("🍳"), ceil: em("💡"), matt: ball("matt"), silk: ball("silk"), smooth: ball("smooth"), tex: ball("tex"),
    "ld-velvet": ball("velvet"), "ld-pearl": ball("pearl"), "ld-suede": ball("suede"), "ld-stucco": ball("stucco"), "ld-romano": ball("romano"), "ld-metallic-sand": ball("sand"),
    wi: em("🚪"), wo: em("🌳"), metal: em("⛓️"), 10: sq(18), 15: sq(26), 25: sq(34), 30: sq(20), 40: sq(26), 52: sq(34), 280: em("🏠"), 50: sq(20), 100: sq(28), 200: sq(36)};
  const show = () => {
    doors.hidden = !!flow; box.hidden = !flow; if (!flow) return;
    const F = FLOWS[flow], back = `<button type="button" class="gd-back" data-gback>→ ${t("رجوع", "Back")}</button>`;
    if (step < F.length) {
      const q = F[step];
      box.innerHTML = `${back}<div class="gd-bar"><i style="width:${(step + 1) / (F.length + 1) * 100}%"></i></div><div class="gd-step">${t("سؤال", "Question")} ${num(step + 1)} ${t("من", "of")} ${num(F.length)}</div><h3>${q.q}</h3><div class="gd-opts">${q.opts.map(o => `<button type="button" data-gv="${o.v}">${ART[o.v] || ""}<b>${o.l}</b>${o.s ? `<small>${o.s}</small>` : ""}</button>`).join("")}</div>`;
      return;
    }
    const ids = flow === "deco" ? [ans.look] : PICK[flow === "in" ? ans.place + "-" + ans.look : flow === "out" ? ans.look : ans.what];
    /* على قاعدة البيانات «مذهل راقي» اسمه wonderwall-lux-copy، وفي النسخة الاحتياطية wonderwall-lux */
    const items = ids.map(id => byId(id) || byId(id.replace(/-copy$/, ""))).filter(p => p && p.active !== false), area = +ans.area || 0, coats = 2;
    const need = p => {
      if (!area || !(p.cov > 0)) return "";
      const q = Math.ceil(area * coats / p.cov * 1.05), plan = packPlan(p, q); if (!plan) return "";
      const cost = PLOCK() ? null : planCost(plan);
      return `<div class="gd-need">${t("تحتاج حوالي", "You need about")}: <b>${planTxt(plan)}</b>${cost != null ? ` · <b>${fmt(cost)}</b>` : ""}</div>`;
    };
    const picked = F.map(q => (q.opts.find(o => String(o.v) === String(ans[q.key])) || {}).l).filter(Boolean);
    box.innerHTML = `${back}<div class="gd-bar"><i style="width:100%"></i></div><div class="gd-picked">${picked.map(x => `<span>${x}</span>`).join("")}</div><h3>${items.length > 1 ? t("ده اللي ينفعك", "What suits you") : t("ده اختيارك", "Your choice")}</h3>
      <div class="gd-res">${items.map((p, i) => `<div class="gd-item">${items.length > 1 && flow !== "wood" ? `<span class="gd-tag">${i ? t("الأوفر", "Budget") : t("الأفضل", "Best")}</span>` : ""}${cardHTML(p)}${need(p)}</div>`).join("")}</div>
      <p class="gd-note">${ans.what === "metal" ? t("الحديد محتاج وش برايمر (ألكيد) قبل الإنامل. ", "Metal needs a coat of alkyd primer before the enamel. ") : ""}${area ? t("الكمية تقريبية على وشين، وممكن تزيد حسب حالة الحيطة والتأسيس. ", "Rough amount for two coats; it can change with the wall condition and primer. ") : ""}<a href="${wa(t("محتاج مساعدة أختار الدهان المناسب", "I need help choosing paint"))}" target="_blank" rel="noopener">${t("مش متأكد؟ كلّمنا واتساب", "Not sure? WhatsApp us")}</a></p>
      ${flow !== "wood" ? `<a class="gd-next" href="${BASE}studio.html">🎨 ${t("جرّب اللون على صورة أوضتك", "Try the colour on your own photo")}</a>` : ""}
      <button type="button" class="gd-again" data-gagain>${t("ابدأ من الأول", "Start again")}</button>`;
  };
  $("#guide").addEventListener("click", e => {
    const d = e.target.closest("[data-gd]"), v = e.target.closest("[data-gv]");
    if (d) { flow = d.dataset.gd; step = 0; ans = {} }
    else if (v) { ans[FLOWS[flow][step].key] = v.dataset.gv; step++ }
    else if (e.target.closest("[data-gback]")) { if (step) step--; else flow = null }
    else if (e.target.closest("[data-gagain]")) { flow = null }
    else return;
    show(); $("#guide").scrollIntoView({behavior: "smooth", block: "start"});
  });
}

if ($("#bestSlider")) {
  const best = [...P.filter(p => p.best), ...P.filter(p => !p.best && SRC(p))].slice(0, 8);
  const sl = $("#bestSlider"); sl.innerHTML = best.map(cardHTML).join("");
  const step = () => sl.firstElementChild.getBoundingClientRect().width + 24;
  const upd = () => { const max = sl.scrollWidth - sl.clientWidth - 2, x = Math.abs(sl.scrollLeft); $("#slPrev").disabled = x <= 2; $("#slNext").disabled = x >= max };
  $("#slNext").onclick = () => sl.scrollBy({left: -step()}); $("#slPrev").onclick = () => sl.scrollBy({left: step()});
  sl.addEventListener("scroll", upd, {passive: true}); upd();
}
if ($("#grid")) {
  let cat = "all", q = "", sort = "def", fin = "", tintOnly = false;
  /* بنعرض جزء من المنتجات وزرار «عرض المزيد» بدل قايمة طويلة */
  const PAGE = () => innerWidth < 700 ? 6 : 12; let shown = PAGE();
  window.everestSetCat = c => { cat = c; shown = innerWidth < 700 ? 6 : 12; renderCats(); renderGrid() };
  /* الأقسام الجديدة اللي اتكتبت من اللوحة بتظهر لوحدها */
  [...new Set(P.map(p => p.cat).filter(Boolean))].forEach(c => { if (!CATS.some(x => x.id === c)) CATS.push({id: c, name: c, img: null}) });
  const renderCats = () => $("#cats").innerHTML = CATS.map(c => {
    const n = c.id === "all" ? P.length : P.filter(p => p.cat === c.id).length; if (!n) return "";
    const vis = c.img || c.image ? `<img src="${c.img ? IMG(c.img) : /^https?:/.test(c.image) ? esc(c.image) : BASE + c.image}" alt="" loading="lazy">` : `<div class="sw" style="background:${c.id === "all" ? "conic-gradient(#c8102e,#d9a441,#717e79,#0b2a4a,#c8102e)" : "#56616d"}"></div>`;
    return `<button class="cat ${c.id === cat ? "active" : ""}" data-c="${esc(c.id)}">${vis}<b>${esc(c.name)}</b><small>${num(n)} منتج</small></button>`;
  }).join("");
  const renderGrid = () => {
    const base = P.filter(p => (cat === "all" || p.cat === cat) && (!q || qMatch(p, q)));
    let list = base.filter(p => (!fin || finOf(p).has(fin)) && (!tintOnly || tintable(p)));
    renderChips(base);
    if (q && sort === "def") list = list.map(p => [p, qScore(p, q)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    if (sort === "best") list = [...list].sort((a, b) => (b.best ? 1 : 0) - (a.best ? 1 : 0));
    if (sort === "m2") list = [...list].sort((a, b) => (m2Cost(a) ?? Infinity) - (m2Cost(b) ?? Infinity));
    if (sort === "asc") list = [...list].sort((a, b) => (unitPrice(a) ?? Infinity) - (unitPrice(b) ?? Infinity));
    if (sort === "desc") list = [...list].sort((a, b) => (unitPrice(b) ?? -1) - (unitPrice(a) ?? -1));
    const more = list.length - shown;
    $("#grid").innerHTML = list.length ? list.slice(0, shown).map(cardHTML).join("") + (more > 0 ? `<div class="more-wrap"><button class="btn btn-ghost-dark more-btn" id="moreBtn" type="button">عرض المزيد <small>(${num(more)} منتج)</small></button></div>` : "") : `<div class="empty">لا توجد منتجات مطابقة. <a href="${wa("أبحث عن منتج: " + q)}" style="color:var(--accent)">اسألنا على واتساب</a></div>`;
  };
  $("#grid").addEventListener("click", e => { if (e.target.closest("#moreBtn")) { shown += PAGE(); renderGrid() } });
  /* فلاتر التشطيب + «يتلوّن بسعر فوري» – بتظهر بس اللي ليها منتجات في القسم الحالي */
  $("#grid").insertAdjacentHTML("beforebegin", `<div class="fchips" id="fChips" role="group" aria-label="فلترة المنتجات"></div>`);
  function renderChips(base) {
    const cnt = Object.fromEntries(FINS.map(([k]) => [k, base.filter(p => finOf(p).has(k)).length])), tn = base.filter(p => tintable(p)).length;
    if (fin && !cnt[fin]) fin = "";
    const B = FINS.filter(([k]) => cnt[k]).map(([k, n]) => `<button type="button" data-fin="${k}" class="${fin === k ? "on" : ""}">${n} <small>${num(cnt[k])}</small></button>`);
    $("#fChips").innerHTML = B.length || tn ? `<span class="fl">التشطيب:</span><button type="button" data-fin="" class="${!fin ? "on" : ""}">الكل</button>${B.join("")}${tn ? `<button type="button" data-tint class="tint ${tintOnly ? "on" : ""}">🎨 يتلوّن بسعر فوري <small>${num(tn)}</small></button>` : ""}` : "";
  }
  $("#fChips").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-tint")) tintOnly = !tintOnly; else fin = b.dataset.fin; resetShown(); renderGrid() });
  { const so = $("#sort"); if (so && !so.querySelector('[value="best"]')) so.insertAdjacentHTML("beforeend", `<option value="best">الأكثر طلباً</option><option value="m2">الأوفر للمتر المربع</option>`) }
  const resetShown = () => { shown = PAGE() };
  $("#cats").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; cat = b.dataset.c; resetShown(); renderCats(); renderGrid() });
  let st; $("#q").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); resetShown(); renderGrid(); clearTimeout(st); st = setTimeout(() => q && track("search", {search_term: q}), 800);
    /* كتب كود لون؟ نوديه للاستوديو */
    const cc = normAr(q).replace(/\s+/g, ""), col = /^\d{3,5}[a-z]?$/.test(cc) && colByCode(cc.toUpperCase());
    let h = $("#qColHint"); if (!h) { $("#grid").insertAdjacentHTML("beforebegin", `<div class="qcol" id="qColHint" hidden></div>`); h = $("#qColHint") }
    h.hidden = !col && !/^\d{3,5}$/.test(cc); h.innerHTML = col ? `<i style="background:${esc(col.h)}"></i> ده كود لون جوتن <b>${esc(col.n)} ${esc(col.c)}</b> – <a href="${BASE}studio.html?c=${encodeURIComponent(col.c)}">شوفه في استوديو الألوان واطلبه بسعره ←</a>` : /^\d{3,5}$/.test(cc) ? `🎨 بتدوّر على لون؟ <a href="${BASE}studio.html">دوّر بالكود في استوديو الألوان ←</a>` : "" });
  $("#sort").addEventListener("change", e => { sort = e.target.value; renderGrid() });
  if (S.priceNote) $("#shop .toolbar").insertAdjacentHTML("afterend", `<p class="muted" style="font-size:13px;margin:-14px 0 20px">ℹ️ ${esc(S.priceNote)}</p>`);
  $$("[data-goto-cat]").forEach(a => a.addEventListener("click", e => { if (!$("#shop")) return; e.preventDefault(); everestSetCat(a.dataset.gotoCat); $("#shop").scrollIntoView({behavior: "smooth"}) }));
  { const c = new URLSearchParams(location.search).get("cat"); if (c && CATS.some(x => x.id === c)) everestSetCat(c) }
  if ($("#footProducts")) {
    $("#footProducts").innerHTML = P.filter(p => p.best).map(p => `<li><a href="${pageUrl(p)}">${esc(p.ar)}</a></li>`).join("");
    /* عنوان العمود: المنتجات المعلّم عليها «الأكثر طلباً» في اللوحة */
    const h = $("#footProducts").previousElementSibling; if (h && h.tagName === "H4") h.textContent = "الأكثر طلباً";
  }
  renderCats(); renderGrid();
}

/* ---------- كتالوج الألوان ---------- */
let vizSet = null;
if ($("#swatches") && COLS.length) {
  const CPAGE = () => innerWidth < 700 ? 24 : 60;
  let fam = "all", cq = "", limit = CPAGE(), current = COLS[0];
  $("#colCount").textContent = num(COLS.length);
  $("#fam").innerHTML = FAMS.map(f => `<button data-f="${f.id}" class="${f.id === fam ? "on" : ""}"><i style="background:${f.c}"></i>${f.n}</button>`).join("");
  const filtered = () => COLS.filter(c => (fam === "all" || c.f === fam) && (!cq || c.c.includes(cq) || c.n.toLowerCase().includes(cq)));
  const detail = c => { current = c; $("#cdBig").style.background = c.h; $("#cdName").textContent = c.n; $("#cdCode").textContent = "كود جوتن: " + c.c; $("#cdFam").textContent = famName(c.f); $$(".sw-card").forEach(x => x.classList.toggle("on", x.dataset.c === c.c)); if ($("#cdStudio")) $("#cdStudio").href = "studio.html?c=" + encodeURIComponent(c.c) };
  const render = () => {
    const list = filtered();
    $("#swatches").innerHTML = list.slice(0, limit).map(c => `<button class="sw-card ${current && current.c === c.c ? "on" : ""}" data-c="${c.c}"><i style="background:${c.h}"></i><span><b>${c.c}</b><small>${esc(c.n)}</small></span></button>`).join("") || `<div class="empty">لا توجد ألوان مطابقة</div>`;
    $("#colShown").textContent = `${num(Math.min(limit, list.length))} من ${num(list.length)} لون`;
    $("#colMore").hidden = list.length <= limit;
  };
  const setFam = f => { fam = f; limit = CPAGE(); $$("#fam button").forEach(x => x.classList.toggle("on", x.dataset.f === f)); render() };
  $("#fam").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (b) setFam(b.dataset.f) });
  if ($("#famCircles")) {
    $("#famCircles").innerHTML = FAMS.filter(f => f.id !== "all").map(f => `<a href="#colours" data-fam="${f.id}"><i style="background:${f.c}"></i>${f.n}</a>`).join("");
    $("#famCircles").addEventListener("click", e => { const a = e.target.closest("[data-fam]"); if (a) setFam(a.dataset.fam) });
  }
  $("#colQ").addEventListener("input", e => { cq = e.target.value.trim().toLowerCase(); limit = CPAGE(); render() });
  $("#colMore").onclick = () => { limit += CPAGE(); render() };
  $("#swatches").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) detail(colByCode(b.dataset.c)) });
  { const b = $("#cdSample"); if (b && !$("#cdSamplePrice")) b.insertAdjacentHTML("afterend", `<small class="muted" id="cdSamplePrice" style="display:block;margin:-4px 0 10px">سعر العيّنة: <b>${S.sampleByColour === true ? sampleTxt() + " – بنأكده معاك قبل الدفع" : S.samplePrice == null ? "مجاناً" : fmt(S.samplePrice)}</b></small>`) }
  $("#cdSample").onclick = () => { addToCart("sample|" + current.c, 1); track("generate_lead", {lead_type: "colour_sample", colour: current.c}) };
  $("#cdTry").onclick = () => { if (vizSet) vizSet(current); $("#viz").scrollIntoView({behavior: "smooth"}) };
  /* ===== 📷 طابق لون من صورة: الصورة بتتحلل على جهاز العميل بس وما بتترفعش ===== */
  {
    const lab = hex => { let [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92);
      let x = (r * .4124 + g * .3576 + b * .1805) / .95047, y = r * .2126 + g * .7152 + b * .0722, z = (r * .0193 + g * .1192 + b * .9505) / 1.08883;
      [x, y, z] = [x, y, z].map(v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116); return [116 * y - 16, 500 * (x - y), 200 * (y - z)] };
    const dE = (a, b) => { /* CIE94 – أقرب لعين الإنسان من الفرق العادي */ const dL = a[0] - b[0], C1 = Math.hypot(a[1], a[2]), C2 = Math.hypot(b[1], b[2]), dC = C1 - C2, dH2 = Math.max(0, (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 - dC * dC);
      return Math.sqrt(dL * dL + (dC / (1 + .045 * C1)) ** 2 + dH2 / (1 + .015 * C1) ** 2) };
    let LABS = null; const labs = () => LABS || (LABS = COLS.filter(c => /^#[0-9a-f]{6}$/i.test(c.h)).map(c => ({c, l: lab(c.h)})));
    const hx = v => v.toString(16).padStart(2, "0");
    $("#colQ").closest(".search").insertAdjacentHTML("afterend", `<button type="button" class="btn btn-navy btn-sm cm-open" id="cmOpen">📷 طابق لون من صورة</button>`);
    const open = () => {
      track("colour_match_open", {});
      document.body.insertAdjacentHTML("beforeend", `<div class="pmodal cm-modal" id="cmModal" role="dialog" aria-modal="true" aria-label="طابق لون من صورة"><div class="cm-box">
        <button type="button" class="cm-x" data-cmx aria-label="إغلاق">✕</button>
        <h3>📷 طابق لون من صورة</h3>
        <p class="muted cm-hint">صوّر أو ارفع صورة لقماشة، كنبة، سجادة أو أي حاجة عاجباك – والمس المكان اللي لونه عاجبك، وهنطلعلك أقرب ألوان جوتن ليه.</p>
        <label class="cm-pick"><input type="file" accept="image/*" id="cmFile" hidden><span>📁 اختار صورة أو صوّر</span></label>
        <div class="cm-stage" id="cmStage" hidden><canvas id="cmCv"></canvas><i class="cm-dot" id="cmDot" hidden></i></div>
        <p class="muted cm-tap" id="cmTap" hidden>👆 المس أي مكان في الصورة عشان تختار لونه</p>
        <div id="cmRes"></div>
        <small class="muted">🔒 الصورة بتتحلل على جهازك بس ومش بتترفع. الألوان على الشاشة والكاميرا تقريبية – اطلب عيّنة قبل التنفيذ.</small>
      </div></div>`);
      const M = $("#cmModal"), cv = $("#cmCv"), ctx = cv.getContext("2d", {willReadFrequently: true});
      const close = () => { M.remove(); document.removeEventListener("keydown", esc_) }, esc_ = e => { if (e.key === "Escape") close() };
      document.addEventListener("keydown", esc_);
      M.addEventListener("click", e => { if (e.target === M || e.target.closest("[data-cmx]")) close() });
      const pickAt = (x, y) => {
        const R = 4, x0 = Math.max(0, Math.round(x) - R), y0 = Math.max(0, Math.round(y) - R), w = Math.min(cv.width - x0, R * 2 + 1), h = Math.min(cv.height - y0, R * 2 + 1);
        const d = ctx.getImageData(x0, y0, w, h).data; let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++ }
        const hex = "#" + [r, g, b].map(v => hx(Math.round(v / n))).join(""), L = lab(hex);
        const top = labs().map(o => ({c: o.c, d: dE(L, o.l)})).sort((a, b) => a.d - b.d).slice(0, 3);
        const dot = $("#cmDot"); dot.hidden = false; dot.style.left = (x / cv.width * 100) + "%"; dot.style.top = (y / cv.height * 100) + "%"; dot.style.background = hex;
        const tag = d => d < 2 ? ["cm-ok", "مطابق جداً"] : d < 5 ? ["cm-near", "قريب"] : ["cm-far", "أقرب لون متاح"];
        $("#cmRes").innerHTML = `<div class="cm-you"><i style="background:${hex}"></i><span>اللون اللي اخترته</span></div>
          <div class="cm-list">${top.map(({c, d}) => { const [k, t] = tag(d); return `<div class="cm-item"><i style="background:${esc(c.h)}"></i><div class="cm-txt"><b>${esc(c.n)}</b><span>كود ${esc(c.c)}</span><em class="${k}">${t}</em></div>
            <div class="cm-acts"><button type="button" class="btn btn-navy btn-sm" data-cmshow="${esc(c.c)}">شوفه</button><button type="button" class="btn btn-sm cm-smp" data-cmsmp="${esc(c.c)}">🎨 عيّنة</button><a class="btn btn-sm cm-st" href="${BASE}studio.html?tab=viz&c=${encodeURIComponent(c.c)}">جرّبه على صورتك</a></div></div>` }).join("")}</div>`;
        track("colour_match_pick", {best: top[0] && top[0].c.c});
      };
      const onTap = e => { const r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; pickAt((p.clientX - r.left) / r.width * cv.width, (p.clientY - r.top) / r.height * cv.height) };
      cv.addEventListener("click", onTap);
      $("#cmRes").addEventListener("click", e => {
        const s = e.target.closest("[data-cmshow]"), m = e.target.closest("[data-cmsmp]");
        if (s) { const c = colByCode(s.dataset.cmshow); close(); fam = "all"; cq = c.c; $("#colQ").value = c.c; setFam("all"); detail(c); $("#colDetail").scrollIntoView({behavior: "smooth", block: "center"}) }
        if (m) { addToCart("sample|" + m.dataset.cmsmp, 1); track("generate_lead", {lead_type: "colour_sample", colour: m.dataset.cmsmp, via: "photo_match"}) }
      });
      $("#cmFile").addEventListener("change", e => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        if (!/^image\//.test(f.type)) return toast("اختار صورة من فضلك");
        const url = URL.createObjectURL(f), img = new Image();
        img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); ctx.drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
          $("#cmStage").hidden = false; $("#cmTap").hidden = false; $(".cm-pick span").textContent = "🔄 غيّر الصورة"; pickAt(cv.width / 2, cv.height / 2) };
        img.onerror = () => { URL.revokeObjectURL(url); toast("الصورة دي مش هتنفع – جرّب صورة تانية") };
        img.src = url;
      });
    };
    $("#cmOpen").onclick = open;
  }
  render(); detail(current);
}

/* ---------- تجربة الألوان ---------- */
if ($("#palette")) {
  const PAL = ["7236","1012","1275","8282","0568","1140","10182","9911","10342","0394","1623","1352","1877","8252","6325","4624","4618","0274","3021","2456"];
  let palette = PAL.map(colByCode).filter(Boolean);
  if (!palette.length) palette = [{c: "1140", n: "ساند", h: "#cfc5b4"}, {c: "6325", n: "بالنس", h: "#717e79"}];
  let target = "wall", picks = {wall: palette.find(c => c.c === "1140") || palette[0], accentWall: palette.find(c => c.c === "6325") || palette[1]};
  const renderViz = () => {
    $("#palette").innerHTML = palette.map(c => `<button title="${esc(c.n)} ${c.c}" data-c="${c.c}" class="${picks[target].c === c.c ? "on" : ""}" style="background:${c.h}">${c.c}</button>`).join("");
    const w = picks.wall, a = picks.accentWall;
    $("#wall").setAttribute("fill", w.h); $("#accentWall").setAttribute("fill", a.h);
    $("#pw").style.background = w.h; $("#pwn").textContent = `${w.n} ${w.c}`; $("#pa").style.background = a.h; $("#pan").textContent = `${a.n} ${a.c}`;
    $("#vizWa").href = wa(`مرحباً، أرغب في تنسيق ألوان جوتن:\nلون الجدران: ${w.n} (كود ${w.c})\nالحائط المميز: ${a.n} (كود ${a.c})`);
    { const st = $("#viz a[href^='studio.html?tab=viz']"); if (st) st.href = "studio.html?tab=viz&c=" + encodeURIComponent((target === "wall" ? w : a).c) }
  };
  vizSet = c => { if (!palette.some(x => x.c === c.c)) palette = [c, ...palette].slice(0, 20); picks[target] = c; renderViz() };
  $("#palette").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; picks[target] = palette.find(c => c.c === b.dataset.c); renderViz() });
  $("#target").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; target = b.dataset.v; $$("#target button").forEach(x => x.classList.toggle("on", x === b)); renderViz() });
  $("#vizWa").addEventListener("click", () => { track("generate_lead", {lead_type: "colour_combo"}); logEvent("colour_combo", {details: `الجدران: ${picks.wall.n} ${picks.wall.c}\nالحائط المميز: ${picks.accentWall.n} ${picks.accentWall.c}`}) });
  renderViz();
  /* الأوضة 3D: بتتحمّل لما العميل يقرّب منها بس – ولو الجهاز مايدعمش، الرسمة العادية بتفضل زي ما هي */
  { const room = $("#viz .room"), nc = navigator.connection; if (room && window.WebGL2RenderingContext && "IntersectionObserver" in window && !(nc && (nc.saveData || /2g/.test(nc.effectiveType || "")))) { const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); import(new URL(BASE + "assets/room3d.js?v=1", location.href).href).then(m => m.start(room, BASE + "assets/room3d.bin?v=1")).catch(e => console.warn("room3d", e)) }, {rootMargin: "500px"}); io.observe(room) } }
}

/* ---------- استوديو الألوان (studio.html + assets/studio.js) ----------
   بنشارك البيانات والأدوات اللي الاستوديو محتاجها من غير ما نكررها */
if (document.body.dataset.studio) {
  window.EVEREST_STUDIO = {COLS, FAMS, P, byId, PK, pkKey, CSUF, isWhite, canTint, tintable, tintUnit, normCode, fmt, num, esc, wa, track, logEvent, toast, addToCart, PLOCK, focusCode, S, BASE, IMG, SRC};
  document.dispatchEvent(new Event("everest-studio"));
}

/* ---------- الحاسبة ---------- */
function packsFor(qty, sizes) {
  const s = [...sizes].sort((a, b) => b - a), out = {}; let rem = qty;
  for (const z of s) { const n = Math.floor(rem / z + 1e-9); if (n) { out[z] = n; rem -= n * z } }
  if (rem > 1e-9) { const z = [...s].reverse().find(z => z >= rem) || s[s.length - 1]; out[z] = (out[z] || 0) + 1 }
  return out;
}
/* أنسب تركيبة عبوات (اللون الأبيض/الأساسي وبنفس وحدة المنتج) */
function packPlan(p, qty) {
  const L = PK(p).filter(k => isWhite(k) && k.u === p.u); if (!L.length) return null;
  const sizes = [...new Set(L.map(k => k.s))], pk = z => L.find(k => k.s === +z && k.p != null) || L.find(k => k.s === +z);
  const toPlan = o => Object.entries(o).map(([z, n]) => ({k: pk(z), n}));
  /* بنقارن التقسيمة العادية بعبوات من مقاس واحد، وبناخد الأرخص (مثلاً 5.7 لتر: عبوة 8 أرخص من 3 × 2.5) */
  const C = [toPlan(packsFor(qty, sizes)), ...sizes.map(z => toPlan({[z]: Math.ceil(qty / z - 1e-9)}))];
  const vol = pl => pl.reduce((a, x) => a + x.k.s * x.n, 0), cost = pl => pl.some(x => x.k.p == null) ? null : pl.reduce((a, x) => a + x.k.p * x.n, 0);
  return C.sort((a, b) => { const ca = cost(a), cb = cost(b); if (ca != null && cb != null && ca !== cb) return ca - cb; if ((ca == null) !== (cb == null)) return ca == null ? 1 : -1; return vol(a) - vol(b) || a.length - b.length })[0];
}
const planTxt = plan => plan.slice().sort((a, b) => b.k.s - a.k.s).map(x => `${num(x.n)} × ${pkLabel(x.k)}`).join(" + ");
const planCost = plan => plan.some(x => x.k.p == null) ? null : plan.reduce((a, x) => a + x.k.p * x.n, 0);
if ($("#cP")) {
  const calcList = P.filter(p => ["interior", "deco", "exterior", "wood"].includes(p.cat) || p.floor);
  $("#cP").innerHTML = calcList.map(p => `<option value="${p.id}">${esc(p.ar)}${unitPrice(p) != null ? ` — من ${num(Math.round(unitPrice(p)))} ج.م/${p.u}` : ""}</option>`).join("");
  let coats = 2, last = null;
  /* ===== حاسبة الشقة كلها: أوضة واحدة أو كل الأوض مرة واحدة ===== */
  const ROOMS = ["صالة", "أوضة نوم", "أوضة أطفال", "مطبخ", "حمام", "طرقة", "سفرة", "أخرى"];
  const R0 = [{n: "صالة", l: 6, w: 4, h: 2.8, d: 1, wi: 2, c: 0}, {n: "أوضة نوم", l: 4, w: 3.5, h: 2.8, d: 1, wi: 1, c: 0}, {n: "أوضة أطفال", l: 3.5, w: 3, h: 2.8, d: 1, wi: 1, c: 0}];
  let mode = store.get("everest-calc-mode", "room"), rooms = store.get("everest-apt-rooms", null);
  if (!Array.isArray(rooms) || !rooms.length) rooms = R0.map(r => ({...r}));
  const panel = $("#calc .panel .fields"), roomFields = ["#cL", "#cW", "#cH", "#cD", "#cWin", "#cCeil"].map(s => $(s).closest(".field"));
  panel.insertAdjacentHTML("beforebegin", `<div class="seg calc-mode" id="calcMode" role="tablist"><button data-m="room">🚪 أوضة واحدة</button><button data-m="apt">🏠 الشقة كلها</button></div>`);
  roomFields[0].insertAdjacentHTML("beforebegin", `<div class="field full apt-box" id="aptBox"><div id="aptRooms"></div><button type="button" class="apt-add" id="aptAdd">＋ أضف أوضة</button></div>`);
  $("#rA").closest(".row").insertAdjacentHTML("afterend", `<div class="apt-sum" id="aptSum" hidden></div>`);
  const roomArea = (r, floor) => { const L = +r.l || 0, W = +r.w || 0, H = +r.h || 0; return Math.max(0, floor ? L * W : 2 * (L + W) * H - (+r.d || 0) * 1.9 - (+r.wi || 0) * 1.5 + (r.c ? L * W : 0)) };
  const aptHTML = () => rooms.map((r, i) => `<div class="apt-room" data-i="${i}">
      <div class="apt-top"><select data-k="n" aria-label="نوع الأوضة">${ROOMS.map(n => `<option value="${n}"${n === r.n ? " selected" : ""}>${n}</option>`).join("")}</select>
        <b class="apt-a" data-a></b><button type="button" class="apt-del" data-del title="شيل الأوضة" aria-label="شيل الأوضة">✕</button></div>
      <div class="apt-f">${[["l", "الطول (م)", .1], ["w", "العرض (م)", .1], ["h", "الارتفاع (م)", .1], ["d", "أبواب", 1], ["wi", "شبابيك", 1]].map(([k, t, s]) => `<label>${t}<input type="number" min="0" step="${s}" inputmode="decimal" data-k="${k}" value="${r[k]}"></label>`).join("")}
        <label class="apt-c"><input type="checkbox" data-k="c"${r.c ? " checked" : ""}> السقف</label></div></div>`).join("");
  const drawRooms = () => { $("#aptRooms").innerHTML = aptHTML(); calc() };
  const setMode = m => { mode = m; store.set("everest-calc-mode", m); $$("#calcMode button").forEach(b => b.classList.toggle("on", b.dataset.m === m)); roomFields.forEach(f => f.hidden = m === "apt"); $("#aptBox").hidden = m !== "apt"; $("#aptSum").hidden = m !== "apt"; calc() };
  $("#calcMode").onclick = e => { const b = e.target.closest("button"); if (b) { setMode(b.dataset.m); track("calc_mode", {m: b.dataset.m}) } };
  $("#aptRooms").addEventListener("input", e => { const el = e.target, k = el.dataset.k, box = el.closest(".apt-room"); if (!k || !box) return; const r = rooms[+box.dataset.i]; r[k] = el.type === "checkbox" ? (el.checked ? 1 : 0) : k === "n" ? el.value : el.value === "" ? "" : +el.value; store.set("everest-apt-rooms", rooms); calc() });
  $("#aptRooms").addEventListener("click", e => { const b = e.target.closest("[data-del]"); if (!b) return; if (rooms.length < 2) return toast("لازم أوضة واحدة على الأقل"); rooms.splice(+b.closest(".apt-room").dataset.i, 1); store.set("everest-apt-rooms", rooms); drawRooms() });
  $("#aptAdd").onclick = () => { const used = new Set(rooms.map(r => r.n)); rooms.push({n: ROOMS.find(n => !used.has(n)) || "أخرى", l: 3.5, w: 3, h: 2.8, d: 1, wi: 1, c: 0}); store.set("everest-apt-rooms", rooms); drawRooms(); const all = $$("#aptRooms .apt-room"); all[all.length - 1].querySelector("input").focus() };
  const calc = () => {
    const L = +$("#cL").value || 0, W = +$("#cW").value || 0, H = +$("#cH").value || 0;
    const p = byId($("#cP").value);
    let area;
    if (mode === "apt") {
      const parts = rooms.map(r => roomArea(r, p.floor)); area = parts.reduce((a, b) => a + b, 0);
      $$("#aptRooms .apt-room").forEach((el, i) => { el.querySelector("[data-a]").textContent = num(parts[i].toFixed(1)) + " م²" });
      $("#aptSum").textContent = `${num(rooms.length)} ${rooms.length > 10 || rooms.length < 3 ? "أوضة" : "أوض"} · ${rooms.map((r, i) => `${r.n} ${num(parts[i].toFixed(1))}`).join(" · ")}`;
    } else area = p.floor ? L * W : 2 * (L + W) * H - (+$("#cD").value || 0) * 1.9 - (+$("#cWin").value || 0) * 1.5 + ($("#cCeil").value === "1" ? L * W : 0);
    area = Math.max(0, area);
    const qty = +(area * coats / p.cov * 1.05).toFixed(1);
    let cost = 0, unknown = false;
    const plan = packPlan(p, qty);
    if (plan) { const c = planCost(plan); if (c == null) unknown = true; else cost = c }
    else if (unitPrice(p) != null) cost = Math.ceil(qty) * unitPrice(p); else unknown = true;
    const primer = byId(p.cat === "exterior" ? "js-alkali-primer" : "pva-primer");
    let pq = 0, pplan = null;
    if ($("#cPrimer").checked && !p.floor && primer && primer.active !== false) {
      pq = Math.ceil(area / primer.cov); pplan = packPlan(primer, pq);
      const c = pplan ? planCost(pplan) : (unitPrice(primer) != null ? pq * unitPrice(primer) : null);
      if (c == null) unknown = true; else cost += c;
    }
    $("#rA").textContent = num(area.toFixed(1)) + " م²";
    $("#rQ").textContent = num(qty) + " " + p.u;
    $("#rPk").textContent = plan ? planTxt(plan) : `${num(Math.ceil(qty))} ${p.u} (حسب العبوات المتاحة)`;
    $("#rPr").textContent = pq ? `${primer.ar}: ${pplan ? planTxt(pplan) : num(pq) + " " + primer.u}` : "—";
    $("#rC").textContent = PLOCK() ? "🔒 سجّل وشوف التكلفة" : cost ? fmt(cost) + (unknown ? " +" : "") : "السعر عند الطلب";
    last = {p, qty, plan, primer, pq, pplan};
  };
  ["#cL", "#cW", "#cH", "#cD", "#cWin", "#cCeil", "#cP", "#cPrimer"].forEach(s => $(s).addEventListener("input", calc));
  $("#coats").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; coats = +b.dataset.v; $$("#coats button").forEach(x => x.classList.toggle("on", x === b)); calc() });
  $("#calcAdd").onclick = () => {
    const c = last; if (!c || !c.qty) return toast("أدخل المقاسات أولاً");
    if (c.plan) c.plan.forEach(x => addToCart(c.p.id + "|" + pkKey(x.k), x.n, true)); else addToCart(c.p.id + "|", Math.ceil(c.qty), true);
    if (c.pq) { if (c.pplan) c.pplan.forEach(x => addToCart(c.primer.id + "|" + pkKey(x.k), x.n, true)); else addToCart(c.primer.id + "|", c.pq, true) }
    track("calc_add", {m: mode, rooms: mode === "apt" ? rooms.length : 1});
    window.everestOpenCart && everestOpenCart();
  };
  $("#aptRooms").innerHTML = aptHTML(); setMode(mode === "apt" ? "apt" : "room");
}

/* ---------- الحاسبة الكاملة: تأسيس + معجون + برايمر + دهان وألوان + أدوات ---------- */
if ($("#calc .calc-grid")) {
  const t = (ar, en) => EN ? en : ar, grid = $("#calc .calc-grid");
  grid.insertAdjacentHTML("beforebegin", `<div class="kc" id="kc"></div>`);
  grid.insertAdjacentHTML("afterend", `<button type="button" class="kc-swap" id="kcSwap"></button>`);
  grid.hidden = true; const box = $("#kc");
  const swap = $("#kcSwap"), swapTxt = q => swap.textContent = q ? t("⬅ ارجع للحساب الكامل بالمعجون والأدوات", "⬅ Back to the full estimate") : t("عايز تحسب الدهان بس؟ اضغط هنا", "Only need paint? Tap here");
  swapTxt(false);
  swap.onclick = () => { const q = grid.hidden; grid.hidden = !q; box.hidden = q; swapTxt(q); $("#calc").scrollIntoView({behavior: "smooth"}) };
  const ROOMS = ["صالة", "أوضة نوم", "أوضة أطفال", "مطبخ", "حمام", "طرقة", "سفرة", "أخرى"];
  const ROOMS_EN = ["Living room", "Bedroom", "Kids room", "Kitchen", "Bathroom", "Hallway", "Dining room", "Other"];
  const rname = n => EN ? ROOMS_EN[ROOMS.indexOf(n)] || n : n;
  const TIER = {matt: ["durosan-matt", "myhome-rich-matt", "wonderwall-lux-copy"], silk: ["durosan-silk", "myhome-smooth-silk", "wonderwall-life"]};
  const FAM = {white: ["أبيض وأوف وايت", "Whites"], beige: ["بيج", "Beige"], grey: ["رمادي", "Grey"], brown: ["بني", "Brown"], yellow: ["أصفر", "Yellow"], orange: ["برتقالي", "Orange"], red: ["أحمر", "Red"], pink: ["وردي", "Pink"], purple: ["بنفسجي", "Purple"], blue: ["أزرق", "Blue"], green: ["أخضر", "Green"], black: ["أسود", "Black"]};
  const saved = store.get("everest-apt-rooms", null);
  const st = {step: 0, h: 2.8, cond: "", k: 0, look: "", mode: "", per: false, at: 0, cols: [], all: "", fam: "", q: "", tools: true, off: {}, paint: "", lab: "", labM: "", labF: "",
    rooms: Array.isArray(saved) && saved.length ? saved.map(r => ({...r})) : [{n: "صالة", l: 6, w: 4, h: 2.8, d: 1, wi: 2, c: 1}, {n: "أوضة نوم", l: 4, w: 3.5, h: 2.8, d: 1, wi: 1, c: 1}]};
  const needCols = () => COLS && COLS.length ? Promise.resolve() : fetch(BASE + "data/colours.json").then(r => r.json()).then(j => { COLS = j }).catch(() => {});
  const live = id => { const p = byId(id) || byId(String(id).replace(/-copy$/, "")); return p && p.active !== false && !OOS(p) ? p : null };
  const wallArea = r => Math.max(0, 2 * ((+r.l || 0) + (+r.w || 0)) * (+st.h || 0) - (+r.d || 0) * 1.9 - (+r.wi || 0) * 1.5);
  const ceilArea = r => r.c ? (+r.l || 0) * (+r.w || 0) : 0;
  const isDark = code => { const c = code && colByCode(code); if (!c) return false; const [a, b, d] = [1, 3, 5].map(i => parseInt(c.h.slice(i, i + 2), 16)); return .299 * a + .587 * b + .114 * d < 95 };
  const roomCode = i => st.per ? st.cols[i] || "" : st.all;
  const chip = code => { const c = code && colByCode(code); return c ? `<i class="kc-dot" style="background:${c.h}"></i>${esc(c.n)} ${esc(c.c)}` : t("لسه ماخترتش", "not chosen") };
  const paints = () => P.filter(p => p.active !== false && !OOS(p) && p.cat === "interior" && p.cov > 0 && PK(p).length && (st.mode !== "color" || canTint(p)));
  const paintFor = () => {
    if (st.paint && paints().some(p => p.id === st.paint)) return byId(st.paint);
    const list = TIER[st.look || "matt"], want = st.k - 1, order = [want, 2, 1, 0];
    for (const i of order) { const p = live(list[i]); if (p && paints().includes(p)) return p }
    return paints()[0];
  };

  /* كل البنود بالترتيب: تأسيس ← معجون ← برايمر ← دهان ← أدوات */
  const items = () => {
    const out = [], R = st.rooms, walls = R.reduce((a, r) => a + wallArea(r), 0), ceil = R.reduce((a, r) => a + ceilArea(r), 0), area = walls + ceil;
    const add = (key, stage, id, qty, note, code) => {
      const p = live(id); if (!p || !(qty > 0)) return;
      const plan = packPlan(p, qty), lines = plan ? plan.map(x => {
        const sk = pkKey(x.k) + (code ? CSUF : ""), unit = code ? tintUnit(p, sk, code) : x.k.p;
        return {cart: p.id + "|" + sk + (code ? "|" + code : ""), n: x.n, unit};
      }) : [{cart: p.id + "|", n: Math.ceil(qty), unit: p.price ?? null}];
      out.push({key, stage, p, qty, note, txt: plan ? planTxt(plan) : `${num(Math.ceil(qty))} ${p.u}`, lines, sum: lines.some(l => l.unit == null) ? null : lines.reduce((a, l) => a + l.unit * l.n, 0)});
    };
    const cv = (id, d) => { const p = live(id); return p && p.cov > 0 ? p.cov : d };
    if (st.cond === "new" || st.cond === "bad") add("seal", t("التأسيس", "Sealer"), "penetrating-sealer", Math.ceil(area / cv("penetrating-sealer", 10)), t("وش واحد قبل المعجون", "one coat before putty"));
    if (st.cond === "bad") add("crack", t("علاج الشروخ", "Crack repair"), "crack-fix", R.length, t("تقريبًا لتر لكل أوضة", "about 1 L per room"));
    const knives = st.cond === "old" ? st.k * .25 : st.k;
    add("putty", t("المعجون", "Putty"), "jotun-stucco", Math.ceil(area * knives / cv("jotun-stucco", 1.2)), st.cond === "old" ? t("تلقيط العيوب بس", "spot repairs only") : t(`${num(st.k)} ${st.k === 1 ? "سكينة" : st.k === 2 ? "سكينتين" : "سكاكين"} على كل المساحة`, `${st.k} coats of putty`));
    add("primer", t("البرايمر", "Primer"), "pva-primer", Math.ceil(area / cv("pva-primer", 12)), t("وش واحد بعد الصنفرة", "one coat after sanding"));
    const p = paintFor(), groups = {};
    R.forEach((r, i) => {
      const code = st.mode === "color" ? roomCode(i) : "";
      (groups[code] = groups[code] || {a: 0, rooms: []}).a += wallArea(r); groups[code].rooms.push(rname(r.n));
      if (ceilArea(r)) (groups[""] = groups[""] || {a: 0, rooms: []}).a += ceilArea(r);
    });
    if (p) Object.entries(groups).forEach(([code, g]) => {
      if (!g.a) return;
      const coats = isDark(code) ? 3 : 2, white = !code;
      add("paint" + code, t("الدهان", "Paint"), p.id, +(g.a * coats / p.cov * 1.05).toFixed(1),
        (white ? (st.mode === "color" ? t("أبيض (السقف)", "White (ceiling)") : st.mode === "later" ? t("محسوب بسعر الأبيض", "priced as white") : t("أبيض", "White")) : `${chip(code)} · ${[...new Set(g.rooms)].join("، ")}`) + ` · ${num(coats)} ${t("وشوش", "coats")}${coats === 3 ? t(" عشان اللون غامق", " (dark colour)") : ""}`, code);
    });
    if (st.tools) {
      const colours = new Set(R.map((_, i) => st.mode === "color" ? roomCode(i) : "")).size + (st.mode === "color" && ceil ? 1 : 0);
      const AUTO = {"kit-knife": [t("سكينة معجون", "Putty knife"), 2], "kit-roller": [t("رولة", "Roller"), Math.max(Math.ceil(area / 150), colours)], "kit-brush": [t("فرشة", "Brush"), 2],
        "kit-sand": [t("ورق صنفرة", "Sandpaper"), Math.ceil(area / 10)], "kit-tape": [t("شريط لزق", "Masking tape"), R.length], "kit-cover": [t("مشمع تغطية", "Floor cover"), R.length]};
      /* القايمة مفتوحة: أي مستلزم من لوحة التحكم (كارت «مستلزمات الحاسبة») بقاعدة العدد بتاعته */
      const KR = S.kit || {}, managed = P.some(q => AUTO[q.id] || KR[q.id]);
      const rows = managed ? P.filter(q => (AUTO[q.id] || KR[q.id]) && q.active !== false && !OOS(q)) : Object.keys(AUTO).map(id => ({id}));
      rows.forEach(q => {
        const r = KR[q.id] || {per: "auto"}, k = +r.n || 0;
        const n = r.per === "auto" && AUTO[q.id] ? AUTO[q.id][1] : r.per === "job" ? k : r.per === "room" ? k * R.length : r.per === "m10" ? k * Math.ceil(area / 10) : 0;
        if (!(n > 0)) return;
        const real = q.ar ? q : null, name = real ? (EN ? q.en || q.ar : q.ar) : AUTO[q.id][0], pk = real && q.price == null ? PK(q)[0] : null, price = real ? q.price ?? (pk ? pk.p : null) : null;
        out.push({key: q.id, stage: t("الأدوات", "Tools"), p: real, name: esc(name), qty: n, note: "", txt: `${num(n)} × ${esc(name)}`, lines: real ? [{cart: q.id + "|" + (pk ? pkKey(pk) : ""), n, unit: price}] : [], sum: price != null ? price * n : null});
      });
    }
    return {list: out, area, walls, ceil};
  };

  const opt = (v, cur, key, title, sub, icon) => `<button type="button" class="kc-opt${String(cur) === String(v) ? " on" : ""}" data-set="${key}" data-v="${v}">${icon ? `<i>${icon}</i>` : ""}<b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</button>`;
  const STEPS = [t("المقاسات", "Rooms"), t("حالة الحيطة", "Wall condition"), t("التشطيب", "Finish"), t("اللون", "Colour"), t("الأدوات", "Tools"), t("النتيجة", "Result")];
  const ok = () => [st.rooms.some(r => wallArea(r) > 0), st.cond && st.cond !== "damp", st.k && st.look, st.mode && (st.mode !== "color" || st.rooms.every((_, i) => roomCode(i))), true][st.step];

  const swatches = () => {
    const q = st.q.trim().toLowerCase(), L = (COLS || []).filter(c => q ? (c.c + " " + c.n).toLowerCase().includes(q) : st.fam ? c.f === st.fam : true).slice(0, q || st.fam ? 120 : 48);
    const cur = st.per ? st.cols[st.at] : st.all;
    return L.length ? L.map(c => `<button type="button" class="kc-sw${cur === c.c ? " on" : ""}" data-col="${esc(c.c)}" style="--c:${c.h}" title="${esc(c.n)} ${esc(c.c)}"><i></i><small>${esc(c.c)}</small></button>`).join("") : `<p>${t("مافيش لون بالاسم أو الكود ده", "No colour with that name or code")}</p>`;
  };

  const puttyTip = () => t("كمية المعجون تقديرية ومانقدرش نحددها بالظبط، ممكن تزيد أو تقل حسب السطح: ", "Putty is only an estimate and depends on the surface: ") + ({
    new: t("المحارة الجديدة بتسحب معجون أكتر.", "new plaster soaks up more."),
    bad: t("الحيطة المقشّرة ممكن تحتاج أقل، حسب مساحة التقشير.", "a peeling wall may need less, depending on how much peeled."),
    old: t("الصيانة والتلقيط بتاخد كمية أقل بكتير.", "touch-ups and spot filling need much less.")
  }[st.cond] || "");

  const body = () => {
    if (st.step === 0) return `<h3>${t("هتدهن إيه؟ اكتب مقاس كل أوضة", "Enter each room's size")}</h3>
      <div class="kc-rooms">${st.rooms.map((r, i) => `<div class="kc-room" data-i="${i}"><div class="kc-rt"><select data-k="n">${ROOMS.map(n => `<option value="${n}"${n === r.n ? " selected" : ""}>${rname(n)}</option>`).join("")}</select>
        <label><input type="checkbox" data-k="c"${r.c ? " checked" : ""}> ${t("معاها السقف", "with ceiling")}</label><button type="button" data-del aria-label="${t("شيل", "Remove")}">✕</button></div>
        <div class="kc-f">${[["l", t("الطول (م)", "Length (m)")], ["w", t("العرض (م)", "Width (m)")], ["d", t("أبواب", "Doors")], ["wi", t("شبابيك", "Windows")]].map(([k, l]) => `<label>${l}<input type="number" min="0" step="${k === "l" || k === "w" ? .1 : 1}" data-k="${k}" value="${r[k]}" inputmode="decimal"></label>`).join("")}</div></div>`).join("")}</div>
      <button type="button" class="kc-add" data-add>＋ ${t("أضف أوضة", "Add room")}</button>
      <label class="kc-h">${t("ارتفاع السقف (م)", "Ceiling height (m)")}<input type="number" min="2" step="0.1" data-h value="${st.h}" inputmode="decimal"></label>`;
    if (st.step === 1) return `<h3>${t("الحيطة حالتها إيه دلوقتي؟", "What condition are the walls in?")}</h3><div class="kc-opts">
      ${opt("new", st.cond, "cond", t("محارة جديدة", "New plaster"), t("لسه ما اتدهنتش", "never painted"), "🧱")}${opt("old", st.cond, "cond", t("دهان قديم سليم", "Sound old paint"), t("عايز تجدد بس", "just refreshing"), "🎨")}
      ${opt("bad", st.cond, "cond", t("مقشّر أو فيه شروخ", "Peeling or cracked"), t("محتاج تصليح", "needs repair"), "🩹")}${opt("damp", st.cond, "cond", t("فيها رطوبة", "Damp"), t("ملح أو بقع مية", "salts or stains"), "💧")}</div>
      ${st.cond === "damp" ? `<div class="kc-warn">${t("الرطوبة لازم سببها يتعالج الأول، وإلا الدهان هيقع تاني. احجز معاينة ونشوفها.", "Damp must be fixed at the source first. Book a site visit.")} <a href="#contact">${t("احجز معاينة", "Book a visit")}</a></div>` : ""}`;
    if (st.step === 2) return `<h3>${t("عايز التشطيب مستواه إيه؟", "Which finish level?")}</h3><div class="kc-opts three">
      ${opt(1, st.k, "k", t("اقتصادي", "Economy"), t("سكينة معجون", "1 putty coat"), "👍")}${opt(2, st.k, "k", t("كويس", "Good"), t("سكينتين معجون", "2 putty coats"), "⭐")}${opt(3, st.k, "k", t("ممتاز", "Premium"), t("3 سكاكين، حيطة ناعمة جدًا", "3 coats, very smooth"), "💎")}</div>
      <h3>${t("والدهان؟", "And the paint?")}</h3><div class="kc-opts">${opt("matt", st.look, "look", t("مطفي", "Matt"), t("من غير لمعة وبيداري العيوب", "hides flaws"), "⚪")}${opt("silk", st.look, "look", t("فيه لمعة خفيفة", "Soft sheen"), t("أسهل في المسح", "easier to clean"), "✨")}</div>`;
    if (st.step === 3) return `<h3>${t("أبيض ولا ألوان؟", "White or colours?")}</h3><div class="kc-opts three">
      ${opt("white", st.mode, "mode", t("أبيض", "White"), "", "⬜")}${opt("color", st.mode, "mode", t("ألوان", "Colours"), "", "🌈")}${opt("later", st.mode, "mode", t("لسه ماقررتش", "Not decided"), "", "🤔")}</div>
      ${st.mode === "later" ? `<div class="kc-warn">${t("هنحسب بسعر الأبيض، والسعر بيختلف حسب اللون اللي هتختاره.", "Priced as white; the price changes with the colour.")}</div>` : ""}
      ${st.mode === "color" ? `<div class="kc-seg"><button type="button" class="${st.per ? "" : "on"}" data-per="0">${t("لون واحد للكل", "One colour")}</button><button type="button" class="${st.per ? "on" : ""}" data-per="1">${t("لون لكل أوضة", "Per room")}</button></div>
        <div class="kc-picked">${st.per ? st.rooms.map((r, i) => `<button type="button" class="${st.at === i ? "on" : ""}" data-at="${i}"><b>${rname(r.n)}</b><span>${chip(st.cols[i])}</span></button>`).join("") : `<div><b>${t("اللون", "Colour")}</b><span>${chip(st.all)}</span></div>`}</div>
        <input class="kc-q" type="search" placeholder="${t("اكتب كود اللون أو اسمه (مثلاً 1024)", "Colour code or name (e.g. 1024)")}" value="${esc(st.q)}">
        <div class="kc-fam">${[["", t("مختارات", "Popular")], ...Object.keys(FAM).filter(f => (COLS || []).some(c => c.f === f)).map(f => [f, t(...FAM[f])])].map(([f, l]) => `<button type="button" class="${st.fam === f ? "on" : ""}" data-fam="${f}">${l}</button>`).join("")}</div>
        <div class="kc-sws">${swatches()}</div><p class="kc-small">${t("السقف بيتحسب أبيض. ألوان الشاشة تقريبية.", "Ceilings are white. Screen colours are approximate.")} <a href="${BASE}studio.html">${t("جرّب اللون على صورة أوضتك", "Try it on your photo")}</a></p>` : ""}`;
    if (st.step === 4) return `<h3>${t("محتاج أدوات الدهان كمان؟", "Do you need tools too?")}</h3><div class="kc-opts">
      ${opt("1", st.tools ? "1" : "0", "tools", t("أيوه", "Yes"), t("سكينة ورولة وفرشة وصنفرة وشريط ومشمع", "knife, roller, brush, sandpaper, tape, cover"), "🧰")}${opt("0", st.tools ? "1" : "0", "tools", t("لأ، عندي", "No, I have them"), "", "✋")}</div>`;
    const r = items(), on = r.list.filter(x => !st.off[x.key]), total = on.reduce((a, x) => a + (x.sum || 0), 0), unknown = on.some(x => x.sum == null), lock = PLOCK();
    const p = paintFor();
    let last = "";
    return `<h3>${t("دي خامات شغلتك", "Your materials")}</h3><p class="kc-small">${num(st.rooms.length)} ${t("أوض", "rooms")} · ${t("حيطان", "walls")} ${num(Math.round(r.walls))} م²${r.ceil ? ` · ${t("سقف", "ceiling")} ${num(Math.round(r.ceil))} م²` : ""}</p>
      <label class="kc-h">${t("نوع الدهان", "Paint product")}<select data-paint>${paints().map(x => `<option value="${x.id}"${p && x.id === p.id ? " selected" : ""}>${esc(EN ? x.en || x.ar : x.ar)}</option>`).join("")}</select></label>
      ${r.list.map(x => { const head = x.stage !== last ? `<h4>${last = x.stage}</h4>` : ""; const tip = x.key === "putty" ? `<div class="kc-tip">ℹ️ ${puttyTip()}</div>` : "";
      return `${head}<label class="kc-row${st.off[x.key] ? " off" : ""}"><input type="checkbox" data-item="${x.key}"${st.off[x.key] ? "" : " checked"}>
        <span><b>${x.name || esc(EN ? x.p.en || x.p.ar : x.p.ar)}</b><em>${x.txt}</em>${x.note ? `<small>${x.note}</small>` : ""}</span><strong>${lock ? "🔒" : x.sum != null ? fmt(x.sum) : t("السعر عند الطلب", "On request")}</strong></label>${tip}` }).join("")}
      <div class="kc-total"><span>${t("الإجمالي التقريبي", "Estimated total")}</span><b>${lock ? t("🔒 سجّل وشوف السعر", "🔒 Sign in to see prices") : fmt(total) + (unknown ? " +" : "")}</b></div>
      ${labBox()}
      <button type="button" class="kc-buy" data-buy>${t("أضف الكل للسلة", "Add all to cart")}</button>
      <p class="kc-small">${t("الكميات تقديرية وبتختلف حسب حالة الحيطة والصنايعي. ", "Quantities are estimates and depend on the wall and painter. ")}<a href="#contact">${t("احجز معاينة مجانية", "Book a free visit")}</a></p>`;
  };

  /* المصنعية: العميل بيكتب سعر المتر أو المقطوعية، ومش بتتضاف للسلة */
  const labOut = () => {
    const r = items(), on = r.list.filter(x => !st.off[x.key]), area = Math.round(r.walls + r.ceil);
    const cost = st.lab === "m" ? area * (+st.labM || 0) : st.lab === "f" ? +st.labF || 0 : 0;
    if (!cost) return "";
    const mat = on.reduce((a, x) => a + (x.sum || 0), 0), unknown = on.some(x => x.sum == null);
    return `<div class="kc-lab-line"><span>${t("المصنعية", "Labour")}${st.lab === "m" ? ` (${num(area)} م² × ${fmt(+st.labM)})` : ""}</span><b>${fmt(cost)}</b></div>${PLOCK() ? "" : `<div class="kc-total"><span>${t("الخامات + المصنعية", "Materials + labour")}</span><b>${fmt(mat + cost)}${unknown ? " +" : ""}</b></div>`}`;
  };
  const labBox = () => `<div class="kc-lab"><h4>${t("المصنعية (اختياري)", "Labour (optional)")}</h4>
    <div class="kc-seg">${[["", t("من غير", "None")], ["m", t("بالمتر", "Per m²")], ["f", t("مقطوعية", "Lump sum")]].map(([v, l]) => `<button type="button" class="${st.lab === v ? "on" : ""}" data-lab="${v}">${l}</button>`).join("")}</div>
    ${st.lab === "m" ? `<label class="kc-h">${t("سعر مصنعية المتر (جنيه)", "Labour price per m²")}<input type="number" min="0" data-labv="labM" value="${st.labM}" inputmode="decimal"></label>` : st.lab === "f" ? `<label class="kc-h">${t("مبلغ المقطوعية (جنيه)", "Lump sum amount")}<input type="number" min="0" data-labv="labF" value="${st.labF}" inputmode="decimal"></label>` : ""}
    <div id="kcLabOut">${labOut()}</div></div>`;

  const draw = scroll => {
    box.innerHTML = `<div class="kc-steps">${STEPS.map((s, i) => `<span class="${i < st.step ? "done" : i === st.step ? "on" : ""}"><i>${num(i + 1)}</i>${s}</span>`).join("")}</div>${body()}
      <div class="kc-nav">${st.step ? `<button type="button" class="kc-back" data-back>→ ${t("رجوع", "Back")}</button>` : "<span></span>"}${st.step < 5 ? `<button type="button" class="kc-next" data-next${ok() ? "" : " disabled"}>${st.step === 4 ? t("احسب", "Calculate") : t("التالي", "Next")} ←</button>` : ""}</div>`;
    if (scroll) box.scrollIntoView({behavior: "smooth", block: "start"});
  };
  const keep = () => store.set("everest-apt-rooms", st.rooms);
  box.addEventListener("input", e => {
    const el = e.target, room = el.closest(".kc-room");
    if (el.classList.contains("kc-q")) { st.q = el.value; box.querySelector(".kc-sws").innerHTML = swatches(); return }
    if (el.dataset.labv) { st[el.dataset.labv] = el.value; box.querySelector("#kcLabOut").innerHTML = labOut(); return }
    if (el.dataset.h !== undefined) st.h = +el.value || 0;
    else if (room && el.dataset.k) { st.rooms[+room.dataset.i][el.dataset.k] = el.type === "checkbox" ? (el.checked ? 1 : 0) : el.dataset.k === "n" ? el.value : Math.max(0, +el.value || 0); keep() }
    else return;
    const n = box.querySelector("[data-next]"); if (n) n.disabled = !ok();
  });
  box.addEventListener("change", e => {
    if (e.target.dataset.paint !== undefined) { st.paint = e.target.value; draw() }
    else if (e.target.dataset.item) { st.off[e.target.dataset.item] = !e.target.checked; draw() }
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.set) { if (d.set === "k") { st.k = +d.v; st.paint = "" } else if (d.set === "tools") st.tools = d.v === "1"; else { st[d.set] = d.v; if (d.set === "look" || d.set === "mode") st.paint = "" } draw(); if (d.set === "mode" && d.v === "color") needCols().then(() => draw()) }
    else if (d.next !== undefined) { if (!ok()) return; st.step++; draw(true); if (st.step === 5) track("calc_full", {rooms: st.rooms.length}) }
    else if (d.back !== undefined) { st.step--; draw(true) }
    else if (d.add !== undefined) { st.rooms.push({n: ROOMS.find(n => !st.rooms.some(r => r.n === n)) || "أخرى", l: 3.5, w: 3, h: 2.8, d: 1, wi: 1, c: 1}); keep(); draw() }
    else if (d.del !== undefined) { if (st.rooms.length < 2) return toast(t("لازم أوضة واحدة على الأقل", "At least one room")); const i = +b.closest(".kc-room").dataset.i; st.rooms.splice(i, 1); st.cols.splice(i, 1); st.at = 0; keep(); draw() }
    else if (d.lab !== undefined) { st.lab = d.lab; draw() }
    else if (d.per !== undefined) { st.per = d.per === "1"; if (st.per) st.rooms.forEach((_, i) => { if (!st.cols[i]) st.cols[i] = st.all }); else st.all = st.all || st.cols[0] || ""; draw() }
    else if (d.at !== undefined) { st.at = +d.at; draw() }
    else if (d.fam !== undefined) { st.fam = d.fam; st.q = ""; draw() }
    else if (d.col) {
      const y = box.querySelector(".kc-sws").scrollTop;
      if (st.per) { st.cols[st.at] = d.col; const next = st.rooms.findIndex((_, i) => !st.cols[i]); if (next >= 0) st.at = next } else st.all = d.col;
      draw(); box.querySelector(".kc-sws").scrollTop = y;
    }
    else if (d.buy !== undefined) {
      if (PLOCK()) { toast(t("سجّل الأول علشان تشوف الأسعار وتطلب 🙂", "Sign in first to see prices and order")); window.everestLogin && window.everestLogin(); return }
      const on = items().list.filter(x => !st.off[x.key] && x.lines.length); if (!on.length) return;
      on.forEach(x => x.lines.forEach(l => addToCart(l.cart, l.n, true)));
      track("calc_add", {m: "full", rooms: st.rooms.length}); window.everestOpenCart && everestOpenCart();
    }
  });
  draw();
}

/* ---------- كروت المميزات + التوصيل ولوكيشن العميل ---------- */
let LOCAT = (() => { try { return JSON.parse(sessionStorage.getItem("everest-loc")) } catch (e) { return null } })();
const locUrl = () => LOCAT ? `https://maps.google.com/?q=${LOCAT.lat},${LOCAT.lng}` : "";
function locTxt() { return LOCAT ? "موقع العميل على الخريطة: " + locUrl() : "" }
{
  const t = (ar, en) => EN ? en : ar, box = $("#dlvBox"), card = $("#trDlv"), cartAddr = $("#oAddr") && $("#oAddr").closest(".field");
  if (cartAddr) cartAddr.insertAdjacentHTML("afterend", `<div class="field full loc-f" id="locF"></div>`);
  const locHTML = inCart => LOCAT
    ? `<p class="loc-ok">📍 ${t("موقعك اتحدد", "Your location is set")}${inCart ? t(" وهيتبعت مع الطلب", " and will be sent with the order") : ""} · <a href="${locUrl()}" target="_blank" rel="noopener">${t("شوفه على الخريطة", "View on map")}</a> · <button type="button" data-loc="clear">${t("إلغاء", "Remove")}</button></p>${inCart ? "" : `<a class="loc-wa" target="_blank" rel="noopener" href="${esc(wa(`أهلاً، عايز أسأل عن التوصيل${ZONE && !ZONE.startsWith("__") ? " لمنطقة " + ZONE : ""}.\n${locTxt()}`))}">${t("ابعت موقعك على واتساب", "Send it on WhatsApp")}</a>`}`
    : `<button type="button" class="loc-btn" data-loc="get">📍 ${inCart ? t("أضف موقعي على الخريطة (اختياري)", "Add my map location (optional)") : t("ابعت موقعي", "Share my location")}</button>`;
  const zoneInfo = () => {
    const d = DLV(), z = d && d.zones.find(z => z && z.n === ZONE && z.p !== "" && z.p != null);
    if (!z) return "";
    return `<b>${+z.p ? t("التوصيل: ", "Delivery: ") + fmt(+z.p) : t("التوصيل مجاني", "Free delivery")}</b>${+d.free > 0 && +z.p > 0 ? `<small>${t("ومجاني للطلبات من ", "Free for orders from ")}${fmt(+d.free)}</small>` : ""}`;
  };
  const paint = () => {
    const c = $("#locF"); if (c) c.innerHTML = locHTML(true);
    if (!box) return;
    const d = DLV(), Z = d ? d.zones.filter(z => z && z.n && z.p !== "" && z.p != null && +z.p >= 0) : [];
    box.innerHTML = `${Z.length ? `<div class="dlv-col"><label for="dlvZone">${t("منطقتك", "Your area")}</label><select id="dlvZone"><option value="">${t("اختار منطقتك…", "Choose your area…")}</option>${Z.map(z => `<option value="${esc(z.n)}"${z.n === ZONE ? " selected" : ""}>${esc(z.n)}</option>`).join("")}</select><div class="dlv-fee">${zoneInfo()}</div><small>${t("منطقتك مش في القايمة؟ ابعت موقعك ونرد عليك.", "Area not listed? Send your location and we'll reply.")}</small></div>` : ""}
      <div class="dlv-col"><label>${t("موقعك على الخريطة", "Your map location")}</label>${locHTML(false)}</div>`;
  };
  const getLoc = () => {
    if (!navigator.geolocation) return toast(t("الجهاز ده مش بيدعم تحديد الموقع", "Location isn't supported on this device"));
    toast(t("بنحدد موقعك…", "Finding your location…"));
    navigator.geolocation.getCurrentPosition(p => {
      LOCAT = {lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6)};
      try { sessionStorage.setItem("everest-loc", JSON.stringify(LOCAT)) } catch (e) {}
      paint(); toast(t("موقعك اتحدد ✓", "Location set ✓")); track("share_location", {});
    }, e => toast(e.code === 1 ? t("اسمح للمتصفح يوصل لموقعك وجرّب تاني", "Allow location access and try again") : t("ماقدرناش نحدد موقعك، جرّب تاني", "Couldn't get your location, try again")), {enableHighAccuracy: true, timeout: 15000});
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-loc]"); if (!b) return;
    if (b.dataset.loc === "get") getLoc(); else { LOCAT = null; try { sessionStorage.removeItem("everest-loc") } catch (x) {} paint() }
  });
  /* مكينة مزج الألوان: رسم متحرك، والعميل يختار اللون */
  const mixCard = $("#trMix"), mix = $("#mixBox");
  const MIX = [["4403", "ميدنايت بلو", "#3d464e"], ["2993", "كيليم", "#714f44"], ["8753", "يلو ميموريز", "#dacda9"], ["40054", "نورث", "#b2c5cc"], ["20256", "بالمي بينك", "#b98d82"], ["2087", "روما", "#b48368"]];
  let mixAt = 0, mixTimer = null;
  const mixShow = i => {
    mixAt = i; const [code, name, hex] = MIX[i];
    mix.style.setProperty("--mc", hex);
    const s = mix.querySelector(".mix-svg"); if (s) { s.classList.remove("run"); void s.getBoundingClientRect(); s.classList.add("run") }
    mix.querySelector(".mix-name").textContent = `${name} ${code}`;
    mix.querySelector(".mix-go").href = BASE + "studio.html?c=" + code;
    mix.querySelectorAll("[data-mix]").forEach(b => b.classList.toggle("on", +b.dataset.mix === i));
  };
  const mixStop = () => { clearInterval(mixTimer); mixTimer = null };
  const mixBuild = () => {
    const cans = ["#e0b21c", "#c8102e", "#1f5fbf", "#1e8a4c", "#222831", "#f4f4f4", "#8a4b2a", "#e8771f"];
    mix.innerHTML = `<svg class="mix-svg" viewBox="0 0 320 250" role="img" aria-label="${t("رسم توضيحي لمكينة مزج الألوان", "Illustration of a colour tinting machine")}">
      ${cans.map((c, i) => `<rect x="${44 + i * 30}" y="14" width="22" height="46" rx="6" fill="${c}" stroke="#0002"/><rect x="${48 + i * 30}" y="8" width="14" height="8" rx="2" fill="#8b95a5"/>`).join("")}
      <rect x="30" y="56" width="260" height="42" rx="10" fill="#0b2a4a"/><circle cx="55" cy="77" r="5" fill="#35d07f"/><rect x="200" y="67" width="70" height="20" rx="4" fill="#9fd3ff"/>
      <rect x="146" y="98" width="28" height="18" rx="3" fill="#56616d"/>
      <path class="pour" d="M160 116V168"/><circle class="drop" cx="160" cy="120" r="5"/><circle class="drop d2" cx="160" cy="120" r="4"/>
      <path d="M108 150h104l-8 84h-88z" fill="#e9edf3" stroke="#aab4c4" stroke-width="2"/><ellipse class="paint" cx="160" cy="154" rx="49" ry="9"/>
      <rect class="band" x="113" y="180" width="94" height="30" rx="3"/><ellipse cx="160" cy="150" rx="52" ry="10" fill="none" stroke="#aab4c4" stroke-width="3"/>
      <rect x="70" y="236" width="180" height="10" rx="4" fill="#56616d"/></svg>
      <div class="mix-side"><b>${t("اختار لون وشوف المكينة بتعمله", "Pick a colour and watch it mix")}</b>
        <div class="mix-sws">${MIX.map(([c, n, h], i) => `<button type="button" data-mix="${i}" style="--c:${h}" aria-label="${esc(n)} ${c}" title="${esc(n)}"></button>`).join("")}</div>
        <p class="mix-name" aria-live="polite"></p>
        <a class="mix-go" href="${BASE}studio.html">${t("جرّب اللون على صورة أوضتك", "Try the colour on your room photo")}</a>
        <small>${t("رسم توضيحي، وألوان الشاشة تقريبية.", "Illustration only; screen colours are approximate.")}</small></div>`;
    mix.addEventListener("click", e => { const b = e.target.closest("[data-mix]"); if (b) { mixStop(); mixShow(+b.dataset.mix) } });
  };
  if (mixCard && mix) mixCard.onclick = () => {
    mix.hidden = !mix.hidden; mixCard.setAttribute("aria-expanded", String(!mix.hidden)); mixStop();
    if (mix.hidden) return;
    if (box && !box.hidden) { box.hidden = true; card.setAttribute("aria-expanded", "false") }
    if (!mix.firstChild) mixBuild();
    mixShow(mixAt); mixTimer = setInterval(() => mixShow((mixAt + 1) % MIX.length), 3600);
    mix.scrollIntoView({behavior: "smooth", block: "nearest"}); track("trust_mix", {});
  };
  if (card && box) card.onclick = () => { if (mix && !mix.hidden) { mix.hidden = true; mixStop(); mixCard.setAttribute("aria-expanded", "false") } box.hidden = !box.hidden; card.setAttribute("aria-expanded", String(!box.hidden)); if (!box.hidden) { paint(); box.scrollIntoView({behavior: "smooth", block: "nearest"}); track("trust_delivery", {}) } };
  if (box) box.addEventListener("change", e => {
    if (e.target.id !== "dlvZone") return;
    ZONE = e.target.value; store.set("everest-zone", ZONE); const o = $("#oZone"); if (o) o.value = ZONE; renderCart(); paint();
  });
  /* «شوف شغلنا»: لو لسه مافيش معرض أعمال ظاهر، يروح لصفحة الأفكار */
  const work = $("#trWork");
  if (work) work.addEventListener("click", e => { const s = $("#projects"); if (!s || s.hidden || !s.offsetHeight) { e.preventDefault(); location.href = BASE + "ideas.html" } });
  paint();
}

/* ---------- الباقات ---------- */
if ($("#pkgs")) {
  const pkgs = (DATA.packages || []).filter(k => k && k.active !== false && byId(k.product) && byId(k.product).cov > 0);
  const est = (k, floor) => {
    const p = byId(k.product), pr = byId(k.primer), ac = k.accent ? byId(k.accent) : null;
    const walls = floor * (S.wallFactor || 2.8), area = walls + floor; // جدران + أسقف
    const accentArea = ac ? walls * 0.1 : 0;
    const qty = Math.ceil((area - accentArea) * k.coats / p.cov * 1.05);
    const pq = pr && pr.cov > 0 ? Math.ceil(area / pr.cov) : 0;
    const aq = ac && ac.cov > 0 ? Math.ceil(accentArea * 2 / ac.cov * 1.05) : 0;
    const up = x => x ? unitPrice(x) : 0;
    const known = up(p) != null && (!pr || up(pr) != null) && (!ac || up(ac) != null) && k.laborPerM2 != null;
    const cost = known ? qty * up(p) + pq * up(pr) + aq * up(ac) + k.laborPerM2 * area : null;
    return {p, pr, ac, area, qty, pq, aq, cost};
  };
  const render = () => {
    const floor = Math.max(20, +$("#pkArea").value || 100);
    $("#pkgs").innerHTML = pkgs.map((k, i) => {
      const e = est(k, floor);
      return `<div class="pkg ${k.tag === "الأكثر طلباً" ? "hot" : ""}">
        <span class="tag">${esc(k.tag)}</span>
        <h3>${esc(k.name)}</h3>
        <div class="prod">${SRC(e.p) ? `<img src="${esc(SRC(e.p))}" alt="">` : ""}<div><b>${esc(e.p.ar)}</b><small>${num(k.coats)} طبقة + برايمر${e.ac ? " + " + esc(e.ac.ar) : ""}</small></div></div>
        <ul>${(k.includes || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <div class="est">
          <small>مساحة الدهان التقريبية ${num(Math.round(e.area))} م² · خامات: ~${num(e.qty)} لتر دهان + ${num(e.pq)} لتر برايمر${e.aq ? ` + ${num(e.aq)} لتر ${esc(e.ac.ar)}` : ""}</small>
          ${PLOCK() ? `<button type="button" class="plock" data-plock>${plockTxt()}</button>` : e.cost != null ? `<b>${fmt(e.cost)}</b><small>شامل الخامات والتنفيذ – تقديري</small>` : `<b style="font-size:18px">عرض سعر بعد المعاينة</b><small>المعاينة والقياس مجاناً</small>`}
        </div>
        <button class="btn ${k.tag === "الأكثر طلباً" ? "btn-primary" : "btn-navy"}" data-pk="${k.id}">اطلب هذه الباقة</button>
      </div>`;
    }).join("");
  };
  $("#pkArea").addEventListener("input", render);
  $("#pkgs").addEventListener("click", ev => {
    const b = ev.target.closest("[data-pk]"); if (!b) return;
    const k = pkgs.find(x => x.id === b.dataset.pk), floor = +$("#pkArea").value || 100, e = est(k, floor);
    track("generate_lead", {lead_type: "package", package: k.id, value: e.cost || 0, currency: "EGP"});
    logEvent("package", {total: e.cost || "", details: `${k.name} – مساحة ${floor} م² – ${e.p.ar}${e.ac ? " + " + e.ac.ar : ""}`});
    window.open(wa(`مرحباً، أرغب في ${k.name} 🏠\nمساحة الشقة: ${floor} م²\nالمنتج: ${e.p.ar}${e.ac ? "\nحائط مميز: " + e.ac.ar : ""}\n${e.cost != null ? "السعر التقديري: " + fmt(e.cost) : "برجاء تحديد موعد معاينة لعرض السعر."}`), "_blank");
  });
  render();
}

/* ---------- أعمالنا: معرض بالأماكن + قبل وبعد + الألوان والمنتجات المستخدمة + «اعمل زيّه» ---------- */
if ($("#proj")) {
  const okU = u => /^https:\/\/[^\s"'<>]+$/.test(String(u || ""));
  const ROOMS = {living: "صالة وريسبشن", bedroom: "أوض نوم", kids: "أوض أطفال", kitchen: "مطابخ وحمامات", office: "مكاتب", exterior: "واجهات", apartment: "شقق كاملة", deco: "تأثيرات ديكورية", commercial: "محلات وتجاري"};
  const PR = [["2029685","شقة سكنية فاخرة","المعادي","سكني","living"],["6538933","غرفة معيشة عصرية","التجمع","سكني","living"],["36284862","واجهة مبنى تجاري","مدينة نصر","تجاري","exterior"],["7746462","غرفة نوم أنيقة","الزمالك","سكني","bedroom"],["34909557","صالة عرض","الشيخ زايد","تجاري","commercial"],["38800602","استوديو حديث","المعادي","سكني","living"]];
  /* لو فيه صور حقيقية مرفوعة من اللوحة (settings.projects) بتظهر هي بس، غير كده صور توضيحية */
  const codesOf = s => [...new Set(String(s || "").split(/[\s,،]+/).map(c => c.trim()).filter(c => /^[0-9A-Za-z-]{2,8}$/.test(c)))].slice(0, 8);
  const REAL = (Array.isArray(S.projects) ? S.projects : []).filter(x => x && x.active !== false && okU(x.src)).map(x => ({src: x.src, title: String(x.title || ""), area: String(x.area || ""), kind: String(x.kind || ""), room: ROOMS[x.room] ? x.room : "", before: okU(x.before) ? x.before : "", cols: codesOf(x.colours), prods: String(x.products || "").split(/[\s,،]+/).map(byId).filter(p => p && p.active !== false).slice(0, 4), desc: String(x.desc || "").slice(0, 300)}));
  const DEMO = PR.map(p => ({src: `https://images.pexels.com/photos/${p[0]}/pexels-photo-${p[0]}.jpeg?auto=compress&cs=tinysrgb&h=600&w=800`, title: p[1], area: p[2], kind: p[3], room: p[4], before: "", cols: [], prods: [], desc: "", demo: true}));
  let ALL = REAL.length ? REAL : DEMO, room = "";
  const cmap = () => (COLS || []).reduce((m, c) => (m[normCode(c.c)] = c, m), {});
  const fig = (p, i) => `<figure data-pj="${i}" tabindex="0" role="button" aria-label="${esc(p.title || "مشروع")}"><img loading="lazy" src="${esc(p.src)}" alt="${esc([p.title, p.area].filter(Boolean).join(" - ") || "من أعمال إفرست")}">${p.before ? `<span class="pj-ba">قبل ↔ بعد</span>` : ""}<figcaption>${p.room || p.kind ? `<small>${esc(ROOMS[p.room] || p.kind)}</small>` : ""}<div><b>${esc(p.title)}</b>${p.area ? " – " + esc(p.area) : ""}</div>${p.cols.length ? `<div class="pj-dots">${p.cols.map(c => `<i data-cdot="${esc(c)}"></i>`).join("")}</div>` : ""}${p.by ? `<a class="proj-by" href="#pro-${esc(p.pro)}">تنفيذ: ${esc(p.by)} ←</a>` : ""}</figcaption></figure>`;
  const dots = () => { const M = cmap(); $$("#proj [data-cdot]").forEach(d => { const c = M[normCode(d.dataset.cdot)]; if (c) { d.style.background = c.h; d.title = c.n + " " + c.c } }) };
  const paint = () => {
    const rooms = [...new Set(ALL.map(p => p.room).filter(Boolean))];
    let chips = $("#pjRooms");
    if (rooms.length > 1 && !chips) { $("#proj").insertAdjacentHTML("beforebegin", `<div class="ctl-tags" id="pjRooms"></div>`); chips = $("#pjRooms") }
    if (chips) { chips.hidden = rooms.length < 2; chips.innerHTML = `<button data-room="" class="${room ? "" : "on"}">الكل</button>` + rooms.map(r => `<button data-room="${r}" class="${r === room ? "on" : ""}">${ROOMS[r]}</button>`).join("") }
    $("#proj").innerHTML = ALL.map((p, i) => !room || p.room === room ? fig(p, i) : "").join("");
    dots();
  };
  paint();
  if (ALL.some(p => p.cols.length) && !(COLS && COLS.length)) fetch(BASE + "data/colours.json").then(r => r.json()).then(j => { COLS = j; dots() }).catch(() => {});
  $("#projects").addEventListener("click", e => {
    const r = e.target.closest("[data-room]"); if (r) { room = r.dataset.room; paint(); return }
    if (e.target.closest(".proj-by")) return;
    const f = e.target.closest("[data-pj]"); if (f) openPj(+f.dataset.pj);
  });
  $("#proj").addEventListener("keydown", e => { const f = e.target.closest("[data-pj]"); if (f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openPj(+f.dataset.pj) } });
  function openPj(i) {
    const p = ALL[i]; if (!p) return;
    document.querySelector(".pjmodal")?.remove();
    const M = cmap(), cs = p.cols.map(c => M[normCode(c)] || {c, n: "", h: "#ccc"});
    const box = document.createElement("div"); box.className = "pmodal pjmodal"; box.innerHTML = `<div class="pbox" role="dialog" aria-modal="true" aria-label="${esc(p.title || "مشروع")}"><button type="button" class="aclose" data-x aria-label="إغلاق">✕</button>
      ${p.before ? `<div class="pj-cmp" dir="ltr" style="--x:50%"><img src="${esc(p.src)}" alt="بعد"><div class="pj-bf"><img src="${esc(p.before)}" alt="قبل"></div><i class="pj-h"></i><b class="pj-l">قبل</b><b class="pj-r">بعد</b><input type="range" min="0" max="100" value="50" aria-label="قارن قبل وبعد"></div>` : `<img class="pj-big" src="${esc(p.src)}" alt="${esc(p.title)}">`}
      <h3>${esc(p.title || "من أعمالنا")}</h3><div class="muted">${esc([ROOMS[p.room] || p.kind, p.area].filter(Boolean).join(" · "))}${p.by ? ` · تنفيذ ${esc(p.by)}` : ""}</div>
      ${p.desc ? `<p class="p-bio">${esc(p.desc)}</p>` : ""}
      ${cs.length ? `<h4>الألوان المستخدمة</h4><div class="aia-row">${cs.map(c => `<a class="aia" href="${BASE}studio.html?c=${encodeURIComponent(c.c)}"><i style="background:${esc(c.h)}"></i>${esc((c.n ? c.n + " " : "") + c.c)}</a>`).join("")}</div>` : ""}
      ${p.prods.length ? `<h4>المنتجات المستخدمة</h4><div class="aia-row">${p.prods.map(x => `<a class="aia" href="${esc(pageUrl(x))}">🛒 ${esc(x.ar)}</a>`).join("")}</div>` : ""}
      <div class="p-acts">${cs.length ? `<a class="btn btn-primary" href="${BASE}studio.html?pal=${encodeURIComponent(cs.map(c => c.c).join(","))}">🎨 اعمل زيّه في الاستوديو</a>` : ""}<a class="btn btn-ghost-dark" href="${$("#contact") ? "" : BASE}#contact" data-x data-pjbook>📅 احجز معاينة لمشروع زي ده</a>${S.whatsapp ? `<a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(`أهلاً 👋 شفت مشروع «${p.title || "من أعمالكم"}»${p.area ? " في " + p.area : ""} على الموقع وعايز أعمل زيّه.${cs.length ? "\nالألوان: " + cs.map(c => c.c).join("، ") : ""}`)}">💬 اسأل عليه</a>` : ""}</div></div>`;
    document.body.appendChild(box); document.body.style.overflow = "hidden";
    const close = () => { box.remove(); document.body.style.overflow = "" };
    box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-x]")) { if (e.target.closest("[data-pjbook]")) { const t = $("#bookForm [name=msg]"); if (t && !t.value) t.value = `عايز مشروع زي «${p.title || "من أعمالكم"}»${cs.length ? " – الألوان: " + cs.map(c => c.c).join("، ") : ""}` } close() } });
    const rg = box.querySelector(".pj-cmp input"); if (rg) rg.oninput = () => box.querySelector(".pj-cmp").style.setProperty("--x", rg.value + "%");
    const esc_ = e => { if (e.key === "Escape") { close(); removeEventListener("keydown", esc_) } }; addEventListener("keydown", esc_);
    track("select_content", {content_type: "project", item_id: p.title || String(i)});
  }
  /* صور شغل الشركاء اللي الأدمن اختار تظهر في «أعمالنا» */
  window.everestProjExtra = G => { const X = (G || []).filter(g => okU(g.url)).map(g => ({src: g.url, title: String(g.title || ""), area: String(g.area || ""), kind: "", room: "", before: "", cols: [], prods: [], desc: "", by: String(g.by || ""), pro: String(g.pro || "")})); if (X.length) { ALL = (REAL.length ? REAL : []).concat(X); paint() } };
}

/* ---------- الكتالوجات وأفكار التشطيب والديكور (بتترفع من اللوحة) ---------- */
{
  const okU = u => /^https?:\/\/[^\s"'<>]+$/.test(String(u || ""));
  const CL = (Array.isArray(S.catalogs) ? S.catalogs : []).filter(c => c && c.active !== false && okU(c.url));
  const anchor = $("#projects") || $("#videos");
  if (CL.length && anchor) {
    const ICON = {pdf: "📄", image: "🖼️", link: "🔗"}, BTN = {pdf: "افتح الكتالوج (PDF)", image: "شوف الصورة", link: "افتح اللينك ↗"};
    const tags = [...new Set(CL.map(c => String(c.tag || "").trim()).filter(Boolean))];
    const card = c => `<a class="ctl" href="${esc(c.url)}" target="_blank" rel="noopener" data-ctl="${esc(c.title || "")}" data-tag="${esc(String(c.tag || "").trim())}">
      <div class="ctl-cv">${okU(c.cover) ? `<img src="${esc(c.cover)}" alt="" loading="lazy">` : `<span>${ICON[c.type] || "📄"}</span>`}<i>${c.type === "pdf" ? "PDF" : c.type === "image" ? "صورة" : "لينك"}</i></div>
      <div class="ctl-b">${c.tag ? `<small>${esc(c.tag)}</small>` : ""}<b>${esc(c.title || "كتالوج")}</b>${c.desc ? `<p>${esc(c.desc)}</p>` : ""}<span class="ctl-go">${BTN[c.type] || BTN.link}</span></div></a>`;
    anchor.insertAdjacentHTML(anchor.id === "projects" ? "afterend" : "beforebegin", `<section id="catalogs" style="background:var(--soft)"><div class="wrap">
      <div class="sec-head center"><div class="eyebrow">كتالوجات وأفكار</div><h2 class="title">${esc(S.catalogsTitle || "كتالوجات التشطيب والديكور")}</h2><p class="lead">اتفرّج على الكتالوجات والأفكار، ولو عجبك حاجة ابعتلنا ونساعدك تنفذها.</p></div>
      ${tags.length > 1 ? `<div class="ctl-tags"><button class="on" data-ctag="">الكل</button>${tags.map(t => `<button data-ctag="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
      <div class="ctl-grid">${CL.map(card).join("")}</div></div></section>`);
    const sec = $("#catalogs");
    sec.addEventListener("click", e => {
      const t = e.target.closest("[data-ctag]");
      if (t) { sec.querySelectorAll("[data-ctag]").forEach(b => b.classList.toggle("on", b === t)); sec.querySelectorAll(".ctl").forEach(a => a.hidden = !!t.dataset.ctag && a.dataset.tag !== t.dataset.ctag); return }
      const a = e.target.closest("[data-ctl]"); if (a) track("select_content", {content_type: "catalog", item_id: a.dataset.ctl});
    });
  }
  /* لينك «الكتالوجات» في القايمة الزرقا */
  const nav = document.querySelector("header nav .nav-more");
  if (CL.length && nav && S.catalogsNav !== false) nav.insertAdjacentHTML("beforebegin", `<a href="${$("#catalogs") ? "" : BASE}#catalogs">الكتالوجات</a>`);
}

/* ---------- الفيديوهات ---------- */
/* أنواع الفيديو: youtube | drive (مرفوع من لوحة التحكم) | tiktok | facebook | instagram | file (رابط mp4) */
const VID = {
  thumb: v => v.thumb || (v.type === "youtube" ? `https://i.ytimg.com/vi/${v.src}/hqdefault.jpg` : v.type === "drive" ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(v.src)}&sz=w800` : ""),
  embed: v => ({
    youtube: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.src)}?autoplay=1&rel=0`,
    drive: `https://drive.google.com/file/d/${encodeURIComponent(v.src)}/preview`,
    tiktok: `https://www.tiktok.com/embed/v2/${encodeURIComponent(v.src)}`,
    instagram: `https://www.instagram.com/p/${encodeURIComponent(v.src)}/embed`,
    facebook: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(v.src)}&show_text=false&autoplay=true`
  })[v.type],
  label: {youtube: "YouTube", drive: "فيديو", tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook", file: "فيديو"}
};
if ($("#videos")) {
  const VIDS = (DATA.videos || []).filter(v => v.active !== false && v.src);
  $("#videos").hidden = false;
  $("#vidArrows").hidden = VIDS.length < 4;
  /* زرار «اطلب الآن» (اختياري لكل فيديو): لو ليه منتج بيتضاف للسلة، ولو لأ بيفتح واتساب */
  const vProd = v => { const p = v.orderProduct && byId(v.orderProduct); return p && p.active !== false ? p : null };
  const orderBtn = (v, i, cls = "") => v.order ? `<button class="vorder-btn ${cls}" type="button" data-vorder="${i}">🛒 اطلب الآن${vProd(v) ? `<small>${esc(vProd(v).ar)}</small>` : ""}</button>` : "";
  $("#vidList").innerHTML = VIDS.length ? VIDS.map((v, i) => `
    <div class="vitem ${v.vertical ? "vertical" : ""}">
    <button class="vcard ${v.vertical ? "vertical" : ""}" data-v="${i}">
      <span class="vthumb">${VID.thumb(v) ? `<img loading="lazy" src="${esc(VID.thumb(v))}" alt="" onerror="this.remove()">` : v.type === "file" ? `<img loading="lazy" src="${esc(BASE + "assets/vp-" + v.src.split("/").pop().replace(/\.\w+$/, "") + ".jpg")}" alt="" onerror="this.remove()">` : ""}<span class="vsrc">${VID.label[v.type] || ""}</span><span class="vplay"></span></span>
      <b>${esc(v.title || "")}</b>${v.desc ? `<small>${esc(v.desc)}</small>` : ""}
    </button>${orderBtn(v, i)}</div>`).join("") : `<div class="empty" style="grid-column:1/-1">قريباً… فيديوهات لأعمالنا ونصائح الدهان.</div>`;
  const close = () => { $("#vFrame").innerHTML = ""; $("#vModal").hidden = true; document.body.style.overflow = "" };
  const orderVideo = i => {
    const v = VIDS[i], p = vProd(v);
    track("generate_lead", {lead_type: "video_order", item_name: v.title || v.src});
    if (p && $("#items")) {
      const L = PK(p), W = L.filter(isWhite), d = (W.length ? W : L).slice().sort((a, b) => b.s - a.s)[0];
      close(); addToCart(p.id + "|" + (sel[p.id] ?? (d ? pkKey(d) : "")), 1, true); window.everestOpenCart && everestOpenCart();
      toast(`تمت إضافة ${p.ar} للسلة ✓ – تقدر تغيّر العبوة من صفحة المنتج`);
    } else window.open(wa(`مرحباً 👋 شفت فيديو «${v.title || "على موقعكم"}» وعايز أطلب زيه.${p ? `\nالمنتج: ${p.ar}` : ""}`), "_blank");
  };
  $("#vidList").addEventListener("click", e => { const o = e.target.closest("[data-vorder]"); if (o) orderVideo(+o.dataset.vorder) });
  $("#vCap").addEventListener("click", e => { const o = e.target.closest("[data-vorder]"); if (o) orderVideo(+o.dataset.vorder) });
  $("#vidList").addEventListener("click", e => {
    const b = e.target.closest("[data-v]"); if (!b) return; const v = VIDS[+b.dataset.v];
    $("#vBox").classList.toggle("vertical", !!v.vertical);
    $("#vFrame").innerHTML = v.type === "file"
      ? `<video src="${esc(/^https?:/.test(v.src) ? v.src : BASE + v.src)}" controls autoplay playsinline></video>`
      : `<iframe src="${esc(VID.embed(v))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(v.title || "فيديو")}"></iframe>`;
    $("#vCap").innerHTML = `<b>${esc(v.title || "")}</b>${v.desc ? `<small>${esc(v.desc)}</small>` : ""}${orderBtn(v, +b.dataset.v, "in-modal")}`;
    $("#vModal").hidden = false; document.body.style.overflow = "hidden";
    track("view_item", {item_name: "video: " + (v.title || v.src)});
  });
  $("#vClose").onclick = close;
  $("#vModal").addEventListener("click", e => { if (e.target.id === "vModal") close() });
  addEventListener("keydown", e => { if (e.key === "Escape" && !$("#vModal").hidden) close() });
  const vl = $("#vidList"), step = () => (vl.firstElementChild ? vl.firstElementChild.getBoundingClientRect().width : 300) + 24;
  $("#vidNext").onclick = () => vl.scrollBy({left: -step()}); $("#vidPrev").onclick = () => vl.scrollBy({left: step()});
}

/* ---------- آراء العملاء + تقييم جوجل ---------- */
const stars = r => "★★★★★".slice(0, Math.round(r)) + "☆☆☆☆☆".slice(0, 5 - Math.round(r));
const reviewLink = (String(S.googleReviewUrl || "").match(/https:\/\/[^\s"<>]+/) || [])[0] || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("592C+QQ El Marg, Cairo");
if (S.googleRating && $("#heroRating")) { $("#heroRating").hidden = false; $("#heroRating").innerHTML = `<span class="stars">${stars(S.googleRating)}</span> <b>${num(S.googleRating)}</b> على جوجل${S.googleReviewCount ? ` من ${num(S.googleReviewCount)} تقييم` : ""}` }
if ($("#revList")) {
  $("#revBtn").href = reviewLink;
  if (S.googleRating) { $("#gScore").hidden = false; $("#gScore").innerHTML = `<b>${num(S.googleRating)}</b><div><span class="stars">${stars(S.googleRating)}</span><small class="muted" style="display:block">تقييم جوجل${S.googleReviewCount ? ` · ${num(S.googleReviewCount)} تقييم` : ""}</small></div>` }
  const R = (DATA.reviews || []).filter(r => r.active !== false);
  $("#revList").innerHTML = R.length ? R.map(r => `<article class="rv"><span class="stars">${stars(r.rating || 5)}</span><p>“${esc(r.text)}”</p><footer><b>${esc(r.name)}</b><span>${esc(r.area || "")}${r.date ? " · " + esc(r.date) : ""}</span></footer></article>`).join("")
    : `<div class="rev-empty" style="grid-column:1/-1">رأيك يهمنا! لو اتعاملت معانا قبل كده، شاركنا تجربتك على جوجل.</div>`;
}

/* ---------- تقييمات العملاء (للمتجر وللشركاء) – بتظهر على طول، والأدمن بيحجب من اللوحة ---------- */
const PUBP = SB && !preview ? SB.rpc("pros_public").catch(() => null) : Promise.resolve(null);
if (window.EVEREST_STUDIO) { window.EVEREST_STUDIO.PUB = PUBP; document.dispatchEvent(new Event("everest-pub")) } /* صور شغل النقاشين لصفحة الأفكار */
const rvCard = r => `<article class="rv"><span class="stars">${stars(r.stars || 5)}</span>${r.body ? `<p>“${esc(r.body)}”</p>` : ""}<footer><b>${esc(r.name)}</b><span>${r.verified ? '<i class="rv-ok">✓ اشترى من إفرست</i> · ' : ""}${esc(r.date || "")}</span></footer></article>`;
/* نموذج التقييم: نجوم + تعليق (لازم يكون مسجّل) */
function reviewForm(target, title, done) {
  const me = window.everestMe && everestMe();
  if (!me) { toast("سجّل بياناتك الأول عشان تقدر تقيّم"); window.everestLogin && everestLogin(); return }
  const box = document.createElement("div"); box.className = "rvmodal"; box.innerHTML = `<form class="rvbox" role="dialog" aria-modal="true"><button type="button" class="aclose" data-x aria-label="إغلاق">✕</button>
    <h3>${esc(title)}</h3><p class="muted">بتقيّم باسم <b>${esc(me.name)}</b></p>
    <div class="rv-stars" role="radiogroup" aria-label="التقييم">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-s="${n}" aria-label="${n} نجوم">★</button>`).join("")}</div>
    <textarea name="body" rows="4" maxlength="600" placeholder="اكتب رأيك (اختياري)…"></textarea>
    <p class="aerr" data-err></p><button class="btn btn-primary" type="submit">إرسال التقييم</button></form>`;
  document.body.appendChild(box); let st = 0;
  const F = box.querySelector("form"), paint = () => F.querySelectorAll("[data-s]").forEach(b => b.classList.toggle("on", +b.dataset.s <= st));
  F.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { st = +b.dataset.s; paint() });
  const close = () => box.remove(); box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-x]")) close() });
  F.onsubmit = async e => {
    e.preventDefault(); const er = F.querySelector("[data-err]"); if (!st) { er.textContent = "اختار عدد النجوم"; return }
    const btn = F.querySelector("[type=submit]"); btn.disabled = true;
    try { await SB.insert("reviews", {target, name: me.name, phone: me.phone, stars: st, body: F.body.value.trim().slice(0, 600) || null}); close(); toast("شكراً لتقييمك ✓"); done && done() }
    catch (x) { btn.disabled = false; er.textContent = /duplicate|unique/i.test(x.message) ? "إنت قيّمت قبل كده ✓ شكراً ليك" : /not registered/.test(x.message) ? "سجّل بياناتك في المتجر الأول" : /self review/.test(x.message) ? "ما ينفعش تقيّم نفسك 🙂" : /too many/.test(x.message) ? "محاولات كتير، جرّب بعد شوية" : "ما اتبعتش، جرّب تاني" }
  };
}
if ($("#revList") && SB && !preview) {
  const base = $("#revList").innerHTML, hasAdmin = (DATA.reviews || []).some(r => r.active !== false);
  const load = async () => {
    let L = []; try { L = await SB.rpc("reviews_public", {p_target: "store"}) || [] } catch (e) {}
    if (L.length) $("#revList").innerHTML = (hasAdmin ? base : "") + L.map(rvCard).join("");
    const s = L.length ? {count: L.length, rating: Math.round(L.reduce((a, r) => a + (+r.stars || 0), 0) / L.length * 10) / 10} : null;
    if (s && s.count && !S.googleRating) { $("#gScore").hidden = false; $("#gScore").innerHTML = `<b>${num(s.rating)}</b><div><span class="stars">${stars(s.rating)}</span><small class="muted" style="display:block">تقييم عملاء المتجر · ${num(s.count)} تقييم</small></div>` }
  };
  $("#revBtn").insertAdjacentHTML("beforebegin", `<button class="btn btn-primary" id="revHere" type="button">⭐ قيّمنا هنا</button> `);
  $("#revBtn").classList.replace("btn-navy", "btn-ghost-dark"); $("#revBtn").textContent = "أو على جوجل";
  $("#revHere").onclick = () => reviewForm("store", "قيّم تجربتك مع إفرست", load);
  load();
}
/* ---------- شركاء نادي إفرست: صفحة لكل فني / مهندس / مقاول ---------- */
if ($("#projects") && SB && !preview) PUBP.then(P => {
  if (!P) return;
  window.everestProjExtra && everestProjExtra(P.gallery);
  const L = (P.pros || []).filter(p => p && p.id); if (!L.length) return;
  const av = p => /^https:\/\//.test(p.avatar || "") ? `<img src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span>${esc(String(p.name || "؟").trim()[0] || "؟")}</span>`;
  const rate = p => p.count ? `<span class="stars">${stars(p.rating)}</span> <b>${num(p.rating)}</b> <small>(${num(p.count)})</small>` : `<small class="muted">لسه مفيش تقييمات</small>`;
  const role = p => [p.kind, p.specialty].filter(Boolean).join(" · ");
  $("#projects").insertAdjacentHTML("afterend", `<section id="pros"><div class="wrap">
    <div class="sec-head center"><div class="eyebrow">نادي إفرست</div><h2 class="title">فنيين ومهندسين ومقاولين بنرشّحهم</h2><p class="lead">شغلهم بدهانات جوتن وتقييمات عملائهم الحقيقية. اطلب أي حد فيهم عن طريقنا.</p></div>
    <div class="pros-grid">${L.map(p => `<a class="pro-card" href="#pro-${esc(p.id)}"><div class="pro-av">${av(p)}</div><b>${esc(p.name)}</b><small>${esc(role(p))}${p.area ? " · " + esc(p.area) : ""}</small><div class="pro-rate">${rate(p)}</div>${p.works && p.works.length ? `<div class="pro-cover"><img src="${esc(p.works[0].url)}" alt="" loading="lazy">${p.works.length > 1 ? `<i>+${num(p.works.length - 1)} صورة</i>` : ""}</div>` : ""}<span class="pro-go">شوف الشغل والتقييمات ←</span></a>`).join("")}</div>
    <div class="pro-join">👷 إنت فني أو نقاش أو مقاول؟ <button type="button" data-projoin>سجّل في نادي إفرست واعرض شغلك هنا</button></div>
  </div></section>`);
  { const qb = document.querySelector(".qb-row"); if (qb && !qb.querySelector('a[href="#pros"]')) qb.insertAdjacentHTML("beforeend", '<a href="#pros"><span>👷</span>فنيين ونقاشين</a>');
    const nav = document.querySelector("header nav .nav-more"); if (nav && !document.querySelector('header nav a[href="#pros"]')) nav.insertAdjacentHTML("beforebegin", '<a href="#pros">فنيين ونقاشين</a>') }
  document.querySelector("[data-projoin]").onclick = () => { const me = window.everestMe && everestMe(); if (me && ["فني", "مهندس", "مقاول", "تاجر", "شركة"].includes(me.type)) { toast("افتح «حسابي» واضغط «📸 ارفع صور من شغلك»"); window.everestLogin && everestLogin() } else { toast("اختار «فني» أو «مقاول» وكمّل بياناتك"); window.everestLogin && everestLogin() } };
  const open = async id => {
    const p = L.find(x => x.id === id); if (!p) return;
    document.querySelector(".pmodal")?.remove();
    const box = document.createElement("div"); box.className = "pmodal"; box.innerHTML = `<div class="pbox" role="dialog" aria-modal="true"><button type="button" class="aclose" data-x aria-label="إغلاق">✕</button>
      <div class="p-head"><div class="pro-av big">${av(p)}</div><div><h3>${esc(p.name)}</h3><div class="muted">${esc(role(p))}${p.area ? " · " + esc(p.area) : ""}</div><div class="pro-rate">${rate(p)}</div><span class="club-badge">🏅 عضو نادي إفرست</span></div></div>
      ${p.bio ? `<p class="p-bio">${esc(p.bio)}</p>` : ""}
      <div class="p-acts"><button class="btn btn-wa" type="button" data-ask>📲 اطلبه عن طريق إفرست</button><button class="btn btn-ghost-dark" type="button" data-rate>⭐ قيّمه</button><button class="btn btn-ghost-dark" type="button" data-share>🔗 شارك الصفحة</button></div>
      ${p.works && p.works.length ? `<h4>من شغله</h4><div class="p-works">${p.works.map(w => `<a href="${esc(w.url)}" target="_blank" rel="noopener"><img src="${esc(w.url)}" alt="${esc(w.title || "")}" loading="lazy">${w.title || w.area ? `<small>${esc([w.title, w.area].filter(Boolean).join(" – "))}</small>` : ""}</a>`).join("")}</div>` : ""}
      <h4>تقييمات العملاء</h4><div class="p-revs" data-revs><p class="muted">جاري التحميل…</p></div></div>`;
    document.body.appendChild(box); document.body.style.overflow = "hidden";
    const close = () => { box.remove(); document.body.style.overflow = ""; if (location.hash === "#pro-" + id) history.replaceState(null, "", location.pathname + location.search + "#pros") };
    box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-x]")) close() });
    const loadR = async () => { let R = []; try { R = await SB.rpc("reviews_public", {p_target: id}) || [] } catch (e) {} box.querySelector("[data-revs]").innerHTML = R.length ? R.map(rvCard).join("") : `<p class="muted">لسه مفيش تقييمات. اتعاملت معاه؟ قيّمه وساعد غيرك يختار.</p>` };
    box.querySelector("[data-rate]").onclick = () => reviewForm(id, `قيّم ${p.name}`, loadR);
    box.querySelector("[data-ask]").onclick = () => { close(); everestAskPro(p) };
    box.querySelector("[data-share]").onclick = e => copyTxt(location.origin + location.pathname + "#pro-" + id, e.target);
    loadR(); track("view_item", {items: [{item_id: "pro-" + id, item_name: p.name}]});
  };
  const fromHash = () => { const m = location.hash.match(/^#pro-([0-9a-f-]{36})$/); if (m) open(m[1]) };
  addEventListener("hashchange", fromHash); fromHash();
});

/* ---------- الموبايل: الأقسام الطويلة بتتفتح بضغطة (تسجيل المقاولين، الحجز والخريطة) ---------- */
if (matchMedia("(max-width:700px)").matches) {
  const FOLDS = [["#pro form", "📝 سجّل كمقاول / شركة", "pro"], ["#contact .contact-grid > :not(.info)", "📅 احجز معاينة مجانية", "contact"], ["#contact .info .map", "🗺️ افتح الخريطة", ""]];
  const opens = {};
  for (const [sel, label, sec] of FOLDS) {
    const el = document.querySelector(sel); if (!el) continue;
    el.classList.add("m-fold"); el.insertAdjacentHTML("beforebegin", `<button type="button" class="m-fold-btn mf-${sec || "map"}">${label} <i>▾</i></button>`);
    const b = el.previousElementSibling, open = o => { el.classList.toggle("open", o); b.classList.toggle("open", o); b.querySelector("i").textContent = o ? "▴" : "▾" };
    b.onclick = () => open(!el.classList.contains("open"));
    if (sec) opens[sec] = () => open(true);
  }
  /* لو العميل جه من لينك (#calc / #contact / #pro) القسم بيتفتح لوحده */
  const fromLink = h => { const k = String(h || "").split("#")[1]; if (opens[k]) opens[k]() };
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href*="#"]'); if (a) fromLink(a.getAttribute("href")) }, true);
  fromLink(location.hash);
}

/* ---------- 📦 تتبع الطلب (برقم الطلب + الموبايل) ---------- */
function openTrack() {
  document.querySelector(".tmodal")?.remove();
  const me = window.everestMe && everestMe(), lo = store.get("everest-last-order", null) || {}, lb = store.get("everest-last-booking", null) || {};
  /* آخر حاجة اتعملت على الجهاز ده (طلب أو حجز) هي اللي بتتكتب لوحدها */
  const last = lb.no && (!lo.no || (lb.no.slice(3, 7) >= lo.no.slice(3, 7))) ? lb : lo;
  const box = document.createElement("div"); box.className = "rvmodal tmodal"; box.innerHTML = `<form class="rvbox" role="dialog" aria-modal="true" novalidate><button type="button" class="aclose" data-x aria-label="إغلاق">✕</button>
    <h3>📦 تتبع طلبك أو حجزك</h3><p class="muted">اكتب رقم الطلب (بيبدأ بـ EV) أو رقم الحجز (بيبدأ بـ BK)، ورقم الموبايل.</p>
    <input name="no" dir="ltr" placeholder="EV-1127-AB12" value="${esc(last.no || "")}" autocomplete="off"><input name="ph" type="tel" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx" value="${esc(last.phone || (me && me.phone) || "")}">
    <p class="aerr" data-err></p><button class="btn btn-primary" type="submit">تابع الطلب</button><div data-res></div></form>`;
  document.body.appendChild(box);
  const F = box.querySelector("form"), close = () => { box.remove(); if (location.hash === "#track") history.replaceState(null, "", location.pathname + location.search) };
  box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-x]")) close() });
  const STEPS = [["جديد", "استلمنا طلبك"], ["اتأكد", "اتأكد"], ["اتدفع", "اتدفع"], ["بيتجهز", "بيتجهز"], ["في الطريق", "في الطريق"], ["اتسلّم", "اتسلّم"]];
  /* الحالات القديمة */
  const stageOf = (s, pay) => { const full = pay === "مدفوع بالكامل"; if (s === "مكتمل") return "اتسلّم"; if (s === "جاري التنفيذ") return full ? "بيتجهز" : "اتأكد"; if (s === "تم التواصل") return full ? "اتدفع" : "اتأكد"; if (s === "جديد" && full) return "اتدفع"; return s };
  F.onsubmit = async e => {
    e.preventDefault(); const er = F.querySelector("[data-err]"), res = F.querySelector("[data-res]"); er.textContent = ""; res.innerHTML = "";
    const no = F.no.value.trim().toUpperCase().replace(/\s+/g, ""), ph = F.ph.value.trim();
    if (/^BK-\d{4}-[A-Z0-9]{4,6}$/.test(no)) return trackBooking(no, ph, F, er, res);
    if (!/^EV-\d{4}-[A-Z0-9]{1,6}$/.test(no)) { er.textContent = "الرقم شكله كده: EV-1127-AB12 للطلبات أو BK-1127-AB12 للحجوزات"; return }
    if (!SB) { er.textContent = "التتبع مش متاح دلوقتي – كلّمنا على واتساب"; return }
    const b = F.querySelector("[type=submit]"); b.disabled = true; let t = null;
    try { t = await SB.rpc("track_order", {p_no: no, p_phone: ph}) } catch (x) { er.textContent = "في مشكلة في الاتصال، جرّب تاني" }
    b.disabled = false; if (er.textContent) return;
    if (t && t.limited) { er.textContent = "محاولات كتير، جرّب بعد شوية"; return }
    if (!t) { er.textContent = "مش لاقيين طلب بالرقم ده والموبايل ده – اتأكد منهم أو كلّمنا على واتساب"; return }
    store.set("everest-last-order", {no, phone: ph});
    const stg = stageOf(t.status, t.pay), cancel = stg === "ملغي", idx = Math.max(0, STEPS.findIndex(s => s[0] === stg));
    const due = +t.due_now || 0, fin = t.final != null ? +t.final : null, paid = +t.paid || 0;
    res.innerHTML = `<div class="trk"><div class="trk-h"><b dir="ltr">${esc(t.no)}</b><small>${new Date(t.date).toLocaleDateString(LOC, {day: "numeric", month: "long", year: "numeric"})}</small></div>
      ${cancel ? `<div class="trk-x">❌ الطلب ده اتلغى – لو عندك سؤال كلّمنا على واتساب</div>` : `<ol class="trk-s">${STEPS.map((s, i) => { const dn = i < idx || idx === STEPS.length - 1; return `<li class="${dn ? "done" : i === idx ? "now" : ""}"><i>${dn ? "✓" : i + 1}</i><span>${s[1]}</span></li>` }).join("")}</ol>`}
      <div class="trk-p">💳 الدفع: <b>${esc(t.pay || "لم يدفع")}</b>${fin != null ? ` · الإجمالي النهائي: <b>${fmt(fin)}</b>` : ""}${t.pay !== "مدفوع بالكامل" && !cancel ? (fin != null && fin - paid > 0 ? ` · المتبقي: <b>${fmt(fin - paid)}</b>` : due > 0 && !paid ? ` · مطلوب تحويل: <b>${fmt(due)}</b>` : t.mode !== "instant" ? " · <span class='muted'>هنأكد معاك السعر على واتساب</span>" : "") : ""}</div>
      ${(t.lines || []).length ? `<ul class="trk-l">${t.lines.map(l => `<li>${esc(l.name || "")}${l.pack ? " – " + esc(String(l.pack).replace(/~/g, " – ")) : ""} × ${num(+l.n || 1)}</li>`).join("")}</ul>` : ""}
      <a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(`استفسار عن طلب رقم ${t.no}`)}">اسأل عن طلبك على واتساب</a></div>`;
    track("track_order", {status: t.status});
  };
  async function trackBooking(no, ph, F, er, res) {
    if (!SB) { er.textContent = "المتابعة مش متاحة دلوقتي – كلّمنا على واتساب"; return }
    const b = F.querySelector("[type=submit]"); b.disabled = true; let t = null;
    try { t = await SB.rpc("track_booking", {p_no: no, p_phone: ph}) } catch (x) { er.textContent = "في مشكلة في الاتصال، جرّب تاني" }
    b.disabled = false; if (er.textContent) return;
    if (t && t.limited) { er.textContent = "محاولات كتير، جرّب بعد شوية"; return }
    if (!t) { er.textContent = "مش لاقيين حجز بالرقم ده والموبايل ده – اتأكد منهم أو كلّمنا على واتساب"; return }
    store.set("everest-last-booking", {no, phone: ph});
    const BS = [["جديد", "استلمنا طلبك"], ["تم التواصل", "اتأكد الميعاد"], ["جاري التنفيذ", "جاري الشغل"], ["مكتمل", "خلص ✓"]];
    const cancel = t.status === "ملغي", idx = Math.max(0, BS.findIndex(s => s[0] === t.status));
    res.innerHTML = `<div class="trk"><div class="trk-h"><b dir="ltr">${esc(t.no)}</b><small>${new Date(t.date).toLocaleDateString(LOC, {day: "numeric", month: "long", year: "numeric"})}</small></div>
      ${cancel ? `<div class="trk-x">❌ الحجز ده اتلغى – لو عايز ميعاد جديد كلّمنا على واتساب</div>` : `<ol class="trk-s">${BS.map((s, i) => { const dn = i < idx || idx === BS.length - 1; return `<li class="${dn ? "done" : i === idx ? "now" : ""}"><i>${dn ? "✓" : i + 1}</i><span>${s[1]}</span></li>` }).join("")}</ol>`}
      <ul class="trk-l">${t.pro_name ? `<li>👷 الفني المطلوب: ${esc(t.pro_name)}</li>` : ""}${t.svc ? `<li>🛠️ ${esc(t.svc)}</li>` : ""}${t.slot ? `<li>📅 الميعاد المطلوب: ${esc(t.slot)}</li>` : ""}${t.photos ? `<li>📷 ${num(t.photos)} صورة للمكان</li>` : ""}</ul>
      <a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(`استفسار عن حجز رقم ${t.no}`)}">اسأل عن حجزك على واتساب</a></div>`;
    track("track_order", {status: t.status, kind: "booking"});
  }
  if (last.no && (last.phone || (me && me.phone))) F.requestSubmit();
}
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href$="#track"]'); if (a) { e.preventDefault(); openTrack() } });
if (location.hash === "#track") setTimeout(openTrack, 300);
/* ---------- 📒 طلباتي وألواني: سجل الطلبات وأكواد الألوان على جهاز العميل ---------- */
{
  const MK = "everest-my-orders";
  const dt = t => new Date(t).toLocaleDateString(LOC, {day: "numeric", month: "long", year: "numeric"});
  const codesOf = H => { const m = new Map(); H.forEach(o => (o.items || []).forEach(i => { const c = i.c && colByCode(i.c); if (c && !m.has(c.c)) m.set(c.c, {c, at: o.at, no: o.no}) })); return [...m.values()] };
  const openMy = () => {
    const H = (store.get(MK, []) || []).filter(o => o && o.no);
    let box = $("#myModal");
    if (!box) {
      document.body.insertAdjacentHTML("beforeend", `<div class="amodal my-m" id="myModal" hidden><div class="abox" role="dialog" aria-modal="true" aria-labelledby="myT"><button class="aclose" type="button" data-myx aria-label="إغلاق">✕</button><div id="myBody"></div></div></div>`);
      box = $("#myModal");
      box.addEventListener("click", e => {
        if (e.target === box || e.target.closest("[data-myx]")) { box.hidden = true; return }
        const r = e.target.closest("[data-myre]"); if (r) { const o = (store.get(MK, []) || []).find(x => x.no === r.dataset.myre); if (!o) return; let k = 0; (o.items || []).forEach(i => { const p = byId(String(i.k).split("|")[0]); if (i.k.startsWith("sample|") || (p && !OOS(p))) { addToCart(i.k, i.n, true); k++ } }); box.hidden = true; track("reorder", {no: o.no, items: k}); if (k) { window.everestOpenCart ? everestOpenCart() : toast("اتضافوا للسلة ✓") } else toast("المنتجات دي مش متاحة دلوقتي"); return }
        const t = e.target.closest("[data-mytr]"); if (t) { const o = (store.get(MK, []) || []).find(x => x.no === t.dataset.mytr); if (o) store.set("everest-last-order", {no: o.no, phone: o.phone}); box.hidden = true; const a = document.createElement("a"); a.href = "#track"; document.body.appendChild(a); a.click(); a.remove(); return }
        if (e.target.closest("[data-myclr]")) { if (confirm("تمسح سجل الطلبات من الجهاز ده؟ (الطلبات نفسها بتفضل عندنا)")) { store.set(MK, []); openMy() } }
      });
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) box.hidden = true });
    }
    const C = codesOf(H);
    $("#myBody").innerHTML = `<h3 id="myT">📒 طلباتي وألواني</h3>
      ${!H.length ? `<p class="muted">لسه مفيش طلبات متسجّلة على الجهاز ده. أي طلب تعمله من المتجر بيتسجّل هنا لوحده بأكواد ألوانه.</p><a class="btn btn-ghost-dark" href="#track" data-myx>📦 تتبّع طلب برقمه</a>` : `
      <p class="muted my-lead">🧾 احتفظ برقم الطلب – ده إثبات الشراء لو احتجت ضمان، أو عايز تجيب نفس اللون بالظبط تاني.</p>
      ${C.length ? `<div class="my-sec">🎨 أكواد ألواني</div><div class="my-cols">${C.map(x => `<a class="my-col" href="${BASE}studio.html?c=${encodeURIComponent(x.c.c)}" title="${esc(x.c.n)}"><i style="background:${esc(x.c.h)}"></i><span><b dir="ltr">${esc(x.c.c)}</b><small>${esc(x.c.n)}</small></span></a>`).join("")}</div>
        <a class="btn btn-wa my-wa" target="_blank" rel="noopener" href="${esc(wa("أكواد ألوان جوتن بتاعتي من إفرست:\n" + C.map(x => `• ${x.c.n} – كود ${x.c.c}`).join("\n")))}">💬 ابعت الأكواد للنقاش</a>` : ""}
      <div class="my-sec">🛒 طلباتي (${num(H.length)})</div>
      ${H.map(o => `<div class="my-o"><div class="my-oh"><b dir="ltr">${esc(o.no)}</b><small>${esc(dt(o.at))}</small></div>
        <ul>${(o.items || []).map(i => { const c = i.c && colByCode(i.c), ip = byId(String(i.k).split("|")[0]), nm = String(i.k).startsWith("sample|") ? "عيّنة لون" : ip ? (EN && ip.en ? ip.en : ip.ar) : i.t; return `<li>${c ? `<i style="background:${esc(c.h)}"></i>` : ""}<span>${esc(nm)}${i.pk ? " – " + esc(i.pk) : ""}${i.c ? ` <b dir="ltr">${esc(i.c)}</b>` : ""} × ${num(i.n)}</span></li>` }).join("")}</ul>
        <div class="my-of"><span>${o.total ? (o.unknown ? "≈ " : "") + fmt(o.total) : ""}</span><button type="button" class="btn btn-sm btn-primary" data-myre="${esc(o.no)}">🔁 اطلبه تاني</button><button type="button" class="btn btn-sm btn-ghost-dark" data-mytr="${esc(o.no)}">📦 تتبّع</button></div></div>`).join("")}
      <button type="button" class="my-clr" data-myclr>مسح السجل من الجهاز ده</button>`}`;
    box.hidden = false;
  };
  window.everestMyOrders = openMy;
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href$="#myorders"]'); if (a) { e.preventDefault(); openMy() } });
  if (location.hash === "#myorders") setTimeout(openMy, 300);
  addEventListener("hashchange", () => { if (location.hash === "#myorders") { openMy(); try { history.replaceState(null, "", location.pathname + location.search) } catch (e) {} } });
  const fa = document.querySelector('footer a[href="studio.html"], footer a[href$="#calc"]'), ul = fa && fa.closest("ul");
  if (ul && !ul.querySelector('a[href$="#myorders"]')) ul.insertAdjacentHTML("beforeend", '<li><a href="#myorders">📒 طلباتي وألواني</a></li>');
  if (ul) ul.insertAdjacentHTML("beforeend", [["about.html", "من نحن", "About us"], ["learn.html", "اتعلم النقاشة", "Learn painting"], [(document.querySelector("#faq") ? "#faq" : "./#faq"), "الأسئلة الشائعة", "FAQ"]].map(([h, ar, en]) => `<li><a href="${h[0] === "#" ? h : BASE + h}" data-noi18n>${EN ? en : ar}</a></li>`).join(""));
}
{ /* لينك في الفوتر */ const ul = [...document.querySelectorAll("footer h4")].find(h => h.textContent.trim() === "روابط"); if (ul && ul.nextElementSibling) ul.nextElementSibling.insertAdjacentHTML("afterbegin", '<li><a href="#track">📦 تتبع طلبك</a></li>') }

/* شريط «الطلبات متوقفة مؤقتاً» */
if (MT && MT.mode === "orders") { const hdr = $("#siteHeader") || document.querySelector("header.main"); if (hdr) hdr.insertAdjacentHTML("afterbegin", `<div class="promo promo-red mt-bar" role="status"><div class="wrap"><span class="pr-t">⏳ ${esc(MT.msg || "بنحدّث الأسعار – الطلب أونلاين متوقف مؤقتاً")}${MT.until ? " · راجعين " + esc(mtWhen(MT.until)) : ""}</span><a class="pr-go" href="${wa("أهلاً، عايز أطلب من إفرست")}" target="_blank" rel="noopener">اطلب على واتساب ←</a></div></div>`) }
/* ---------- 📣 شريط العرض فوق الصفحة (من اللوحة) + عدّاد ---------- */
{
  const P = S.promo || {}, until = P.until ? new Date(P.until) : null, key = "everest-promo-hide:" + String(P.text || "").length + ":" + (P.until || "");
  let hidden = false; try { hidden = sessionStorage.getItem(key) === "1" } catch (e) {}
  const okLink = u => /^(#[\w-]+|https?:\/\/[^\s"'<>]+|\?[\w=&%-]+#?[\w-]*)$/.test(String(u || ""));
  const hdr = $("#siteHeader") || document.querySelector("header.main");
  if (P.on && P.text && (!until || isNaN(until) || until > Date.now()) && !hidden && hdr) {
    hdr.insertAdjacentHTML("afterbegin", `<div class="promo promo-${["gold", "red", "blue", "green"].includes(P.color) ? P.color : "gold"}" role="region" aria-label="عرض"><div class="wrap"><span class="pr-t">${esc(P.text)}</span>${until && !isNaN(until) ? '<b class="pr-cd" aria-live="off"></b>' : ""}${okLink(P.link) ? `<a class="pr-go" href="${esc(P.link)}">${esc(P.cta || "اطلب دلوقتي")} ←</a>` : ""}<button class="pr-x" type="button" aria-label="إخفاء العرض">✕</button></div></div>`);
    const bar = hdr.querySelector(".promo"), cd = bar.querySelector(".pr-cd");
    bar.querySelector(".pr-x").onclick = () => { bar.remove(); try { sessionStorage.setItem(key, "1") } catch (e) {} };
    if (cd) { const tick = () => { let s = Math.floor((until - Date.now()) / 1000); if (s <= 0) { bar.remove(); clearInterval(iv); return } const d = Math.floor(s / 86400); s %= 86400; const p = n => String(n).padStart(2, "0"); cd.textContent = (d ? `${num(d)} يوم ` : "") + `${p(Math.floor(s / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}` }; const iv = setInterval(tick, 1000); tick() }
    track("view_promotion", {promotion_name: String(P.text).slice(0, 60)});
  }
}

/* ---------- حجز المعاينة بالتقويم ---------- */
if ($("#days")) {
  const DN = ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  const MN = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const now = cairoNow(), days = [];
  for (let i = 0; days.length < (S.bookingDaysAhead || 14) && i < 40; i++) { const d = new Date(now); d.setDate(now.getDate() + i); if (!S.closedDays.includes(d.getDay())) days.push(d) }
  let day = 0, slot = null;
  const fmtSlot = t => { const [h, m] = t.split(":").map(Number); return `${num(h > 12 ? h - 12 : h)}:${m ? num(m) : "٠٠"} ${h < 12 ? "ص" : "م"}` };
  const slotsFor = d => (S.bookingSlots || []).filter(t => { if (d.toDateString() !== now.toDateString()) return true; return +t.split(":")[0] > now.getHours() + 1 });
  const renderDays = () => $("#days").innerHTML = days.map((d, i) => `<button type="button" data-i="${i}" class="${i === day ? "on" : ""}"><small>${i === 0 && d.toDateString() === now.toDateString() ? "اليوم" : DN[d.getDay()]}</small><b>${num(d.getDate())}</b><small>${MN[d.getMonth()]}</small></button>`).join("");
  const renderSlots = () => { const s = slotsFor(days[day]); if (!s.includes(slot)) slot = null; $("#slots").innerHTML = s.length ? s.map(t => `<button type="button" data-t="${t}" class="${t === slot ? "on" : ""}">${fmtSlot(t)}</button>`).join("") : `<p class="muted" style="grid-column:1/-1">لا توجد مواعيد متبقية اليوم، اختار يوماً آخر.</p>` };
  $("#days").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) return; day = +b.dataset.i; renderDays(); renderSlots() });
  $("#slots").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; slot = b.dataset.t; renderSlots() });
  if (!slotsFor(days[0]).length && days.length > 1) day = 1;
  renderDays(); renderSlots();
  /* صور المكان (اختياري – بتوصل للأدمن بس) */
  if (SB && !preview) {
    const btn = $("#bookForm > .btn-wa");
    btn && btn.insertAdjacentHTML("beforebegin", photoPickHTML("bkPh"));
    bindPhotoPick($("#bookForm"));
  }
  $("#bookForm").addEventListener("submit", async e => {
    e.preventDefault(); if (!slot) return toast("اختار الساعة المناسبة أولاً");
    const F = e.target, f = new FormData(F), d = days[day], when = `${DN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]} – ${fmtSlot(slot)}`;
    track("generate_lead", {lead_type: "booking", service: f.get("svc")});
    const waTxt = no => `طلب حجز معاينة 📅${no ? "\nرقم الحجز: " + no : ""}\nالموعد: ${when}\nالاسم: ${f.get("name")}\nالهاتف: ${f.get("phone")}\nالمنطقة: ${f.get("area") || "-"}\nالخدمة: ${f.get("svc")}\nتفاصيل: ${f.get("msg") || "-"}`;
    /* من غير Supabase: زي الأول – واتساب على طول */
    if (!SB || preview) { logEvent("booking", {name: f.get("name"), phone: f.get("phone"), area: f.get("area"), details: `الموعد: ${when}\nالخدمة: ${f.get("svc")}\n${f.get("msg") || ""}`}); window.open(wa(waTxt("")), "_blank"); return }
    const b = F.querySelector("[type=submit], .btn-wa"); b.disabled = true;
    const r = await saveBooking(F, {name: f.get("name"), phone: f.get("phone"), area: f.get("area"), details: `الموعد: ${when}\nالخدمة: ${f.get("svc")}\n${f.get("msg") || ""}`});
    b.disabled = false;
    if (!r.ok) { window.open(wa(waTxt("")), "_blank"); return }
    bookDone(r.no, f.get("phone"), waTxt(r.no), r.photos); F.reset(); slot = null; renderSlots(); resetPhotoPick(F);
  });
}

/* ---------- 📅 أدوات الحجز المشتركة (حجز المعاينة + طلب فني من نادي إفرست) ---------- */
function photoPickHTML(id) { return `<div class="bk-ph"><label for="${id}">📷 صور المكان <small>(اختياري – لحد ٤ صور، بتساعدنا نجهّز المعاينة)</small></label><input id="${id}" type="file" accept="image/*" multiple data-phpick><div class="bk-thumbs" data-phthumbs></div></div>` }
function bindPhotoPick(F) {
  const inp = F && F.querySelector("[data-phpick]"); if (!inp) return;
  inp.onchange = () => {
    const L = [...inp.files].filter(x => /^image\//.test(x.type)).slice(0, 4);
    if (inp.files.length > 4) toast("بنرفع أول ٤ صور بس");
    F._photos = L;
    F.querySelector("[data-phthumbs]").innerHTML = L.map(x => `<img src="${URL.createObjectURL(x)}" alt="">`).join("");
  };
}
function resetPhotoPick(F) { if (!F) return; F._photos = []; const t = F.querySelector("[data-phthumbs]"); if (t) t.innerHTML = "" }
const shrinkImg = file => new Promise(res => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onerror = () => { URL.revokeObjectURL(url); res(file) };
  img.onload = () => { const s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(b => res(b && (b.size < file.size || file.size > 3e6) ? new File([b], "x.jpg", {type: "image/jpeg"}) : file), "image/jpeg", .82) };
  img.src = url;
});
const bookNo = () => { const d = cairoNow(), A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(4)); return "BK-" + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + [...r].map(x => A[x % A.length]).join("") };
/* بيرفع الصور (لو فيه) وبعدين بيسجّل الحجز برقم – لو الرفع فشل الحجز بيتسجّل من غير صور */
async function saveBooking(F, o, extra = {}) {
  const no = bookNo(), photos = [], L = (F && F._photos) || [];
  if (L.length) {
    const dir = "b/" + (crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16))) + "/";
    toast("جاري رفع الصور… ثواني");
    for (const [i, x] of L.entries()) {
      try { const f = await shrinkImg(x), ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg", path = dir + (i + 1) + "." + ext; await SB.upload("visits", path, f); photos.push(path) } catch (e) { console.warn("visit photo:", e.message) }
    }
    if (photos.length < L.length) toast(photos.length ? `اترفع ${num(photos.length)} من ${num(L.length)} صور` : "الصور ما اترفعتش – الحجز هيتسجّل من غيرها");
  }
  const ok = await logEvent("booking", Object.assign({}, o, {pay: Object.assign({no}, photos.length ? {photos} : {}, extra)}));
  if (ok) store.set("everest-last-booking", {no, phone: o.phone});
  return {ok, no, photos: photos.length};
}
function bookDone(no, phone, waTxt, photos) {
  document.querySelector(".bkdone")?.remove();
  const box = document.createElement("div"); box.className = "rvmodal bkdone"; box.innerHTML = `<div class="rvbox" role="dialog" aria-modal="true"><button type="button" class="aclose" data-x aria-label="إغلاق">✕</button>
    <div class="bk-ok">✅</div><h3>طلبك اتسجّل</h3><p class="muted">رقم الحجز بتاعك – احتفظ بيه علشان تتابع الحالة:</p>
    <div class="bk-no" dir="ltr">${esc(no)}</div>${photos ? `<p class="muted">📷 اتبعت ${num(photos)} صورة للمكان</p>` : ""}
    <p class="muted">هنكلّمك على واتساب نأكد الميعاد. لو مستعجل ابعتلنا دلوقتي:</p>
    ${S.whatsapp ? `<a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(waTxt)}">أكّد على واتساب</a>` : ""}
    <a class="btn btn-ghost-dark" href="#track" data-x>📍 تابع حجزك</a></div>`;
  document.body.appendChild(box);
  box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-x]")) box.remove() });
}
/* طلب فني / مقاول من نادي إفرست → بيتسجّل حجز باسمه ويوصل اللوحة */
window.everestAskPro = p => {
  const me = (window.everestMe && everestMe()) || {};
  document.querySelector(".askpro")?.remove();
  const box = document.createElement("div"); box.className = "rvmodal askpro"; box.innerHTML = `<form class="rvbox" role="dialog" aria-modal="true"><button type="button" class="aclose" data-x aria-label="إغلاق">✕</button>
    <h3>📲 اطلب ${esc(p.name)} عن طريق إفرست</h3><p class="muted">ابعت تفاصيل الشغل، وإحنا هنتواصل معاك ومعاه ونرتّب المعاينة.</p>
    <input name="name" required maxlength="80" placeholder="اسمك" value="${esc(me.name || "")}">
    <input name="phone" type="tel" dir="ltr" inputmode="tel" required pattern="[0-9+ ]{10,15}" placeholder="01xxxxxxxxx" value="${esc(me.phone || "")}">
    <input name="area" maxlength="120" placeholder="المنطقة (مثال: عين شمس، مدينة نصر…)">
    <select name="job" required><option value="">نوع الشغل</option><option>دهان شقة كاملة</option><option>دهان أوضة أو أكتر</option><option>واجهة / خارجي</option><option>تأثيرات ديكورية</option><option>ورق حائط</option><option>عزل</option><option>شغل تاني</option></select>
    <textarea name="msg" rows="3" maxlength="600" placeholder="تفاصيل: المساحة، الحالة، الميعاد المناسب…"></textarea>
    ${SB && !preview ? photoPickHTML("apPh") : ""}
    <p class="aerr" data-err></p><button class="btn btn-primary" type="submit">ابعت الطلب</button></form>`;
  document.body.appendChild(box);
  const F = box.querySelector("form"); bindPhotoPick(F);
  box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-x]")) box.remove() });
  F.onsubmit = async e => {
    e.preventDefault(); const f = new FormData(F), b = F.querySelector("[type=submit]");
    const det = `👷 طلب فني من نادي إفرست: ${p.name}${p.kind ? " (" + p.kind + ")" : ""}\nالخدمة: ${f.get("job")}\n${f.get("msg") || ""}`;
    const waTxt = no => `أهلاً، عايز أطلب ${p.kind || "الفني"} ${p.name} من نادي إفرست 👷${no ? "\nرقم الطلب: " + no : ""}\nالاسم: ${f.get("name")}\nالهاتف: ${f.get("phone")}\nالمنطقة: ${f.get("area") || "-"}\nنوع الشغل: ${f.get("job")}\nتفاصيل: ${f.get("msg") || "-"}`;
    track("generate_lead", {lead_type: "pro_request", item_id: "pro-" + p.id});
    if (!SB || preview) { window.open(wa(waTxt("")), "_blank"); box.remove(); return }
    b.disabled = true;
    const r = await saveBooking(F, {name: f.get("name"), phone: f.get("phone"), area: f.get("area"), details: det}, {pro: p.id});
    b.disabled = false;
    if (!r.ok) { F.querySelector("[data-err]").textContent = "ما اتبعتش – جرّب تاني أو كلّمنا واتساب"; return }
    box.remove(); bookDone(r.no, f.get("phone"), waTxt(r.no), r.photos);
  };
};

/* ---------- تسجيل المقاولين ---------- */
if ($("#proForm")) $("#proForm").addEventListener("submit", e => {
  e.preventDefault(); const f = new FormData(e.target);
  track("generate_lead", {lead_type: "wholesale"});
  logEvent("wholesale", {name: f.get("name"), phone: f.get("phone"), details: `الشركة: ${f.get("company") || "-"}\nالنشاط: ${f.get("type")}\nالاستهلاك الشهري: ${f.get("volume")}`});
  window.open(wa(`طلب تسجيل مقاول / جملة 🏗️\nالاسم: ${f.get("name")}\nالشركة: ${f.get("company") || "-"}\nالهاتف: ${f.get("phone")}\nالنشاط: ${f.get("type")}\nالاستهلاك الشهري: ${f.get("volume")}`), "_blank");
});

/* ---------- تأثيرات: الهيدر الذكي والظهور عند التمرير ---------- */
const hdr = $("#siteHeader");
if (hdr && !document.body.classList.contains("inner")) {
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY, heroH = ($(".hero") || {}).offsetHeight || 400;
    hdr.classList.toggle("solid", y > 140);
    hdr.classList.toggle("hide", y > heroH * .6 && y > lastY && !$("#nav").classList.contains("open"));
    lastY = y;
  };
  addEventListener("scroll", onScroll, {passive: true}); onScroll();
}
$$(".sec-head, .pkg, .svc .s, .proj figure, .rv, .faq details, .info .box, .calc-grid > *, .viz-grid > *, .pro-grid > *").forEach(el => el.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target) } }), {rootMargin: "0px 0px -8% 0px"});
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (el.matches(".pkg,.svc .s,.proj figure,.rv") ? (i % 4) * 90 : 0) + "ms"; io.observe(el) });
} else $$(".reveal").forEach(el => el.classList.add("in"));
{ const s = document.createElement("script"); s.src = BASE + "assets/fx.js?v=9"; s.defer = true; document.body.appendChild(s) }

/* ---------- صفحة المنتج (p/*.html) ---------- */
const pid = document.body.dataset.product || (document.body.dataset.dynamic && new URLSearchParams(location.search).get("id"));
const PD = pid && byId(pid);
if (EN && PD && PD.en) document.title = `${PD.en} | Everest Paints – Jotun dealer`;
/* منتج اتغيّر كوده في اللوحة (مثلاً اتعمل منه نسخة «-copy»): الصفحة القديمة بتحوّل للصفحة الشغالة */
if (pid && (!PD || PD.active === false)) {
  const alt = P.find(p => p.id !== pid && p.id.startsWith(pid + "-"));
  if (alt) { const q = new URLSearchParams(location.search); q.delete("id"); const u = pageUrl(alt), s = q.toString(); location.replace(u + (s ? (u.includes("?") ? "&" : "?") + s : "")) }
}
if (document.body.dataset.dynamic) {
  if (!PD) { $(".pd").innerHTML = `<div class="empty">المنتج غير موجود. <a class="ulink" href="${BASE}#shop">ارجع للمتجر</a></div>` }
  else {
    const CN = {interior: "دهانات داخلية", deco: "تأثيرات ديكورية", exterior: "دهانات خارجية", prep: "تأسيس ومعاجين", wood: "دهانات أخشاب", industrial: "دهانات صناعية"};
    document.title = EN ? `${PD.en} | Everest Paints – Jotun dealer` : `${PD.ar} ${PD.en} | إفرست للدهانات`;
    $("#pdGal").innerHTML = SRC(PD) ? `<img src="${esc(SRC(PD).replace("width=440", "width=800"))}" alt="${esc(PD.en)}">` : `<div style="transform:scale(1.8)">${canHTML(PD.id)}</div>`;
    $("#pdLine").textContent = PD.line || ""; $("#pdName").textContent = PD.ar; $("#pdEn").textContent = PD.en || ""; $("#pdDesc").textContent = PD.d || "";
    $("#pdCrumb").textContent = PD.ar; $("#pdCat").textContent = CN[PD.cat] || catLabel(PD.cat) || "المنتجات";
    if (!isJ(PD)) { $("#pdLine").textContent = brandOf(PD) + (PD.line && PD.line !== brandOf(PD) ? " · " + PD.line : ""); const ul = $("#pdCov") && $("#pdCov").parentElement; if (ul) ul.innerHTML = `<li>✓ منتج أصلي من إفرست للدهانات</li><li>✓ مناسب لتجهيز وتشطيب أعمال الدهان</li>` }
    $("#pdFeats").innerHTML = (PD.f || []).map(x => `<span>${esc(x)}</span>`).join("");
    if (isJ(PD) && $("#pdCov")) $("#pdCov").textContent = `✓ تغطية تقريبية ${PD.cov} م² لكل ${PD.u} للطبقة الواحدة`;
    if (PD.url) { $("#pdSpec").href = J + PD.url; $("#pdSpec").style.display = "" }
  }
}
if (PD && $("#pdBuy")) {
  $("#pdAdd").textContent = OOS(PD) ? "🔔 نبّهني لما يتوفر" : !hasPrice(PD) ? "أضف لطلب السعر" : "أضف للسلة";
  if (OOS(PD)) $("#pdAdd").insertAdjacentHTML("beforebegin", '<p class="pd-oos">⛔ المنتج ده خلصان حالياً – سيب رقمك وهنبلّغك أول ما يرجع.</p>');
  track("view_item", {currency: "EGP", value: packPrice(PD, keyOf(PD)) || 0, items: [{item_id: PD.id, item_name: PD.en}]});
  const draw = () => { $("#pdSizes").innerHTML = sizesHTML(PD) + colorHTML(PD); $("#pdPrice").outerHTML = cardPrice(PD).replace('class="price"', 'class="price" id="pdPrice"') + (S.priceNote ? `<small class="muted" style="display:block">${esc(S.priceNote)}</small>` : "") };
  $("#pdSizes").addEventListener("click", e => { const b = e.target.closest("[data-pack]"), c = e.target.closest("[data-color]"); if (b) pickPack(PD, b.dataset.pack); else if (c) pickColor(PD, c.dataset.color === "1"); else return; draw() });
  $("#pdAdd").onclick = () => { if (OOS(PD)) { notifyMe(PD); return } addToCart(PD.id + "|" + keyOf(PD), 1, true); window.everestOpenCart && everestOpenCart(); focusCode() };
  $("#pdAsk").href = wa(`مرحباً، أستفسر عن ${PD.ar} (${PD.en})`);
  /* ?pack=8لتر: لينك جوجل شوبينج بيفتح على نفس العبوة وسعرها */
  { const qp = new URLSearchParams(location.search).get("pack"); if (qp && PK(PD).some(k => pkKey(k) === qp)) pickPack(PD, qp) }
  draw();
}

/* ---------- المقارنة: شريط تحت + جدول ---------- */
{
  const CATN = {interior: "دهانات داخلية", deco: "تأثيرات ديكورية", exterior: "دهانات خارجية", prep: "تأسيس ومعاجين", wood: "دهانات أخشاب", industrial: "دهانات صناعية"};
  const saveC = () => { store.set(CMP_K, CMP); $$("[data-cmp]").forEach(b => { const on = CMP.includes(b.dataset.cmp); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on) }); bar() };
  document.body.insertAdjacentHTML("beforeend", `<div class="cmpbar" id="cmpBar" hidden><div class="cmp-th" id="cmpTh"></div><button type="button" class="btn btn-primary btn-sm" id="cmpGo">قارن دلوقتي</button><button type="button" class="cmp-x" id="cmpClr" aria-label="امسح المقارنة">✕</button></div>`);
  function bar() {
    const b = $("#cmpBar"); b.hidden = !CMP.length;
    $("#cmpTh").innerHTML = CMP.map(byId).filter(Boolean).map(p => `<span title="${esc(p.ar)}">${SRC(p) ? `<img src="${esc(SRC(p))}" alt="">` : `<i style="background:${esc(p.col || "#ccc")}"></i>`}</span>`).join("") + `<small>${CMP.length < 2 ? "اختار منتج كمان عشان تقارن" : num(CMP.length) + " منتجات"}</small>`;
    $("#cmpGo").disabled = CMP.length < 2;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-cmp]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    const id = b.dataset.cmp;
    if (CMP.includes(id)) CMP = CMP.filter(x => x !== id);
    else { if (CMP.length >= 3) { toast("تقدر تقارن 3 منتجات بس – شيل واحد الأول"); return } CMP.push(id); if (CMP.length === 1) toast("اختار منتج تاني للمقارنة ⇄") }
    saveC();
  }, true);
  $("#cmpClr").onclick = () => { CMP = []; saveC() };
  $("#cmpGo").onclick = () => {
    const L = CMP.map(byId).filter(Boolean); if (L.length < 2) return;
    track("compare", {items: L.map(p => p.id).join(",")});
    const yes = "✓", no = "—", row = (t, f) => `<tr><th>${t}</th>${L.map(p => `<td>${f(p)}</td>`).join("")}</tr>`;
    const m = document.createElement("div"); m.className = "cmpmodal"; m.innerHTML = `<div class="cmpbox" role="dialog" aria-modal="true" aria-label="مقارنة المنتجات"><button type="button" class="aclose" data-x aria-label="إغلاق">✕</button><h3>مقارنة المنتجات</h3><div class="cmp-scroll"><table class="cmpt">
      <tr><th></th>${L.map(p => `<td class="cmp-h"><a href="${pageUrl(p)}">${SRC(p) ? `<img src="${esc(SRC(p))}" alt="">` : canHTML(p.id)}<b>${esc(p.ar)}</b></a><small>${esc(p.en || "")}</small></td>`).join("")}</tr>
      ${row("القسم", p => esc(CATN[p.cat] || catLabel(p.cat)))}
      ${row("الماركة / الخط", p => esc(brandOf(p) + (p.line && p.line !== brandOf(p) ? " · " + p.line : "")))}
      ${row("التشطيب", p => { const F = finOf(p); return FINS.filter(([k]) => F.has(k)).map(x => x[1]).join("، ") || no })}
      ${row("المميزات", p => (p.f || []).map(esc).join("<br>") || no)}
      ${row("التغطية للطبقة", p => +p.cov > 0 ? `${num(p.cov)} م² / ${esc(uName(p.u))}` : no)}
      ${row("العبوات", p => PK(p).filter(k => isWhite(k)).map(pkLabel).join("، ") || no)}
      ${row("يبدأ من", p => PLOCK() ? "🔒" : unitPrice(p) != null ? `${fmt(unitPrice(p))} / ${esc(uName(p.u))}` : "عند الطلب")}
      ${row("تكلفة المتر (طبقة)", p => PLOCK() ? "🔒" : m2Cost(p) != null ? fmt(Math.max(1, m2Cost(p))) : no)}
      ${row("ألوان جوتن", p => tintable(p) ? "✓ أي لون بسعر فوري" : canTint(p) ? "✓ بالمزج (السعر بيتأكد)" : no)}
      <tr><th></th>${L.map(p => `<td><button type="button" class="btn btn-primary btn-sm" data-cadd="${esc(p.id)}">${hasPrice(p) ? "أضف للسلة" : "اطلب السعر"}</button></td>`).join("")}</tr>
    </table></div></div>`;
    document.body.appendChild(m); document.body.style.overflow = "hidden";
    const close = () => { m.remove(); document.body.style.overflow = "" };
    m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-x]")) return close(); const a = e.target.closest("[data-cadd]"); if (a) { const p = byId(a.dataset.cadd); close(); addSel(p) } });
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k) } });
    void yes;
  };
  bar();
}

/* ---------- صفحة المنتج: المواصفات، محتاج كام؟، طريقة الاستخدام، هتحتاج معاه، منتجات مشابهة، شفتها قريب ---------- */
if (PD && $(".pd") && !$("#pdx")) {
  const SEEN_K = "everest-seen", seen = (store.get(SEEN_K, []) || []).filter(id => id !== PD.id && byId(id));
  store.set(SEEN_K, [PD.id, ...seen].slice(0, 10));
  const isPrep = PD.cat === "prep", c0 = isPrep ? 1 : 2;
  const HOW = {
    interior: ["نضّف الحيطة من التراب والدهون وسيبها تنشف كويس.", "عالج الشروخ والعيوب بالمعجون، وبعد ما ينشف صنفر لحد ما السطح يبقى ناعم.", "اعمل طبقة برايمر عشان الدهان يمسك ويوفّر في الكمية.", "اطلي طبقتين بالرولة أو الفرشاة، وسيب كل طبقة تنشف قبل اللي بعدها (الوقت في المواصفات الفنية)."],
    exterior: ["اغسل الواجهة ونضّفها من التراب والطحالب والأجزاء الضعيفة.", "عالج الشروخ (كراك فيكس) وسيب المحارة الجديدة تنشف تماماً.", "طبقة برايمر مقاوم للقلوية.", "طبقتين من الدهان، وتجنّب الدهان وقت المطر أو الشمس الحامية أو الهوا الشديد."],
    deco: ["جهّز الحيطة كويس: معجون وصنفرة وبرايمر.", "اطلي الطبقة الأساسية المناسبة للتأثير.", "نفّذ التأثير بالأدوات الخاصة بيه (مسطرين / فرشاة / إسفنجة) حسب النظام.", "التأثيرات الديكورية محتاجة إيد خبيرة – نقدر نرشحلك فني معتمد."],
    prep: ["نضّف السطح من التراب والدهون.", "طبّق المنتج بالكمية المناسبة لحالة السطح.", "سيبه ينشف تماماً وصنفر لو محتاج.", "كمّل بعدها بالدهان النهائي."],
    wood: ["صنفر الخشب في اتجاه الألياف ونضّف التراب.", "اطلي طبقة رقيقة في اتجاه الألياف.", "صنفرة خفيفة بين الطبقات.", "طبقتين أو تلاتة حسب الحماية المطلوبة."],
    industrial: ["نضّف السطح من الزيوت والصدأ (صنفرة / تنظيف ميكانيكي).", "طبقة برايمر مناسب للمعدن أو الأرضية.", "طبّق المنتج حسب ورقة البيانات الفنية.", "التزم بوقت المعالجة قبل الاستخدام."]
  }[PD.cat];
  const XS = {interior: ["emulsion-primer", "pva-primer", "putty", "jotun-stucco", "jotun-prefix"], deco: ["emulsion-primer", "pva-primer", "putty", "jotun-stucco"], exterior: ["js-alkali-primer", "block-filler", "crack-fix", "penetrating-sealer"], industrial: ["barrier"], prep: []}[PD.cat] || [];
  const ok = p => p && p.active !== false && p.id !== PD.id;
  const need = [...new Set([...XS, ...(Array.isArray(S.suggest) ? S.suggest : [])])].map(byId).filter(ok).slice(0, 4);
  const sim = P.filter(p => ok(p) && p.cat === PD.cat && !need.includes(p)).sort((a, b) => (b.line === PD.line) - (a.line === PD.line) || (b.best ? 1 : 0) - (a.best ? 1 : 0)).slice(0, 4);
  const recent = seen.map(byId).filter(p => ok(p) && p.active !== false).slice(0, 4);
  const F = finOf(PD), whites = PK(PD).filter(k => isWhite(k));
  const spec = [
    ["القسم", catLabel(PD.cat)], ["الماركة / الخط", brandOf(PD) + (PD.line && PD.line !== brandOf(PD) ? " · " + PD.line : "")],
    ["التشطيب", FINS.filter(([k]) => F.has(k)).map(x => x[1]).join("، ")],
    ["التغطية", +PD.cov > 0 ? `حوالي ${num(PD.cov)} م² لكل ${uName(PD.u)} للطبقة` : ""],
    ["الطبقات المقترحة", HOW ? (isPrep ? "طبقة واحدة" : "طبقتين") : ""],
    ["العبوات", whites.map(pkLabel).join("، ")],
    ["الألوان", tintable(PD) ? "أبيض + أي لون من كتالوج جوتن بسعر فوري" : canTint(PD) ? "أبيض + أي لون بالمزج (السعر بيتأكد)" : ""]
  ].filter(r => r[1]);
  const box = (t, h) => `<div class="pdx-box"><h3>${t}</h3>${h}</div>`;
  const row = (t, L) => L.length ? `<div class="pdx-sec"><h3>${t}</h3><div class="products pdx-row">${L.map(cardHTML).join("")}</div></div>` : "";
  const calcOn = +PD.cov > 0 && whites.length;
  $(".pd").insertAdjacentHTML("afterend", `<section class="pdx" id="pdx">
    ${canTint(PD) ? `<a class="pdx-studio" href="${BASE}studio.html"><span>🎨</span><div><b>محتار في اللون؟</b><small>شوف الألوان اللي بتليق على بعض وجرّبها على صورة أوضتك في استوديو الألوان</small></div><i>←</i></a>` : ""}
    <div class="pdx-grid">
      ${calcOn ? box("🧮 محتاج كام؟", `<div class="pdx-calc"><label>مساحة الحيطان (م²)<input id="xA" type="number" min="1" step="1" value="30" inputmode="decimal"></label><label>الطبقات<select id="xC">${[1, 2, 3].map(n => `<option value="${n}"${n === c0 ? " selected" : ""}>${num(n)}</option>`).join("")}</select></label></div>
        <small class="muted">مش عارف المساحة؟ (الطول + العرض) × 2 × الارتفاع. <a class="ulink" href="${BASE}#calc">الحاسبة الكاملة ←</a></small>
        <div class="pdx-res" id="xR"></div><button type="button" class="btn btn-primary btn-sm" id="xAdd">أضف الكمية دي للسلة</button>`) : ""}
      ${spec.length ? box("📋 المواصفات", `<table class="pdx-spec">${spec.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join("")}</table>${PD.url ? `<a class="ulink" style="font-size:14px" href="${J + PD.url}" target="_blank" rel="noopener">ورقة البيانات الفنية على موقع جوتن ↗</a>` : ""}`) : ""}
      ${HOW ? box("🖌️ طريقة الاستخدام", `<ol class="pdx-how">${HOW.map(x => `<li>${x}</li>`).join("")}</ol><small class="muted">محتاج حد ينفّذ؟ <a class="ulink" href="${BASE}#contact">احجز معاينة</a></small>`) : ""}
    </div>
    ${row("🧰 هتحتاج معاه", need)}${row("منتجات مشابهة", sim)}${row("شفتها قريب", recent)}
  </section>`);
  if (calcOn) {
    let last = null;
    const calc = () => {
      const a = Math.max(0, +$("#xA").value || 0), c = +$("#xC").value || c0, qty = +(a * c / PD.cov * 1.05).toFixed(1), plan = qty > 0 ? packPlan(PD, qty) : null;
      const col = colorOn[PD.id] && canTint(PD), cost = plan ? planCost(plan) : null; last = {plan, col};
      $("#xR").innerHTML = !qty ? "اكتب المساحة" : `<b>${num(qty)} ${esc(uName(PD.u))}</b>${plan ? ` = ${planTxt(plan)}` : ""}<small>${PLOCK() ? "🔒 سجّل وشوف التكلفة" : col ? "🎨 السعر النهائي بيظهر لما تكتب كود اللون في السلة" : cost != null ? "التكلفة التقريبية: " + fmt(cost) : "السعر عند الطلب"}</small>`;
      $("#xAdd").disabled = !plan;
    };
    $("#xA").addEventListener("input", calc); $("#xC").addEventListener("change", calc);
    $("#pdSizes") && $("#pdSizes").addEventListener("click", () => setTimeout(calc, 0));
    $("#xAdd").onclick = () => { if (!last || !last.plan) return; last.plan.forEach(x => addToCart(PD.id + "|" + pkKey(x.k) + (last.col ? CSUF : ""), x.n, true)); track("pd_calc_add", {item: PD.id}); window.everestOpenCart && everestOpenCart(); if (last.col) focusCode() };
    calc();
  }
}

/* ---------- تصميم وتطوير: داش تكنولوجي (في آخر الفوتر في كل الصفحات) ---------- */
{
  const ft = document.querySelector("footer.site .wrap");
  /* شارك المتجر: اسم الموقع + QR + مشاركة */
  if (ft && !document.querySelector(".share-store")) {
    const SU = "https://everest-paints.com/", SM = "إفرست للدهانات والديكور – وكيل جوتن المعتمد بالقاهرة 🎨\nكل منتجات جوتن بالأسعار واطلب أونلاين:\n" + SU;
    ft.insertAdjacentHTML("beforeend", `<div class="share-store">
      <img class="ss-qr" src="${BASE}assets/qr-store.png" width="132" height="132" alt="QR موقع إفرست everest-paints.com" loading="lazy">
      <div class="ss-txt">
        <h4>شارك المتجر مع صحابك</h4>
        <p>امسح الكود أو ابعت اللينك لأي حد محتاج دهانات.</p>
        <a class="ss-dom" href="${SU}" dir="ltr">everest-paints.com</a>
        <div class="ss-btns">
          <a class="ss-b ss-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(SM)}">ابعته واتساب</a>
          <button type="button" class="ss-b" data-sscopy>نسخ اللينك</button>
          ${navigator.share ? '<button type="button" class="ss-b" data-ssshare>مشاركة</button>' : ""}
          <a class="ss-b" href="${BASE}assets/qr-store.png" download="QR-everest-paints.png">تحميل الـQR</a>
          <button type="button" class="ss-b ss-app" data-install ${!isApp && (window.__evInstall || isIOS) ? "" : "hidden"}>📲 ثبّت الأبلكيشن</button>
        </div>
      </div>
    </div>`);
    const box = ft.querySelector(".share-store");
    box.querySelector("[data-sscopy]").onclick = e => copyTxt(SU, e.target);
    box.querySelector("[data-install]").onclick = installApp;
    const sh = box.querySelector("[data-ssshare]"); if (sh) sh.onclick = () => navigator.share({title: "إفرست للدهانات والديكور", text: SM.replace(SU, ""), url: SU}).catch(() => {});
  }
  if (ft) ft.insertAdjacentHTML("beforeend", `<div class="policy-links">${[["privacy", "سياسة الخصوصية"], ["returns", "الاستبدال والاسترجاع"], ["delivery", "التوصيل"], ["terms", "الشروط والأحكام"]].map(([k, n]) => `<a href="${BASE}policies.html#${k}">${n}</a>`).join("")}</div>`);
  if (ft && !document.querySelector(".dash-credit")) ft.insertAdjacentHTML("beforeend", `
    <div class="dash-credit">
      <div class="dc-brand">
        <svg class="dc-mark" viewBox="0 0 64 48" width="44" height="33" aria-hidden="true"><path d="M17 0h12L12 48H0z" fill="#8b74ff"/><path d="M41 0h12L36 48H24z" fill="#ff5a4f"/></svg>
        <div class="dc-txt">
          <span class="dc-by">تم التصميم والتطوير بواسطة</span>
          <span class="dc-name"><b dir="ltr"><i>D</i>a<i>S</i>h</b> داش تكنولوجي</span>
          <span class="dc-slogan">من الفكرة للإطلاق.. بسرعة <em dir="ltr">Idea to launch. Fast.</em></span>
        </div>
      </div>
      <div class="dc-contact">
        <a href="mailto:dashtechonlogy@gmail.com" dir="ltr"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>dashtechonlogy@gmail.com</a>
      </div>
    </div>`);
}

/* ---------- شريط الخدمات السريعة تحت أول صورة (العميل يوصل لأي خدمة بضغطة) ---------- */
{
  const hero = document.querySelector("section.hero");
  const Q = [["#shop", "🛒", "المنتجات والأسعار"], ["#colours", "🎨", "كتالوج الألوان"], ["#packages", "🏠", "باقات الشقق"], ["#calc", "🧮", "حاسبة الدهان"], ["#viz", "🖌️", "نسّق ألوانك"], ["#videos", "▶️", "الفيديوهات"], ["#contact", "📅", "احجز معاينة مجانية"], ["#pro", "🏗️", "للمقاولين"]]
    .filter(([id]) => { const el = document.querySelector(id); return el && !(id === "#videos" && !(DATA.videos || []).some(v => v.active !== false && v.src)) });
  if (hero && Q.length) Q.push(["#track", "📦", "تتبع طلبك"]);
  if (hero && Q.length) hero.insertAdjacentHTML("afterend", `<nav class="quickbar" aria-label="خدماتنا"><div class="wrap"><div class="qb-row">${Q.map(([h, i, t]) => `<a href="${h}"><span>${i}</span>${t}</a>`).join("")}</div></div></nav>`);
}

/* ---------- اللوجو الجديد (الأصفر) في كل الصفحات – لوجو جوتن زي ما هو ---------- */
{
  const bm = document.querySelector(".brand-mark");
  if (bm) { bm.classList.add("logo-new"); bm.innerHTML = `<img src="${BASE}assets/everest-logo-h.png" alt="Everest Paints – إفرست للدهانات" width="96" height="55">` }
  let ic = document.querySelector('link[rel="icon"]'); if (!ic) { ic = document.createElement("link"); ic.rel = "icon"; document.head.appendChild(ic) }
  ic.type = "image/png"; ic.href = BASE + "assets/everest-icon.png";
}

/* ---------- نجوم نادي إفرست على الشريط الأزرق (الأسماء بيختارها الأدمن من اللوحة) ---------- */
if (SB && !preview) SB.select("site_data", "select=value&key=eq.ticker").then(r => {
  const L = (r && r[0] && Array.isArray(r[0].value) ? r[0].value : []).filter(x => x && x.name).slice(0, 40);
  const nav = document.querySelector("header.main .navrow"); if (!L.length || !nav) return;
  const items = L.map(x => `<span>⭐ ${esc(String(x.name).slice(0, 60))}${x.title ? ` <small>${esc(String(x.title).slice(0, 40))}</small>` : ""}</span>`).join("");
  nav.insertAdjacentHTML("afterend", `<div class="club-ticker" aria-label="نجوم نادي إفرست"><b>نجوم نادي إفرست</b><div class="ct-track"><div class="ct-run">${items}${items}</div></div></div>`);
}).catch(() => {});

/* ---------- حساب العميل: شاشة تسجيل قبل فتح المتجر + خانات حسب النوع + نادي إفرست ---------- */
(function () {
  const CK = "everest-customer", SEEN = "everest-customer-seen", VK = "everest-visitor";
  const CTYPES = ["عميل", "فني", "مهندس", "مقاول", "تاجر", "شركة"];
  const CINT = ["دهانات داخلية", "دهانات خارجية", "ديكورات وتأثيرات", "دهانات أخشاب", "أرضيات وصناعي", "عزل"];
  const CSRC = ["فيسبوك", "إنستجرام", "تيك توك", "جوجل", "واتساب", "صديق / قريب", "عدّيت على المحل"];
  const BIZ = (n) => [["company", n, "text"], ["cr_no", "رقم السجل التجاري", "text"], ["cr_file", "صورة السجل التجاري", "file"], ["tax_no", "رقم البطاقة الضريبية", "text"], ["tax_file", "صورة البطاقة الضريبية", "file"]];
  /* الخانات الإضافية لكل نوع – كلها اختيارية، والأدمن يقدر يخليها إجباري أو يخفيها من الإعدادات */
  const XF = {
    "عميل": [],
    "فني": [["specialty", "التخصص", "select", ["نقاش", "دهانات ديكورية", "ورق حائط", "عزل", "جبس بورد", "أخرى"]], ["experience", "سنين الخبرة", "number"],
      ["id_front", "صورة البطاقة (وش)", "file"], ["id_back", "صورة البطاقة (ضهر)", "file"], ["photo", "صورة شخصية (للتكريم والإعلانات)", "file"]],
    "مهندس": [["specialty", "التخصص", "select", ["مدني", "معماري", "ديكور", "أخرى"]], ["syndicate_no", "رقم عضوية النقابة", "text"], ["syndicate_card", "صورة كارنيه النقابة", "file"]],
    "مقاول": BIZ("اسم الشركة / المؤسسة"), "تاجر": BIZ("اسم المحل"), "شركة": BIZ("اسم الشركة")
  };
  /* «رقم الداعم» أول خانة في كل الأنواع */
  const SPONSOR = ["sponsor", "رقم الداعم (اللي عرّفك بينا)", "tel", null, `لو حد من عملائنا أو النقاشين عرّفك بينا اكتب رقمه: هو ياخد نقط${+REFC.newPct > 0 ? ` وانت تاخد خصم ${REFC.newPct}٪ على أول طلب` : ""}`];
  for (const t in XF) XF[t].unshift(SPONSOR);
  const CLUB = ["فني", "مهندس", "مقاول", "تاجر", "شركة"];
  const RULE = (t, k) => { if (k === "sponsor" && REFC.on === false) return "off"; return RULE0(t, k) };
  const RULE0 = (t, k) => { const g = (S.signup || {})[t], r = g && typeof g === "object" ? g[k] : (S.signup || {})[t + "." + k]; return r === "off" || r === "req" ? r : "opt" };
  const cartB = $("#openCart");
  /* خصم الترحيب للمسجّلين الجداد (من اللوحة ← التسويق) */
  const WEL = S.welcome || {}, WON = !!(WEL.on && WEL.code && +WEL.pct > 0);
  let ME = store.get(CK, null);
  const ok = () => !!(ME && ME.name && ME.email && ME.type && ME.phone && ME.area);
  const visitor = () => { const v = +store.get(VK, 0) || 0; return Date.now() - v < 7 * 864e5 };
  const first = n => String(n || "").trim().split(/\s+/)[0];
  const digits = s => String(s || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[\s\-()]/g, "");
  const okPhone = p => !/(\d)\1{7}/.test(p) && (/^(\+?20)?0?1[0125]\d{8}$/.test(p) || /^\+(?!20)\d{9,15}$/.test(p));
  if (cartB) cartB.insertAdjacentHTML("beforebegin", `<button class="acct-btn" id="acctBtn" type="button"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg><span class="lbl" id="acctLbl"></span><i class="acct-dot"></i></button>`);
  document.body.insertAdjacentHTML("beforeend", `<div class="amodal" id="aModal" hidden><div class="abox" role="dialog" aria-modal="true" aria-labelledby="aTitle"><button class="aclose" id="aClose" type="button" aria-label="إغلاق">✕</button><div id="aBody"></div></div></div>`);
  const btn = $("#acctBtn"), modal = $("#aModal");
  let gated = false, busy = false;
  const paint = () => { if (!btn) return; $("#acctLbl").textContent = ok() ? "أهلاً " + first(ME.name) : "تسجيل الدخول"; btn.title = ok() ? "حسابي: " + ME.name : "تسجيل الدخول"; btn.setAttribute("aria-label", btn.title); btn.classList.toggle("in", ok()) };
  const opt = (list, v) => `<option value="">— اختار —</option>` + list.map(x => `<option ${x === v ? "selected" : ""}>${esc(x)}</option>`).join("");
  /* خانات نوع واحد */
  const xfHTML = (t, m) => {
    const X = m.x || {}, D = m.docs || {}, rows = XF[t].filter(([k]) => RULE(t, k) !== "off");
    const club = CLUB.includes(t);
    if (!rows.length && !club) return "";
    const f = ([k, label, kind, list, hint]) => {
      const req = RULE(t, k) === "req", star = req ? ' <b class="req">*</b>' : ' <small class="aopt-tag">(اختياري)</small>', nm = `x_${k}`;
      if (kind === "file") return `<div class="field afile"><label>${esc(label)}${star}</label><label class="fpick"><input type="file" name="${nm}" accept="image/*,application/pdf" data-req="${req ? 1 : ""}"><span>${D[k] ? "✓ اترفعت قبل كده – اختار ملف تاني لو عايز تغيّرها" : "📎 اختار صورة أو PDF (لحد 5 ميجا)"}</span></label></div>`;
      if (kind === "select") return `<div class="field"><label>${esc(label)}${star}</label><select name="${nm}" data-req="${req ? 1 : ""}">${opt(list, X[k])}</select></div>`;
      return `<div class="field"><label>${esc(label)}${star}</label><input name="${nm}" ${kind === "tel" ? 'type="tel" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"' : kind === "number" ? 'type="number" min="0" max="70" inputmode="numeric"' : ""} maxlength="80" data-req="${req ? 1 : ""}" value="${esc(X[k] || (k === "sponsor" ? (m.ref || store.get("everest-sponsor", "") || "") : ""))}">${hint ? `<small class="ahint">${esc(hint)}</small>` : ""}</div>`;
    };
    return `<div class="xf" data-for="${t}">
      ${club ? `<div class="club-head"><b>🏅 ${t === "فني" ? "انضم لنادي إفرست" : "شريك نادي إفرست"}</b><small>${t === "فني" ? "دعوات للسمينارات والفعاليات، وتكريم لشغلك في فيديوهاتنا وعلى موقعنا." : "أسعار ومتابعة خاصة للمشاريع، ودعوات للسمينارات والفعاليات."}</small></div>` : ""}
      <div class="afields">${rows.map(f).join("")}</div>
      ${club ? `<label class="acheck"><input type="checkbox" name="x_consent_events" ${X.consent_events !== false ? "checked" : ""}> ابعتولي دعوات الفعاليات والسمينارات</label>
      <label class="acheck"><input type="checkbox" name="x_consent_ticker" ${X.consent_ticker ? "checked" : ""}> موافق اسمي يظهر في «نجوم نادي إفرست» على الموقع</label>
      ${rows.some(r => r[2] === "file") ? `<p class="ahint">🔒 المستندات بتتحفظ في مخزن خاص، ومحدش يشوفها غير إدارة إفرست للتحقق من البيانات بس.</p>` : ""}` : ""}
    </div>`;
  };
  const form = () => {
    const m = ME || {}, edit = ok();
    modal.classList.toggle("gate", gated);
    $("#aBody").innerHTML = `
      ${gated ? `<div class="agate-brand"><img src="${BASE}assets/everest-logo-h.png" alt="" width="94" height="54" onerror="this.remove()"><div><b>إفرست للدهانات والديكور</b><small>وكيل جوتن المعتمد</small></div></div>` : ""}
      ${!edit && WON ? `<div class="awelcome"><span class="aw-ic">🎁</span><div><b>خصم ${esc(WEL.pct)}٪ على أول طلب</b><small>سجّل في دقيقة والكود يظهرلك على طول</small></div></div>` : ""}
      <h3 id="aTitle">${edit ? "بياناتي" : gated ? "أهلاً بيك 👋 سجّل بياناتك للدخول" : "تسجيل الدخول"}</h3>
      <p class="muted">${edit ? "تقدر تعدّل بياناتك في أي وقت." : "سجّل مرة واحدة بس – ومش هتحتاج تكتب بياناتك تاني مع كل طلب."}</p>
      <form id="aForm" novalidate data-type="${esc(m.type || "")}">
        <div class="field atype"><label>إنت مين؟ <b class="req">*</b></label>
          <div class="achips big" role="radiogroup">${[...CTYPES, ...(edit || !gated ? [] : ["زائر"])].map(x => `<label class="${x === "زائر" ? "visitor-chip" : ""}"><input type="radio" name="type" value="${esc(x)}" ${m.type === x ? "checked" : ""}><span>${x === "زائر" ? "👀 زائر" : esc(x)}</span></label>`).join("")}</div></div>
        <div class="vinfo">تقدر تتفرج على المنتجات والأسعار من غير تسجيل. لما تحب تطلب، هنطلب منك اسمك ورقمك بس.</div>
        <div class="basef">
          <div class="afields">
            <div class="field"><label>الاسم <b class="req">*</b></label><input name="name" maxlength="80" autocomplete="name" value="${esc(m.name || "")}"></div>
            <div class="field"><label>الإيميل <b class="req">*</b></label><input name="email" type="email" maxlength="120" dir="ltr" autocomplete="email" value="${esc(m.email || "")}"></div>
            <div class="field"><label>رقم الموبايل <b class="req">*</b></label><input name="phone" type="tel" maxlength="20" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" value="${esc(m.phone || "")}"></div>
            <div class="field"><label>المنطقة <small>(اختياري)</small></label><select name="zone"><option value="">اختار منطقتك</option>${AREAS.map(a => `<option ${splitArea(m.area)[0] === a ? "selected" : ""}>${esc(a)}</option>`).join("")}</select></div>
            <div class="field"><label>الشارع ورقم العمارة <small>(اختياري)</small></label><input name="street" maxlength="120" autocomplete="street-address" placeholder="مثال: 12 شارع مؤسسة الزكاة" value="${esc(splitArea(m.area)[1])}"></div>
          </div>
          ${CTYPES.map(t => xfHTML(t, m.type === t ? m : {})).join("")}
          <details class="aopt" ${edit && ((m.interests || []).length || m.source) ? "open" : ""}>
            <summary><span>بيانات اختيارية <small>(لو حابب)</small></span></summary>
            <div class="field" style="margin-bottom:14px"><label>عرفتنا منين؟</label><select name="source">${opt(CSRC, m.source)}</select></div>
            <div class="field"><label>مهتم بإيه؟ <small>(اختار أكتر من حاجة)</small></label>
              <div class="achips">${CINT.map(x => `<label><input type="checkbox" name="interests" value="${esc(x)}" ${(m.interests || []).includes(x) ? "checked" : ""}><span>${esc(x)}</span></label>`).join("")}</div></div>
            <label class="acheck"><input type="checkbox" name="offers" ${m.offers === true ? "checked" : ""}> ابعتولي العروض والخصومات</label>
          </details>
          <p class="apolicy">بتسجيلك أنت موافق على <a href="${BASE}policies.html#terms" target="_blank">الشروط</a> و<a href="${BASE}policies.html#privacy" target="_blank">سياسة الخصوصية</a>.</p>
        </div>
        <p class="aerr" id="aErr" role="alert"></p>
        <div class="aprog" id="aProg" hidden></div>
        <button class="btn btn-primary" type="submit" id="aGo">${edit ? "حفظ البيانات" : "دخول المتجر"}</button>
        ${edit ? `<button class="btn btn-ghost-dark awork" type="button" data-amy>📒 طلباتي وألواني</button>` : ""}
        ${edit && ["مقاول", "شركة", "فني", "مهندس"].includes(m.type) ? `<a class="btn btn-ghost-dark awork" href="${BASE}studio.html?tab=proj">🏗️ مشاريع عملائي</a>` : ""}
        ${edit && CLUB.includes(m.type) && SB && !preview ? `<button class="btn btn-ghost-dark awork" id="aWork" type="button">📸 ارفع صور من شغلك</button>` : ""}
        ${edit ? `<button class="aout" id="aOut" type="button">تسجيل الخروج</button>` : ""}
      </form>`;
    const F = $("#aForm"), go = $("#aGo");
    const sync = () => { const t = (F.querySelector("[name=type]:checked") || {}).value || ""; F.dataset.type = t; F.querySelectorAll(".xf").forEach(x => x.hidden = x.dataset.for !== t); go.textContent = t === "زائر" ? "👀 ادخل كزائر" : edit ? "حفظ البيانات" : "دخول المتجر" };
    F.addEventListener("change", e => { if (e.target.name === "type") sync(); if (e.target.type === "file") { const s = e.target.nextElementSibling, f = e.target.files[0]; if (s) s.textContent = f ? "📎 " + f.name : "📎 اختار صورة أو PDF (لحد 5 ميجا)" } });
    sync();
    F.addEventListener("submit", submit);
    const wk = $("#aWork"); if (wk) wk.onclick = workForm;
    { const my = $("[data-amy]"); if (my) my.onclick = () => { close(); window.everestMyOrders && everestMyOrders() } }
    const out = $("#aOut"); if (out) out.onclick = () => { ME = null; try { localStorage.removeItem(CK); localStorage.removeItem(SEEN); localStorage.removeItem(VK) } catch (e) {} paint(); close(); toast("تم تسجيل الخروج") };
  };
  /* أعضاء النادي بيرفعوا صور شغلهم – بتستنى موافقة إفرست قبل ما تظهر في صفحتهم */
  const workForm = () => {
    $("#aBody").innerHTML = `<h3 id="aTitle">📸 صور من شغلك</h3>
      <p class="muted">ارفع صور شغلك بدهانات جوتن. بعد ما إفرست يراجعها هتظهر في صفحتك على الموقع، والعملاء يقدروا يشوفوها ويقيّموك.</p>
      <form id="wForm" novalidate><div class="afields">
        <div class="field afile"><label>الصور <b class="req">*</b> <small>(لحد 10 صور)</small></label><label class="fpick"><input type="file" name="w" accept="image/jpeg,image/png,image/webp" multiple><span>📎 اختار صور</span></label></div>
        <div class="field"><label>اسم الشغلانة</label><input name="title" maxlength="80" placeholder="مثال: شقة 150 متر – فينوماستيك"></div>
        <div class="field"><label>المنطقة</label><input name="area" maxlength="80" placeholder="مثال: عين شمس"></div></div>
        <p class="ahint">⚠️ خد موافقة صاحب المكان قبل ما تصوّر وترفع.</p>
        <p class="aerr" id="aErr" role="alert"></p><div class="aprog" id="aProg" hidden></div>
        <button class="btn btn-primary" type="submit" id="wGo">إرسال للمراجعة</button><button class="aout" type="button" id="wBack">رجوع</button></form>`;
    const F = $("#wForm");
    F.addEventListener("change", e => { if (e.target.name === "w") F.querySelector(".fpick span").textContent = e.target.files.length ? `📎 ${e.target.files.length} صورة` : "📎 اختار صور" });
    $("#wBack").onclick = form;
    F.onsubmit = async e => {
      e.preventDefault(); if (busy) return;
      const files = [...F.w.files].slice(0, 10), er = t => { $("#aErr").textContent = t };
      if (!files.length) return er("اختار صورة واحدة على الأقل");
      if (files.some(f => !/^image\/(jpeg|png|webp)$/.test(f.type))) return er("الصور لازم تكون JPG أو PNG (صور الآيفون HEIC ابعتها لنفسك واتساب ونزّلها)");
      busy = true; $("#wGo").disabled = true; er(""); const pr = $("#aProg"); pr.hidden = false;
      const dir = "pending/" + uid() + "/"; let ok = 0, bad = "";
      for (let i = 0; i < files.length; i++) {
        pr.textContent = `جاري رفع الصورة ${i + 1} من ${files.length}…`;
        try {
          const f = await shrink(files[i]), ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg", path = `${dir}${i + 1}.${ext}`;
          await SB.upload("work", path, f);
          await SB.insert("works", {phone: ME.phone, name: ME.name, title: F.title.value.trim().slice(0, 80) || null, area: F.area.value.trim().slice(0, 80) || null, path}); ok++;
        } catch (x) { bad = /not a member/.test(x.message) ? "رقمك مش مسجّل كعضو في نادي إفرست – سجّل كفني أو مهندس أو مقاول الأول" : /too many/.test(x.message) ? "رفعت صور كتير، جرّب بعد شوية" : "في صور ما اترفعتش، جرّب تاني"; if (/not a member|too many/.test(x.message)) break }
      }
      busy = false; pr.hidden = true; $("#wGo").disabled = false;
      if (ok) { toast(`اتبعت ${ok} صورة للمراجعة ✓ هتظهر في صفحتك بعد موافقة إفرست`); track("generate_lead", {lead_type: "pro_work", count: ok}); if (!bad) return close() }
      er(bad);
    };
  };
  /* تصغير الصور قبل الرفع (أسرع وأوفر في المساحة) */
  const shrink = file => new Promise(res => {
    if (!/^image\//.test(file.type) || file.size < 400 * 1024) return res(file);
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(b => res(b && b.size < file.size ? new File([b], "x.jpg", {type: "image/jpeg"}) : file), "image/jpeg", .82) };
    img.onerror = () => { URL.revokeObjectURL(url); res(file) }; img.src = url;
  });
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
  async function submit(e) {
    e.preventDefault(); if (busy) return;
    const F = e.target, f = new FormData(F), g = k => String(f.get(k) || "").trim(), err = t => { $("#aErr").textContent = t; return false };
    const type = g("type");
    if (type === "زائر") { store.set(VK, Date.now()); gated = false; document.documentElement.classList.remove("cust-gate"); close(); toast("أهلاً بيك 👀 تقدر تسجّل في أي وقت من زرار «تسجيل الدخول»"); track("visitor_enter", {}); return }
    const name = g("name"), email = g("email").toLowerCase(), zone = g("zone"), street = g("street"), area = [zone, street].filter(Boolean).join(" – "), phone = digits(g("phone"));
    if (!CTYPES.includes(type)) return err("من فضلك اختار إنت مين");
    if (!okName(name)) return err("من فضلك اكتب اسمك الحقيقي بالحروف");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err("من فضلك اكتب إيميل صحيح");
    if (!okPhone(phone)) return err("من فضلك اكتب رقم موبايل صحيح (مثال: 01012345678)");
    if (street && !okAddr(street)) return err("العنوان مش واضح: اكتب اسم الشارع ورقم العمارة، أو سيب الخانة فاضية");
    /* الخانات الإضافية */
    const prevDocs = (ME && ME.type === type && ME.docs) || {}, X = {}, files = {};
    for (const [k, label, kind] of XF[type]) {
      if (RULE(type, k) === "off") continue;
      if (kind === "file") {
        const file = F.querySelector(`[name=x_${k}]`).files[0];
        if (file) { if (file.size > 5 * 1024 * 1024) return err(`«${label}» أكبر من 5 ميجا`); if (!/^image\/|application\/pdf/.test(file.type)) return err(`«${label}» لازم تكون صورة أو PDF`); files[k] = file }
        else if (RULE(type, k) === "req" && !prevDocs[k]) return err(`من فضلك ارفع «${label}»`);
        continue;
      }
      let v = g("x_" + k); if (kind === "tel" && v) { v = digits(v); if (!okPhone(v)) return err(`«${label}» مش رقم صحيح`) }
      if (k === "sponsor" && v && v.replace(/\D/g, "").slice(-10) === phone.replace(/\D/g, "").slice(-10)) return err("رقم الداعم لازم يكون رقم حد تاني غيرك");
      if (RULE(type, k) === "req" && !v) return err(`من فضلك اكتب «${label}»`);
      if (v) X[k] = v.slice(0, 80);
    }
    if (CLUB.includes(type)) { X.consent_events = f.get("x_consent_events") === "on"; X.consent_ticker = f.get("x_consent_ticker") === "on" }
    busy = true; const go = $("#aGo"), pr = $("#aProg"); go.disabled = true; err("");
    /* رفع المستندات لمخزن خاص */
    const docs = Object.assign({}, prevDocs), docPaths = {}, failed = [];
    const keys = Object.keys(files);
    if (keys.length && SB && !preview) {
      const dir = "pending/" + uid() + "/";
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i], label = XF[type].find(x => x[0] === k)[1];
        pr.hidden = false; pr.textContent = `جاري رفع المستندات (${i + 1} من ${keys.length})…`;
        try { const file = await shrink(files[k]), ext = file.type === "application/pdf" ? "pdf" : file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg", path = `${dir}${k}.${ext}`; await SB.upload("docs", path, file, p => pr.textContent = `جاري رفع «${label}»… ${p}٪`); docPaths[k] = path; docs[k] = true }
        catch (x) { failed.push(label) }
      }
    }
    pr.hidden = true;
    const isNew = !ok();
    ME = {name, email, type, phone, area, x: X, docs, source: g("source"), interests: f.getAll("interests"), offers: f.get("offers") === "on", since: (ME && ME.since) || new Date().toISOString()};
    if (X.sponsor) ME.ref = X.sponsor; else if (X.ref_phone) ME.ref = X.ref_phone;
    if (isNew) track("sign_up", {method: type});
    store.set(CK, ME); store.set(SEEN, Date.now()); try { localStorage.removeItem(VK) } catch (x) {}
    const xl = XF[type].filter(([k, , kind]) => kind !== "file" && X[k]).map(([k, label]) => `${label}: ${X[k]}`);
    logEvent("signup", {name, phone, area, details: [
      "الإيميل: " + email, "نوع العميل: " + type, ...xl,
      Object.keys(docPaths).length && "المستندات: " + Object.keys(docPaths).length + " ملف",
      ME.interests.length && "مهتم بـ: " + ME.interests.join("، "), ME.source && "عرفنا من: " + ME.source,
      "العروض: " + (ME.offers ? "موافق" : "لا"), !isNew && "(تعديل بيانات)"
    ].filter(Boolean).join("\n")});
    /* أعضاء النادي والشركاء بيتسجلوا في جدول خاص بيهم في اللوحة */
    if (CLUB.includes(type) && SB && !preview) {
      const data = Object.fromEntries(Object.entries(X).filter(([k]) => !k.startsWith("consent_")));
      Object.assign(data, {interests: ME.interests, source: ME.source || null, offers: ME.offers});
      try { await SB.insert("members", {type, name, phone, email, area, data, docs: docPaths, consent_ticker: !!X.consent_ticker, consent_events: !!X.consent_events}) } catch (x) { console.warn("member:", x.message) }
    }
    track(isNew ? "sign_up" : "login", {method: "email", customer_type: type});
    busy = false; go.disabled = false;
    gated = false; document.documentElement.classList.remove("cust-gate");
    paint(); fill();
    if (isNew && WON && !failed.length) return welcomeDone(name);
    close();
    toast(failed.length ? `اتسجلت ✓ بس ما قدرناش نرفع: ${failed.join("، ")} – ابعتها على واتساب` : isNew ? `أهلاً ${first(name)}، نورت المتجر ✓` : "تم حفظ بياناتك ✓");
  }
  /* بعد التسجيل: كود الترحيب + بيتطبق على السلة */
  const welcomeDone = name => {
    $("#aBody").innerHTML = `<div class="awel-done"><div class="awel-ic">🎉</div><h3 id="aTitle">أهلاً ${esc(first(name))}، نورت المتجر!</h3>
      <p>ده كود خصمك <b>${esc(WEL.pct)}٪</b> على أول طلب:</p>
      <div class="awel-code" dir="ltr">${esc(WEL.code)}</div>
      <button class="btn btn-ghost-dark" type="button" id="welCopy">📋 نسخ الكود</button>
      <p class="muted">✓ اتطبّق على سلتك تلقائي – هتلاقي الخصم وإنت بتكمّل الطلب.</p>
      <button class="btn btn-primary" type="button" id="welGo">ابدأ التسوق</button></div>`;
    try { window.everestApplyCode && window.everestApplyCode(WEL.code) } catch (e) {}
    $("#welCopy").onclick = e => copyTxt(WEL.code, e.target);
    $("#welGo").onclick = () => { close(); const s = document.getElementById("shop"); if (s) s.scrollIntoView({behavior: "smooth"}) };
    track("welcome_code", {code: WEL.code});
  };
  /* بنملا خانات الاسم والموبايل في الطلب والحجز تلقائي */
  const fill = () => { if (!ME) return; for (const [s, v] of [["#oName", ME.name], ["#oPhone", ME.phone], ["#oAddr", ME.area], ["input[name=name]", ME.name], ["input[name=phone]", ME.phone]]) for (const el of document.querySelectorAll(s)) if (!el.closest("#aModal") && !el.value && v) el.value = v };
  const close = () => { if (gated) return; modal.hidden = true; document.body.style.overflow = ""; if (document.documentElement.classList.contains("price-lock") && ok()) location.reload() };
  const open = () => { form(); modal.hidden = false; document.body.style.overflow = "hidden" };
  /* المتجر مقفول لحد ما الزائر يسجّل أو يختار «زائر» (ما عدا وضع المعاينة من لوحة التحكم) */
  const gate = () => { gated = true; document.documentElement.classList.add("cust-gate"); open() };
  if (btn) btn.onclick = open;
  $("#aClose").onclick = close;
  modal.addEventListener("click", e => { if (e.target === modal) close() });
  addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) close() });
  window.everestLogin = open;
  window.everestMe = () => ok() ? {name: ME.name, phone: ME.phone, type: ME.type} : null;
  window.everestRef = () => REFC.on === false ? null : (ok() && ME.ref) || store.get("everest-sponsor", null) || null;
  paint(); fill();
  document.documentElement.classList.remove("cust-gate");
  void gate;
  /* زائر ما سجّلش: تذكير صغير بخصم الترحيب بعد شوية (مرة كل 3 أيام لو قفله) */
  const WX = "everest-wel-x";
  if (WON && !preview && !ok() && Date.now() - (+store.get(WX, 0) || 0) > 3 * 864e5) setTimeout(() => {
    if (ok() || !modal.hidden || document.getElementById("welNudge")) return;
    document.body.insertAdjacentHTML("beforeend", `<div class="wnudge" id="welNudge" role="dialog" aria-label="خصم الترحيب"><button class="wn-x" type="button" aria-label="إغلاق">✕</button><span class="wn-ic">🎁</span><div><b>خصم ${esc(WEL.pct)}٪ على أول طلب</b><small>سجّل في دقيقة والكود يظهرلك على طول</small></div><button class="btn btn-primary wn-go" type="button">سجّل دلوقتي</button></div>`);
    const n = document.getElementById("welNudge"), bye = () => { n.classList.add("out"); setTimeout(() => n.remove(), 300) };
    n.querySelector(".wn-x").onclick = () => { store.set(WX, Date.now()); bye() };
    n.querySelector(".wn-go").onclick = () => { bye(); open(); track("welcome_nudge_click", {}) };
  }, Math.max(3, Math.min(120, +WEL.delay || 20)) * 1000);
  /* زيارة جديدة لعميل مسجّل → بتظهر في اللوحة (مرة كل 6 ساعات بالكتير) */
  if (ok() && !preview && Date.now() - (+store.get(SEEN, 0) || 0) > 6 * 3600e3) { store.set(SEEN, Date.now()); logEvent("login", {name: ME.name, phone: ME.phone, area: ME.area, details: "الإيميل: " + ME.email + "\nنوع العميل: " + ME.type}) }
})();
/* ---------- 💬 مساعد إفرست المجاني (من غير ذكاء اصطناعي) ----------
   بيشتغل لما المساعد الذكي مقفول (S.aiChat مش true). بيرد من بيانات الموقع نفسه:
   المنتجات والأسعار والألوان والباقات والتوصيل والدفع والعنوان – وأي سؤال مش فاهمه بيحوّله واتساب.
   أول ما المساعد الذكي يتفعّل من اللوحة، ده بيختفي لوحده والذكي ياخد مكانه. */
(() => {
  const AI_EP = window.EVEREST_AI_URL || (SB ? SB.base + "/functions/v1/ai-chat" : "");
  if ((AI_EP && S.aiChat === true) || preview || new URLSearchParams(location.search).get("ai") === "0") return;
  const T = (ar, en) => EN ? en : ar;
  const pn = p => EN && p.en ? p.en : p.ar;
  document.body.insertAdjacentHTML("beforeend", `<button class="aib" id="aiBtn" type="button" aria-label="${T("مساعد إفرست", "Everest assistant")}" data-noi18n><span>💬</span><b>${T("اسأل المساعد", "Ask us")}</b></button>
<div class="aip fb" id="aiPanel" hidden role="dialog" aria-label="${T("مساعد إفرست", "Everest assistant")}" data-noi18n><div class="aip-h"><span class="aip-av">🎨</span><div><b>${T("مساعد إفرست", "Everest assistant")}</b><small>${T("ردود فورية من بيانات المحل", "Instant answers from our store")}</small></div><button type="button" class="aip-new" id="aiNew" title="${T("من الأول", "Start over")}">↺</button><button type="button" class="aip-x" id="aiX" aria-label="${T("إغلاق", "Close")}">✕</button></div>
<div class="aip-log" id="aiLog" aria-live="polite"></div><form class="aip-f" id="aiF"><input id="aiQ" maxlength="200" autocomplete="off" placeholder="${T("اكتب اسم منتج أو كود لون أو سؤالك…", "Type a product, colour code or question…")}" aria-label="${T("سؤالك", "Your question")}"><button class="btn btn-primary" type="submit" aria-label="${T("إرسال", "Send")}">➤</button></form></div>`);
  const btn = $("#aiBtn"), panel = $("#aiPanel"), log = $("#aiLog"), q = $("#aiQ");
  const scroll = () => setTimeout(() => log.scrollTop = log.scrollHeight, 30);
  const say = (html, chips) => { log.insertAdjacentHTML("beforeend", `<div class="aim bot">${html}${chips && chips.length ? `<div class="aisug fb-chips">${chips.map(([k, l]) => `<button type="button" data-go="${k}">${l}</button>`).join("")}</div>` : ""}</div>`); scroll() };
  const me = t => { log.insertAdjacentHTML("beforeend", `<div class="aim me">${esc(t)}</div>`); scroll() };
  const needCols = () => COLS && COLS.length ? Promise.resolve() : fetch(BASE + "data/colours.json").then(r => r.json()).then(j => { if (Array.isArray(j) && !(COLS && COLS.length)) COLS = j }).catch(() => {});
  const typing = fn => { log.insertAdjacentHTML("beforeend", `<div class="aim bot aity"><i></i><i></i><i></i></div>`); scroll(); Promise.all([needCols(), new Promise(r => setTimeout(r, 450))]).then(() => { const t = log.querySelector(".aity"); t && t.remove(); fn() }) };
  const link = (href, txt, cls = "", ext) => `<a class="aia ${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${txt}</a>`;
  const waL = (t = T("استفسار من مساعد الموقع", "Question from the website")) => S.whatsapp ? link(wa(t), T("💬 كلّم الفرع واتساب", "💬 WhatsApp the shop"), "wa", 1) : "";
  const row = a => `<div class="aia-row">${a.filter(Boolean).join("")}</div>`;
  const MENU = [["calc", T("🧮 احسب الكمية", "🧮 How much paint?")], ["price", T("💰 الأسعار", "💰 Prices")], ["colour", T("🎨 ساعدني أختار لون", "🎨 Help me pick a colour")], ["pkg", T("🏠 باقات دهان الشقق", "🏠 Apartment packages")], ["delivery", T("🚚 التوصيل", "🚚 Delivery")], ["pay", T("💳 طرق الدفع", "💳 Payment")], ["where", T("📍 العنوان والمواعيد", "📍 Address & hours")], ["track", T("📦 تتبّع طلبي", "📦 Track my order")], ["wa", T("💬 كلّم حد من المحل", "💬 Talk to the shop")]];
  const more = [["menu", T("↩️ القايمة", "↩️ Menu")], ["wa", T("💬 واتساب", "💬 WhatsApp")]];
  const priceTxt = p => { if (PLOCK()) return T("سجّل علشان تشوف السعر", "Sign in to see the price"); const u = unitPrice(p); return u != null ? T(`من ${fmt(u)} / ${uName(p.u)}`, `from ${fmt(u)} / ${p.u === "لتر" ? "L" : p.u || "L"}`) : T("السعر بعد التأكيد", "Price on request") };
  const prodLine = p => `<div class="fb-p"><a href="${esc(pageUrl(p))}"><b>${esc(pn(p))}</b></a><small>${esc(priceTxt(p))}${OOS(p) ? T(" · ⛔ خلصان حالياً", " · ⛔ out of stock") : ""}</small></div>`;
  const CALCP = P.filter(p => ["interior", "exterior", "deco", "wood"].includes(p.cat) && +p.cov > 0 && !OOS(p));
  const act = {
    menu() { say(T("أهلاً بيك 👋 أنا مساعد إفرست. اختار اللي محتاجه، أو اكتب اسم منتج أو كود لون:", "Hi 👋 I'm the Everest assistant. Pick what you need, or type a product name or colour code:"), MENU) },
    calc() {
      if (!CALCP.length) return say(T("افتح حاسبة الدهان وهي تحسبلك بالظبط:", "Open the paint calculator:") + row([link(BASE + "#calc", T("🧮 الحاسبة", "🧮 Calculator"))]), more);
      say(`${T("اكتب مقاسات الأوضة بالمتر:", "Room size in metres:")}<form class="fb-calc"><label>${T("الطول", "Length")}<input name="l" type="number" step="0.1" min="1" max="30" value="4" inputmode="decimal"></label><label>${T("العرض", "Width")}<input name="w" type="number" step="0.1" min="1" max="30" value="4" inputmode="decimal"></label><label>${T("الارتفاع", "Height")}<input name="h" type="number" step="0.1" min="2" max="6" value="${S.wallFactor && S.wallFactor < 4 ? S.wallFactor : 2.8}" inputmode="decimal"></label><label class="fb-wide">${T("الدهان", "Paint")}<select name="p">${CALCP.map(p => `<option value="${esc(p.id)}">${esc(pn(p))}</option>`).join("")}</select></label><label class="fb-chk"><input type="checkbox" name="ceil"> ${T("والسقف كمان", "Include ceiling")}</label><button class="btn btn-primary" type="submit">${T("احسب", "Calculate")}</button></form>`);
    },
    price() { say(T("اختار القسم:", "Pick a category:"), CATS.filter(c => c.id !== "all" && P.some(p => p.cat === c.id)).map(c => ["cat:" + c.id, esc(c.name)]).concat([["menu", T("↩️ القايمة", "↩️ Menu")]])) },
    cat(id) {
      const L = P.filter(p => p.cat === id).sort((a, b) => (b.best ? 1 : 0) - (a.best ? 1 : 0)).slice(0, 7);
      say(`<b>${esc(catLabel(id))}</b>${L.map(prodLine).join("")}${PLOCK() ? `<small class="fb-note">${T("الأسعار بتظهر بعد التسجيل.", "Prices show after you sign in.")}</small>` : `<small class="fb-note">${T("سعر الأبيض. الألوان بتتسعّر حسب الكود في السلة.", "White price. Colours are priced by code in the cart.")}</small>`}` + row([link(BASE + `?cat=${encodeURIComponent(id)}#shop`, T("🛒 شوف القسم كله", "🛒 See all"))]), more);
    },
    colour() { say(T("هتدهن فين؟", "Which space?"), [["room:living", T("🛋️ الصالة", "🛋️ Living room")], ["room:bed", T("🛏️ أوضة النوم", "🛏️ Bedroom")], ["room:kids", T("🧸 أوضة الأطفال", "🧸 Kids' room")], ["room:kitchen", T("🍳 المطبخ والحمام", "🍳 Kitchen & bath")], ["room:ext", T("🏠 الواجهة", "🏠 Exterior")], ["menu", T("↩️ القايمة", "↩️ Menu")]]) },
    room(r) {
      const FAM = {living: ["beige", "white", "grey", "brown"], bed: ["blue", "green", "beige", "pink"], kids: ["yellow", "green", "blue", "pink"], kitchen: ["white", "yellow", "green", "beige"], ext: ["beige", "brown", "white", "grey"]}[r] || ["beige"];
      const lum = h => { const m = String(h).match(/[0-9a-f]{2}/gi); if (!m) return 0; const [R, G, B] = m.map(x => parseInt(x, 16)); return (R * .299 + G * .587 + B * .114) / 255 };
      const pick = [];
      FAM.forEach(fm => { const L = COLS.filter(c => c.f === fm && lum(c.h) > (r === "ext" ? .5 : .62) && lum(c.h) < .93); for (let i = 0; i < 2 && L.length; i++) pick.push(L.splice(Math.floor(L.length * (i ? .7 : .25)), 1)[0]) });
      const tip = {living: T("الصالة: درجات البيج والرمادي الدافي بتوسّع المكان وبتمشي مع أي عفش.", "Living: warm beiges and greys open up the space."), bed: T("أوضة النوم: الأزرق والأخضر الهادي بيريّحوا، والبيج آمن دايماً.", "Bedroom: calm blues and greens relax; beige is always safe."), kids: T("الأطفال: ألوان مبهجة بس فاتحة، واختار دهان قابل للغسيل.", "Kids: cheerful but light colours, in a washable paint."), kitchen: T("المطبخ والحمام: ألوان فاتحة ودهان بيستحمل الرطوبة والغسيل.", "Kitchen & bath: light colours in a moisture-resistant paint."), ext: T("الواجهة: البيج والبني الفاتح بيستحملوا الشمس والتراب أكتر من الأبيض.", "Exterior: beige and light brown handle sun and dust better than white.")}[r];
      say(`${tip}<div class="aia-row">${pick.filter(Boolean).map(c => link(BASE + "studio.html?c=" + encodeURIComponent(c.c), `<i style="background:${esc(c.h)}"></i>${esc(c.n)} ${esc(c.c)}`)).join("")}</div>` + row([link(BASE + "studio.html?tab=viz", T("📷 جرّب اللون على صورة أوضتك", "📷 Try it on your room photo")), link(BASE + "studio.html", T("🎨 كل الألوان", "🎨 All colours"))]), more);
    },
    pkg() {
      const K = (DATA.packages || []).filter(k => k && k.active !== false).slice(0, 4);
      say(T("باقات دهان الشقة كاملة: خامات جوتن + تنفيذ، من المعاينة لآخر لمسة.", "Full apartment packages: Jotun materials + application.") + (K.length ? `<ul class="fb-ul">${K.map(k => `<li><b>${esc(k.name || k.n || "")}</b>${k.tag ? ` <small>${esc(k.tag)}</small>` : ""}</li>`).join("")}</ul>` : "") + row([link(BASE + "#packages", T("🏠 شوف الباقات واحسب لشقتك", "🏠 See packages")), link(BASE + "#contact", T("📅 احجز معاينة مجانية", "📅 Book a free visit"))]), more);
    },
    delivery() {
      const D = S.delivery || {}, Z = (D.zones || []).filter(z => z && z.n);
      say(`<b>${T("التوصيل", "Delivery")}</b>${Z.length ? `<ul class="fb-ul">${Z.map(z => `<li>${esc(String(z.n).trim())}: ${z.p ? fmt(z.p) : T("مجاناً", "free")}</li>`).join("")}</ul>` : `<p>${T("بنوصّل داخل القاهرة – اسألنا على منطقتك.", "We deliver within Cairo – ask about your area.")}</p>`}${D.pickup ? `<p>${T("✓ وتقدر تستلم من الفرع ببلاش.", "✓ Free pickup from the shop.")}</p>` : ""}<p>${T("تختار في السلة ميعاد التوصيل: الصبح أو بعد الضهر أو بالليل (الجمعة إجازة).", "Pick a delivery slot in the cart: morning, afternoon or evening (Friday off).")}</p>` + row([waL(T("استفسار عن التوصيل", "Delivery question"))]), more);
    },
    pay() {
      const L = [PAY.cod && T("💵 كاش عند الاستلام", "💵 Cash on delivery"), PAY.instapay && T("⚡ إنستاباي", "⚡ InstaPay"), PAY.vf && T("📱 فودافون كاش ومحافظ الموبايل", "📱 Vodafone Cash & wallets")].filter(Boolean);
      say(`<b>${T("طرق الدفع", "Payment")}</b><ul class="fb-ul">${L.map(x => `<li>${x}</li>`).join("")}</ul><small class="fb-note">${T("الأبيض والألوان الجاهزة بسعر ثابت تدفعها وقت الطلب. الألوان المتلوّنة بنأكد سعرها معاك الأول.", "Fixed-price items are paid at checkout; tinted colours are confirmed with you first.")}</small>`, more);
    },
    where() {
      const days = ["الأحد", "الإتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"], dEN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const h = n => { n = +n; return EN ? `${n % 12 || 12} ${n < 12 ? "am" : "pm"}` : `${n % 12 || 12} ${n < 12 ? "الصبح" : n < 17 ? "الضهر" : "بالليل"}` };
      const off = S.closedDays != null ? [].concat(S.closedDays).map(d => EN ? dEN[d] : days[d]).filter(Boolean).join("، ") : "";
      const map = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(S.plusCode ? S.plusCode + " " + (S.address || "") : (S.address || "إفرست للدهانات القاهرة"));
      say(`<b>📍 ${esc(S.address || "")}</b><p>🕘 ${T("كل يوم من", "Open daily")} ${h(S.openHour ?? 9)} ${T("لحد", "to")} ${h(S.closeHour ?? 21)}${off ? T(` – إجازة يوم ${off}`, ` – closed ${off}`) : ""}</p>` + row([link(map, T("🗺️ افتح الخريطة", "🗺️ Open map"), "", 1), S.phone ? link("tel:" + S.phone, `📞 ${esc(S.phoneDisplay || S.phone)}`) : "", waL()]), more);
    },
    track() { const a = document.createElement("a"); a.href = "#track"; a.hidden = true; document.body.appendChild(a); a.click(); a.remove(); say(T("فتحتلك صفحة التتبّع – اكتب رقم الطلب ورقم موبايلك.", "Opened order tracking – enter your order number and phone."), more) },
    wa() { say(T("تمام، كلّمنا على الواتساب وحد من المحل هيرد عليك:", "Sure – message us on WhatsApp:") + row([waL()]), [["menu", T("↩️ القايمة", "↩️ Menu")]]) }
  };
  /* فهم الكلام المكتوب */
  const B = s => new RegExp("(?:^|[\\s،,.?!؟])(?:" + s + ")", "i");
  const KW = [[B("توصيل|التوصيل|شحن|الشحن|بتوصلو|توصلو|delivery|deliver|shipping"), "delivery"], [B("دفع|الدفع|فيزا|كاش|انستا|فودافون|محفظ|pay|cash|card|instapay"), "pay"], [B("عنوان|العنوان|فين\\s|فين$|فينكم|مكانكم|لوكيشن|خريط|الخريط|مواعيد|المواعيد|بتفتحو|بتقفلو|الفرع|address|where|hours|open|location"), "where"], [B("تتبع|اتتبع|طلبي|الاوردر|اوردر|order|track"), "track"], [B("باقه|باقات|الباقات|شقه كامل|package"), "pkg"], [B("كام لتر|كميه|الكميه|احسب|مساحه|متر|how much paint|litres?|liters?|quantity|area"), "calc"], [B("سعر|اسعار|الاسعار|بكام|تمن|ثمن|price|prices|cost|how much"), "price"], [B("لون|الوان|الالوان|درجه|colou?rs?"), "colour"], [B("واتس|كلم|اكلم|تليفون|رقمكم|whats|call|phone|human"), "wa"], [B("اهلا|السلام|سلام|هاي|مرحبا|ازيك|hello|hi$|hi\\s|hey"), "menu"]];
  function answer(text) {
    const n = normAr(text).trim();
    const code = (n.match(/\b\d{3,5}\b/) || [])[0];
    if (code) { const cc = COLS.find(x => x.c === code || x.c === code.padStart(4, "0")); if (cc) return say(`${T("ده اللون", "That's")} <b>${esc(cc.n)} ${esc(cc.c)}</b>` + row([link(BASE + "studio.html?c=" + encodeURIComponent(cc.c), `<i style="background:${esc(cc.h)}"></i>${T("شوفه وجرّبه", "View & try it")}`), link(BASE + "studio.html?c=" + encodeURIComponent(cc.c) + "&tab=viz", T("📷 على صورة أوضتك", "📷 On your room photo"))]), more) }
    const intent = (KW.find(([re]) => re.test(n)) || [])[1];
    if (intent && !["price", "colour", "menu"].includes(intent)) return act[intent]();
    const STOP = /^(عايز|عاوز|محتاج|ممكن|اعرف|سعر|بكام|دهان|دهانات|لون|الوان|بتاع|علشان|عشان|كده|ايه|انا|what|much|price|paint|colou?r|want|need|have|your|with|from|this|that)$/;
    const AL = w => w.replace(/^(بال|وال|ال)(?=.{3})/, ""), W = n.split(/[\s،,.?!؟]+/).filter(w => w.length >= 4 && !STOP.test(w)).map(AL);
    const hit = (s, w) => normAr(s).split(/[\s\-–()]+/).map(AL).some(x => x.startsWith(w) || (w.length >= 5 && x.includes(w)));
    if (W.length) {
      const sc = P.map(p => [p, W.reduce((a, w) => a + (hit([p.ar, p.en, p.line].join(" "), w) ? 1 : 0), 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
      if (sc.length) return say(T("لقيت دول:", "Found these:") + sc.map(prodLine).join(""), more);
      const cn = COLS.filter(x => W.some(w => hit(x.n, w))).slice(0, 6);
      if (cn.length) return say(T("ألوان بالاسم ده:", "Colours with that name:") + `<div class="aia-row">${cn.map(x => link(BASE + "studio.html?c=" + encodeURIComponent(x.c), `<i style="background:${esc(x.h)}"></i>${esc(x.n)} ${esc(x.c)}`)).join("")}</div>`, more);
    }
    if (/(خصم|عرض|عروض|كوبون|discount|offer|coupon)/.test(n)) return say(T("العروض الحالية بتظهر في شريط أعلى الموقع، ولو معاك كود خصم بتكتبه في السلة. للكميات الكبيرة والمقاولين كلّمنا واتساب على سعر خاص.", "Current offers show in the top bar; enter a discount code in the cart. For large quantities, WhatsApp us for a special price.") + row([waL(text), link(BASE + "#pro", T("👷 للمقاولين والجملة", "👷 Contractors & wholesale"))]), more);    say(T("معلش مش فاهم قوي 🙏 اختار من دول، أو ابعت سؤالك واتساب وحد من المحل هيرد عليك.", "Sorry, I didn't get that 🙏 Pick an option, or send us your question on WhatsApp.") + row([waL(text)]), MENU);
    if (intent) return act[intent]();
  }
  log.addEventListener("click", e => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    const [k, v] = b.dataset.go.split(":"); me(b.textContent.trim());
    b.closest(".fb-chips") && b.closest(".fb-chips").querySelectorAll("button").forEach(x => x.disabled = true);
    typing(() => act[k] && act[k](v)); track("assistant_click", {topic: k});
  });
  log.addEventListener("submit", e => {
    const fm = e.target.closest(".fb-calc"); if (!fm) return; e.preventDefault();
    const g = k => Math.max(0, parseFloat(fm.elements[k].value) || 0), p = byId(fm.elements.p.value); if (!p) return;
    const L = g("l"), Wd = g("w"), Ht = g("h"); if (!L || !Wd || !Ht) return;
    const walls = Math.max(0, 2 * (L + Wd) * Ht - 3.5), area = +(walls + (fm.elements.ceil.checked ? L * Wd : 0)).toFixed(1);
    const qty = +(area * 2 / p.cov * 1.05).toFixed(1), plan = packPlan(p, qty), cost = plan && !PLOCK() ? planCost(plan) : null;
    me(`${L} × ${Wd} × ${Ht}`);
    typing(() => say(`<b>${esc(pn(p))}</b><p>${T("مساحة الدهان تقريباً", "Paint area ≈")} <b>${num(area)} ${T("م²", "m²")}</b> ${T("(طبقتين)", "(2 coats)")}<br>${T("محتاج حوالي", "You need about")} <b>${num(qty)} ${esc(uName(p.u))}</b>${plan ? `<br>${T("يعني", "=")} <b>${esc(planTxt(plan))}</b>` : ""}${cost != null ? `<br>${T("التكلفة بالأبيض ≈", "Cost in white ≈")} <b>${fmt(cost)}</b>` : ""}</p><small class="fb-note">${T("حساب تقريبي بعد خصم باب وشباك. للمعجون والبرايمر استخدم الحاسبة الكاملة.", "Approximate, minus a door and a window. Use the full calculator for putty and primer.")}</small>` + row([link(pageUrl(p), T("🛒 صفحة المنتج", "🛒 Product page")), link(BASE + "#calc", T("🧮 الحاسبة الكاملة", "🧮 Full calculator"))]), more));
    track("assistant_calc", {product: p.id});
  });
  let started = false;
  const show = v => { panel.hidden = !v; btn.classList.toggle("on", v); if (v && !started) { started = true; act.menu() } if (v) setTimeout(() => innerWidth > 700 && q.focus(), 60) };
  btn.onclick = () => show(panel.hidden);
  $("#aiX").onclick = () => show(false);
  $("#aiNew").onclick = () => { log.innerHTML = ""; act.menu() };
  $("#aiF").onsubmit = e => { e.preventDefault(); const t = q.value.trim().slice(0, 200); if (!t) return; q.value = ""; me(t); typing(() => answer(t)); track("assistant_text", {}) };
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) show(false) });
  window.everestAI = t => { show(true); if (t) { me(t); typing(() => answer(t)) } };
})();/* ---------- 🤖 مساعد إفرست الذكي (بيكلم Supabase Edge Function: ai-chat) ---------- */
(() => {
  const CFG = window.EVEREST_CONFIG || {};
  const EP = window.EVEREST_AI_URL || (SB ? SB.base + "/functions/v1/ai-chat" : "");
  if (!EP || S.aiChat !== true || preview || new URLSearchParams(location.search).get("ai") === "0") return;
  const K = "everest-ai-chat", MAX = 30;
  let H = store.get(K, []); if (!Array.isArray(H)) H = [];
  const COLS_MAP = () => (COLS || []).reduce((m, c) => (m[c.c] = c, m), {});
  const HELLO = "أهلاً بيك 👋 أنا مساعد إفرست. أقدر أساعدك تختار الدهان واللون المناسب وأحسبلك الكمية. محتاج تدهن إيه؟";
  const SUG = ["أدهن أوضة نوم 4×4 – محتاج كام لتر؟", "أحسن دهان للحمام والمطبخ؟", "عايز لون بيج هادي للصالة", "دهان واجهات يستحمل الشمس"];
  document.body.insertAdjacentHTML("beforeend", `<button class="aib" id="aiBtn" type="button" aria-label="مساعد إفرست الذكي"><span>🤖</span><b>اسأل المساعد</b></button>
<div class="aip" id="aiPanel" hidden role="dialog" aria-label="مساعد إفرست الذكي"><div class="aip-h"><span class="aip-av">🤖</span><div><b>مساعد إفرست</b><small>ذكاء اصطناعي – راجع السعر النهائي في السلة</small></div><button type="button" class="aip-new" id="aiNew" title="محادثة جديدة">↺</button><button type="button" class="aip-x" id="aiX" aria-label="إغلاق">✕</button></div>
<div class="aip-log" id="aiLog" aria-live="polite"></div><div class="aiq"><button type="button" id="aiCalc">🧮 احسب الكمية</button><a href="${BASE}studio.html">🎨 اختار لون</a>${S.whatsapp ? `<a href="${esc(wa("استفسار من مساعد الموقع"))}" target="_blank" rel="noopener">💬 كلّم الفرع</a>` : ""}</div><form class="aip-f" id="aiF"><input id="aiQ" maxlength="600" autocomplete="off" placeholder="اكتب سؤالك…" aria-label="سؤالك"><button class="btn btn-primary" type="submit" aria-label="إرسال">➤</button></form></div>`);
  const btn = $("#aiBtn"), panel = $("#aiPanel"), log = $("#aiLog"), f = $("#aiF"), q = $("#aiQ");
  /* تحويل الوسوم [[p:id]] [[c:code]] [[wa]] لأزرار */
  const render = t => {
    const acts = [], seen = new Set();
    let s = esc(t).replace(/\[\[(p|c):([^\]\s]{1,60})\]\]|\[\[wa\]\]/g, (m, k, v) => {
      if (seen.has(m)) return ""; seen.add(m);
      if (!k) { if (S.whatsapp) acts.push(`<a class="aia wa" href="${esc(wa("استفسار من مساعد الموقع"))}" target="_blank" rel="noopener">💬 كلّم الفرع واتساب</a>`); return "" }
      if (k === "p") { const p = byId(v); if (!p || p.active === false) return ""; acts.push(`<a class="aia" href="${esc(pageUrl(p))}">🛒 ${esc(p.ar)}</a>`); return `<b>${esc(p.ar)}</b>` }
      const c = COLS_MAP()[v]; acts.push(`<a class="aia" href="${BASE}studio.html?c=${encodeURIComponent(v)}"><i style="background:${esc(c ? c.h : "#ccc")}"></i>${esc(c ? c.n + " " : "")}${esc(v)}</a>`); return `<b>${esc(c ? c.n + " " : "")}${esc(v)}</b>`;
    });
    s = s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
    return s + (acts.length ? `<div class="aia-row">${acts.join("")}</div>` : "");
  };
  const paint = () => {
    log.innerHTML = `<div class="aim bot">${render(HELLO)}</div>` + H.map(m => `<div class="aim ${m.role === "user" ? "me" : "bot"}">${m.role === "user" ? esc(m.content).replace(/\n/g, "<br>") : render(m.content)}</div>`).join("")
      + (H.length ? "" : `<div class="aisug">${SUG.map(x => `<button type="button">${esc(x)}</button>`).join("")}</div>`);
    log.querySelectorAll(".aisug button").forEach(b => b.onclick = () => send(b.textContent));
    log.scrollTop = log.scrollHeight;
  };
  let busy = false;
  async function send(text) {
    text = String(text || "").trim().slice(0, 600); if (!text || busy) return;
    busy = true; H.push({role: "user", content: text}); H = H.slice(-MAX); store.set(K, H); paint(); q.value = "";
    log.insertAdjacentHTML("beforeend", `<div class="aim bot aity"><i></i><i></i><i></i></div>`); log.scrollTop = log.scrollHeight;
    let reply;
    try {
      const h = {"Content-Type": "application/json"}; if (CFG.supabaseAnonKey) h.apikey = CFG.supabaseAnonKey;
      const r = await fetch(EP, {method: "POST", headers: h, body: JSON.stringify({messages: H.slice(-16), page: document.title})});
      const j = await r.json().catch(() => ({}));
      reply = j.reply || "معلش، المساعد مش متاح دلوقتي. [[wa]]";
    } catch (e) { reply = "مفيش اتصال بالإنترنت أو المساعد مش متاح – جرّب تاني. [[wa]]" }
    H.push({role: "assistant", content: String(reply).slice(0, 4000)}); H = H.slice(-MAX); store.set(K, H);
    busy = false; paint(); track("ai_chat_message", {});
  }
  const show = v => { panel.hidden = !v; btn.classList.toggle("on", v); if (v) { paint(); setTimeout(() => q.focus(), 50) } };
  btn.onclick = () => show(panel.hidden);
  $("#aiX").onclick = () => show(false);
  $("#aiNew").onclick = () => { H = []; store.set(K, H); paint() };
  $("#aiCalc").onclick = () => { q.value = "عايز أحسب كمية الدهان: الأوضة طولها … وعرضها … والارتفاع …"; q.focus(); q.setSelectionRange(q.value.indexOf("…"), q.value.indexOf("…") + 1) };
  f.onsubmit = e => { e.preventDefault(); send(q.value) };
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) show(false) });
  window.everestAI = t => { show(true); if (t) send(t) };
})();
})().catch(e => { document.documentElement.classList.remove("cust-gate"); console.error("Everest:", e) });
