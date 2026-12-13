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
/* الموسيقى اتشالت من الموقع (المتاجر الكبيرة مش بتشغّل صوت) – الكود فاضل بس مقفول */
let AC = null, master = null, on = false, timer = null, step = 0;
if (false) document.body.insertAdjacentHTML("beforeend", `<button type="button" class="fx-music ${on ? "on" : ""}" id="fxMusic" data-noi18n aria-pressed="${on}" aria-label="${EN ? "Music" : "الموسيقى"}" title="${on ? (EN ? "Turn music off" : "اقفل الموسيقى") : (EN ? "Turn music on" : "شغّل الموسيقى")}"><span aria-hidden="true">♪</span><em aria-hidden="true"></em></button>`);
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
  if (!on || !setupAudio()) return;
  if (AC.state !== "running") { AC.resume().then(() => { master.gain.cancelScheduledValues(AC.currentTime); master.gain.setValueAtTime(.55, AC.currentTime); chime(); setTimeout(() => { if (!playing && AC) AC.suspend() }, 2000) }).catch(() => {}); return }
  const t = AC.currentTime; note(84, t, .9, .06, "triangle"); note(88, t + .08, 1.1, .05, "triangle");
}
const paintM = () => { if (!mb) return; mb.classList.toggle("on", on); mb.classList.toggle("play", playing); mb.setAttribute("aria-pressed", on); mb.title = on ? (EN ? "Turn music off" : "اقفل الموسيقى") : (EN ? "Turn music on" : "شغّل الموسيقى") };
/* الزرار: لو شغالة بيقفلها (ومش هتشتغل تاني في الزيارات الجاية) – لو مقفولة بيشغّل الـ ٥ ثواني */
if (mb) mb.onclick = e => { e.stopPropagation(); if (playing) { on = false; LS.set(MK, "off"); stop() } else { on = true; LS.set(MK, "on"); start() } paintM() };
/* المتصفحات بتمنع الصوت قبل أول لمسة – فبنبدأ مع أول ضغطة/لمسة/زرار في الموقع */
/* مرة واحدة في كل زيارة – مش مع كل صفحة يفتحها */
const SS = {get: () => { try { return sessionStorage.getItem("everest-intro") } catch (e) { return null } }, set: () => { try { sessionStorage.setItem("everest-intro", "1") } catch (e) {} }};
const first = e => { if (e.target && e.target.closest && e.target.closest("#fxMusic")) return; ["pointerdown", "keydown", "touchend"].forEach(t => removeEventListener(t, first, true)); if (on && !SS.get()) { SS.set(); start() } };
["pointerdown", "keydown", "touchend"].forEach(t => addEventListener(t, first, true));
window.everestMusic = () => ({on, playing, state: AC ? AC.state : "none", bars: step});
document.addEventListener("visibilitychange", () => { if (!AC) return; if (document.hidden && playing) stop() });

/* =====================================================================
   ✨ Everest 3.0
   ===================================================================== */
const AR = !EN;
/* ---------- [3] الفرشاة تحت العناوين ---------- */
if ("IntersectionObserver" in window) {
  const tio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); tio.unobserve(en.target) } }), {rootMargin: "0px 0px -10% 0px"});
  const wt = () => $$("h2.title:not(.fx-tw)").forEach(h => { h.classList.add("fx-tw"); tio.observe(h) });
  wt(); setTimeout(wt, 1500); setTimeout(wt, 4000);
} else $$("h2.title").forEach(h => h.classList.add("in"));

/* ---------- [8] شاشة التحميل: بنشيل الكلاس بعد ما تخلص ---------- */
if (H.classList.contains("ld")) setTimeout(() => H.classList.remove("ld"), 1000);

/* ---------- [1] الثيم الليلي ---------- */
const TK = "everest-theme";
const isDark = () => H.classList.contains("dark");
const icons = $(".nav-icons");
if (icons) {
  /* زرارين: واحد في الشريط (الكمبيوتر) وواحد عائم على الشمال (الموبايل) – CSS بيظهر المناسب */
  icons.insertAdjacentHTML("afterbegin", `<button type="button" class="fx-theme" data-noi18n></button>`);
  document.body.insertAdjacentHTML("beforeend", `<button type="button" class="fx-theme fx-theme-f" data-noi18n></button>`);
  const TB = $$(".fx-theme");
  const paintT = () => { const d = isDark(), t = d ? (EN ? "Light mode" : "الوضع النهاري") : (EN ? "Dark mode" : "الوضع الليلي"); TB.forEach(tb => { tb.textContent = d ? "☀️" : "🌙"; tb.title = t; tb.setAttribute("aria-label", t) }) };
  paintT();
  TB.forEach(tb => tb.onclick = () => {
    const go = () => { H.classList.toggle("dark"); LS.set(TK, isDark() ? "dark" : "light"); paintT(); waves() };
    if (document.startViewTransition) document.startViewTransition(go); else go();
  });
}

/* ---------- [7] موجة بين الأقسام اللي لونها مختلف ---------- */
const bgOf = el => {
  const cs = getComputedStyle(el);
  if (cs.backgroundImage && cs.backgroundImage !== "none") { const m = cs.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/i); if (m) return m[0] }
  const b = cs.backgroundColor; return b && b !== "rgba(0, 0, 0, 0)" && b !== "transparent" ? b : getComputedStyle(document.body).backgroundColor;
};
function waves() {
  $$(".fx-wave").forEach(w => w.remove());
  const secs = $$("main > section, body > section, body > footer.site, main > footer.site").filter(s => !s.hidden && s.offsetHeight > 40);
  let prev = null;
  secs.forEach(s => {
    const col = bgOf(s);
    if (prev !== null && col !== prev && !s.classList.contains("hero")) {
      s.classList.add("fx-wsec"); s.insertAdjacentHTML("afterbegin", `<i class="fx-wave" aria-hidden="true" style="--wc:${col}"></i>`);
    }
    prev = s.classList.contains("hero") ? "hero" : col;
  });
}
if (!document.body.classList.contains("inner")) { waves(); setTimeout(waves, 2500); }

/* ---------- [2] الهيرو: صور بتتبدّل والحيطة بتتدهن ---------- */
const hero = $(".hero"), hbg = hero && $("img.bg", hero);
if (hero && hbg) {
  const px = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
  const W = innerWidth < 700 ? 760 : 1900;
  const SL = [
    {id: 6538933, c: "1140", h: "#cfc5b4", ar: "ساند", en: "Sand", room: ["الصالة", "Living room"]},
    {id: 7746462, c: "8469", h: "#8a8774", ar: "غرين ليف", en: "Green Leaf", room: ["أوضة النوم", "Bedroom"]},
    {id: 2029685, c: "20118", h: "#9b6c5c", ar: "أمبر ريد", en: "Amber Red", room: ["الشقة", "Apartment"]},
    {id: 36284862, c: "5180", h: "#526064", ar: "أوسلو", en: "Oslo", room: ["الواجهة", "Exterior"]}
  ];
  const box = document.createElement("div"); box.className = "hs"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = SL.map((s, i) => `<div class="hs-s${i ? "" : " on"}"><img ${i ? "data-src" : "src"}="${i ? px(s.id, W) : hbg.currentSrc || hbg.src}" alt=""><div class="hs-p" style="background:${s.h}"></div><span class="hs-roll"></span></div>`).join("");
  hbg.replaceWith(box);
  hero.insertAdjacentHTML("beforeend", `<a class="hs-chip" id="hsChip" data-noi18n href="studio.html?c=1140"></a><div class="hs-dots" data-noi18n>${SL.map((s, i) => `<button type="button" aria-label="${i + 1}"${i ? "" : ' class="on"'}></button>`).join("")}</div>`);
  const S = $$(".hs-s", box), chip = $("#hsChip"), dots = $$(".hs-dots button", hero);
  let cur = 0, tm = null, started = false;
  const load = i => { const im = S[i] && $("img[data-src]", S[i]); if (im) { im.src = im.dataset.src; im.removeAttribute("data-src") } };
  const show = i => {
    S[cur].classList.remove("on", "paint"); dots[cur].classList.remove("on"); chip.classList.remove("on");
    cur = (i + S.length) % S.length; const s = SL[cur]; load(cur); if (started) load(cur + 1);
    S[cur].classList.add("on"); dots[cur].classList.add("on");
    setTimeout(() => S[cur] && S[cur].classList.add("paint"), 900);
    setTimeout(() => { chip.href = "studio.html?c=" + s.c; chip.innerHTML = `<i style="background:${s.h}"></i><span>${EN ? s.room[1] : s.room[0]} · <b>${EN ? s.en : s.ar}</b> ${s.c} · <u>${EN ? "Try it ←" : "جرّبه ←"}</u></span>`; chip.classList.add("on") }, 2400);
  };
  const auto = () => { clearInterval(tm); tm = setInterval(() => { if (!document.hidden && scrollY < innerHeight) show(cur + 1) }, 7000) };
  dots.forEach((d, i) => d.onclick = () => { started = true; show(i); auto() });
  /* الصور التانية بتتحمّل بس بعد ما الصفحة تخلص، ومش بتتحمّل خالص على نت ضعيف أو «توفير البيانات» */
  show(0);
  const NC = navigator.connection, slow = !!(NC && (NC.saveData || /(^|-)2g|3g/.test(NC.effectiveType || "")));
  const go = () => { if (started) return; started = true; load(1); auto() };
  if (!slow) { if (document.readyState === "complete") setTimeout(go, 2500); else addEventListener("load", () => setTimeout(go, 2500), {once: true}) }
}

/* ---------- [11] احتفال بعد الطلب (ألوان جوتن بتنزل) ---------- */
window.everestConfetti = () => {
  const cv = document.createElement("canvas"); cv.className = "fx-confetti"; document.body.appendChild(cv);
  const x = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  const fit = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0) }; fit();
  const COL = ["#e6b955", "#c9962e", "#003087", "#0b2a4a", "#cfc5b4", "#9b6c5c", "#8a8774", "#526064", "#b48368", "#ffffff"];
  const P = Array.from({length: innerWidth < 700 ? 110 : 190}, (_, i) => ({
    x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4,
    w: 6 + Math.random() * 8, h: 8 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: COL[i % COL.length], drop: Math.random() < .3
  }));
  const t0 = performance.now();
  const fr = t => {
    const k = (t - t0) / 1000; x.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach(p => { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x.save(); x.globalAlpha = Math.max(0, Math.min(1, 3.6 - k)); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
      if (p.drop) { x.beginPath(); x.arc(0, 0, p.w / 2, 0, 7); x.fill() } else x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * .55);
      x.restore() });
    if (k < 3.7) requestAnimationFrame(fr); else cv.remove();
  };
  requestAnimationFrame(fr); chime();
};
/* ---------- الموبايل: زرار واحد صغير بيجمع الزراير العائمة (الليلي/الموسيقى/لفوق) ---------- */
{
  const mq = matchMedia("(max-width:760px)");
  const dock = document.createElement("div"); dock.className = "fx-dock"; dock.setAttribute("data-noi18n", "");
  dock.innerHTML = `<div class="fx-dock-m"></div><button type="button" class="fx-dock-t" aria-expanded="false" aria-label="${EN ? "More options" : "اختيارات أكتر"}" title="${EN ? "More" : "المزيد"}"><i></i><i></i><i></i></button>`;
  const menu = dock.firstElementChild, tg = dock.lastElementChild;
  const items = () => [".fx-theme-f", "#fxMusic", "#fxRing"].map(s => $(s)).filter(Boolean);
  const close = () => { dock.classList.remove("open"); tg.setAttribute("aria-expanded", "false") };
  const place = () => {
    const L = items(); if (!L.length) { dock.remove(); return }
    if (mq.matches) { if (!dock.isConnected) document.body.appendChild(dock); L.forEach(el => menu.appendChild(el)) }
    else { L.forEach(el => document.body.appendChild(el)); close(); dock.remove() }
  };
  tg.onclick = e => { e.stopPropagation(); const o = !dock.classList.contains("open"); dock.classList.toggle("open", o); tg.setAttribute("aria-expanded", String(o)) };
  menu.addEventListener("click", () => setTimeout(close, 350));
  document.addEventListener("click", e => { if (!dock.contains(e.target)) close() });
  addEventListener("keydown", e => { if (e.key === "Escape") close() });
  (mq.addEventListener ? mq.addEventListener("change", place) : mq.addListener(place));
  place(); setTimeout(place, 1200);
}
/* ---------- الموبايل: زرار واحد للمساعدة (واتساب + المساعد) بدل زرارين ---------- */
{
  const mq = matchMedia("(max-width:760px)");
  const box = document.createElement("div"); box.className = "fx-help"; box.setAttribute("data-noi18n", ""); box.hidden = true;
  const close = () => { box.hidden = true; const f = $("#fab"); if (f) f.classList.remove("fx-open") };
  const setup = () => {
    const fab = $("#fab"), ai = $("#aiBtn");
    const on = mq.matches && fab && ai;
    document.body.classList.toggle("fx-merged", !!on);
    if (!on) { close(); return }
    if (!box.isConnected) document.body.appendChild(box);
    box.innerHTML = `<a class="fx-h-wa" href="${fab.getAttribute("href")}" target="_blank" rel="noopener"><span>💬</span>${EN ? "WhatsApp us" : "كلّمنا واتساب"}</a><button type="button" class="fx-h-ai"><span>🤖</span>${EN ? "Ask the assistant" : "اسأل المساعد"}</button>`;
    box.querySelector(".fx-h-ai").onclick = () => { close(); const b = $("#aiBtn"); if (b) b.click() };
    box.querySelector(".fx-h-wa").onclick = () => setTimeout(close, 200);
    if (!fab.dataset.fxh) { fab.dataset.fxh = "1";
      fab.addEventListener("click", e => {
        if (!document.body.classList.contains("fx-merged")) return;
        e.preventDefault(); e.stopPropagation();
        if (!box.hidden) return close();
        const r = fab.getBoundingClientRect();
        box.style.bottom = (innerHeight - r.top + 10) + "px";
        if (r.left < innerWidth / 2) { box.style.left = r.left + "px"; box.style.right = "auto" } else { box.style.right = (innerWidth - r.right) + "px"; box.style.left = "auto" }
        box.hidden = false; fab.classList.add("fx-open");
      }, true);
    }
  };
  document.addEventListener("click", e => { if (!box.hidden && !box.contains(e.target) && !e.target.closest("#fab")) close() });
  addEventListener("keydown", e => { if (e.key === "Escape") close() });
  (mq.addEventListener ? mq.addEventListener("change", setup) : mq.addListener(setup));
  setup(); setTimeout(setup, 1200); setTimeout(setup, 3500);
}
})();