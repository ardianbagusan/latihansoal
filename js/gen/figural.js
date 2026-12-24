/* Generator Figural: rotasi dan cermin, seri gambar, matriks 3x3, pengelompokan.
   Gambar dibuat dari data, dan kunci diperiksa dari data yang sama. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen;
  const INK = "#111", FILL = ["#fff", "#9a9a9a", "#111"], FNAME = ["putih", "abu-abu", "hitam"];
  const svg = (inner, label, cls = "") => `<svg class="fig ${cls}" viewBox="0 0 100 100" width="84" height="84" role="img" aria-label="${U.esc(label)}"><rect x="2" y="2" width="96" height="96" fill="#fff" stroke="#9aa6b8" stroke-width="2" rx="4"/>${inner}</svg>`;
  const poly = (n, r, a0 = -90, inner = 0) => Array.from({ length: inner ? n * 2 : n }, (_, i) => { const a = ((a0 + (360 / (inner ? n * 2 : n)) * i) * Math.PI) / 180, R = inner && i % 2 ? r * inner : r; return [R * Math.cos(a), R * Math.sin(a)]; });
  const SHAPES = { lingkaran: null, persegi: poly(4, 1.2, 45), segitiga: poly(3, 1.18), belahketupat: poly(4, 1.25), segilima: poly(5, 1.1), bintang: poly(5, 1.25, -90, 0.45) };
  const SNAME = { belahketupat: "belah ketupat" }, sname = (s) => SNAME[s] || s;
  function shape(s, x, y, r, f) {
    const a = `fill="${FILL[f]}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`;
    return s === "lingkaran" ? `<circle cx="${x}" cy="${y}" r="${r}" ${a}/>` : `<polygon points="${SHAPES[s].map(([px, py]) => (x + px * r).toFixed(1) + "," + (y + py * r).toFixed(1)).join(" ")}" ${a}/>`;
  }
  /* pilihan gambar: kunci dan 4 pengecoh unik menurut key(x) */
  function choices(base, correct, cands, draw, key, exp, why) {
    const seen = new Set([key(correct)]), wr = [];
    for (const c of cands) { const k = key(c); if (!seen.has(k) && wr.length < 4) { seen.add(k); wr.push(c); } }
    G.must(wr.length === 4, "pengecoh gambar kurang");
    const at = U.rint(0, 4), all = U.shuffle(wr); all.splice(at, 0, correct);
    return Object.assign({ opts: all.map((c, i) => ({ t: draw(c), n: i === at ? "Semua aturan terpenuhi." : why ? why(c) : "" })), key: at, exp }, base);
  }

  /* ======================= ROTASI DAN CERMIN ======================= */
  const GLYPHS = [
    { pts: [[30, 18], [30, 82], [40, 82], [40, 56], [74, 44], [40, 32], [40, 18]], dot: [24, 24] },
    { pts: [[16, 42], [58, 42], [58, 26], [86, 50], [58, 74], [58, 58], [34, 58], [34, 74], [16, 74]], dot: [26, 50] },
    { pts: [[30, 16], [46, 16], [46, 60], [78, 60], [78, 80], [30, 80]], dot: [38, 26] },
    { pts: [[20, 20], [80, 20], [80, 36], [40, 36], [40, 78], [20, 78]], dot: [30, 28] },
    { pts: [[22, 70], [50, 18], [78, 70], [62, 70], [50, 46], [38, 70]], dot: [70, 62] },
    { pts: [[22, 22], [52, 22], [52, 46], [80, 46], [80, 78], [48, 78], [48, 58], [22, 58]], dot: [32, 32] },
    { pts: [[20, 30], [80, 30], [80, 46], [58, 46], [58, 80], [40, 80], [40, 46], [20, 46]], dot: [70, 38] },
    { pts: [[26, 18], [74, 18], [74, 34], [44, 34], [44, 46], [66, 46], [66, 60], [44, 60], [44, 82], [26, 82]], dot: [35, 72] },
    { pts: [[18, 62], [40, 24], [58, 24], [58, 50], [82, 50], [82, 74], [18, 74]], dot: [72, 62] },
    { pts: [[50, 16], [82, 42], [66, 42], [66, 80], [48, 80], [48, 42], [18, 42]], dot: [57, 70] },
  ];
  const rot = (pts, deg) => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return pts.map(([x, y]) => [+(50 + (x - 50) * c - (y - 50) * s).toFixed(2), +(50 + (x - 50) * s + (y - 50) * c).toFixed(2)]); };
  const OPS = { cw: (p) => rot(p, 90), ccw: (p) => rot(p, -90), r180: (p) => rot(p, 180), mh: (p) => p.map(([x, y]) => [100 - x, y]), mv: (p) => p.map(([x, y]) => [x, 100 - y]) };
  const OPNAME = { cw: "diputar 90° searah jarum jam", ccw: "diputar 90° berlawanan arah jarum jam", r180: "diputar 180°", mh: "dicerminkan kiri-kanan", mv: "dicerminkan atas-bawah" };
  const apply = (g, ops) => { let pts = g.pts.concat([g.dot]); ops.forEach((o) => (pts = OPS[o](pts))); return { pts: pts.slice(0, -1), dot: pts[pts.length - 1] }; };
  const canon = (g, inv) => JSON.stringify(g.pts.concat([g.dot]).map(([x, y]) => [Math.round(x), Math.round(y)]).sort((a, b) => a[0] - b[0] || a[1] - b[1])) + (inv ? "i" : "");
  const glyph = (g, inv) => svg(`<polygon points="${g.pts.map((p) => p.join(",")).join(" ")}" fill="${inv ? "#fff" : INK}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${g.dot[0]}" cy="${g.dot[1]}" r="5" fill="${inv ? INK : "#fff"}" stroke="${INK}" stroke-width="2"/>`, `Bentuk ${inv ? "putih" : "hitam"} dengan titik penanda di ${g.dot[1] < 50 ? "atas" : "bawah"} ${g.dot[0] < 50 ? "kiri" : "kanan"}`);
  G.def("tiu-figural-rotasi", (lv) => {
    if (U.rnd() < 0.6) {
      const [ga, gc] = U.shuffle(GLYPHS).slice(0, 2), T = U.pick(lv === 1 ? ["cw", "ccw", "r180"] : ["cw", "ccw", "r180", "mh", "mv"]), inv = lv === 1 ? false : lv === 3 ? true : U.rnd() < 0.4;
      const ok = { g: apply(gc, [T]), inv, o: T }, kk = canon(ok.g);
      const cand = U.shuffle(["cw", "ccw", "r180", "mh", "mv", null].flatMap((o) => (lv === 1 ? [false] : [inv, !inv]).map((i) => ({ g: apply(gc, o ? [o] : []), inv: i, o }))));
      cand.sort((a, b) => (b.inv === inv) + (canon(b.g) === kk) - (a.inv === inv) - (canon(a.g) === kk));
      return choices({ cat: "Analogi Gambar", q: `Gambar 1 berubah menjadi gambar 2. Dengan perubahan yang sama, gambar 3 menjadi gambar mana?<div class="figrow">${glyph(ga, false)}<span class="rel">→</span>${glyph(apply(ga, [T]), inv)}<span class="gap"></span>${glyph(gc, false)}<span class="rel">→</span><span class="qmark">?</span></div>` },
        ok, cand, (c) => glyph(c.g, c.inv), (c) => canon(c.g, c.inv), `Gambar 1 <b>${OPNAME[T]}</b>${inv ? " dan <b>warnanya dibalik</b>" : ", warnanya tetap"}. Lakukan hal yang sama pada gambar 3. Ikuti titik kecil untuk memastikan arahnya.`,
        (c) => [canon(c.g) !== kk ? (c.o ? `Bentuknya ${OPNAME[c.o]}.` : "Bentuknya tidak berubah.") : "", c.inv !== inv ? "Warnanya tidak sesuai." : ""].filter(Boolean).join(" "));
    }
    const g = U.pick(GLYPHS), base = [[], ["cw"], ["r180"], ["ccw"]].map((o) => apply(g, o)), m = apply(g, ["mh", U.pick(["cw", "r180", "ccw"])]), keys = new Set(base.map((b) => canon(b)));
    G.must(!keys.has(canon(m)) && keys.size === 4);
    const at = U.rint(0, 4), all = U.shuffle(base); all.splice(at, 0, m);
    return { cat: "Gambar yang Berbeda", q: "Gambar mana yang <b>berbeda</b> dari yang lain?", opts: all.map((c, i) => ({ t: glyph(c, false), n: i === at ? "Bayangan cermin. Tidak bisa didapat hanya dengan memutar." : "Bentuk yang sama, hanya diputar." })), key: at,
      exp: "Empat gambar adalah satu bentuk yang diputar. Satu gambar adalah <b>bayangan cerminnya</b>. Putar bentuknya dalam pikiran sampai arahnya sama, lalu lihat sisi tempat titik kecil berada." };
  });

  /* ======================= SERI GAMBAR ======================= */
  // panel: { sides, fill, arrow (kelipatan 45 derajat), dot (0..7 di tepi), n (jumlah garis kecil) }
  const EDGE = [[50, 14], [84, 16], [86, 50], [84, 84], [50, 86], [16, 84], [14, 50], [16, 16]], EN = ["atas tengah", "kanan atas", "kanan tengah", "kanan bawah", "bawah tengah", "kiri bawah", "kiri tengah", "kiri atas"];
  const DIR = ["atas", "kanan atas", "kanan", "kanan bawah", "bawah", "kiri bawah", "kiri", "kiri atas"], md = (x) => ((x % 8) + 8) % 8;
  const PN = { 3: "segitiga", 4: "persegi", 5: "segilima", 6: "segienam", 7: "segitujuh", 8: "segidelapan" };
  function serial(p) {
    let s = "", l = [];
    if (p.sides) { s += `<polygon points="${poly(p.sides, p.dot != null ? 27 : 33, p.sides === 4 ? 45 : -90).map(([x, y]) => (50 + x).toFixed(1) + "," + (50 + y).toFixed(1)).join(" ")}" fill="${FILL[p.fill || 0]}" stroke="${INK}" stroke-width="2.6"/>`; l.push(`${PN[p.sides]} ${FNAME[p.fill || 0]}`); }
    if (p.arrow != null) { s += `<g transform="rotate(${p.arrow * 45} 50 50)"><path d="M50 72V34M40 44L50 30L60 44" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`; l.push(`panah ke ${DIR[p.arrow]}`); }
    if (p.dot != null) { s += `<circle cx="${EDGE[p.dot][0]}" cy="${EDGE[p.dot][1]}" r="7" fill="${INK}"/>`; l.push(`titik di ${EN[p.dot]}`); }
    if (p.n != null) { for (let i = 0; i < p.n; i++) s += `<path d="M${50 - (p.n - 1) * 4 + i * 8} 42v16" stroke="${p.sides && p.fill === 2 ? "#fff" : INK}" stroke-width="3.4" stroke-linecap="round"/>`; l.push(`${p.n} garis`); }
    return svg(s, l.join(", "));
  }
  const RULE = {
    dot: () => { const s = U.pick([1, 2, 3, -1, -2, -3]), a = U.rint(0, 7); return { at: (i) => md(a + s * i), alt: (v) => [md(v + s), md(v - s), md(v + 1), md(v - 1)], say: `Titik bergeser ${Math.abs(s)} langkah ${s > 0 ? "searah" : "berlawanan arah"} jarum jam di sepanjang tepi (8 posisi).` }; },
    dotAcc: () => { const a = U.rint(0, 7), s = U.pick([1, -1]); return { key: "dot", at: (i) => md(a + (s * i * (i + 1)) / 2), alt: (v) => [md(v - s), md(v + s), md(v - 2 * s)], say: `Titik bergeser ${s > 0 ? "searah" : "berlawanan arah"} jarum jam dengan langkah yang bertambah: 1, 2, 3, lalu 4.` }; },
    arrow: () => { const s = U.pick([1, 2, -1, -2, 3, -3]), a = U.rint(0, 7); return { at: (i) => md(a + s * i), alt: (v) => [md(v + s), md(v - s), md(v + 4), md(v + 1)], say: `Panah berputar ${Math.abs(s) * 45}° ${s > 0 ? "searah" : "berlawanan arah"} jarum jam di setiap langkah.` }; },
    fill: () => { const o = U.pick([[0, 2], [2, 0], [0, 1, 2], [2, 1, 0]]); return { at: (i) => o[i % o.length], alt: (v) => [0, 1, 2].filter((x) => x !== v), say: `Warna isi berulang: ${o.map((x) => FNAME[x]).join(", ")}, dan seterusnya.` }; },
    sides: () => { const up = U.rnd() < 0.6, a = up ? U.rint(3, 4) : U.rint(7, 8); return { at: (i) => a + (up ? i : -i), alt: (v) => [v - 1, v + 1, v + 2].filter((x) => x >= 3 && x <= 8), say: `Jumlah sisi ${up ? "bertambah" : "berkurang"} satu di setiap langkah.` }; },
    n: () => { const up = U.rnd() < 0.6; return { at: (i) => (up ? i + 1 : 5 - i), alt: (v) => [v + 1, v - 1, v - 2].filter((x) => x >= 0 && x <= 6), say: `Jumlah garis di tengah ${up ? "bertambah" : "berkurang"} satu di setiap langkah.` }; },
  };
  G.def("tiu-figural-serial", (lv) => {
    const names = U.pick({ 1: [["dot"], ["arrow"], ["sides"], ["dot", "sides"]], 2: [["dot", "arrow"], ["sides", "fill"], ["dot", "sides"], ["dot", "n"], ["arrow", "dot"]], 3: [["dot", "sides", "fill"], ["dotAcc", "arrow"], ["dotAcc", "sides", "fill"], ["dot", "fill", "n"], ["dotAcc", "n"]] }[lv]);
    const rules = names.map((n) => { const r = RULE[n](); return Object.assign({ key: n }, r); }), fixed = names.includes("fill") && !names.includes("sides") ? { sides: U.pick([4, 5, 6]) } : {};
    const panel = (i) => Object.assign({}, fixed, ...rules.map((r) => ({ [r.key]: r.at(i) }))), ans = panel(4);
    const one = rules.flatMap((r) => r.alt(ans[r.key]).map((v) => Object.assign({}, ans, { [r.key]: v }))), two = U.shuffle(one).flatMap((o) => rules.map((r) => Object.assign({}, o, { [r.key]: U.pick(r.alt(ans[r.key])) })));
    // urutkan supaya setiap aturan diwakili oleh pengecoh
    const mix = []; for (let k = 0; k < 4; k++) rules.forEach((r) => { const v = r.alt(ans[r.key])[k]; if (v !== undefined) mix.push(Object.assign({}, ans, { [r.key]: v })); });
    const extra = rules.length === 1 && rules[0].key !== "sides" ? [0, 1, 2, 3, 4, 5, 6, 7].map((v) => ({ [rules[0].key]: v })) : rules.length === 1 ? [3, 4, 5, 6, 7, 8].map((v) => ({ sides: v })) : [];
    const lab = { dot: "posisi titik", arrow: "arah panah", fill: "warna", sides: "jumlah sisi", n: "jumlah garis" };
    return choices({ cat: "Seri Gambar", q: `Gambar mana yang melanjutkan seri ini?<div class="figseq">${[0, 1, 2, 3].map((i) => serial(panel(i))).join("")}<span class="qmark">?</span></div>` },
      ans, [...mix, ...two, ...extra], serial, (p) => serial(p), (rules.length > 1 ? "Ada beberapa aturan yang berjalan sendiri-sendiri. " : "") + rules.map((r) => r.say).join(" "),
      (c) => { const d = rules.filter((r) => c[r.key] !== ans[r.key]).map((r) => lab[r.key]); return d.length ? `Tidak sesuai: ${d.join(" dan ")}.` : ""; });
  });

  /* ======================= MATRIKS 3x3 ======================= */
  const VAL = { s: Object.keys(SHAPES), n: [1, 2, 3], f: [0, 1, 2], z: [0, 1, 2] }, SIZE = [0.62, 0.82, 1.05], ZN = ["kecil", "sedang", "besar"], POS = { 1: [[50, 50]], 2: [[29, 50], [71, 50]], 3: [[50, 28], [28, 70], [72, 70]] };
  const cell = (p) => svg(POS[p.n].map(([x, y]) => shape(p.s, x, y, (p.n === 1 ? 24 : 16) * SIZE[p.z], p.f)).join(""), `${p.n} ${sname(p.s)} ${FNAME[p.f]} ${ZN[p.z]}`);
  const ATTR = { s: "bentuk", n: "jumlah", f: "warna", z: "ukuran" }, sayV = { s: sname, n: String, f: (v) => FNAME[v], z: (v) => ZN[v] };
  const mat = (cells) => `<div class="mat">${cells.map((c, i) => (i === 8 ? '<span class="qmark">?</span>' : c)).join("")}</div>`;
  G.def("fig-matriks", (lv) => {
    if (lv === 3 && U.rnd() < 0.4) return lines();
    const active = lv === 1 ? U.shuffle(["s", "n", "f"]).slice(0, 2) : lv === 2 ? U.shuffle(["s", "n", "f"]) : ["s", "n", "f", "z"], types = lv === 1 ? ["row", "col"] : lv === 2 ? U.shuffle(["row", "col", "lat"]) : U.shuffle(["lat", "lat2", U.pick(["row", "col"]), U.pick(["row", "col", "lat"])]);
    const pick = { row: (r) => r, col: (r, c) => c, lat: (r, c) => (r + c) % 3, lat2: (r, c) => (r - c + 3) % 3 }, rule = {}, vals = {};
    for (const a of ["s", "n", "f", "z"]) { const i = active.indexOf(a), all = U.shuffle(VAL[a]).slice(0, 3); vals[a] = (a === "n" || a === "z") && i >= 0 && types[i] !== "lat" && types[i] !== "lat2" ? VAL[a].slice() : all; rule[a] = i >= 0 ? types[i] : null; }
    if (!active.includes("z")) vals.z = [2, 2, 2];
    const at = (r, c) => Object.fromEntries(["s", "n", "f", "z"].map((a) => [a, rule[a] ? vals[a][pick[rule[a]](r, c)] : vals[a][0]])), ans = at(2, 2);
    const cells = Array.from({ length: 9 }, (_, i) => cell(at(Math.floor(i / 3), i % 3)));
    const alt = (a) => vals[a].filter((v) => v !== ans[a]), one = U.shuffle(active.flatMap((a) => alt(a).map((v) => Object.assign({}, ans, { [a]: v })))), two = U.shuffle(one.flatMap((o) => active.map((a) => Object.assign({}, o, { [a]: U.pick(alt(a)) }))));
    const say = { row: (a) => `<b>${ATTR[a]}</b> sama dalam satu baris; baris 3: ${sayV[a](ans[a])}`, col: (a) => `<b>${ATTR[a]}</b> mengikuti kolom; kolom 3: ${sayV[a](ans[a])}`, lat: (a) => `<b>${ATTR[a]}</b> muncul masing-masing sekali di setiap baris dan kolom; yang belum ada di baris 3: ${sayV[a](ans[a])}` }; say.lat2 = say.lat;
    return choices({ cat: "Matriks Gambar", q: `Gambar mana yang melengkapi kotak kosong?${mat(cells)}` }, ans, [...one.slice(0, 3), ...two, ...one], cell, (p) => cell(p), `Periksa ciri satu per satu. ${active.map((a) => U.pick([say[rule[a]](a)])).map((x) => x.charAt(0) === "<" ? x : x).join(". ")}.`.replace(/<b>([a-z])/g, (_, c) => "<b>" + c.toUpperCase()),
      (c) => { const d = active.filter((a) => c[a] !== ans[a]).map((a) => ATTR[a]); return d.length ? `Tidak sesuai: ${d.join(" dan ")}.` : ""; });
  });
  // penggabungan garis: gambar 3 = gabungan / irisan / beda dari gambar 1 dan 2
  const SEG = ["M50 50V12", "M50 50L82 18", "M50 50H88", "M50 50L82 82", "M50 50V88", "M50 50L18 82", "M50 50H12", "M50 50L18 18"];
  const LOP = { gab: [(a, b) => a | b, "semua garis dari kedua gambar digabung"], iris: [(a, b) => a & b, "hanya garis yang ada di <b>kedua</b> gambar yang tersisa"], beda: [(a, b) => a ^ b, "garis yang sama <b>hilang</b>, garis yang hanya ada di satu gambar tetap ada"] };
  const bits = (m) => SEG.filter((_, i) => (m >> i) & 1), rays = (m) => svg(bits(m).map((d) => `<path d="${d}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`).join("") + `<circle cx="50" cy="50" r="4" fill="${INK}"/>`, `Garis dari tengah ke ${DIR.filter((_, i) => (m >> i) & 1).join(", ") || "tidak ada"}`);
  function lines() {
    const op = U.pick(Object.keys(LOP)), f = LOP[op][0], rnd = () => { let m = 0; U.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, U.rint(3, 4)).forEach((i) => (m |= 1 << i)); return m; };
    const rows = [0, 1, 2].map(() => { const a = rnd(), b = rnd(); return [a, b, f(a, b)]; }), n = (m) => bits(m).length;
    G.must(rows.every(([a, b, c]) => a !== b && n(c) >= 1 && n(a & b) >= 1 && n(a & b) < Math.min(n(a), n(b))));
    // hanya satu operasi yang boleh cocok di dua baris pertama
    G.must(Object.values(LOP).filter(([g]) => rows.slice(0, 2).every(([a, b, c]) => g(a, b) === c)).length === 1);
    const [a, b, ans] = rows[2], flip = U.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).map((i) => ans ^ (1 << i)).filter((m) => n(m));
    return choices({ cat: "Matriks Gambar", q: `Gambar mana yang melengkapi kotak kosong?${mat(rows.flat().map(rays))}` }, ans, [...Object.values(LOP).map(([g]) => g(a, b)).filter((m) => m && m !== ans), ...flip, a, b], rays, String,
      `Di setiap baris, gambar ketiga dibuat dari dua gambar sebelumnya: ${LOP[op][1]}. Cek di baris 1 dan 2, lalu terapkan di baris 3.`, (m) => { const k = Object.keys(LOP).find((o) => o !== op && LOP[o][0](a, b) === m); return k ? `Ini hasilnya kalau ${LOP[k][1]}.` : "Ada garis yang kurang atau lebih."; });
  }

  /* ======================= PENGELOMPOKAN ======================= */
  // Simbol garis: digambar di sekitar titik (0,0) dengan jari-jari sekitar 11. Lengkung atau patah, tidak pernah campuran.
  const spiral = (() => { let d = ""; for (let t = 0; t <= 44; t++) { const a = t * 0.34, r = 0.8 + t * 0.235; d += `${t ? "L" : "M"}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; } return d; })();
  const CURVY = { spiral, gelombang: "M-12 0C-9-11-3-11 0 0S9 11 12 0", simpul: "M-12 9C3 9 11-11 0-11S-3 9 12 9", busur: "M-11 6A11 11 0 0 1 11 6", coretan: "M-11-3C-6-15 3 9-4 9S-3-13 4-8S5 13 11 1" };
  const BENT = { zigzag: "M-12 6L-6-7L0 6L6-7L12 6", silang: "M-9-9L9 9M9-9L-9 9", cabang: "M0 11V0L-9-10M0 0L9-10", tangga: "M-12 9H-4V0H4V-9H12" };
  const LINES = Object.assign({}, CURVY, BENT), isLine = (x) => x.s in LINES, isCurvy = (x) => x.s in CURVY, isBent = (x) => x.s in BENT, one = (x) => (isLine(x) ? `garis ${x.s}` : `${sname(x.s)} ${FNAME[x.f]}`);
  const mark = (x, cx, cy, r) => (isLine(x) ? `<path d="${LINES[x.s]}" transform="translate(${cx} ${cy}) scale(${(r / 11).toFixed(2)})" fill="none" stroke="${INK}" stroke-width="${(2.6 * 11 / Math.max(r, 8)).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>` : shape(x.s, cx, cy, r, x.f));
  const cnt = (t) => (p) => p.filter(t).length, sign = (a, b) => (p) => Math.sign(cnt(a)(p) - cnt(b)(p)), black = (x) => x.f === 2, white = (x) => x.f === 0, closed = (x) => !isLine(x);

  /* aturan: [fungsi, nama, nilai yang mungkin, kalimat untuk satu nilai] */
  const say = (what) => (v) => `${what} = ${v}`, trio = (a, b) => (v) => (v ? `${v > 0 ? a : b} lebih banyak daripada ${v > 0 ? b : a}` : `jumlah ${a} sama dengan ${b}`);
  const RULES = {
    jumlah: [(p) => p.length, "jumlah semua benda", [3, 4, 5, 6], say("jumlah semua benda")], hitam: [cnt(black), "jumlah bentuk hitam", [0, 1, 2, 3, 4], say("jumlah bentuk hitam")], putih: [cnt(white), "jumlah bentuk putih", [0, 1, 2, 3, 4], say("jumlah bentuk putih")],
    garis: [cnt(isLine), "jumlah garis", [0, 1, 2, 3, 4], say("jumlah garis")], lengkung: [cnt(isCurvy), "jumlah garis lengkung", [0, 1, 2, 3], say("jumlah garis lengkung")], patah: [cnt(isBent), "jumlah garis patah", [0, 1, 2, 3], say("jumlah garis patah")],
    melengkung: [cnt((x) => isCurvy(x) || x.s === "lingkaran"), "jumlah benda yang melengkung, yaitu lingkaran dan garis lengkung", [0, 1, 2, 3, 4], say("jumlah benda yang melengkung")], bersudut: [cnt((x) => isBent(x) || (closed(x) && x.s !== "lingkaran")), "jumlah benda yang bersudut, yaitu garis patah dan bentuk selain lingkaran", [0, 1, 2, 3, 4], say("jumlah benda yang bersudut")],
    hitamPutih: [sign(black, white), "perbandingan bentuk hitam dan putih", [-1, 0, 1], trio("bentuk hitam", "bentuk putih")], garisBentuk: [sign(isLine, closed), "perbandingan garis dan bentuk", [-1, 0, 1], trio("garis", "bentuk")], lengkungPatah: [sign(isCurvy, isBent), "perbandingan garis lengkung dan garis patah", [-1, 0, 1], trio("garis lengkung", "garis patah")],
    dalam: [cnt((x) => x.in), "jumlah benda di dalam bingkai", [0, 1, 2, 3, 4], say("jumlah benda di dalam bingkai")], dalamLuar: [sign((x) => x.in, (x) => !x.in), "perbandingan benda di dalam dan di luar bingkai", [-1, 0, 1], trio("benda di dalam", "benda di luar")],
  };
  const BYLEVEL = { 1: ["jumlah", "hitam"], 2: ["garis", "lengkung", "patah", "hitam", "garisBentuk"], 3: ["melengkung", "bersudut", "hitamPutih", "lengkungPatah", "garisBentuk", "dalam", "dalamLuar"] };
  // semua hal yang bisa diperhatikan peserta, dipakai untuk memastikan tidak ada aturan lain yang juga memisahkan A dan B
  const WATCH = [...Object.values(RULES).map((r) => r[0]), (p) => new Set(p.map((x) => x.s)).size, cnt((x) => !x.in), cnt(closed), (p) => (p.rim === undefined ? 0 : p.rim), ...["lingkaran", "persegi", "segitiga", "belahketupat", ...Object.keys(LINES)].flatMap((k) => (k in LINES ? [cnt((x) => x.s === k)] : [cnt((x) => x.s === k), cnt((x) => x.s === k && x.f === 2), cnt((x) => x.s === k && x.f === 0)]))];

  const SPOT = [[20, 28], [50, 28], [80, 28], [20, 72], [50, 72], [80, 72]], IN = [[37, 37], [63, 37], [37, 63], [63, 63]], OUT = [[12, 12], [88, 12], [12, 88], [88, 88]];
  const RIM = ["bulat", "kotak", "berombak"], wavy = (() => { let d = ""; for (let t = 0; t < 72; t++) { const a = (t / 72) * 2 * Math.PI, r = 33 + 3.2 * Math.sin(a * 7); d += `${t ? "L" : "M"}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; } return d + "Z"; })();
  const rim = (k) => (k === 0 ? '<circle cx="50" cy="50" r="34" ' : k === 1 ? '<rect x="18.500" y="18.500" width="63" height="63" rx="5" ' : `<path d="${wavy}" `) + `fill="none" stroke="${INK}" stroke-width="2.4"/>`;
  const group = (p) => (p.rim === undefined ? svg(p.map((x) => mark(x, ...SPOT[x.at], 11)).join(""), p.map(one).join(", ")) : svg(rim(p.rim) + p.map((x) => mark(x, ...(x.in ? IN : OUT)[x.at], 7.5)).join(""), `bingkai ${RIM[p.rim]}; di dalam: ${p.filter((x) => x.in).map(one).join(", ") || "kosong"}; di luar: ${p.filter((x) => !x.in).map(one).join(", ") || "kosong"}`));

  G.def("fig-kelompok", (lv, ctx) => {
    ctx.key ??= U.rint(0, 2); ctx.rule ??= U.pick(BYLEVEL[lv]);
    // pengecoh: simbol yang hanya ada di satu kelompok. Paling sering menyesatkan, kadang searah, supaya tidak bisa ditebak dari polanya.
    ctx.lure ??= lv === 1 ? "tidak" : U.pick(["sesat", "sesat", "sesat", "searah", "tidak"]);
    const [f, name, values, tell] = RULES[ctx.rule], framed = ctx.rule.startsWith("dalam"), [a, b, other] = U.shuffle(values), shapes = U.shuffle(["lingkaran", "persegi", "segitiga", "belahketupat"]).slice(0, 3), kinds = U.shuffle(Object.keys(LINES)), pal = lv === 1 ? [] : kinds.slice(0, 4), odd = kinds[4];
    if (!shapes.includes("lingkaran") && ctx.rule === "melengkung") shapes[0] = "lingkaran"; G.must(lv === 1 || (pal.some((k) => k in CURVY) && pal.some((k) => k in BENT)));
    const item = () => (pal.length && U.rnd() < (framed ? 0.35 : 0.5) ? { s: U.pick(pal) } : { s: U.pick(shapes), f: U.pick([0, 2]) });
    const make = (lured) => {
      if (framed) { const p = [...U.shuffle([0, 1, 2, 3]).slice(0, U.rint(0, 4)).map((at) => ({ ...item(), at, in: true })), ...U.shuffle([0, 1, 2, 3]).slice(0, U.rint(0, 4)).map((at) => ({ ...item(), at, in: false }))]; if (p.length < 3) return null; p.rim = lured ? 2 : U.rint(0, 1); return p; }
      const at = U.shuffle([0, 1, 2, 3, 4, 5]).slice(0, U.rint(lv === 1 ? 3 : 4, 6)); return at.map((x, k) => ({ ...(lured && k === 0 ? { s: odd } : item()), at: x }));
    };
    const find = (v, lured) => { for (let t = 0; t < 300; t++) { const p = make(lured); if (p && f(p) === v) return p; } return G.retry("tidak ketemu"); };
    // kelompok tempat simbol pengecoh muncul: 0 = A, 1 = B
    const side = ctx.lure === "tidak" ? -1 : ctx.key === 2 ? (ctx.side ??= U.rint(0, 1)) : ctx.lure === "sesat" ? 1 - ctx.key : ctx.key, miss = U.rint(0, 3);
    const four = (v, g) => { const out = []; for (let t = 0; out.length < 4; t++) { G.must(t < 40); const q = find(v, g === side && out.length !== miss), d = group(q); if (!out.some((o) => group(o) === d)) out.push(q); } return out; };
    const A = four(a, 0), B = four(b, 1), test = find([a, b, other][ctx.key], side >= 0), all = [...A, ...B, test], same = (g) => all.every((q) => g(q) === f(q));
    for (const g of WATCH) { if (same(g)) continue; const va = new Set(A.map(g)), vb = new Set(B.map(g)); G.must([...vb].some((v) => va.has(v)), "ciri lain ikut memisahkan"); }
    const set = (t, g) => `<div class="grp"><b>${t}</b><div>${g.map(group).join("")}</div></div>`, N = ["Kelompok A", "Kelompok B", "tidak keduanya"], thing = framed ? "Bingkai berombak" : `Garis ${odd}`;
    const trap = side < 0 ? "" : ` ${thing} memang hanya terlihat di ${N[side]}, tetapi satu gambar di sana tidak memilikinya, jadi itu <b>bukan aturan</b>.${ctx.lure === "sesat" || ctx.key === 2 ? " Kemunculannya di gambar uji adalah jebakan." : ""}`;
    return G.fixed({ cat: "Pengelompokan", form: ctx.rule, q: `Semua gambar dalam satu kelompok mengikuti aturan yang sama. Gambar uji termasuk kelompok mana?<div class="grps">${set("Kelompok A", A)}${set("Kelompok B", B)}</div><div class="figrow"><b>Gambar uji:</b> ${group(test)}</div>` },
      ["Kelompok A", "Kelompok B", "Tidak keduanya"], ctx.key, `Yang membedakan adalah <b>${name}</b>. Di Kelompok A, ${tell(a)}. Di Kelompok B, ${tell(b)}. Di gambar uji, ${tell(f(test))}, jadi <b>${N[ctx.key]}</b>.${trap}`,
      [`Aturannya: ${tell(a)}.`, `Aturannya: ${tell(b)}.`, "Berlaku kalau gambar uji tidak memenuhi aturan A maupun B."]);
  });
})();
