/* Dasar generator soal.
   Setiap soal acak punya ID tetap: g<versi>.<topik>.<tingkat>.<benih>. ID yang sama selalu menghasilkan soal
   yang sama, jadi soal bisa diulang, disimpan dalam simulasi, dan dilaporkan. Naikkan VERSION kalau cara kerja
   sebuah generator berubah, supaya ID lama tidak menunjuk ke soal yang berbeda. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util;
  const G = (SL.gen = { VERSION: 1, defs: {} });
  const ALIAS = { deret: "tiu-deret", hitung: ["tiu-berhitung", "tiu-cerita"], logic: "tiu-silogisme", figural: "tiu-figural-rotasi" };
  const cache = new Map();

  /* fn(tingkat, ctx) mengembalikan { cat, q, opts, key, exp } atau melempar G.Retry kalau percobaan itu gagal.
     ctx tetap sama selama percobaan diulang, misalnya untuk mempertahankan jenis jawaban yang sudah dipilih. */
  G.def = (topic, fn) => { G.defs[topic] = fn; };

  G.byId = function (id) {
    if (cache.has(id)) return cache.get(id);
    const [v, topic, lv, seed] = String(id).split("."), fn = G.defs[topic];
    if (v !== "g" + G.VERSION || !fn || !seed) return null;
    const num = parseInt(seed, 36), ctx = {}, q = U.withSeed(num, () => { for (let t = 0; t < 400; t++) { try { const x = fn(+lv, ctx, num); if (x) return x; } catch (e) { if (!(e instanceof G.Retry)) throw e; } } return null; });
    if (!q) return null;
    Object.assign(q, { id, gen: true, topic, difficulty: +lv, sub: SL.topics[topic] ? SL.topics[topic].sub : null, sig: (q.set || "") + q.q + "|" + q.opts[q.key].t });
    if (cache.size > 400) cache.clear();
    cache.set(id, q); return q;
  };
  G.newId = (topic, lv) => `g${G.VERSION}.${topic}.${lv || U.rint(1, 3)}.${Math.floor(Math.random() * 2 ** 31).toString(36)}`;
  G.make = function (kind, lv) {
    const t = ALIAS[kind] || kind, topic = Array.isArray(t) ? U.pick(t) : t;
    return G.defs[topic] ? G.byId(G.newId(topic, lv)) : null;
  };
  /* beberapa soal dari satu bahan hafalan yang sama: angka terakhir benih adalah nomor soalnya */
  G.makeSet = function (topic, lv, n) { const base = Math.floor(Math.random() * 2 ** 27) * 10; return Array.from({ length: n }, (_, i) => G.byId(`g${G.VERSION}.${topic}.${lv}.${(base + i).toString(36)}`)); };
  G.Retry = class extends Error {};
  G.retry = (why) => { throw new G.Retry(why); };
  G.must = (ok, why) => { if (!ok) G.retry(why); };

  /* Susun pilihan: satu benar dan n-1 pengecoh unik, posisi kunci acak.
     Pengecoh boleh berupa nilai saja atau [nilai, catatan]. */
  G.finish = function (base, correct, wrongs, exp, { n = 5, note = "Jawaban yang tepat." } = {}) {
    const seen = new Set([U.num(correct)]), ws = [];
    for (const w of wrongs) {
      const [v, nt] = Array.isArray(w) ? w : [w, ""], s = U.num(v);
      if (typeof v === "number" && !Number.isFinite(v)) continue;
      if (!seen.has(s) && ws.length < n - 1) { seen.add(s); ws.push({ t: s, n: nt }); }
    }
    G.must(ws.length === n - 1, "pengecoh kurang");
    const key = U.rint(0, n - 1), opts = U.shuffle(ws); opts.splice(key, 0, { t: U.num(correct), n: note });
    return Object.assign({ opts, key, exp }, base);
  };
  /* Pilihan dengan urutan tetap, misalnya Benar / Salah / Tidak Dapat Ditentukan */
  G.fixed = (base, labels, key, exp, notes = []) => Object.assign({ opts: labels.map((t, i) => ({ t, n: notes[i] || "" })), key, exp, fixed: true }, base);
  G.near = (x, step = 1) => U.shuffle([x + step, x - step, x + 2 * step, x - 2 * step, x + 3 * step, x - 3 * step]);
  /* Pilih satu dari daftar keluarga soal [tingkat, fungsi] yang sesuai dengan tingkat */
  G.family = (list, lv) => U.pick(list.filter((f) => f[0].includes(lv)))[1](lv);
  G.permute = function (a) { if (a.length < 2) return [a]; const out = []; a.forEach((x, i) => G.permute(a.slice(0, i).concat(a.slice(i + 1))).forEach((p) => out.push([x, ...p]))); return out; };
})();
