/* Generator Ketelitian: sandi simbol, kode identik, penjumlahan bersebelahan. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen;

  /* ======================= SANDI SIMBOL ======================= */
  // Simbol digambar sendiri supaya tampil sama di semua ponsel. Beberapa sengaja mirip.
  const SY = [
    ["segitiga ke atas", '<path d="M12 4L21 20H3Z"/>'], ["segitiga ke bawah", '<path d="M12 20L3 4H21Z"/>'], ["lingkaran, separuh kiri hitam", '<circle cx="12" cy="12" r="9" fill="none"/><path d="M12 3a9 9 0 0 0 0 18Z"/>'],
    ["lingkaran, separuh kanan hitam", '<circle cx="12" cy="12" r="9" fill="none"/><path d="M12 3a9 9 0 0 1 0 18Z"/>'], ["persegi dengan titik", '<path d="M4 4H20V20H4Z" fill="none"/><circle cx="12" cy="12" r="2.6"/>'], ["lingkaran dengan titik", '<circle cx="12" cy="12" r="9" fill="none"/><circle cx="12" cy="12" r="2.6"/>'],
    ["tanda tambah", '<path d="M12 3V21M3 12H21" fill="none"/>'], ["tanda silang", '<path d="M5 5L19 19M19 5L5 19" fill="none"/>'], ["belah ketupat putih", '<path d="M12 3L21 12L12 21L3 12Z" fill="none"/>'], ["belah ketupat hitam", '<path d="M12 3L21 12L12 21L3 12Z"/>'],
    ["panah ke kanan", '<path d="M3 12H20M13 5L20 12L13 19" fill="none"/>'], ["panah ke kiri", '<path d="M21 12H4M11 5L4 12L11 19" fill="none"/>'],
  ];
  const TWIN = { 0: 1, 1: 0, 2: 3, 3: 2, 4: 5, 5: 4, 6: 7, 7: 6, 8: 9, 9: 8, 10: 11, 11: 10 };
  const sym = (i) => `<svg class="sym" viewBox="0 0 24 24" width="26" height="26" role="img" aria-label="${SY[i][0]}" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${SY[i][1]}</svg>`;
  G.def("tel-simbol", (lv) => {
    const pairs = U.shuffle([0, 2, 4, 6, 8, 10]), set = U.shuffle(pairs.slice(0, 4).flatMap((i) => [i, i + 1]).concat(pairs[4])), code = Object.fromEntries(set.map((s, i) => [s, i + 1]));
    const len = lv + 2, row = Array.from({ length: len }, () => U.pick(set)), num = (r) => r.map((s) => code[s]).join(""), ans = num(row); G.must(new Set(row).size >= Math.min(3, len - 1));
    const wr = [];
    row.forEach((s, i) => { if (code[TWIN[s]]) wr.push([num(row.map((x, k) => (k === i ? TWIN[s] : x))), `Simbol ke-${i + 1} tertukar dengan simbol yang mirip.`]); });
    for (let i = 0; i < len - 1; i++) { const r = row.slice(); [r[i], r[i + 1]] = [r[i + 1], r[i]]; wr.push([num(r), `Angka ke-${i + 1} dan ke-${i + 2} tertukar tempat.`]); }
    for (let t = 0; t < 6; t++) { const i = U.rint(0, len - 1); wr.push([num(row.map((x, k) => (k === i ? U.pick(set) : x))), `Angka ke-${i + 1} salah.`]); }
    return G.finish({ cat: "Sandi Simbol", q: `<div class="legend" role="group" aria-label="Kunci sandi">${set.map((s, i) => `<span>${sym(s)}<b>${i + 1}</b></span>`).join("")}</div>Kode angka mana yang sesuai?<div class="symrow">${row.map(sym).join("")}</div>` }, ans, U.shuffle(wr), `Terjemahkan satu per satu dari kiri: ${row.map((s) => `${sym(s)} = ${code[s]}`).join(", ")}. Hasilnya <b>${ans}</b>.`);
  });

  /* ======================= KODE IDENTIK ======================= */
  const LIKE = { 8: "B", B: "8", 5: "S", S: "5", 2: "Z", Z: "2", 6: "G", G: "6", M: "N", N: "M", V: "W", W: "V", E: "F", F: "E", P: "R", R: "P", U: "V", C: "G", K: "X", X: "K", 3: "8", 7: "T", T: "7", 4: "A", A: "4", 9: "P" };
  const make = (lv) => { const set = lv === 1 ? "23456789" : "23456789ABCEFGKMNPRSTUVWXZ", n = [8, 9, 12][lv - 1], s = Array.from({ length: n }, () => U.pick([...set])); return s; };
  const fmt = (s, lv) => { const k = lv === 2 ? 3 : 4, out = []; for (let i = 0; i < s.length; i += k) out.push(s.slice(i, i + k).join("")); return out.join("-"); };
  function mutate(s, lv) { // tepat satu perubahan: karakter mirip, atau dua karakter tertukar
    const r = s.slice();
    if (U.rnd() < 0.45) { const i = U.rint(0, r.length - 2); G.must(r[i] !== r[i + 1]); [r[i], r[i + 1]] = [r[i + 1], r[i]]; return { r, why: `Karakter ke-${i + 1} dan ke-${i + 2} tertukar.` }; }
    const i = U.rint(0, r.length - 1), old = r[i]; r[i] = lv === 1 ? U.pick([..."23456789"].filter((c) => c !== old)) : LIKE[old] || "K"; G.must(r[i] !== old); return { r, why: `Karakter ke-${i + 1} seharusnya ${old}, bukan ${r[i]}.` };
  }
  const code = (t) => `<code class="kode">${t}</code>`;
  G.def("tel-kode", (lv, ctx) => {
    ctx.type ??= U.rnd() < 0.6 ? "sama" : "hitung";
    if (ctx.type === "sama") {
      const s = make(lv), wr = Array.from({ length: 12 }, () => mutate(s, lv)).map((m) => [code(fmt(m.r, lv)), m.why]);
      return G.finish({ cat: "Kode Identik", q: `Kode mana yang <b>persis sama</b> dengan ini?<div class="target">${code(fmt(s, lv))}</div>` }, code(fmt(s, lv)), wr, "Bandingkan per potongan, bukan per karakter. Berhenti begitu menemukan satu perbedaan, lalu pindah ke pilihan berikutnya.", { note: "Persis sama." });
    }
    ctx.n ??= U.rint(1, 5);
    const flags = U.shuffle([0, 1, 2, 3, 4]).slice(0, ctx.n), rows = [0, 1, 2, 3, 4].map((i) => { const s = make(lv); return flags.includes(i) ? { s, r: s, same: true } : Object.assign({ s, same: false }, mutate(s, lv)); });
    const bad = rows.map((x, i) => (x.same ? "" : `baris ${i + 1} (${x.why.charAt(0).toLowerCase() + x.why.slice(1, -1)})`)).filter(Boolean);
    return G.fixed({ cat: "Kode Identik", q: `Berapa baris yang kedua kodenya <b>persis sama</b>?<div class="tbl"><table class="t kodes"><tbody>${rows.map((x, i) => `<tr><th>${i + 1}</th><td>${code(fmt(x.s, lv))}</td><td>${code(fmt(x.r, lv))}</td></tr>`).join("")}</tbody></table></div>` }, ["1", "2", "3", "4", "5"], ctx.n - 1,
      `${ctx.n} baris sama. ${bad.length ? "Yang berbeda: " + bad.join("; ") + "." : "Tidak ada yang berbeda."}`);
  });

  /* ======================= PENJUMLAHAN BERSEBELAHAN ======================= */
  G.def("tel-jumlah", (lv) => {
    const d = Array.from({ length: lv + 4 }, () => U.rint(1, 9)), sum = d.slice(1).map((x, i) => (x + d[i]) % 10), ans = sum.join(" "), wr = [];
    for (let t = 0; t < 14; t++) { const i = U.rint(0, sum.length - 1); wr.push([sum.map((x, k) => (k === i ? (x + U.pick([1, 9, 2, 8])) % 10 : x)).join(" "), `Jumlah ke-${i + 1} salah: ${d[i]} + ${d[i + 1]} = ${d[i] + d[i + 1]}, tulis ${sum[i]}.`]); }
    return G.finish({ cat: "Penjumlahan Bersebelahan", q: `Jumlahkan setiap dua angka yang bersebelahan, lalu tulis <b>angka terakhirnya</b>.<div class="target digits">${d.map((x) => `<span>${x}</span>`).join("")}</div>` }, ans, wr, `${d.slice(1).map((x, i) => `${d[i]} + ${x} = ${d[i] + x}, tulis ${sum[i]}`).join("; ")}.`);
  });
})();
