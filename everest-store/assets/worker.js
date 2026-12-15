/* التحديد الذكي: SlimSAM (Apache-2.0) + onnxruntime-web (MIT) – كله بيشتغل على جهاز العميل، والصورة ما بتطلعش منه */
importScripts("ort.wasm.min.js");
const CACHE = "everest-seg-1", FILES = {wasm: ["ort-wasm-simd-threaded.wasm", 14848852], enc: ["encoder.onnx", 8882165], dec: ["decoder.onnx", 4903810]};
let enc = null, dec = null, emb = null, job = 0;
const prog = {}, total = Object.values(FILES).reduce((s, f) => s + f[1], 0);
async function get(k) {
  const url = new URL(FILES[k][0], self.location).href; let c = null, r = null;
  try { c = await caches.open(CACHE); r = await c.match(url) } catch (e) {}
  if (r) { const b = await r.arrayBuffer(); prog[k] = FILES[k][1]; return b }
  r = await fetch(url); if (!r.ok) throw Error(k + " " + r.status);
  const parts = []; let n = 0; const rd = r.body.getReader();
  for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); n += value.length; prog[k] = n; postMessage({t: "load", p: Math.min(.99, Object.values(prog).reduce((a, b) => a + b, 0) / total)}) }
  const b = await new Blob(parts).arrayBuffer(); if (b.byteLength !== FILES[k][1]) throw Error(k + " size " + b.byteLength);
  try { await c.put(url, new Response(b.slice(0), {headers: {"content-type": "application/octet-stream"}})) } catch (e) {}
  return b;
}
const boot = (async () => {
  const [w, e, d] = await Promise.all([get("wasm"), get("enc"), get("dec")]);
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = w; ort.env.wasm.wasmPaths = new URL("./", self.location).href; ort.env.logLevel = "error";
  const o = {executionProviders: ["wasm"], graphOptimizationLevel: "all"};
  enc = await ort.InferenceSession.create(new Uint8Array(e), o); dec = await ort.InferenceSession.create(new Uint8Array(d), o);
  postMessage({t: "ready"});
})();
boot.catch(e => postMessage({t: "fail", e: String(e && e.message || e)}));
let q = Promise.resolve();
onmessage = ev => { const m = ev.data; if (m.t === "img") job = m.id; q = q.then(() => boot).then(() => run(m)).catch(e => postMessage({t: "fail", e: String(e && e.message || e)})) };
async function run(m) {
  if (m.id !== job) return;
  if (m.t === "img") { /* الصورة جاهزة RGBA بأطول ضلع ١٠٢٤ */
    const S = 1024, x = new Float32Array(3 * S * S), M = [.485, .456, .406], D = [.229, .224, .225];
    for (let c = 0; c < 3; c++) for (let y = 0; y < m.h; y++) for (let i = 0; i < m.w; i++) x[c * S * S + y * S + i] = (m.d[(y * m.w + i) * 4 + c] / 255 - M[c]) / D[c];
    const t0 = performance.now(); emb = await enc.run({[enc.inputNames[0]]: new ort.Tensor("float32", x, [1, 3, S, S])});
    postMessage({t: "embedded", id: m.id, ms: performance.now() - t0}); return;
  }
  if (m.t === "pt") {
    const go = async p => { const n = p.length / 2, r = await dec.run({input_points: new ort.Tensor("float32", Float32Array.from(p), [1, 1, n, 2]), input_labels: new ort.Tensor("int64", new BigInt64Array(n).fill(1n), [1, 1, n]), image_embeddings: emb.image_embeddings, image_positional_embeddings: emb.image_positional_embeddings}); return {d: r.pred_masks.data, iou: [...r.iou_scores.data]} };
    const r = await go(m.p), each = m.p.length > 2 ? [] : null; if (each) for (let i = 0; i < m.p.length; i += 2) each.push(await go(m.p.slice(i, i + 2)));
    postMessage({t: "mask", id: m.id, n: m.n, ...r, each});
  }
}
