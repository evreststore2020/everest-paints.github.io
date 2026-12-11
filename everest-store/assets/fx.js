/* =====================================================================
   إفكتات إفرست – بيتحمّل من app.js في كل الصفحات
   1) دايرة التقدّم: بتتملي مع النزول وفيها النسبة، والضغط عليها يطلّعك فوق
   2) ظهور متنوّع للأقسام والكروت (من اليمين/الشمال/تكبير) + الكروت بتظهر ورا بعض
   3) لما تفتح منتج: صورته بتكبر وتملا الشاشة قبل ما الصفحة تفتح
   4) «المنتجات» في القايمة: الكروت بتظهر واحدة ورا التانية
   5) موجة على الزراير + نقطة بتطير للسلة لما حاجة تتضاف
   6) موسيقى هادية متولّدة في المتصفح (مفيش ملف صوت): بتبدأ مع أول لمسة للموقع،
      بتشتغل ٥ ثواني بس أول الزيارة وتقفل لوحدها، وزرار 🎵 يعيدها أو يلغيها والاختيار بيتحفظ
   ===================================================================== */
(() => {
"use strict";
if (window.__everestFx) return; window.__everestFx = 1;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* الإفكتات قصيرة وخفيفة – شغالة حتى لو ويندوز مقفول فيه «تأثيرات الحركة» (طلب صاحب المحل) */
const RM = false;
const EN = document.documentElement.lang === "en";
const LS = {get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v } catch (e) { return d } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} }};
const H = document.documentElement;
H.classList.add("efx", "fx");

/* ---------- 1) دايرة التقدّم ---------- */
const R = 22, C = 2 * Math.PI * R;
document.body.insertAdjacentHTML("beforeend", `<button type="button" class="fx-ring" id="fxRing" aria-label="${EN ? "Back to top" : "ارجع لفوق"}" title="${EN ? "Back to top" : "ارجع لفوق"}" data-noi18n>
  <svg viewBox="0 0 54 54" aria-hidden="true"><circle class="t" cx="27" cy="27" r="${R}"/><circle class="v" cx="27" cy="27" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg>
  <b id="fxPct">0%</b><i aria-hidden="true">↑</i></button>`);
const ring = $("#fxRing"), arc = ring.querySelector(".v"), pct = $("#fxPct");
let tick = false;
const prog = () => {
  tick = false;
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = Math.min(1, Math.max(0, scrollY / max)), n = Math.round(p * 100);
  arc.style.strokeDashoffset = C * (1 - p);
  pct.textContent = (EN ? n : n.toLocaleString("ar-EG")) + (EN ? "%" : "٪");
  ring.classList.toggle("on", scrollY > 120);
  ring.classList.toggle("done", n >= 99);
};
addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(prog) } }, {passive: true});
addEventListener("resize", prog, {passive: true}); prog();
ring.onclick = () => scrollTo({top: 0, behavior: RM ? "auto" : "smooth"});

/* ---------- 2) ظهور متنوّع ---------- */
if (!RM && "IntersectionObserver" in window) {
  $$("section > .wrap > .sec-head").forEach(el => el.classList.add("fx-up"));
  $$(".pkg, .svc .s, .rv, .proj figure").forEach((el, i) => el.classList.add(i % 2 ? "fx-l" : "fx-r"));
  $$(".calc-grid > *, .viz-grid > *, .pro-grid > *").forEach((el, i) => el.classList.add(i % 2 ? "fx-zoom" : "fx-up"));
  const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; en.target.classList.add("fx-in"); io.unobserve(en.target) }), {rootMargin: "0px 0px -6% 0px"});
  const watch = root => $$(".card:not(.fx-w), .circle:not(.fx-w), .fam-circles > *:not(.fx-w), .tp-card:not(.fx-w), .tp-art:not(.fx-w), .st-sw:not(.fx-w)", root).forEach(el => {
    el.classList.add("fx-w", "fx-pop");
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.setProperty("--fxd", (sib % 6) * 70 + "ms");
    io.observe(el);
  });
  watch(document);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) watch(n.parentElement || n) }).observe(document.body, {childList: true, subtree: true});
}

/* ---------- 3) فتح المنتج: الصورة بتكبر وتملا الشاشة ---------- */
const isProd = a => a && a.href && /\/(p\/[a-z0-9-]+\.html|product\.html\?id=)/.test(a.href) && a.origin === location.origin;
document.addEventListener("click", e => {
  if (RM || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("a"); if (!isProd(a) || a.target === "_blank") return;
  const card = a.closest(".card"), img = card && card.querySelector(".vis img, img");
  e.preventDefault();
  const r = (img || card || a).getBoundingClientRect(), o = document.createElement("div");
  o.className = "fx-open"; o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  o.innerHTML = `${img ? `<img src="${img.currentSrc || img.src}" alt="">` : ""}<span class="fx-spin" aria-hidden="true"></span>`;
  document.body.appendChild(o);
  requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("go")));
  setTimeout(() => { location.href = a.href }, 420);
  addEventListener("pageshow", ev => { if (ev.persisted) o.remove() }, {once: true});
});

/* ---------- 4) «المنتجات»: الكروت بتظهر ورا بعض ---------- */
document.addEventListener("click", e => {
  const a = e.target.closest('a[href$="#shop"]'); if (!a || RM) return;
  const shop = $("#shop"); if (!shop) return;
  setTimeout(() => {
    shop.classList.remove("fx-burst"); void shop.offsetWidth; shop.classList.add("fx-burst");
    $$(".card", shop).slice(0, 12).forEach((c, i) => { c.style.setProperty("--fxb", i * 60 + "ms"); c.classList.remove("fx-again"); void c.offsetWidth; c.classList.add("fx-again") });
  }, 350);
});

/* ---------- 5) موجة على الزراير + نقطة بتطير للسلة ---------- */
let lastPt = null;
document.addEventListener("pointerdown", e => {
  lastPt = {x: e.clientX, y: e.clientY};
  if (RM) return;
  const b = e.target.closest(".btn, .add, .cart-btn, .acct-btn, .fx-ring"); if (!b) return;
  const r = b.getBoundingClientRect(), s = document.createElement("span"), d = Math.max(r.width, r.height) * 2;
  s.className = "fx-ripple"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  if (getComputedStyle(b).position === "static") b.style.position = "relative";
  b.classList.add("fx-rp"); b.appendChild(s); setTimeout(() => s.remove(), 650);
}, {passive: true});
const cc = $("#cartCount");
if (cc) {
  const num = () => parseInt(String(cc.textContent).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)), 10) || 0;
  let prev = num();
  new MutationObserver(() => {
    const n = num(); if (n > prev && !RM) {
      const btn = $("#openCart"), t = btn && btn.getBoundingClientRect();
      if (t && lastPt && t.width) {
        const dot = document.createElement("i"); dot.className = "fx-fly";
        dot.style.cssText = `left:${lastPt.x}px;top:${lastPt.y}px`;
        document.body.appendChild(dot);
        requestAnimationFrame(() => requestAnimationFrame(() => { dot.style.transform = `translate(${t.left + t.width / 2 - lastPt.x}px,${t.top + t.height / 2 - lastPt.y}px) scale(.35)`; dot.style.opacity = ".2" }));
        setTimeout(() => { dot.remove(); btn.classList.remove("fx-bump"); void btn.offsetWidth; btn.classList.add("fx-bump") }, 720);
      }
      chime();
    }
    prev = n;
  }).observe(cc, {childList: true, characterData: true, subtree: true});
}

/* ---------- 6) الموسيقى ---------- */
const MK = "everest-music";
let AC = null, master = null, on = LS.get(MK, "on") !== "off", timer = null, step = 0;
document.body.insertAdjacentHTML("beforeend", `<button type="button" class="fx-music ${on ? "on" : ""}" id="fxMusic" data-noi18n aria-pressed="${on}" aria-label="${EN ? "Music" : "الموسيقى"}" title="${on ? (EN ? "Turn music off" : "اقفل الموسيقى") : (EN ? "Turn music on" : "شغّل الموسيقى")}"><span aria-hidden="true">♪</span><em aria-hidden="true"></em></button>`);
const mb = $("#fxMusic");
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
/* كوردات هادية (Cmaj9 – Am9 – Fmaj7 – G6) + نغمات «بيانو» خفيفة فوقها */
const CH = [[48, 55, 64, 71, 74], [45, 52, 60, 67, 71], [41, 48, 57, 64, 69], [43, 50, 59, 64, 67]];
const MEL = [[76, 79, 74], [72, 76, 79], [77, 72, 74], [74, 71, 79]];
function setupAudio() {
  if (AC) return true;
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
  AC = new A(); master = AC.createGain(); master.gain.value = 0;
  const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
  const dl = AC.createDelay(1.5), fb = AC.createGain(), wet = AC.createGain();
  dl.delayTime.value = .42; fb.gain.value = .32; wet.gain.value = .28;
  master.connect(lp); lp.connect(AC.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(AC.destination);
  return true;
}
function note(m, t, dur, vol, type) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = hz(m); o.detune.value = (Math.random() - .5) * 6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (type === "sine" ? 1.2 : .02)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .1);
}
function bar() {
  if (!AC || AC.state !== "running") return;
  const t = AC.currentTime + .05, c = CH[step % 4], m = MEL[step % 4];
  c.forEach((n, i) => note(n, t + i * .04, 7.5, i ? .05 : .07, "sine"));
  m.forEach((n, i) => note(n, t + .6 + i * 1.3 + Math.random() * .2, 2.6, .045, "triangle"));
  step++;
}
function start() {
  if (!setupAudio()) return;
  playing = true; paintM();
  AC.resume().then(() => {
    master.gain.cancelScheduledValues(AC.currentTime); master.gain.setValueAtTime(master.gain.value, AC.currentTime); master.gain.linearRampToValueAtTime(.55, AC.currentTime + .8);
    if (!timer) { bar(); timer = setInterval(bar, 4000) }
    /* المقدّمة: ٥ ثواني بس وبعدين تهدى وتقفل لوحدها */
    clearTimeout(endT); endT = setTimeout(fade, 5000);
  }).catch(() => {});
}
let endT = null, playing = false;
function fade() {
  if (!AC) return; playing = false; paintM();
  master.gain.cancelScheduledValues(AC.currentTime); master.gain.setValueAtTime(master.gain.value, AC.currentTime); master.gain.linearRampToValueAtTime(0, AC.currentTime + 1.2);
  clearInterval(timer); timer = null; setTimeout(() => { if (!playing && AC) AC.suspend() }, 1400);
}
function stop() {
  if (!AC) return;
  master.gain.cancelScheduledValues(AC.currentTime); master.gain.setValueAtTime(master.gain.value, AC.currentTime); master.gain.linearRampToValueAtTime(0, AC.currentTime + .6);
  clearInterval(timer); timer = null; clearTimeout(endT); playing = false; paintM(); setTimeout(() => { if (!playing && AC) AC.suspend() }, 700);
}
function chime() {
  if (!on || !AC || AC.state !== "running") return;
  const t = AC.currentTime; note(84, t, .9, .06, "triangle"); note(88, t + .08, 1.1, .05, "triangle");
}
const paintM = () => { if (!mb) return; mb.classList.toggle("on", on); mb.classList.toggle("play", playing); mb.setAttribute("aria-pressed", on); mb.title = on ? (EN ? "Turn music off" : "اقفل الموسيقى") : (EN ? "Turn music on" : "شغّل الموسيقى") };
/* الزرار: لو شغالة بيقفلها (ومش هتشتغل تاني في الزيارات الجاية) – لو مقفولة بيشغّل الـ ٥ ثواني */
mb.onclick = e => { e.stopPropagation(); if (playing) { on = false; LS.set(MK, "off"); stop() } else { on = true; LS.set(MK, "on"); start() } paintM() };
/* المتصفحات بتمنع الصوت قبل أول لمسة – فبنبدأ مع أول ضغطة/لمسة/زرار في الموقع */
/* مرة واحدة في كل زيارة – مش مع كل صفحة يفتحها */
const SS = {get: () => { try { return sessionStorage.getItem("everest-intro") } catch (e) { return null } }, set: () => { try { sessionStorage.setItem("everest-intro", "1") } catch (e) {} }};
const first = e => { if (e.target && e.target.closest && e.target.closest("#fxMusic")) return; ["pointerdown", "keydown", "touchend"].forEach(t => removeEventListener(t, first, true)); if (on && !SS.get()) { SS.set(); start() } };
["pointerdown", "keydown", "touchend"].forEach(t => addEventListener(t, first, true));
window.everestMusic = () => ({on, playing, state: AC ? AC.state : "none", bars: step});
document.addEventListener("visibilitychange", () => { if (!AC) return; if (document.hidden && playing) stop() });
})();
