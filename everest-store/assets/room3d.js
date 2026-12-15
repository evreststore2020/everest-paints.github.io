/* مجسّم أوضة «جرّب الألوان»: نفس الملف بيستخدمه الموقع (للرسم) و bake.mjs (لحساب الإضاءة) – الوحدات بالمتر */
const W = 5.4, H = 2.7, D = 7, WIN = {x0: 1.05, x1: 2.95, y0: 1.06, y1: 2.32};
/* خرايط إضاءة الحيطان: [الاسم، عرض، ارتفاع، بكسل أفقي، بكسل رأسي] */
const PLANES = [["back", W, H, 136, 68], ["right", D, H, 176, 68], ["left", D, H, 88, 34], ["floor", W, D, 136, 176], ["ceil", W, D, 68, 88]];
function planePoint(k, u, v) {
  return k === "back" ? [[u * W, v * H, 0], [0, 0, 1]] : k === "right" ? [[W, v * H, u * D], [-1, 0, 0]] : k === "left" ? [[0, v * H, u * D], [1, 0, 0]] : k === "floor" ? [[u * W, 0, v * D], [0, 1, 0]] : [[u * W, H, v * D], [0, -1, 0]];
}
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);

function build() {
  const G = {}, S = Math.sin, C = Math.cos, PI = Math.PI;
  const add = (mat, P, I, o = {}) => {
    const g = G[mat] || (G[mat] = {p: [], n: [], i: []}), b = g.p.length / 3, {at = [0, 0, 0], ry = 0, rx = 0, rz = 0, N} = o;
    const T = ([x, y, z]) => { let a = x * C(rz) - y * S(rz), c = x * S(rz) + y * C(rz), d = z; const e = c * C(rx) - d * S(rx), f = c * S(rx) + d * C(rx); return [a * C(ry) + f * S(ry), e, -a * S(ry) + f * C(ry)] };
    const Q = P.map(T); let M = N && N.map(T);
    if (!M) { /* نورمال ناعم: بيلحم النقط اللي في نفس المكان */
      const m = new Map(), key = q => q.map(v => Math.round(v * 2e4)).join(), acc = Q.map(q => { const k = key(q); if (!m.has(k)) m.set(k, [0, 0, 0]); return m.get(k) });
      for (let t = 0; t < I.length; t += 3) { const [a, c, d] = [Q[I[t]], Q[I[t + 1]], Q[I[t + 2]]], u = [0, 1, 2].map(k => c[k] - a[k]), v = [0, 1, 2].map(k => d[k] - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const j of new Set([acc[I[t]], acc[I[t + 1]], acc[I[t + 2]]])) for (let k = 0; k < 3; k++) j[k] += n[k] }
      M = acc.map(a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) });
    }
    Q.forEach((q, j) => { g.p.push(q[0] + at[0], q[1] + at[1], q[2] + at[2]); g.n.push(...M[j]) }); for (const j of I) g.i.push(j + b);
  };
  const grid = (nu, nv, f, flip) => { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c) } return [P, I] };
  /* صندوق بحواف مدوّرة، و puff بينفخه زي المخدة */
  const rbox = (mat, w, h, d, r, o = {}) => {
    const hs = [w / 2, h / 2, d / 2], st = o.st || .075, pf = o.puff || 0, cs = o.cs || 2; r = Math.min(r, ...hs.map(v => v * .98));
    const ax = hs.map(s => { const L = []; for (let i = 0; i < cs; i++) L.push(-s + r - r * Math.tan((1 - i / cs) * PI / 4)); const n = Math.max(1, Math.round(2 * (s - r) / st)); for (let i = 0; i <= n; i++) L.push(-(s - r) + 2 * (s - r) * i / n); for (let i = 1; i <= cs; i++) L.push(s - r + r * Math.tan(i / cs * PI / 4)); return L });
    const P = [], I = [], N = [];
    for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const sg of [1, -1]) { const b0 = P.length, A = ax[a], B = ax[b];
      for (const v of B) for (const u of A) { const q = []; q[a] = u; q[b] = v; q[c] = sg * hs[c]; const inn = q.map((x, k) => Math.max(-hs[k] + r, Math.min(hs[k] - r, x))), dr = q.map((x, k) => x - inn[k]), l = Math.hypot(...dr); const n = dr.map(x => x / l), z = inn.map((x, k) => x + n[k] * r);
        if (pf) { const f = (o.pax == null || o.pax === c) ? pf : pf * .25, e = (1 - (u / hs[a]) ** 2) * (1 - (v / hs[b]) ** 2); z[c] += sg * f * Math.max(0, e) } P.push(z); N.push(n) }
      for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < A.length - 1; i++) { const p = b0 + j * A.length + i, s = p + A.length; sg > 0 ? I.push(p, p + 1, s, p + 1, s + 1, s) : I.push(p, s, p + 1, p + 1, s, s + 1) } }
    add(mat, P, I, {...o, N: pf ? null : N});
  };
  const pillow = (mat, w, h, t, o) => { for (const sg of [1, -1]) { const [P, I] = grid(12, 12, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, e = Math.pow(Math.max(0, (1 - x ** 4) * (1 - y ** 4)), .55), pin = 1 - .07 * (1 - x * x) * Math.abs(y) ** 3, pn2 = 1 - .07 * (1 - y * y) * Math.abs(x) ** 3; return [x * w / 2 * pn2, y * h / 2 * pin, sg * t / 2 * e] }, sg < 0); add(mat, P, I, o) } };
  const lathe = (mat, pr, n, o) => { const [P, I] = grid(n, pr.length - 1, (u, v) => { const [r, y] = pr[Math.round(v * (pr.length - 1))], a = -u * 2 * PI; return [r * C(a), y, r * S(a)] }); add(mat, P, I, o) };
  const tube = (mat, pts, rad, n = 8, o) => { const m = pts.length - 1, [P, I] = grid(n, m, (u, v) => { const k = Math.round(v * m), a = pts[Math.max(0, k - 1)], b = pts[Math.min(m, k + 1)], t = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...t), T = t.map(x => x / l), up = Math.abs(T[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let A = [up[1] * T[2] - up[2] * T[1], up[2] * T[0] - up[0] * T[2], up[0] * T[1] - up[1] * T[0]]; const q = Math.hypot(...A); A = A.map(x => x / q); const B = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]], w = u * 2 * PI, r = typeof rad === "function" ? rad(k / m) : rad; return [0, 1, 2].map(i => pts[k][i] + r * (C(w) * A[i] + S(w) * B[i])) }); add(mat, P, I, o) };
  const line = (a, b, n) => Array.from({length: n + 1}, (_, i) => a.map((v, k) => v + (b[k] - v) * i / n));
  const off = (o, d) => ({...o, at: [o.at[0] + d[0], o.at[1] + d[1], o.at[2] + d[2]]});

  /* ---- حلق وشباك ---- */
  const {x0, x1, y0, y1} = WIN, wx = (x0 + x1) / 2, wy = (y0 + y1) / 2, ww = x1 - x0, wh = y1 - y0;
  for (const [w, h, x, y] of [[.02, wh, x0 - .01, wy], [.02, wh, x1 + .01, wy], [ww + .04, .02, wx, y1 + .01]]) rbox("trim", w, h, .22, .003, {at: [x, y, -.1], cs: 1});
  rbox("trim", ww + .18, .035, .3, .01, {at: [wx, y0 - .017, -.04]});
  for (const [w, h, x, y] of [[.06, wh, x0 + .03, wy], [.06, wh, x1 - .03, wy], [ww, .06, wx, y1 - .03], [ww, .06, wx, y0 + .03], [.05, wh, wx, wy], [ww, .028, wx, y0 + wh * .68]]) rbox("trim", w, h, .05, .008, {at: [x, y, -.13], cs: 1});
  for (const [w, h, x, y] of [[.075, wh + .15, x0 - .037, wy], [.075, wh + .15, x1 + .037, wy], [ww + .15, .075, wx, y1 + .037]]) rbox("trim", w, h, .03, .008, {at: [x, y, .012], cs: 1});
  /* وزرة وكرنيش */
  rbox("trim", W, .1, .022, .006, {at: [W / 2, .05, .011], st: .12, cs: 1});
  rbox("trim", .022, .1, D, .006, {at: [W - .011, .05, D / 2], st: .12, cs: 1}); rbox("trim", .022, .1, D, .006, {at: [.011, .05, D / 2], st: .2, cs: 1});
  const cor = [[0, 0], [.012, 0], [.02, .018], [.045, .035], [.062, .062], [.066, .078], [.085, .085], [.085, .1]];
  const corn = (len, f) => { const [P, I] = grid(Math.round(len / .12), cor.length - 1, (u, v) => { const c = cor[Math.round(v * (cor.length - 1))]; return f(u * len, H - .1 + c[1], c[0]) }); add("trim", P, I) };
  corn(W, (u, y, d) => [u, y, d]); corn(D, (u, y, d) => [W - d, y, u]); corn(D, (u, y, d) => [d, y, D - u]);
  /* ستاير */
  const curtain = (a, b, ph) => { const [P, I] = grid(84, 22, (u, v) => { const k = u * 2 * PI * 6.5 + ph, sw = .62 + .38 * (1 - v), am = .042 * sw; return [a + (b - a) * u + .012 * S(k * 2) * (1 - v), .03 + 2.43 * v, .105 + am * S(k) + .012 * S(k * .37 + v * 2)] }); add("linen", P, I) };
  curtain(.5, 1.06, .4); curtain(2.94, 3.5, 2.1);
  tube("brass", line([.4, 2.485, .105], [3.6, 2.485, .105], 24), .012, 10); for (const x of [.4, 3.6]) lathe("brass", [[0, -.026], [.018, -.02], [.026, 0], [.018, .02], [0, .026]], 12, {at: [x, 2.485, .105]});

  /* ---- الكنبة ---- */
  const sx = 2.02, sw = 2.5, sz = .7;
  rbox("sofa", sw, .2, .86, .045, {at: [sx, .25, sz]});
  rbox("sofa", sw, .56, .2, .075, {at: [sx, .5, sz - .37], cs: 3, puff: .012});
  for (const s of [-1, 1]) rbox("sofa", .2, .46, .9, .075, {at: [sx + s * (sw / 2 - .06), .39, sz], cs: 3, puff: .014});
  const cw = (sw - .34) / 3;
  for (let i = 0; i < 3; i++) { const x = sx + (i - 1) * cw; rbox("sofa", cw - .008, .17, .68, .05, {at: [x, .425, sz + .11], puff: .032, pax: 1, cs: 3, st: .06}); rbox("sofa", cw - .012, .42, .19, .075, {at: [x, .69, sz - .17], rx: -.17, puff: .05, pax: 2, cs: 3, st: .055}) }
  for (const x of [-1, 1]) for (const z of [-1, 1]) lathe("walnut", [[.013, 0], [.017, .05], [.024, .15]], 10, {at: [sx + x * 1.1, 0, sz + z * .34]});
  pillow("gold", .46, .46, .17, {at: [1.2, .74, .74], rx: -.3, ry: .32, rz: .06});
  pillow("navy", .42, .42, .16, {at: [1.53, .71, .8], rx: -.36, ry: -.12, rz: -.1});
  pillow("cream", .46, .46, .17, {at: [2.87, .74, .74], rx: -.3, ry: -.3, rz: -.05});
  pillow("gold", .5, .3, .14, {at: [2.6, .66, .86], rx: -.4, ry: -.06, rz: .04});
  { /* بطانية مرمية على دراع الكنبة */ const pa = [], X0 = 3.084, X1 = 3.338, Y = .652, r = .085; for (let i = 0; i <= 8; i++) pa.push([X1 + .006 * S(i), .2 + i / 8 * (Y - r - .2)]); for (let i = 1; i <= 6; i++) { const a = i / 6 * PI / 2; pa.push([X1 - r + r * C(a), Y - r + r * S(a)]) } for (let i = 0; i <= 6; i++) { const a = PI / 2 + i / 6 * PI / 2; pa.push([X0 + r + r * C(a), Y - r + r * S(a)]) } pa.push([X0, .53]);
    const [P, I] = grid(16, pa.length - 1, (u, v) => { const k = Math.round(v * (pa.length - 1)), q = pa[k], e = .007 * S(u * 2 * PI * 3.5 + k * .25); return [q[0] + (k < 9 ? e : 0), q[1] + (k >= 9 ? e * .6 + .004 : 0), 1.02 - (u * .44) - .02 * S(k * .5)] }); add("knit", P, I) }

  /* ---- سجادة وترابيزة وبوف ---- */
  { const [P, I] = grid(60, 40, (u, v) => { const x = u * 2 - 1, z = v * 2 - 1, e = Math.min(1, (1 - Math.max(Math.abs(x), Math.abs(z))) * 22); return [2.25 + x * 1.5, .004 + .015 * e, 2.05 + z * 1.02] }, true); add("rug", P, I) }
  const ct = [2.2, 0, 2.12], disc = (r, y, t, n = 5) => { const p = []; for (let i = 0; i <= n; i++) p.push([r * i / n * .985 + 1e-4, y - t]); for (const a of [.25, .5, .75]) p.push([r - .01 + .01 * S(a * PI), y - t / 2 - t / 2 * C(a * PI)]); for (let i = n; i >= 0; i--) p.push([r * i / n * .985 + 1e-4, y]); return p };
  lathe("oak", disc(.46, .4, .032, 8), 48, {at: ct});
  for (let k = 0; k < 3; k++) { const a = k / 3 * 2 * PI + .5; tube("oak", line([.38 * C(a), .018, .38 * S(a)], [.2 * C(a), .37, .2 * S(a)], 6), t => .016 + .008 * t, 10, {at: ct}) }
  const book = (m, w, h, d, at, ry) => { rbox(m, w, .004, d, .0018, {at: [at[0], at[1] + .002, at[2]], ry, cs: 1}); rbox("paper", w - .008, h - .008, d - .008, .001, {at: [at[0], at[1] + h / 2, at[2]], ry, cs: 1}); rbox(m, w, .004, d, .0018, {at: [at[0], at[1] + h - .002, at[2]], ry, cs: 1}); rbox(m, .004, h, d, .0018, {at: [at[0] - C(ry) * (w / 2 - .002), at[1] + h / 2, at[2] + S(ry) * (w / 2 - .002)], ry, cs: 1}) };
  book("navy", .3, .032, .22, [2.08, .4, 2.22], .3); book("gold", .25, .026, .18, [2.09, .432, 2.21], .12);
  lathe("white", [[.001, 0], [.035, 0], [.055, .008], [.1, .035], [.125, .07], [.121, .071], [.095, .04], [.05, .016], [.001, .013]], 32, {at: [2.42, .4, 2.02]});
  lathe("white", [[.001, 0], [.03, .001], [.037, .02], [.04, .075], [.037, .076], [.034, .02], [.001, .012]], 24, {at: [2.1, .458, 2.2]});
  const pf = [[.001, 0], [.2, .002]]; for (let i = 0; i <= 10; i++) { const a = -PI / 2 + i / 10 * PI; pf.push([.22 + .07 * C(a) + .0, .19 + .19 * S(a)]) } pf.push([.12, .383], [.05, .378], [.001, .374]);
  lathe("knit", pf, 40, {at: [3.62, 0, 2.5]});

  /* ---- أباجورة أرضية ونجفة ---- */
  const fl = [3.88, 0, .42];
  lathe("brass", disc(.14, .02, .02, 3), 32, {at: fl}); tube("brass", line([0, .02, 0], [0, 1.42, 0], 18), .009, 10, {at: fl});
  lathe("shade", [[.205, 1.33], [.195, 1.4], [.183, 1.48], [.171, 1.56], [.16, 1.63], [.158, 1.63], [.169, 1.56], [.181, 1.48], [.193, 1.4], [.203, 1.33]], 40, {at: fl});
  const pd = [2.25, 0, 2.15]; tube("black", line([0, 2.12, 0], [0, H, 0], 8), .004, 6, {at: pd}); lathe("black", [[.001, H - .03], [.05, H - .028], [.055, H - .001]], 24, {at: pd});
  { const o = [], inn = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI / 2; o.push([.24 * C(a) + .001, 1.94 + .19 * S(a)]); inn.unshift([.235 * C(a) + .001, 1.94 + .185 * S(a)]) } lathe("navyg", o, 40, {at: pd}); lathe("goldin", inn, 40, {at: pd}); lathe("bulb", [[.001, 1.96], [.03, 1.975], [.04, 2], [.03, 2.03], [.012, 2.06]], 16, {at: pd}) }

  /* ---- كومودينو على الحيطة المميزة ---- */
  const cz = 2.15, cl = 1.75, cxp = W - .25;
  rbox("walnut", .42, .5, cl, .008, {at: [cxp, .43, cz]});
  for (let i = 0; i < 3; i++) { const z = cz + (i - 1) * (cl - .05) / 3; rbox("walnut2", .02, .44, (cl - .05) / 3 - .012, .005, {at: [cxp - .213, .43, z]}); rbox("brass", .014, .012, .16, .004, {at: [cxp - .23, .57, z], cs: 1}) }
  for (const z of [-1, 1]) for (const x of [-1, 1]) tube("brass", line([cxp + x * .16, 0, cz + z * .78], [cxp + x * .15, .185, cz + z * .74], 4), .011, 8);
  const lt = [cxp + .02, .68, cz + .62];
  lathe("white", [[.001, 0], [.06, 0], [.066, .01], [.092, .07], [.1, .13], [.086, .19], [.05, .235], [.02, .255], [.016, .28]], 32, {at: lt});
  lathe("shade", [[.15, .27], [.142, .33], [.132, .39], [.122, .45], [.12, .45], [.13, .39], [.14, .33], [.148, .27]], 36, {at: lt});
  book("cream", .2, .035, .27, [cxp, .68, cz + .12], 0); book("navy", .18, .028, .25, [cxp, .715, cz + .12], .15);
  lathe("brass", [[.001, 0], [.03, 0], [.032, .006], [.008, .016], [.007, .05], [.026, .064], [.044, .09], [.047, .115], [.036, .145], [.001, .16]], 24, {at: [cxp, .743, cz + .12]});
  const vs = [cxp, .68, cz - .55];
  lathe("clay", [[.001, 0], [.055, 0], [.062, .01], [.085, .08], [.088, .14], [.07, .21], [.038, .26], [.034, .29], [.042, .305], [.037, .305], [.029, .288], [.03, .25]], 32, {at: vs});
  { const R = rnd(77); for (let k = 0; k < 8; k++) { const a = R() * 2 * PI, l = .38 + R() * .22, sp = .1 + R() * .13, pts = Array.from({length: 9}, (_, i) => { const t = i / 8; return [Math.min(.17, C(a) * sp * t * t * 1.4), .26 + l * t, S(a) * sp * t * t * 1.6] }); tube("stem", pts, t => .0028 - .001 * t, 5, {at: vs});
      const e = pts[8], d = pts[6]; tube("pampas", Array.from({length: 8}, (_, i) => { const t = i / 7; return [0, 1, 2].map(j => d[j] + (e[j] - d[j]) * t * 2.4) }), t => .004 + .02 * Math.pow(S(PI * Math.min(1, t * .93 + .05)), .8), 8, {at: vs}) } }

  /* ---- تابلوهات: برواز خشب + باسبارتو + لوحة ---- */
  const frame = (id, w, h, o) => { const f = .028, dp = .036; for (const [a, b, x, y] of [[w + 2 * f, f, 0, h / 2 + f / 2], [w + 2 * f, f, 0, -h / 2 - f / 2], [f, h, w / 2 + f / 2, 0], [f, h, -w / 2 - f / 2, 0]]) { const r = C(o.ry) * x, q = -S(o.ry) * x; rbox(o.m || "oak", a, b, dp, .005, {...off(o, [r, y, q]), cs: 1}) }
    const [P, I] = grid(8, 8, (u, v) => [(u - .5) * w, (v - .5) * h, -.004]); add(id, P, I, o) };
  frame("art1", 1.25, .86, {at: [W - .02, 1.66, cz - .02], ry: -PI / 2});
  frame("art2", .5, .66, {at: [4.42, 1.9, .02], ry: 0, m: "black"});
  frame("art3", .5, .38, {at: [4.42, 1.25, .02], ry: 0, m: "black"});

  /* ---- زرعة كبيرة في الركن ---- */
  const pl = [4.93, 0, .5];
  lathe("white", [[.001, 0], [.12, 0], [.13, .012], [.165, .2], [.178, .36], [.18, .375], [.165, .376], [.16, .35], [.155, .33]], 40, {at: pl}); lathe("soil", [[.157, .338], [.1, .345], [.001, .35]], 24, {at: pl});
  { const R = rnd(4242), leaf = (b, az, el, L, wd) => { const f = (u, v) => { const x = u * 2 - 1, w = wd * Math.pow(S(PI * Math.min(1, v * .96 + .035)), .75) * (1 - .25 * v), bend = -.45 * v * v * L, y = v * L; const X = x * w / 2, Y = y, Z = bend + .16 * wd * x * x + .006 * S(v * 26) * Math.abs(x); const q = Y * S(el) + Z * C(el), r = Y * C(el) - Z * S(el); return [b[0] + r * C(az) - X * S(az), b[1] + q, b[2] + r * S(az) + X * C(az)] }; const [P, I] = grid(6, 10, f); add("leaf", P, I, {at: pl}) };
    for (let s = 0; s < 3; s++) { const a = s * 2.1 + .4, hh = [1.5, 1.18, .95][s], pt = t => [C(a) * (.04 + .1 * t * t) - .05 * t, .34 + (hh - .34) * t, S(a) * (.04 + .1 * t * t) + .03 * t]; tube("trunk", Array.from({length: 13}, (_, i) => pt(i / 12)), t => .013 - .006 * t, 8, {at: pl});
      const n = [13, 10, 8][s]; for (let k = 0; k < n; k++) { const t = .42 + .58 * k / (n - 1), L = .19 + .13 * R(); let az = k * 2.4 + a + R() * .5; const b = pt(t); const ex = pl[0] + b[0] + C(az) * L, ez = pl[2] + b[2] + S(az) * L; if (ex > W - .1) az = PI - az; if (ez < .08) az = -az; leaf(b, az, .25 + .95 * t + R() * .25 - .25, L, L * (.52 + .12 * R())) } } }

  return Object.fromEntries(Object.entries(G).map(([k, g]) => [k, {p: new Float32Array(g.p), n: new Float32Array(g.n), i: new Uint32Array(g.i)}]));
}
/* حيطان وأرضية وسقف: مستطيلات (الحيطة اللي فيها الشباك مقصوصة) */
function shell() {
  const Z = [], q = (k, a, b, c, d) => Z.push([k, [a, b, c, a, c, d]]), {x0, x1, y0, y1} = WIN, b = (x, y, X, Y) => q("back", [x, y, 0], [X, y, 0], [X, Y, 0], [x, Y, 0]);
  b(0, 0, x0, H); b(x1, 0, W, H); b(x0, 0, x1, y0); b(x0, y1, x1, H);
  q("right", [W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0]); q("left", [0, 0, D], [0, 0, 0], [0, H, 0], [0, H, D]);
  q("floor", [0, 0, D], [W, 0, D], [W, 0, 0], [0, 0, 0]); q("ceil", [0, H, 0], [W, H, 0], [W, H, D], [0, H, D]);
  return Z;
}
/* رسم الأوضة بـ WebGL2 من غير أي مكتبات. الألوان بتتقري من مستطيلات الـ SVG الأصلية (#wall / #accentWall) */
const EN = document.documentElement.lang === "en" || document.documentElement.dir === "ltr";
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float l; uniform mat4 M; out vec3 P,N; centroid out float L;
void main(){P=p;N=n;L=l*2.;gl_Position=M*vec4(p,1.);}`;
const FS = `#version 300 es
precision highp float; in vec3 P,N; centroid in float L; out vec4 o;
uniform vec3 eye,col,emi; uniform vec4 U,V,LU,LV,WR; uniform vec3 sp; uniform float tm,ts,lm,refl,wall; uniform vec2 res; uniform sampler2D T,LT,MT;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
vec3 env(vec3 p,vec3 r,float q){vec3 c=mix(vec3(.30,.24,.18),vec3(.62),smoothstep(-.4,.5,r.y));c=mix(c,vec3(.85),smoothstep(.2,1.,r.z)*.6);
 if(r.z<-.02){float t=-p.z/r.z;vec2 h=p.xy+r.xy*t;float w=.03+q*(.15+t*.35);vec2 a=smoothstep(WR.xy-w,WR.xy+w,h)*(1.-smoothstep(WR.zw-w,WR.zw+w,h));c+=vec3(1.5,1.65,1.8)*a.x*a.y;}return c;}
void main(){vec3 n=normalize(N),v=normalize(eye-P);if(dot(n,v)<0.)n=-n;vec3 a=col;
 if(tm==1.){vec3 q=abs(n);vec2 u=q.x>q.y&&q.x>q.z?P.zy:q.y>q.z?P.zx:P.xy;a*=texture(T,u*ts).r*2.;}
 else if(tm==2.)a*=lin(texture(T,vec2(dot(U,vec4(P,1.)),dot(V,vec4(P,1.)))).rgb);
 float g=lm>0.?texture(LT,vec2(dot(LU,vec4(P,1.)),dot(LV,vec4(P,1.)))).r*2.:max(L,0.);
 if(wall>0.)g=min(g,1.12);
 vec3 c=tm==3.?lin(texture(T,vec2(dot(U,vec4(P,1.)),dot(V,vec4(P,1.)))).rgb)*1.12:a*g+emi;float nv=max(dot(n,v),0.),f=sp.x+(1.-sp.x)*pow(1.-nv,5.)*sp.y;
 if(refl>0.){vec2 s=gl_FragCoord.xy/res;float k=1.2+2.2*refl;vec2 d=1.6*exp2(k)/res;vec3 m=vec3(0.);m+=textureLod(MT,s,k).rgb*2.;m+=textureLod(MT,s+vec2(d.x,0.),k).rgb+textureLod(MT,s-vec2(d.x,0.),k).rgb+textureLod(MT,s+vec2(0.,d.y),k).rgb+textureLod(MT,s-vec2(0.,d.y),k).rgb;c=mix(c,lin(m/6.),clamp(f,0.,.6));}
 else if(sp.y>0.)c=mix(c,env(P,reflect(-v,n),sp.z),f*clamp(g*1.3,.25,1.));
 if(wall<=0.)c=mix(c,.78+.22*(1.-exp(-(c-.78)/.22)),step(.78,c));
 c=srgb(min(c,1.));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c,1.);}`;
const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4) });
/* خامة: [لون، خشونة/لمعة [f0, حافة, نعومة]، نوع التكستشر، مقاس] */
const MAT = {
  trim: ["#f6f4ef", [.03, .25, .6]], linen: ["#ece4d6", [0, 0, 0], "weave", 5], brass: ["#c79a4b", [.45, .5, .35]], sofa: ["#ddd0bb", [.0, 0, 1], "weave", 4], walnut: ["#6d472f", [.04, .5, .35], "grain", .8], walnut2: ["#7a5136", [.04, .5, .35], "grain", .8],
  gold: ["#d29a2e", [0, 0, 1], "weave", 6], navy: ["#1b3a66", [.01, .1, 1], "weave", 6], cream: ["#efe6d6", [0, 0, 1], "weave", 6], knit: ["#cdb694", [0, 0, 1], "knit", 4], rug: ["#ffffff", [0, 0, 1], "rug"], oak: ["#c79a68", [.04, .5, .3], "grain", .9],
  paper: ["#f4efe4", [0, 0, 1]], white: ["#f3efe8", [.05, .7, .12]], shade: ["#f4e6cc", [0, 0, 1], "weave", 5, [.22, .15, .07]], black: ["#26272a", [.04, .5, .4]], navyg: ["#12305c", [.06, .8, .15]], goldin: ["#e0ad4e", [.2, .4, .5], 0, 0, [.2, .12, .03]], bulb: ["#fff4dc", [0, 0, 1], 0, 0, [.6, .5, .36]],
  clay: ["#b8714c", [.02, .3, .7], "weave", 2], stem: ["#9a8258", [0, 0, 1]], pampas: ["#dcc9a2", [0, 0, 1], "knit", 14], soil: ["#3b2c20", [0, 0, 1], "knit", 9], trunk: ["#6b5238", [0, 0, 1], "knit", 6], leaf: ["#3f7343", [.03, .6, .35], "grain", 3], art1: ["#ffffff", [.03, .3, .3], "art1"], art2: ["#ffffff", [.03, .3, .3], "art2"], art3: ["#ffffff", [.03, .3, .3], "art3"]
};
function textures() {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9173), cv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c };
  const px = (w, h, f) => cv(w, h, g => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y), i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } g.putImageData(d, 0, 0) });
  const grain = (g, x, y, w, h, n, dark, lite) => { for (let i = 0; i < n; i++) { const v = rnd(), yy = y + rnd() * h; g.strokeStyle = v < .6 ? `rgba(${dark},${.03 + rnd() * .1})` : `rgba(${lite},${.03 + rnd() * .09})`; g.lineWidth = .5 + rnd() * 1.6; const a = rnd() * 3, b = rnd() * 2.2; g.beginPath(); for (let k = 0; k <= 12; k++) { const X = x + w * k / 12, Y = yy + Math.sin(a + k * .52) * b; k ? g.lineTo(X, Y) : g.moveTo(X, Y) } g.stroke() } };
  return {
    weave: px(128, 128, (x, y) => 127 + (((x >> 1) + (y >> 1)) & 1 ? 9 : -9) * (.5 + rnd()) + (rnd() - .5) * 16),
    knit: px(128, 128, (x, y) => 122 + 26 * Math.sin(x / 128 * Math.PI * 2 * 8 + Math.sin(y / 128 * Math.PI * 2 * 8) * 1.4) * Math.cos(y / 128 * Math.PI * 2 * 4) + (rnd() - .5) * 26),
    grain: cv(512, 512, (g, w, h) => { g.fillStyle = "#7d7d7d"; g.fillRect(0, 0, w, h); grain(g, 0, 0, w, h, 520, "0,0,0", "255,255,255") }),
    floor: cv(1024, 1024, (g, w, h) => { const n = 12, ph = h / n; for (let r = 0; r < n; r++) { const cut = rnd() * w; for (const x of [cut - w, cut]) { const t = rnd(), b = [178 + t * 22, 138 + t * 20, 98 + t * 18].map(Math.round); g.save(); g.beginPath(); g.rect(x, r * ph, w, ph); g.clip(); g.fillStyle = `rgb(${b})`; g.fillRect(x, r * ph, w, ph); grain(g, x, r * ph, w, ph, 70, "84,52,26", "236,206,164"); g.strokeStyle = "rgba(58,34,16,.55)"; g.lineWidth = 2.2; g.strokeRect(x, r * ph, w, ph); g.restore() } } }),
    rug: cv(960, 640, (g, w, h) => { g.fillStyle = "#e6dac5"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1b3a66"; g.lineWidth = 12; g.strokeRect(46, 46, w - 92, h - 92); g.strokeStyle = "#c9963a"; g.lineWidth = 4; g.strokeRect(64, 64, w - 128, h - 128); g.save(); g.beginPath(); g.rect(70, 70, w - 140, h - 140); g.clip(); g.strokeStyle = "rgba(150,124,86,.38)"; g.lineWidth = 3; for (let i = -10; i < 24; i++) { g.beginPath(); g.moveTo(i * 70, 0); g.lineTo(i * 70 + h, h); g.moveTo(i * 70, h); g.lineTo(i * 70 + h, 0); g.stroke() } g.restore(); for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() < .5 ? "rgba(90,66,36,.09)" : "rgba(255,255,255,.14)"; g.fillRect(rnd() * w, rnd() * h, 2, 4) } }),
    art1: cv(1024, 704, (g, w, h) => { g.fillStyle = "#f3ecdf"; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(70, 70, w - 140, h - 140); g.clip(); let s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#e9c98a"); s.addColorStop(.7, "#f5e3c4"); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = "#d99a2b"; g.beginPath(); g.arc(690, 220, 72, 0, 7); g.fill(); const ridge = (c, b, A) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); A.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w, h); g.fill() }; ridge("#9db3c6", 0, [[0, 420], [150, 330], [250, 380], [420, 240], [560, 350], [760, 260], [900, 370], [w, 320]]); ridge("#3d638f", 0, [[0, 520], [180, 430], [300, 470], [470, 190], [560, 320], [640, 300], [800, 470], [w, 430]]); g.fillStyle = "#f7f3ea"; g.beginPath(); [[470, 190], [545, 298], [505, 285], [480, 330], [450, 282], [418, 300]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); ridge("#12305c", 0, [[0, 590], [220, 520], [420, 575], [640, 490], [860, 570], [w, 520]]); g.restore(); grain(g, 0, 0, w, h, 120, "60,40,20", "255,255,255") }),
    art2: cv(400, 528, (g, w, h) => { g.fillStyle = "#f4eee3"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8813f"; g.beginPath(); g.ellipse(200, 190, 92, 108, .2, 0, 7); g.fill(); g.fillStyle = "#1b3a66"; g.beginPath(); g.ellipse(168, 330, 104, 76, -.25, 0, 7); g.fill(); g.fillStyle = "rgba(226,178,84,.92)"; g.beginPath(); g.ellipse(262, 318, 60, 92, .35, 0, 7); g.fill(); g.strokeStyle = "#26272a"; g.lineWidth = 3; g.beginPath(); g.moveTo(96, 430); g.bezierCurveTo(140, 220, 250, 420, 300, 110); g.stroke(); grain(g, 0, 0, w, h, 50, "60,40,20", "255,255,255") }),
    art3: cv(400, 304, (g, w, h) => { g.fillStyle = "#f4eee3"; g.fillRect(0, 0, w, h); [["#12305c", 74], ["#7d97ad", 130], ["#e2b254", 186], ["#c8813f", 242]].forEach(([c, x], i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 42, 190, 62 - i * 5, Math.PI, 0); g.lineTo(x + 104 - i * 5, 230); g.lineTo(x - 20 + i * 5, 230); g.fill() }); grain(g, 0, 0, w, h, 40, "60,40,20", "255,255,255") }),
    sky: cv(512, 384, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#b5d7f2"); s.addColorStop(.62, "#eef6fb"); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const c = ["143,176,138", "169,196,157", "122,159,120", "194,213,180"][i & 3], x = rnd() * w, y = h * .74 + rnd() * 60 - 30 * Math.sin(i), r = 46 + rnd() * 40, q = g.createRadialGradient(x, y, r * .35, x, y, r); q.addColorStop(0, `rgba(${c},.95)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r) } })
  };
}
/* استوديو الألوان: لقطة للأوضة بألوان محايدة + رقم القطعة في كل بكسل (عشان الدوسة تحدد الكنبة أو السقف بالظبط) */
export const shot = (url, w, h) => start(null, url, [w, h]);
export async function start(room, url, size) {
  const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", {antialias: true, alpha: false, powerPreference: "low-power"}); if (!gl) return false;
  const res = await fetch(url); if (!res.ok) return false; const bake = new Uint8Array(await res.arrayBuffer());
  const geo = build(), names = Object.keys(geo); let nv = 0; for (const k of names) nv += geo[k].p.length / 3;
  if (bake.length !== nv + PLANES.reduce((s, p) => s + p[3] * p[4], 0)) return false;
  const pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x) } gl.linkProgram(pr); gl.useProgram(pr);
  const u = k => u[k] || (u[k] = gl.getUniformLocation(pr, k)), buf = (t, d, loc, n, ty, nm) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); if (loc != null) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, ty, nm, 0, 0) } };
  const an = gl.getExtension("EXT_texture_filter_anisotropic"), tex = (src, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (w) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE) }
    else { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8) } return t };
  const TX = {}, src = textures(); for (const k in src) TX[k] = tex(src[k]);
  const draws = []; let o = 0;
  for (const k of names) { const g = geo[k], n = g.p.length / 3, vao = gl.createVertexArray(); gl.bindVertexArray(vao); buf(gl.ARRAY_BUFFER, g.p, 0, 3, gl.FLOAT, false); buf(gl.ARRAY_BUFFER, new Int8Array(g.n.map(v => v * 127)), 1, 3, gl.BYTE, true); gl.bindBuffer(gl.ARRAY_BUFFER, null); buf(gl.ARRAY_BUFFER, bake.subarray(o, o + n), 2, 1, gl.UNSIGNED_BYTE, true); buf(gl.ELEMENT_ARRAY_BUFFER, g.i); o += n;
    const [c, s, t, z, e] = MAT[k], d = {vao, n: g.i.length, col: lin(c), s, e, t: t && TX[t], tm: 0, ts: z || 1};
    if (t) { d.tm = z ? 1 : 2; if (!z) { let a = [9, 9, 9], b = [-9, -9, -9]; for (let i = 0; i < g.p.length; i++) { const q = i % 3; a[q] = Math.min(a[q], g.p[i]); b[q] = Math.max(b[q], g.p[i]) } const X = k === "art1" ? 2 : 0, Y = k === "rug" ? 2 : 1; d.U = [0, 0, 0, -a[X] / (b[X] - a[X])]; d.U[X] = 1 / (b[X] - a[X]); d.V = [0, 0, 0, -a[Y] / (b[Y] - a[Y])]; d.V[Y] = 1 / (b[Y] - a[Y]) } } draws.push(d) }
  const LM = {}; for (const [k, , , a, b] of PLANES) { LM[k] = tex(bake.subarray(o, o + a * b), a, b); o += a * b }
  const SH = {}; for (const [k, v] of shell()) (SH[k] = SH[k] || []).push(...v.flat()); const colr = {wall: lin("#cfc5b4"), accentWall: lin("#717e79")}, plane = {};
  for (const k in SH) { const p = new Float32Array(SH[k]), vao = gl.createVertexArray(), nn = planePoint(k, 0, 0)[1], n = new Float32Array(p.length).map((_, i) => nn[i % 3]); gl.bindVertexArray(vao); buf(gl.ARRAY_BUFFER, p, 0, 3, gl.FLOAT, false); buf(gl.ARRAY_BUFFER, n, 1, 3, gl.FLOAT, false); const side = k === "right" || k === "left", flat = k === "floor" || k === "ceil";
    const d = {vao, cnt: p.length / 3, col: lin("#faf8f4"), s: [0, 0, 1], lm: LM[k], tm: 0, ts: 1, LU: side ? [0, 0, 1 / D, 0] : [1 / W, 0, 0, 0], LV: flat ? [0, 0, 1 / D, 0] : [0, 1 / H, 0, 0]};
    if (k === "floor") Object.assign(d, {col: [1, 1, 1], t: TX.floor, tm: 2, U: [0, 0, .5, 0], V: [.5, 0, 0, 0], s: [.045, .75, .3], refl: .5}); else if (!flat) { d.wall = 1; d.pick = k === "right" ? "accentWall" : "wall" } plane[k] = d; draws.push(d) }
  { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); buf(gl.ARRAY_BUFFER, new Float32Array([-1.5, -.6, -1.4, 5.5, -.6, -1.4, 5.5, 4, -1.4, -1.5, -.6, -1.4, 5.5, 4, -1.4, -1.5, 4, -1.4]), 0, 3, gl.FLOAT, false); draws.push({vao, cnt: 6, col: [0, 0, 0], s: [0, 0, 1], t: TX.sky, tm: 3, U: [1 / 7, 0, 0, 1.5 / 7], V: [0, 1 / 4.6, 0, .6 / 4.6], ts: 1}) }
  /* السما بتترسم بنفس الشيدر: لونها إضاءة ذاتية */
  const mt = gl.createTexture(), fb = gl.createFramebuffer(), db = gl.createRenderbuffer(); let mw = 0, mh = 0;
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++) for (let k = 0; k < 4; k++) r[c * 4 + w] += a[k * 4 + w] * b[c * 4 + k]; return r };
  let yaw = -.62, pit = .085, ty = -.4, tp = .085, eye = [0, 0, 0], VP = null, dirty = true, raf = 0, seen = false, tan = 1, asp = 1, bas = null; const still = matchMedia("(prefers-reduced-motion: reduce)").matches; if (still) yaw = ty;
  const YA = -.62, YB = .2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const camera = () => { asp = cv.width / cv.height; const tg = [asp < 1.25 ? 3.5 : 3.22, 1.14, .9], R = 4.75; eye = [tg[0] + R * Math.sin(yaw) * Math.cos(pit), tg[1] + R * Math.sin(pit), tg[2] + R * Math.cos(yaw) * Math.cos(pit)]; eye[0] = clamp(eye[0], .25, W - .3);
    const f = tg.map((v, i) => v - eye[i]), l = Math.hypot(...f), F = f.map(v => v / l), s = [-F[2], 0, F[0]], sl = Math.hypot(...s), S = s.map(v => v / sl), Q = [S[1] * F[2] - S[2] * F[1], S[2] * F[0] - S[0] * F[2], S[0] * F[1] - S[1] * F[0]]; bas = [S, Q, F]; tan = asp < 1.25 ? .56 : .74 / asp;
    const V = [S[0], Q[0], -F[0], 0, S[1], Q[1], -F[1], 0, S[2], Q[2], -F[2], 0, -(S[0] * eye[0] + S[1] * eye[1] + S[2] * eye[2]), -(Q[0] * eye[0] + Q[1] * eye[1] + Q[2] * eye[2]), F[0] * eye[0] + F[1] * eye[1] + F[2] * eye[2], 1], n = .1, z = 14; VP = mul([1 / (tan * asp), 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0], V) };
  const pass = (m, e, mir) => { gl.enable(gl.DEPTH_TEST); gl.clearColor(.93, .92, .9, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(u("M"), false, m); gl.uniform3fv(u("eye"), e); gl.uniform4f(u("WR"), WIN.x0, WIN.y0, WIN.x1, WIN.y1); gl.uniform1i(u("T"), 0); gl.uniform1i(u("LT"), 1); gl.uniform1i(u("MT"), 2);
    for (const d of draws) { if (mir && d.refl) continue; gl.bindVertexArray(d.vao); gl.uniform3fv(u("col"), d.pick ? colr[d.pick] : d.col); gl.uniform3fv(u("sp"), d.s); gl.uniform3fv(u("emi"), d.e || [0, 0, 0]); gl.uniform1f(u("tm"), d.tm); gl.uniform1f(u("ts"), d.ts); gl.uniform1f(u("lm"), d.lm ? 1 : 0); gl.uniform1f(u("wall"), d.wall ? 1 : 0); gl.uniform1f(u("refl"), d.refl || 0);
      if (d.U) { gl.uniform4fv(u("U"), d.U); gl.uniform4fv(u("V"), d.V) } if (d.t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, d.t) } if (d.lm) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, d.lm); gl.uniform4fv(u("LU"), d.LU); gl.uniform4fv(u("LV"), d.LV) }
      d.n ? gl.drawElements(gl.TRIANGLES, d.n, gl.UNSIGNED_INT, 0) : gl.drawArrays(gl.TRIANGLES, 0, d.cnt) } };
  const draw = () => { const r = Math.min(devicePixelRatio || 1, 2), w = size ? size[0] : Math.round(cv.clientWidth * r), h = size ? size[1] : Math.round(cv.clientHeight * r); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    camera(); gl.activeTexture(gl.TEXTURE2);
    if (mw !== w >> 1 || mh !== h >> 1) { mw = w >> 1; mh = h >> 1; gl.bindTexture(gl.TEXTURE_2D, mt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mt, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, db); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, mw, mh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, db) }
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, mw, mh); pass(mul(VP, [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), [eye[0], -eye[1], eye[2]], true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mt); gl.generateMipmap(gl.TEXTURE_2D); gl.viewport(0, 0, w, h); gl.uniform2f(u("res"), w, h); pass(VP, eye, false) };
  if (size) {
    colr.wall = colr.accentWall = lin("#e7e3da"); const [w, h] = size, GRP = {walnut2: "walnut", goldin: "navyg", bulb: "navyg", stem: "pampas"}, ids = {}, mk = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x };
    const p2 = gl.createProgram(); gl.attachShader(p2, mk(gl.VERTEX_SHADER, "#version 300 es\nlayout(location=0) in vec3 p;uniform mat4 M;void main(){gl_Position=M*vec4(p,1.);}")); gl.attachShader(p2, mk(gl.FRAGMENT_SHADER, "#version 300 es\nprecision mediump float;uniform float k;out vec4 o;void main(){o=vec4(k/255.,0.,0.,1.);}")); gl.linkProgram(p2);
    const uM = gl.getUniformLocation(p2, "M"), uK = gl.getUniformLocation(p2, "k"), num = n => ids[n] || (ids[n] = Object.keys(ids).length + 1);
    /* التابلوهات مش بتتلوّن، وبرواز الحيطة المميزة قطعة لوحده مش مع الترابيزة */
    names.forEach((n, i) => { const g = geo[n]; draws[i].id = /^art/.test(n) ? 0 : num(GRP[n] || n); if (n === "oak") { const R = []; for (let t = 0; t < g.i.length; t += 3) { const k = g.p[g.i[t] * 3] > W - .25 ? num("frame") : draws[i].id, l = R[R.length - 1]; l && l[0] === k ? l[2] += 3 : R.push([k, t, 3]) } draws[i].runs = R } }); for (const k in plane) plane[k].id = num(k === "left" ? "back" : k);
    const f2 = gl.createFramebuffer(), c2 = gl.createRenderbuffer(), d2 = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f2);
    gl.bindRenderbuffer(gl.RENDERBUFFER, c2); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c2);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d2); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d2);
    return {names: ids, turn: [YA, ty, YB], at(y) {
      if (gl.isContextLost()) return null;
      yaw = clamp(y, YA, YB); pit = tp; gl.useProgram(pr); draw(); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(cv, 0, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f2); gl.useProgram(p2); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(uM, false, VP);
      for (const d of draws) { gl.uniform1f(uK, d.id || 0); gl.bindVertexArray(d.vao); if (d.runs) for (const [k, a, c] of d.runs) { gl.uniform1f(uK, k); gl.drawElements(gl.TRIANGLES, c, gl.UNSIGNED_INT, a * 4) } else d.n ? gl.drawElements(gl.TRIANGLES, d.n, gl.UNSIGNED_INT, 0) : gl.drawArrays(gl.TRIANGLES, 0, d.cnt) }
      const px = new Uint8Array(w * h * 4), map = new Uint8Array(w * h); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      for (let Y = 0; Y < h; Y++) for (let x = 0; x < w; x++) map[Y * w + x] = px[((h - 1 - Y) * w + x) * 4]; return {canvas: c, map};
    }};
  }
  /* الألوان: من الـ SVG، بتتحول بنعومة */
  const goal = {}, read = now => { for (const k of ["wall", "accentWall"]) { const f = room.querySelector("#" + k).getAttribute("fill"); if (/^#[0-9a-f]{6}$/i.test(f)) { goal[k] = lin(f); if (now) colr[k] = goal[k].slice() } } kick() };
  let last = 0; const tick = t => { raf = 0; const dt = Math.min(50, t - last || 16); last = t; let more = false; const e = 1 - Math.exp(-dt / 130), slow = 1 - Math.exp(-dt / (drag || touched ? 90 : 620));
    for (const k in goal) for (let i = 0; i < 3; i++) { const d = goal[k][i] - colr[k][i]; if (Math.abs(d) > 4e-4) { colr[k][i] += still ? d : d * e; more = true } else colr[k][i] = goal[k][i] }
    for (const [a, b, f] of [[ty, yaw, 0], [tp, pit, 1]]) { const d = a - b; if (Math.abs(d) > 4e-4) { f ? pit += d * slow : yaw += d * slow; more = true } }
    draw(); if (more) kick() };
  const kick = () => { if (!raf && seen && !dead) raf = requestAnimationFrame(tick) };
  let drag = null, touched = false, dead = false;
  cv.className = "room3d"; cv.tabIndex = 0; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", EN ? "3D room preview – drag to look around" : "أوضة ثلاثية الأبعاد – اسحب عشان تلفها");
  const tip = document.createElement("div"); tip.className = "room3d-tip"; tip.setAttribute("data-noi18n", ""); tip.textContent = EN ? "↔ Drag to look around" : "↔ اسحب ولف الأوضة";
  const turn = (a, b) => { touched = true; tip.classList.add("off"); ty = clamp(ty + a, YA, YB); tp = clamp(tp + b, .02, .24); kick() };
  cv.addEventListener("pointerdown", e => { if (e.button) return; drag = {x: e.clientX, y: e.clientY, m: 0}; try { cv.setPointerCapture(e.pointerId) } catch (x) {} });
  cv.addEventListener("pointermove", e => { if (!drag) return; const a = e.clientX - drag.x, b = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(a) + Math.abs(b); if (drag.m > 4) turn(-a / cv.clientWidth * 1.25, e.pointerType === "mouse" ? b / cv.clientHeight * .4 : 0) });
  /* دوسة على حيطة = اختارها للتلوين */
  cv.addEventListener("pointerup", e => { const d = drag; drag = null; if (!d || d.m > 8) return; const r = cv.getBoundingClientRect(), X = ((e.clientX - r.left) / r.width * 2 - 1) * tan * asp, Y = (1 - (e.clientY - r.top) / r.height * 2) * tan, v = [0, 1, 2].map(i => bas[2][i] + bas[0][i] * X + bas[1][i] * Y); let best = 9e9, hit = "";
    for (const [k, a, w] of [["wall", 2, 0], ["accentWall", 0, W], ["wall", 0, 0]]) { const t = (w - eye[a]) / v[a], y = eye[1] + v[1] * t; if (t > 0 && t < best) { best = t; hit = y > .9 && y < H ? k : "" } }
    const b = hit && document.querySelector(`#target button[data-v="${hit}"]`); if (b) b.click() });
  cv.addEventListener("pointercancel", () => { drag = null });
  cv.addEventListener("keydown", e => { const k = {ArrowLeft: [-.08, 0], ArrowRight: [.08, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04]}[e.key]; if (k) { e.preventDefault(); turn(...k) } });
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; room.classList.remove("is3d"); cv.remove(); tip.remove() });
  room.append(cv, tip); new MutationObserver(() => read()).observe(room.querySelector("svg"), {attributes: true, attributeFilter: ["fill"], subtree: true});
  new ResizeObserver(kick).observe(cv); new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) kick() }).observe(cv);
  seen = true; read(true); draw(); if (gl.getError() || gl.isContextLost()) { cv.remove(); tip.remove(); return false }
  room.classList.add("is3d"); setTimeout(() => tip.classList.add("off"), 9000); return true;
}
