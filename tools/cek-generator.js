/* Pemeriksa generator soal. Buka tools/cek-generator.html di peramban.
   Soal dibaca dari teks dan gambarnya seperti yang dilihat peserta, lalu dikerjakan ulang tanpa memakai kunci
   atau data dari generator. Hasilnya harus sama dengan kunci. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen;
  const text = (h) => U.h(`<div>${h}</div>`).textContent.replace(/\s+/g, " ").trim();
  const labels = (h) => [...U.h(`<div>${h}</div>`).querySelectorAll("[aria-label]")].map((e) => e.getAttribute("aria-label"));
  const TDD = { 0: "Benar", 1: "Salah", 2: "Tidak dapat ditentukan" };
  const bad = (m) => { throw new Error(m); };
  const judge = (models, f) => { if (!models.length) bad("tidak ada kemungkinan yang memenuhi premis"); const n = models.filter(f).length; return n === models.length ? 0 : n ? 2 : 1; };

  /* ---------- hitungan di pembahasan: semua "a op b = c" harus benar ---------- */
  function sums(exp) {
    const t = text(exp.replace(/<sup>.*?<\/sup>/g, "^")).replace(/(\d+)²/g, (_, x) => x * x).replace(/(\d+)³/g, (_, x) => x ** 3).replace(/(\d),(\d)/g, "$1.$2").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    let n = 0;
    const calc = (s) => { try { return Function(`"use strict";return (${s})`)(); } catch (e) { return NaN; } };
    // potong di setiap "=", lalu bandingkan rumus di kiri dengan rumus di kanan. Rangkaian a = b = c ikut diperiksa.
    const parts = t.split("="), tail = (s) => (s.match(/(?:^|[^²³^\w.)*/+-])\s*((?:\(?[\d.]*\d\)?%? ?[-+*/]? ?)+)$/) || [])[1], head = (s) => (s.match(/^\s*((?:-?\(?[\d.]*\d\)?(?: ?[-+*/] ?(?=[\d(]))?)+%?)/) || [])[1];
    for (let i = 0; i + 1 < parts.length; i++) {
      const a = tail(parts[i]), b = head(parts[i + 1]); if (!a || !b || !/[-+*/]/.test(a + b) || /%/.test(a)) continue;
      const L = calc(a) * (/%/.test(b) ? 100 : 1), Rr = calc(b.replace("%", "")); if (!Number.isFinite(L) || !Number.isFinite(Rr)) continue; n++;
      if (Math.abs(L - Rr) > 0.0501 && Math.abs(L - Rr) > Math.abs(Rr) * 1e-4) bad(`hitungan salah di pembahasan: ${a} = ${b}`);
    }
    return n;
  }

  /* ---------- pembaca kalimat susunan ---------- */
  const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"], NUM = { satu: 1, dua: 2 };
  function lineRule(s, who) {
    s = s.replace(/\.$/, ""); let m; const P = (n) => who.indexOf(n), W = "(?:rapat |lantai )?(\\w+)", t = (r) => (m = s.match(new RegExp("^" + r + "$", "i")));
    if (t(`${W} (tidak )?(?:berada di posisi|tinggal di lantai) (\\d)`)) { const [, a, no, k] = m; return (p) => (p[P(a)] === +k - 1) === !no; }
    if (t(`${W} (tidak )?diadakan pada hari (Senin|Selasa|Rabu|Kamis|Jumat)`)) { const [, a, no, k] = m; return (p) => (p[P(a)] === DAYS.indexOf(k)) === !no; }
    if (t(`${W} (?:tepat di depan|diadakan tepat sehari sebelum|tinggal tepat satu lantai di bawah) ${W}`)) { const [, a, b] = m; return (p) => p[P(b)] - p[P(a)] === 1; }
    if (t(`${W} (?:berada di depan|diadakan sebelum|tinggal di bawah) ${W}`)) { const [, a, b] = m; return (p) => p[P(a)] < p[P(b)]; }
    if (t(`ada tepat (satu|dua) (?:orang|hari|lantai) di antara ${W} dan ${W}`)) { const [, g, a, b] = m; return (p) => Math.abs(p[P(a)] - p[P(b)]) === NUM[g] + 1; }
    if (t(`${W} dan ${W} (tidak )?(?:bersebelahan|diadakan pada hari yang berurutan)`)) { const [, a, b, no] = m; return (p) => (Math.abs(p[P(a)] - p[P(b)]) === 1) === !no; }
    return bad("kalimat tidak dikenali: " + s);
  }
  function roundRule(s, who) { // kiri = kursi berikutnya searah jarum jam untuk orang yang menghadap ke tengah
    s = s.replace(/\.$/, ""); let m; const P = (n) => who.indexOf(n), d = (p, a, b) => (((p[P(b)] - p[P(a)]) % 6) + 6) % 6;
    if ((m = s.match(/^(\w+) duduk tepat di sebelah (kiri|kanan) (\w+)$/))) { const [, b, side, a] = m; return (p) => d(p, a, b) === (side === "kiri" ? 1 : 5); }
    if ((m = s.match(/^(\w+) duduk berhadapan dengan (\w+)$/))) { const [, a, b] = m; return (p) => d(p, a, b) === 3; }
    if ((m = s.match(/^(\w+) (tidak )?duduk bersebelahan dengan (\w+)$/))) { const [, a, no, b] = m; return (p) => [1, 5].includes(d(p, a, b)) === !no; }
    return bad("kalimat tidak dikenali: " + s);
  }
  function arrange(q) {
    const el = U.h(`<div>${q.q}</div>`), who = el.textContent.match(/\(([^)]+)\)/)[1].split(", "), round = /meja bundar/.test(el.textContent), R = round ? roundRule : lineRule;
    const prem = [...el.querySelectorAll("li")].map((x) => R(x.textContent, who)), all = G.permute(who.map((_, i) => i)).filter((p) => !round || p[0] === 0), models = all.filter((p) => prem.every((f) => f(p)));
    return { el, who, round, R, models, prem };
  }

  /* ---------- pembaca kalimat jika-maka ---------- */
  function prop(s) {
    s = s.replace(/\.$/, "").trim(); const at = (x) => { const no = /\btidak /.test(x), k = x.toLowerCase().replace("tidak ", ""); return { vars: [k], f: (w) => w[k] === !no }; }; let m;
    const two = (a, b, g) => { const x = at(a), y = at(b); return { vars: [...x.vars, ...y.vars], f: (w) => g(x.f(w), y.f(w)) }; };
    if ((m = s.match(/^jika (.+), maka (.+)$/i))) return two(m[1], m[2], (a, b) => !a || b);
    if ((m = s.match(/^(.+) dan (.+)$/))) return two(m[1], m[2], (a, b) => a && b);
    if ((m = s.match(/^(.+) atau (.+)$/))) return two(m[1], m[2], (a, b) => a || b);
    return at(s);
  }
  const worlds = (ps) => { const v = [...new Set(ps.flatMap((p) => p.vars))]; return Array.from({ length: 1 << v.length }, (_, i) => Object.fromEntries(v.map((k, j) => [k, !!((i >> j) & 1)]))); };

  /* ---------- pembaca himpunan ---------- */
  function sets(prem, st) {
    const parse = (s) => { let m; s = s.replace(/\.$/, "").toLowerCase(); if ((m = s.match(/^semua (.+) adalah (.+)$/))) return ["all", m[1], m[2]]; if ((m = s.match(/^tidak ada (.+) yang juga (.+)$/))) return ["none", m[1], m[2]]; if ((m = s.match(/^sebagian (.+) adalah (.+)$/))) return ["some", m[1], m[2]]; if ((m = s.match(/^sebagian (.+) bukan (.+)$/))) return ["not", m[1], m[2]]; return bad("kalimat himpunan: " + s); };
    const P = prem.map(parse), S = parse(st), names = [...new Set([...P, S].flatMap((x) => [x[1], x[2]]))]; if (names.length !== 3) bad("jumlah kelompok bukan 3");
    const kinds = Array.from({ length: 7 }, (_, i) => Object.fromEntries(names.map((n, j) => [n, !!(((i + 1) >> j) & 1)])));
    const ok = ([k, a, b], w) => (k === "all" ? w.every((x) => !x[a] || x[b]) : k === "none" ? !w.some((x) => x[a] && x[b]) : k === "some" ? w.some((x) => x[a] && x[b]) : w.some((x) => x[a] && !x[b]));
    const models = Array.from({ length: 128 }, (_, i) => kinds.filter((_, j) => (i >> j) & 1)).filter((w) => names.every((n) => w.some((x) => x[n])) && P.every((p) => ok(p, w)));
    return judge(models, (w) => ok(S, w));
  }

  const SOLVE = {
    "log-tdd"(q) {
      const el = U.h(`<div>${q.q}</div>`), st = el.querySelector(".stmt").textContent.replace("Pernyataan:", "").trim(), li = [...el.querySelectorAll("li")].map((x) => x.textContent); let v;
      if (/Himpunan/.test(q.cat)) v = sets(li, st);
      else if (/Jika/.test(q.cat)) { const P = li.map(prop), s = prop(st); v = judge(worlds([...P, s]).filter((w) => P.every((p) => p.f(w))), s.f); }
      else { const a = arrange(q); v = judge(a.models, a.R(st.charAt(0) === "R" || st.charAt(0) === "L" || st.charAt(0) === "A" ? st : st, a.who)); }
      return TDD[v];
    },
    "tiu-analitis"(q) {
      const a = arrange(q), t = a.el.textContent, opt = q.opts.map((o) => o.t); let m;
      if (/pasti benar|mungkin benar/.test(t)) { const must = /pasti benar/.test(t), hit = opt.filter((o) => { const v = judge(a.models, a.R(o, a.who)); return must ? v === 0 : v !== 1; }); if (hit.length !== 1) bad(`${hit.length} pilihan memenuhi pertanyaan`); return hit[0]; }
      let f; if ((m = t.match(/Siapa yang duduk (.+) (\w+)\?/))) f = (n) => a.R(`${n} duduk ${m[1]} ${m[2]}`, a.who);
      else if ((m = t.match(/Siapa yang berada di posisi (\d)/))) f = (n) => (p) => p[a.who.indexOf(n)] === +m[1] - 1; else if ((m = t.match(/Siapa yang tinggal di lantai (\d)/))) f = (n) => (p) => p[a.who.indexOf(n)] === +m[1] - 1;
      else if ((m = t.match(/Rapat apa yang diadakan pada hari (\w+)\?/))) f = (n) => (p) => p[a.who.indexOf(n)] === DAYS.indexOf(m[1]); else bad("pertanyaan tidak dikenali");
      const hit = opt.filter((o) => judge(a.models, f(o)) === 0); if (hit.length !== 1) bad(`${hit.length} pilihan pasti`); return hit[0];
    },
    "tiu-silogisme"(q) {
      const el = U.h(`<div>${q.q.replace(/<br>/g, "\n")}</div>`), t = el.textContent, opt = q.opts.map((o) => o.t); let hit;
      if (/Ingkaran dari “(Semua|Ada)/.test(t)) return null; // dua pola tetap, diperiksa dengan membaca
      if (/Premis 1/.test(t)) { const P = [...t.matchAll(/Premis \d: (.+)/g)].map((m) => prop(m[1])); hit = opt.filter((o) => { const c = prop(o); return judge(worlds([...P, c]).filter((w) => P.every((p) => p.f(w))), c.f) === 0; }); }
      else { const s = prop(t.match(/“(.+?)”/)[1]), neg = /Ingkaran/.test(t); hit = opt.filter((o) => { const c = prop(o); return worlds([s, c]).every((w) => c.f(w) === (neg ? !s.f(w) : s.f(w))); }); }
      if (hit.length !== 1) bad(`${hit.length} pilihan benar`); return hit[0];
    },
    "num-tabel"(q) {
      const el = U.h(`<div>${q.q}</div>`), t = text(q.q), n = U.num, r1 = (x) => Math.round(x * 10) / 10, sum = (a) => a.reduce((x, y) => x + y, 0), tr = [...el.querySelectorAll("tbody tr")].map((r) => [...r.children].map((c) => c.textContent)), row = (x) => tr.find((r) => r[0] === x).slice(1).map(Number), ch = labels(q.q)[0], V = ch ? Object.fromEntries([...ch.matchAll(/(\w+): (\d+)/g)].map((m) => [m[1], +m[2]])) : null, way = (x) => (x >= 0 ? "naik " : "turun ") + n(Math.abs(x)) + "%", best = (f, k = 0) => { const s = tr.map((r) => [f(r.slice(1).map(Number)), r[0]]).sort((a, b) => b[0] - a[0]); if (Math.abs(s[k][0] - (s[k + 1] || [-1])[0]) < 1e-9) bad("nilai kembar"); return s[k][1]; }; let m;
      const pies = labels(q.q).filter((x) => x.startsWith("Diagram lingkaran")).map((x) => Object.fromEntries([...x.matchAll(/([A-Z][\w ]*): (\d+%|\d+°|\d+|\?)/g)].map((y) => [y[1], y[2]]))), raw = q.q.replace(/<svg.*?<\/svg>/gs, " ").replace(/<\/(figcaption|div|figure)>/g, " "), s = text(raw);
      if (pies.length) {
        // hitung dari sudut yang benar-benar digambar, bukan dari tulisannya, untuk memastikan gambar dan angka sama
        el.querySelectorAll(".pie").forEach((f, i) => { const vals = Object.values(pies[i]); if (vals.length !== 5) bad("juring bukan 5"); [...f.querySelectorAll("path")].forEach((p, k) => { const c = p.getAttribute("d").match(/-?[\d.]+/g).map(Number), ang = (x, y) => (Math.atan2(x - c[0], c[1] - y) * 180) / Math.PI, w = (((ang(c[9], c[10]) - ang(c[2], c[3])) % 360) + 360) % 360, want = vals[k].endsWith("%") ? parseFloat(vals[k]) * 3.6 : vals[k] === "?" ? null : vals[k].endsWith("°") ? parseFloat(vals[k]) : (vals[k] / sum(vals.map(Number))) * 360; if (want !== null && Math.abs(w - want) > 0.6) bad(`juring ${k + 1} digambar ${w.toFixed(1)} derajat, seharusnya ${want}`); }); });
        const A = pies[0], num = (x) => parseFloat(x), miss = Object.keys(A).find((k) => A[k] === "?"); if (miss) A[miss] = 100 - sum(Object.values(A).filter((x) => x !== "?").map(num)) + "%"; const all = sum(Object.values(A).map(num)); if (/[%°]$/.test(Object.values(A)[0]) && Math.abs(all - (Object.values(A)[0].endsWith("°") ? 360 : 100)) > 1e-9) bad("jumlah juring salah");
        if ((m = s.match(/Jumlah seluruhnya (\d+) .*Berapa persen bagian (\w+)\?/))) { if (+m[1] !== all) bad("total tidak sama dengan jumlah juring"); return n((num(A[m[2]]) / all) * 100) + "%"; } if ((m = s.match(/Berapa persen bagian (\w+) dari seluruhnya\?/))) return n((num(A[m[1]]) / all) * 100) + "%"; if ((m = s.match(/Bagian (\w+) bertambah (\d+) .* sekarang\?/))) return n(((num(A[m[1]]) + +m[2]) / (all + +m[2])) * 100) + "%";
        if (pies.length === 2) { const z = s.match(/tahun lalu (\d+) \w+, tahun ini (\d+)/), g = Object.keys(A).map((k) => [num(pies[1][k]) * z[2] - num(A[k]) * z[1], k]).sort((a, b) => b[0] - a[0]); if (g[0][0] === g[1][0]) bad("kembar"); return g[0][1]; }
        if (/seluruh karyawan yang sudah ikut/.test(s)) { const T = +s.match(/total (\d+) orang/)[1]; return n(sum(tr.map((r) => (T * num(A[r[0]]) * r[1]) / 1e4))); }
        if ((m = s.match(/Jumlah seluruhnya (\d+) .*Berapa jumlah (\w+) dan (\w+) digabung/))) return n(((num(A[m[2]]) + num(A[m[3]])) * m[1]) / 100); if ((m = s.match(/Jumlah seluruhnya (\d+) .*bagian (\w+)\?/))) return n((num(A[m[2]]) * m[1]) / 100);
        if ((m = s.match(/sudut juring untuk (\w+)\?/))) return n(num(A[m[1]]) * 3.6) + "°"; if ((m = s.match(/Bagian (\w+) berjumlah (\d+) .*bagian (\w+)\?/))) return n(Math.round((m[2] / num(A[m[1]])) * num(A[m[3]]) * 1e6) / 1e6);
        if ((m = s.match(/(\w+) lebih banyak (\d+) [\w ]+ daripada (\w+)\..*bagian (\w+)\?/))) return n(Math.round((m[2] / (num(A[m[1]]) - num(A[m[3]]))) * num(A[m[4]]) * 1e6) / 1e6); return bad("pertanyaan lingkaran tidak dikenali: " + s.slice(-80));
      }
      // tinggi batang yang digambar harus sebanding dengan angkanya
      if (ch && ch.startsWith("Diagram batang")) { const hs = [...el.querySelectorAll("rect.b,rect.b2")].filter((r) => !r.classList.contains("key")).map((r) => +r.getAttribute("height")), vs = [...el.querySelectorAll("text.v")].map((x) => +x.textContent), k = hs[0] / vs[0]; if (hs.length !== vs.length || hs.some((h, i) => Math.abs(h - vs[i] * k) > 0.4)) bad("tinggi batang tidak sesuai angka"); }
      if (ch && ch.startsWith("Diagram batang ganda")) { const g = [...ch.matchAll(/(\w+): \D+(\d+), \D+(\d+)/g)].map((x) => [x[1], +x[2], +x[3]]); if (g.length !== 5) bad("batang ganda bukan 5"); if (/naik berapa persen/.test(s)) { const a = sum(g.map((x) => x[1])), b = sum(g.map((x) => x[2])); return n(((b - a) / a) * 100) + "%"; } if (/margin keuntungannya/.test(s)) { const z = g.map((x) => [(x[1] - x[2]) / x[1], x[0]]).sort((a, b) => b[0] - a[0]); return z[0][1]; } bad("pertanyaan batang ganda tidak dikenali"); }
      if (V && (m = s.match(/Dari (\w+) ke (\w+), nilainya/))) return way(((V[m[2]] - V[m[1]]) / V[m[1]]) * 100); if (V && (m = s.match(/Berapa persen \w+ (\w+) lebih banyak daripada \w+ (\w+)\?/))) return n(((V[m[1]] - V[m[2]]) / V[m[2]]) * 100) + "%";
      if (V && (m = s.match(/Nilai \w+ (\w+) berapa persen di atas rata-rata/))) { const a = sum(Object.values(V)) / 5; return n(((V[m[1]] - a) / a) * 100) + "%"; }
      if ((m = t.match(/Berapa total \w+ (\w+) dalam setahun/))) return n(sum(row(m[1]))); if (/selisih antara nilai tertinggi/.test(t)) return n(Math.max(...Object.values(V)) - Math.min(...Object.values(V))); if (/rata-rata kelima nilai itu\?/.test(t)) return n(sum(Object.values(V)) / 5);
      if ((m = t.match(/Dari Triwulan (\d) ke Triwulan (\d), nilai \w+ (\w+)/))) { const r = row(m[3]); return way(((r[m[2] - 1] - r[m[1] - 1]) / r[m[1] - 1]) * 100); }
      if ((m = t.match(/Rata-rata kelima nilai itu adalah (\d+)\. Berapa persen bagian \w+ (\w+)/))) { const T = 5 * m[1], known = sum(tr.filter((r) => r[1] !== "?").map((r) => +r[1])); if (tr.find((r) => r[0] === m[2])[1] !== "?") bad("yang ditanya bukan yang hilang"); return n(((T - known) / T) * 100) + "%"; }
      if ((m = t.match(/Berapa persen bagian \w+ (\w+) dari keseluruhan/))) return n((V[m[1]] / sum(Object.values(V))) * 100) + "%"; if (/persentase kenaikannya paling besar/.test(t)) return best(([a, b]) => (b - a) / a);
      if ((m = t.match(/Jika tahun depan \w+ (\w+) naik/))) { const [a, b] = row(m[1]); return n((b * b) / a); } if ((m = t.match(/perbandingan total setahun \w+ (\w+) dengan \w+ (\w+)\?/))) { const a = sum(row(m[1])), b = sum(row(m[2])), g = (x, y) => (y ? g(y, x % y) : x), d = g(a, b); return `${a / d} : ${b / d}`; }
      if (/terbesar kedua/.test(t)) return best(([a, b]) => a * b, 1); if (/unit per orang per jam/.test(t)) return best(([a, w, h]) => a / w / h); if (/margin keuntungannya/.test(t)) return "Produk " + best(([a, b]) => 1 - b / a);
      if ((m = t.match(/tahun lalu (\d+) unit, dan tahun ini (\d+) unit.*kategori ([\w ]+) …/))) { const [a, b] = row(m[3]), d = (b * m[2] - a * m[1]) / 100; return (d > 0 ? "bertambah " : "berkurang ") + n(Math.abs(d)); }
      if ((m = t.match(/depan \w+ (\w+) naik (\d+)%, \w+ (\w+) turun (\d+)%/))) return way(r1(((row(m[1])[0] * m[2] - row(m[3])[0] * m[4]) / sum(tr.map((r) => +r[1])))));
      if ((m = t.match(/paling sedikit (\d+)%/))) return String(tr.filter((r) => (+r[2] / +r[1]) * 100 >= m[1] - 1e-9).length); return bad("pertanyaan tidak dikenali: " + t.slice(-90));
    },
    "num-matriks"(q) {
      // coba setiap angka 1 sampai 200 di kotak kosong, lalu cek apakah ada aturan sederhana yang cocok di ketiga baris
      const r = [...U.h(`<div>${q.q}</div>`).querySelectorAll("tr")].map((x) => [...x.children].map((c) => (c.textContent === "?" ? null : +c.textContent))), i = r.findIndex((x) => x.includes(null)), j = r[i].indexOf(null), ans = []; if (r.flat().filter((x) => x === null).length !== 1) bad("tanda tanya harus satu");
      for (let x = 1; x <= 200; x++) { r[i][j] = x; if (G.matrixFits(r).length) ans.push(x); } if (ans.length !== 1) bad(`${ans.length} jawaban mungkin: ${ans}`); return String(ans[0]);
    },
    "tel-simbol"(q) {
      const el = U.h(`<div>${q.q}</div>`), map = Object.fromEntries([...el.querySelectorAll(".legend span")].map((s) => [s.querySelector("svg").getAttribute("aria-label"), s.querySelector("b").textContent])); return [...el.querySelectorAll(".symrow svg")].map((s) => map[s.getAttribute("aria-label")]).join("");
    },
    "tel-kode"(q) {
      const el = U.h(`<div>${q.q}</div>`); if (el.querySelector("table")) return String([...el.querySelectorAll("tr")].filter((r) => { const c = r.querySelectorAll("code"); return c[0].textContent === c[1].textContent; }).length);
      const t = el.querySelector("code").textContent, hit = q.opts.filter((o) => text(o.t) === t); if (hit.length !== 1) bad(`${hit.length} kode sama`); return hit[0].t;
    },
    "tel-jumlah"(q) { const d = [...U.h(`<div>${q.q}</div>`).querySelectorAll(".digits span")].map((x) => +x.textContent); return d.slice(1).map((x, i) => (x + d[i]) % 10).join(" "); },
    "fig-kelompok"(q) { // baca isi setiap gambar, coba semua ciri yang masuk akal, dan pastikan semuanya menghasilkan jawaban yang sama
      const el = U.h(`<div>${q.q}</div>`), CUR = ["spiral", "gelombang", "simpul", "busur", "coretan"], one = (x) => { const w = x.trim().split(" "); return w[0] === "garis" ? { l: w[1] } : { s: w.slice(0, -1).join(" "), f: w[w.length - 1] }; }, list = (x) => (!x || x === "kosong" ? [] : x.split(", ").map(one));
      const read = (s) => { const L = s.getAttribute("aria-label"), m = L.match(/^bingkai (\w+); di dalam: (.*); di luar: (.*)$/); if (!m) { const p = list(L); p.in = p.out = 0; p.rim = ""; return p; } const x = list(m[2]), y = list(m[3]), p = [...x, ...y]; p.in = x.length; p.out = y.length; p.rim = m[1]; return p; };
      const [A, B] = [...el.querySelectorAll(".grp")].map((g) => [...g.querySelectorAll("svg")].map(read)), T = read(el.querySelector(".figrow svg")), n = (f) => (p) => p.filter(f).length, F = { jumlah: (p) => p.length, jenis: (p) => new Set(p.map((x) => x.l || x.s)).size, bingkai: (p) => p.rim, dalam: (p) => p.in, luar: (p) => p.out, dalamLuar: (p) => Math.sign(p.in - p.out) };
      const isL = (x) => !!x.l, cur = (x) => CUR.includes(x.l), bent = (x) => x.l && !cur(x), hi = (x) => x.f === "hitam", pu = (x) => x.f === "putih"; Object.assign(F, { garis: n(isL), bentuk: n((x) => x.s), hitam: n(hi), putih: n(pu), lengkung: n(cur), patah: n(bent), melengkung: n((x) => cur(x) || x.s === "lingkaran"), bersudut: n((x) => bent(x) || (x.s && x.s !== "lingkaran")), hp: (p) => Math.sign(n(hi)(p) - n(pu)(p)), gb: (p) => Math.sign(n(isL)(p) - n((x) => x.s)(p)), lp: (p) => Math.sign(n(cur)(p) - n(bent)(p)) });
      for (const k of new Set([...A, ...B, T].flat().map((x) => x.l || x.s))) { F["n " + k] = n((x) => (x.l || x.s) === k); F["h " + k] = n((x) => x.s === k && hi(x)); F["p " + k] = n((x) => x.s === k && pu(x)); }
      if (A.length !== 4 || B.length !== 4) bad("isi kelompok bukan 4"); const rules = Object.entries(F).filter(([, f]) => { const a = new Set(A.map(f)), b = new Set(B.map(f)); return a.size === 1 && b.size === 1 && [...a][0] !== [...b][0]; }), ans = new Set(rules.map(([, f]) => (f(T) === f(A[0]) ? "Kelompok A" : f(T) === f(B[0]) ? "Kelompok B" : "Tidak keduanya")));
      if (ans.size !== 1) bad(`${rules.length} aturan: ${rules.map((r) => r[0]).join(", ")}`); return [...ans][0];
    },
    "fig-matriks"(q) {
      const L = labels(q.q).slice(0, 8); let want;
      if (L[0].startsWith("Garis")) {
        const S = (s) => new Set(s.replace("Garis dari tengah ke ", "").split(", ")), c = L.map(S), u = (a, b) => [...a, ...[...b].filter((x) => !a.has(x))], ops = [u, (a, b) => [...a].filter((x) => b.has(x)), (a, b) => u(a, b).filter((x) => a.has(x) !== b.has(x))], k = (a) => [...a].sort().join("|");
        const fit = ops.filter((f) => k(f(c[0], c[1])) === k(c[2]) && k(f(c[3], c[4])) === k(c[5])); if (fit.length !== 1) bad(`${fit.length} operasi cocok`); want = k(fit[0](c[6], c[7])); return q.opts.find((o) => k(S(labels(o.t)[0])) === want)?.t;
      }
      const P = (s) => { const w = s.split(" "); return [w[0], w.slice(1, -2).join(" "), w[w.length - 2], w[w.length - 1]]; }, c = L.map(P), ans = [0, 1, 2, 3].map((a) => {
        const poss = new Set(); for (const g of [(r) => r, (r, k) => k, (r, k) => (r + k) % 3, (r, k) => (r - k + 3) % 3, () => 0]) { const m = {}; let ok = true; for (let i = 0; i < 8; i++) { const h = g(Math.floor(i / 3), i % 3); if (m[h] === undefined) m[h] = c[i][a]; else if (m[h] !== c[i][a]) ok = false; } if (ok) poss.add(m[g(2, 2)]); }
        if (poss.size !== 1) bad(`ciri ke-${a + 1}: ${poss.size} kemungkinan`); return [...poss][0]; });
      return q.opts.find((o) => P(labels(o.t)[0]).join("|") === ans.join("|"))?.t;
    },
    "tiu-figural-rotasi"(q) { // baca titik-titik gambar, coba kedelapan gerakan putar dan cermin
      const read = (h) => [...U.h(`<div>${h}</div>`).querySelectorAll("svg")].map((s) => ({ p: s.querySelector("polygon").getAttribute("points").split(" ").map((x) => x.split(",").map(Number)).concat([["cx", "cy"].map((k) => +s.querySelector("circle").getAttribute(k))]), f: s.querySelector("polygon").getAttribute("fill") }));
      const MOVE = [0, 1, 2, 3].flatMap((k) => [0, 1].map((m) => (pts) => pts.map(([x, y]) => { if (m) x = 100 - x; for (let i = 0; i < k; i++) [x, y] = [100 - y, x]; return [x, y]; }))), key = (p) => p.map(([x, y]) => Math.round(x) + "," + Math.round(y)).sort().join(" ");
      const O = q.opts.map((o) => read(o.t)[0]);
      if (/berbeda/.test(q.q)) { const turns = MOVE.filter((_, i) => i % 2 === 0), rotOf = (a, b) => turns.some((f) => key(f(a.p)) === key(b.p)), odd = O.filter((a) => O.filter((b) => b !== a && rotOf(a, b)).length === 0); if (odd.length !== 1) bad(`${odd.length} gambar berbeda`); return q.opts[O.indexOf(odd[0])].t; }
      const [a, b, c] = read(q.q), inv = a.f !== b.f, fit = MOVE.filter((f) => key(f(a.p)) === key(b.p)), res = [...new Set(fit.map((f) => key(f(c.p))))]; if (res.length !== 1) bad(`${res.length} perubahan cocok`);
      const hit = O.filter((o) => key(o.p) === res[0] && (o.f !== c.f) === inv); if (hit.length !== 1) bad(`${hit.length} pilihan cocok`); return q.opts[O.indexOf(hit[0])].t;
    },
    "tiu-figural-serial"(q) {
      const L = labels(q.q).map((s) => s.split(", ")), n = L[0].length, DIR = ["atas", "kanan atas", "kanan", "kanan bawah", "bawah", "kiri bawah", "kiri", "kiri atas"], SP = ["atas tengah", "kanan atas", "kanan tengah", "kanan bawah", "bawah tengah", "kiri bawah", "kiri tengah", "kiri atas"], PN = ["segitiga", "persegi", "segilima", "segienam", "segitujuh", "segidelapan"], md = (x) => ((x % 8) + 8) % 8, out = [];
      const cyc = (v) => { const s = v.slice(1).map((x, i) => md(x - v[i])); const c = []; if (s.every((x) => x === s[0])) c.push(md(v[3] + s[0])); for (const d of [1, -1]) if (s.every((x, i) => x === md(d * (i + 1)))) c.push(md(v[3] + 4 * d)); if (new Set(c).size !== 1) bad("langkah tidak pasti"); return c[0]; }, lin = (v) => { const d = v[1] - v[0]; if (!v.every((x, i) => x === v[0] + i * d)) bad("tidak linear"); return v[3] + d; };
      for (let k = 0; k < n; k++) { const v = L.slice(0, 4).map((x) => x[k]);
        if (v[0].startsWith("titik")) out.push("titik di " + SP[cyc(v.map((x) => SP.indexOf(x.slice(9))))]); else if (v[0].startsWith("panah")) out.push("panah ke " + DIR[cyc(v.map((x) => DIR.indexOf(x.slice(9))))]); else if (v[0].endsWith("garis")) out.push(lin(v.map((x) => +x.split(" ")[0])) + " garis");
        else { const s = v.map((x) => PN.indexOf(x.split(" ")[0])), f = v.map((x) => x.split(" ")[1]), per = [1, 2, 3].find((p) => f.every((x, i) => i < p || x === f[i - p])); if (!per) bad("warna tidak berulang"); out.push(PN[lin(s)] + " " + f[4 - per]); } }
      return q.opts.find((o) => labels(o.t)[0] === out.join(", "))?.t;
    },
  };

  /* ---------- jenis yang ditambahkan kemudian ---------- */
  const LEX = SL.lexicon, asked = (q) => U.h(`<div>${q.q}</div>`).querySelector(".word").textContent;
  const word = (rel) => (q) => { // rel: "s" sinonim, "a" antonim
    const w = asked(q), mine = LEX.lex.filter((x) => x.w === w || x[rel] === w); if (mine.length !== 1) bad(`${w}: ${mine.length} arti`); const x = mine[0], group = new Set(LEX.lex.filter((y) => y.g === x.g).flatMap((y) => [y.w, y.s, y.a].filter(Boolean))), want = x.w === w ? x[rel] : x.w;
    const near = q.opts.map((o) => o.t).filter((t) => group.has(t) && t !== want && t !== (rel === "s" ? x.a : x.s)); if (near.length) bad(`pilihan ${near} terlalu dekat dengan ${w}`); return want;
  };
  Object.assign(SOLVE, {
    "ver-sinonim": word("s"), "ver-antonim": word("a"),
    "ver-beda"(q) { const of = (w) => Object.keys(LEX.cats).find((c) => LEX.cats[c].includes(w)), c = q.opts.map((o) => of(o.t)), odd = q.opts.filter((_, i) => c.filter((x) => x === c[i]).length === 1); if (odd.length !== 1 || new Set(c).size !== 2) bad("kelompok tidak 4 banding 1"); return odd[0].t; },
    "tiu-analogi"(q) { const cut = (t) => t.split(" : "), of = ([a, b]) => LEX.rel.filter((r) => r.p.some((x) => x[0] === a && x[1] === b)).map((r) => r.id), r = of(cut(asked(q))); if (r.length !== 1) bad("hubungan contoh tidak tunggal"); const hit = q.opts.filter((o) => of(cut(o.t)).includes(r[0])); if (hit.length !== 1) bad(`${hit.length} pasangan cocok`); return hit[0].t; },
    "fig-kubus"(q) {
      const L = labels(q.q)[0], m = L.match(/depan: (.+)$/);
      if (m) { const h = m[1].split(" / ").map((r) => r.split(" ").map(Number)), t = h.flat().reduce((a, b) => a + b, 0), faces = U.h(`<div>${q.q}</div>`).querySelectorAll('polygon[fill="#fff"]').length; h.forEach((r, i) => r.forEach((v, j) => { if ((i && v > h[i - 1][j]) || (j && v > r[j - 1])) bad("ada kolom yang tertutup"); })); if (faces !== t) bad("gambar tidak sesuai tinggi kolom"); return String(/lagi/.test(q.q) ? 27 - t : t); }
      // gelindingkan kubus di atas jaring-jaring; setiap sisi yang menyentuh lantai diberi huruf kotaknya
      const cells = Object.fromEntries([...L.matchAll(/([A-F]) baris (\d) kolom (\d)/g)].map((x) => [x[2] + "," + x[3], x[1]])), ask = q.q.match(/dengan sisi <b>([A-F])<\/b>/)[1], stamp = {}, seen = new Set(), first = Object.keys(cells)[0];
      const roll = { E: ([t, b, n, s, e, w]) => [w, e, n, s, t, b], W: ([t, b, n, s, e, w]) => [e, w, n, s, b, t], S: ([t, b, n, s, e, w]) => [n, s, b, t, e, w], N: ([t, b, n, s, e, w]) => [s, n, t, b, e, w] };
      (function go(k, d) { if (!cells[k] || seen.has(k)) return; seen.add(k); stamp[d[1]] = cells[k]; const [r, c] = k.split(",").map(Number); go(`${r},${c + 1}`, roll.E(d)); go(`${r},${c - 1}`, roll.W(d)); go(`${r + 1},${c}`, roll.S(d)); go(`${r - 1},${c}`, roll.N(d)); })(first, [0, 1, 2, 3, 4, 5]);
      if (Object.keys(stamp).length !== 6) bad("jaring-jaring tidak menutup kubus"); const f = +Object.keys(stamp).find((x) => stamp[x] === ask); return stamp[f ^ 1];
    },
    "fig-potongan"(q) { // coba setiap potongan di setiap posisi dan arah
      const read = (h) => labels(h).map((x) => x.replace("Kotak: ", "").split(" ").map((y) => y.split("-").map(Number))), P = read(q.q), key = ([r, c]) => r * 10 + c;
      const all = P.map((p) => { const out = new Map(); let t = p; for (let k = 0; k < 4; k++) { t = t.map(([r, c]) => [c, 4 - r]); for (let dr = -4; dr <= 4; dr++) for (let dc = -4; dc <= 4; dc++) { const m = t.map(([r, c]) => [r + dr, c + dc]); if (m.every(([r, c]) => r >= 0 && c >= 0 && r < 5 && c < 5)) { const ks = m.map(key).sort((a, b) => a - b); out.set(ks.join(), ks); } } } return [...out.values()]; });
      const can = (cells) => { const T = new Set(cells.map(key)), go = (i, left) => (i === P.length ? left.size === 0 : all[i].some((m) => m.every((x) => left.has(x)) && go(i + 1, new Set([...left].filter((x) => !m.includes(x)))))); return go(0, T); }, hit = q.opts.filter((o) => can(read(o.t)[0])); if (hit.length !== 1) bad(`${hit.length} bentuk bisa dibuat`); return hit[0].t;
    },
    "mem-tabel"(q) {
      const rows = [...U.h(`<div>${q.study}</div>`).querySelectorAll("tbody tr")].map((r) => [...r.children].map((c) => c.textContent)); let m; const by = (n, c) => rows.find((r) => r[0] === n)[c], who = (v, c) => { const h = rows.filter((r) => r[c] === v); if (h.length !== 1) bad("data ganda"); return h[0][0]; };
      if ((m = q.q.match(/^Dari kota mana (.+) berasal/))) return by(m[1], 1); if ((m = q.q.match(/^Barang apa yang dibawa (.+)\?/))) return by(m[1], 2); if ((m = q.q.match(/^Di ruang berapa (.+) bekerja/))) return by(m[1], 3); if ((m = q.q.match(/berasal dari (.+)\?/))) return who(m[1], 1); if ((m = q.q.match(/yang membawa (.+)\?/))) return who(m[1], 2); if ((m = q.q.match(/di ruang (.+)\?/))) return who(m[1], 3); return bad("pertanyaan tidak dikenali");
    },
    "mem-daftar"(q) {
      const L = [...U.h(`<div>${q.study}</div>`).querySelectorAll("li")].map((x) => x.textContent), t = text(q.q), O = q.opts.map((o) => o.t); let m, h; if (new Set(L).size !== L.length) bad("daftar ganda");
      if (/tidak ada dalam/.test(t)) h = O.filter((x) => !L.includes(x)); else if (/yang ada dalam/.test(t)) h = O.filter((x) => L.includes(x)); else if ((m = t.match(/sesudah (.+)\?/))) h = [L[L.indexOf(m[1]) + 1]]; else if ((m = t.match(/sebelum (.+)\?/))) h = [L[L.indexOf(m[1]) - 1]]; else if ((m = t.match(/urutan (\d+)/))) h = [L[+m[1] - 1]]; else bad("pertanyaan tidak dikenali");
      if (h.length !== 1) bad(`${h.length} jawaban`); return h[0];
    },
  });

  function check(q, st) {
    const t = q.opts.map((o) => o.t), all = JSON.stringify([q.q, q.opts, q.exp]);
    if (!(q.key >= 0 && q.key < t.length)) bad("kunci tidak sah"); if (new Set(t).size !== t.length) bad("pilihan ganda"); if (t.length < 3 || t.length > 5) bad("jumlah pilihan " + t.length);
    if (/undefined|NaN|Infinity|\[object|\u2014/.test(all)) bad("teks rusak"); if (!q.exp || !q.cat) bad("pembahasan kosong");
    if (q.topic.startsWith("num-") || /deret|hitung|cerita/.test(q.topic)) st.sums += sums(q.exp);
    const f = SOLVE[q.topic]; if (f) { const a = f(q); if (a !== null) { st.solved++; if (a !== q.opts[q.key].t) bad(`dikerjakan ulang: ${text(String(a)) || "gambar lain"}, kunci: ${text(q.opts[q.key].t) || "gambar"}`); } }
  }

  SL.cek = function (n = 300, topics = Object.keys(G.defs)) {
    const rows = [];
    for (const topic of topics) for (const lv of [1, 2, 3]) {
      const st = { topic, lv, n: 0, fail: 0, none: 0, solved: 0, sums: 0, keys: {}, kind: [{}, {}], uniq: new Set(), err: [], ms: 0 };
      for (let i = 0; i < n; i++) {
        const id = G.newId(topic, lv), t0 = performance.now(); let q; try { q = G.byId(id); } catch (e) { st.fail++; st.err.push(id + ": " + e.message); continue; } st.ms = Math.max(st.ms, performance.now() - t0);
        if (!q) { st.none++; continue; } st.n++; st.uniq.add(q.sig); const lab = q.fixed ? q.opts[q.key].t : U.LET[q.key]; st.keys[lab] = (st.keys[lab] || 0) + 1; const g = st.kind[q.fixed ? 1 : 0]; g[lab] = (g[lab] || 0) + 1;
        try { check(q, st); } catch (e) { st.fail++; if (st.err.length < 4) st.err.push(id + ": " + e.message); }
        if (i < 3) { const other = G.byId(G.newId(topic, lv)); void other; const again = U.withSeed(1, () => G.byId(id)); if (JSON.stringify(again.opts) !== JSON.stringify(q.opts)) { st.fail++; st.err.push(id + ": ID tidak menghasilkan soal yang sama"); } }
      }
      st.uneven = st.kind.some((g) => { const v = Object.values(g), t = v.reduce((a, b) => a + b, 0); return t >= 150 && Math.max(...v) > (1.6 * t) / v.length; }); st.uniq = st.uniq.size; rows.push(st);
    }
    return rows;
  };
})();
