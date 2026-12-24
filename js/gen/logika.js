/* Generator Logika. Semua kunci diperiksa dengan mencoba setiap kemungkinan:
   tabel kebenaran untuk jika-maka, semua himpunan untuk silogisme, semua susunan untuk urutan dan tempat duduk. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const TDD = ["Benar", "Salah", "Tidak dapat ditentukan"];
  const list = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  /* 0 = benar di semua kemungkinan, 1 = salah di semua, 2 = tidak pasti */
  const verdict = (models, test) => { G.must(models.length > 0, "tidak ada kemungkinan"); const n = models.filter(test).length; return n === models.length ? 0 : n === 0 ? 1 : 2; };
  G.verdict = verdict;

  /* ======================= PROPOSISI ======================= */
  const PROPS = [["hujan turun", "hujan tidak turun"], ["jalan macet", "jalan tidak macet"], ["anggaran disetujui", "anggaran tidak disetujui"], ["pelanggan puas", "pelanggan tidak puas"],
    ["layanan cepat", "layanan tidak cepat"], ["rapat dimulai", "rapat tidak dimulai"], ["harga naik", "harga tidak naik"], ["target tercapai", "target tidak tercapai"], ["sistem diperbarui", "sistem tidak diperbarui"],
    ["data lengkap", "data tidak lengkap"], ["mesin menyala", "mesin tidak menyala"], ["gudang penuh", "gudang tidak penuh"]];
  // rumus: {v}, {not}, {and:[f,g]}, {or:[f,g]}, {imp:[f,g]}
  const V = (i) => ({ v: i }), N = (f) => ({ not: f }), A = (f, g) => ({ and: [f, g] }), O = (f, g) => ({ or: [f, g] }), I = (f, g) => ({ imp: [f, g] });
  const ev = (f, m) => f.v !== undefined ? m[f.v] : f.not ? !ev(f.not, m) : f.and ? ev(f.and[0], m) && ev(f.and[1], m) : f.or ? ev(f.or[0], m) || ev(f.or[1], m) : !ev(f.imp[0], m) || ev(f.imp[1], m);
  const worlds = (k) => Array.from({ length: 1 << k }, (_, i) => Array.from({ length: k }, (_, j) => !!((i >> j) & 1)));
  const same = (f, g, k) => worlds(k).every((m) => ev(f, m) === ev(g, m));
  const entails = (prem, c, k) => worlds(k).every((m) => !prem.every((p) => ev(p, m)) || ev(c, m));
  function say(f, P) {
    const atom = (g) => (g.v !== undefined ? P[g.v][0] : P[g.not.v][1]);
    if (f.v !== undefined || f.not) return atom(f);
    if (f.and) return `${atom(f.and[0])} dan ${atom(f.and[1])}`;
    if (f.or) return `${atom(f.or[0])} atau ${atom(f.or[1])}`;
    return `jika ${atom(f.imp[0])}, maka ${atom(f.imp[1])}`;
  }
  const line = (f, P) => cap(say(f, P)) + ".";

  /* ======================= JIKA-MAKA, INGKARAN, SILOGISME (pilihan ganda) ======================= */
  const QUANT = [["peserta", "lulus seleksi"], ["karyawan", "hadir tepat waktu"], ["dokumen", "sudah ditandatangani"], ["mahasiswa", "mengikuti ujian"], ["anggota tim", "mengikuti rapat"], ["paket", "sampai hari ini"]];
  G.def("tiu-silogisme", (lv) => {
    const P = U.shuffle(PROPS).slice(0, 4), p = V(0), q = V(1), r = V(2), s = V(3), cat = "Logika Proposisi";
    const type = U.pick({ 1: ["negAnd", "negOr", "concl"], 2: ["negImp", "eqImp", "quant", "concl"], 3: ["syl", "chain", "eqImp3", "quant"] }[lv]);
    if (type === "quant") {
      const [X, Y] = U.pick(QUANT), no = "tidak " + Y;
      if (Y.startsWith("sudah")) return G.retry("bentuk negatifnya janggal");
      return U.rnd() < 0.5
        ? G.finish({ cat, q: `Ingkaran dari <i>“Semua ${X} ${Y}.”</i> adalah …` }, `Ada ${X} yang ${no}.`, [[`Semua ${X} ${no}.`, "Terlalu kuat. Cukup satu yang tidak untuk membantah “semua”."], `Tidak ada ${X} yang ${Y}.`, `Ada ${X} yang ${Y}.`, `Sebagian besar ${X} ${Y}.`], "Untuk membantah “semua”, cukup ada <b>satu</b> yang tidak. Jadi ingkarannya “ada yang tidak”.")
        : G.finish({ cat, q: `Ingkaran dari <i>“Ada ${X} yang ${Y}.”</i> adalah …` }, `Semua ${X} ${no}.`, [[`Ada ${X} yang ${no}.`, "Ini bisa benar bersamaan dengan pernyataan awal, jadi bukan ingkarannya."], `Semua ${X} ${Y}.`, `Tidak semua ${X} ${Y}.`, `Sebagian besar ${X} ${no}.`], "Untuk membantah “ada”, harus <b>tidak ada satu pun</b>. Jadi ingkarannya “semua tidak”.");
    }
    let stem, cands, target, prem, k = 2, exp;
    const two = (a, b, c) => `${[a, b, c].filter(Boolean).map((f, i) => `Premis ${i + 1}: ${line(f, P)}`).join("<br>")}<br><br>Kesimpulan yang sah adalah …`;
    if (type === "negImp") { target = N(I(p, q)); stem = `Ingkaran dari <i>“${line(I(p, q), P)}”</i> adalah …`; cands = [A(p, N(q)), I(N(p), N(q)), A(N(p), q), I(q, p), O(N(p), q), A(p, q)]; exp = "“Jika P maka Q” hanya dilanggar ketika <b>P terjadi tetapi Q tidak</b>. Itulah ingkarannya."; }
    if (type === "eqImp" || type === "eqImp3") { target = I(p, q); stem = `Pernyataan yang <b>sama artinya</b> dengan <i>“${line(I(p, q), P)}”</i> adalah …`; cands = [type === "eqImp" ? I(N(q), N(p)) : O(N(p), q), I(q, p), I(N(p), N(q)), A(p, N(q)), O(p, N(q)), A(N(p), q)]; exp = type === "eqImp" ? "“Jika P maka Q” sama artinya dengan “jika tidak Q, maka tidak P”. Membalik urutan saja, atau mengingkari saja, mengubah artinya." : "“Jika P maka Q” sama artinya dengan “tidak P, atau Q”: satu-satunya yang tidak boleh terjadi adalah P tanpa Q."; }
    if (type === "negAnd") { target = N(A(p, q)); stem = `Ingkaran dari <i>“${line(A(p, q), P)}”</i> adalah …`; cands = [O(N(p), N(q)), A(N(p), N(q)), O(p, q), O(N(p), q), I(p, q), A(p, N(q))]; exp = "Ingkari kedua bagian, lalu ubah “dan” menjadi “<b>atau</b>”. Pernyataan dengan “dan” sudah gugur kalau salah satu bagiannya tidak terjadi."; }
    if (type === "negOr") { target = N(O(p, q)); stem = `Ingkaran dari <i>“${line(O(p, q), P)}”</i> adalah …`; cands = [A(N(p), N(q)), O(N(p), N(q)), A(p, q), A(N(p), q), I(N(p), q), O(N(p), q)]; exp = "Ingkari kedua bagian, lalu ubah “atau” menjadi “<b>dan</b>”. Pernyataan dengan “atau” baru gugur kalau keduanya tidak terjadi."; }
    if (type === "concl") { const back = U.rnd() < 0.5; prem = [I(p, q), back ? N(q) : p]; stem = two(prem[0], prem[1]); cands = back ? [N(p), p, q, A(N(p), q), A(p, N(q))] : [q, N(q), N(p), A(p, N(q)), A(N(p), N(q)), A(N(p), q)]; exp = back ? "P selalu diikuti Q. Karena Q tidak terjadi, P pasti <b>tidak terjadi</b>." : "P selalu diikuti Q. Karena P terjadi, Q pasti <b>terjadi</b>."; }
    if (type === "syl") { k = 3; prem = [I(p, q), I(q, r)]; stem = two(prem[0], prem[1]); cands = [I(p, r), I(r, p), I(N(p), N(r)), A(p, N(r)), I(N(r), q), O(p, N(r))]; exp = "Rangkaiannya: P diikuti Q, dan Q diikuti R. Jadi <b>jika P maka R</b>. Arah sebaliknya belum tentu berlaku."; }
    if (type === "chain") { k = 4; prem = [I(p, q), I(q, r), N(r)]; stem = two(prem[0], prem[1], prem[2]); cands = [A(N(p), N(q)), A(p, N(q)), A(N(p), q), A(p, q), I(N(p), s), I(N(q), p)]; exp = "Mundur dari premis terakhir: R tidak terjadi, jadi Q tidak terjadi, jadi P juga tidak terjadi."; }
    const ok = (c) => (prem ? entails(prem, c, k) : same(c, target, k)), right = cands.filter(ok), wrong = cands.filter((c) => !ok(c));
    if (right.length !== 1) throw new Error("generator silogisme: kunci tidak tunggal (" + type + ")");
    const used = [..."PQRS"].filter((c) => new RegExp(`\\b${c}\\b`).test(exp)).map((c) => `${c} = ${P["PQRS".indexOf(c)][0]}`);
    if (used.length) exp += ` <span class="small">(${used.join(", ")})</span>`;
    return G.finish({ cat, q: stem }, line(right[0], P), wrong.map((f) => line(f, P)), exp.replace(/\bP\b/g, "<i>P</i>").replace(/\bQ\b/g, "<i>Q</i>").replace(/\bR\b/g, "<i>R</i>"));
  });

  /* ======================= SUSUNAN: urutan, jadwal, lantai, meja bundar ======================= */
  const NAMES = ["Ayu", "Bimo", "Citra", "Dewa", "Elok", "Fajar", "Gita", "Hadi", "Intan", "Joko", "Laras", "Nanda"];
  const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"], count = ["", "satu", "dua", "tiga"];
  const people = (n) => U.shuffle(NAMES).slice(0, n).sort();
  const THEMES = {
    antre: { make: (n) => ({ who: people(n), intro: (w) => `${cap({ 4: "empat", 5: "lima" }[n])} orang (${w.join(", ")}) mengantre dalam satu baris. Posisi 1 adalah yang paling depan.` }),
      before: (a, b) => `${a} berada di depan ${b}`, next: (a, b) => `${a} tepat di depan ${b}`, at: (a, k) => `${a} berada di posisi ${k + 1}`, gap: (a, b, g) => `ada tepat ${count[g]} orang di antara ${a} dan ${b}`, adj: (a, b) => `${a} dan ${b} bersebelahan`, ask: (k) => `Siapa yang berada di posisi ${k + 1}?` },
    jadwal: { make: () => ({ who: U.shuffle(["Anggaran", "Desain", "Keamanan", "Logistik", "Pemasaran", "Rekrutmen", "Teknologi"]).slice(0, 5).sort(), intro: (w) => `Lima rapat (${w.join(", ")}) dijadwalkan dari Senin sampai Jumat, satu rapat per hari.` }),
      before: (a, b) => `rapat ${a} diadakan sebelum rapat ${b}`, next: (a, b) => `rapat ${a} diadakan tepat sehari sebelum rapat ${b}`, at: (a, k) => `rapat ${a} diadakan pada hari ${DAYS[k]}`, gap: (a, b, g) => `ada tepat ${count[g]} hari di antara rapat ${a} dan rapat ${b}`, adj: (a, b) => `rapat ${a} dan rapat ${b} diadakan pada hari yang berurutan`, ask: (k) => `Rapat apa yang diadakan pada hari ${DAYS[k]}?` },
    lantai: { make: (n) => ({ who: people(n), intro: (w) => `${cap({ 4: "empat", 5: "lima" }[n])} orang (${w.join(", ")}) tinggal di gedung ${n} lantai, satu orang di setiap lantai. Lantai 1 adalah yang paling bawah.` }),
      before: (a, b) => `${a} tinggal di bawah ${b}`, next: (a, b) => `${a} tinggal tepat satu lantai di bawah ${b}`, at: (a, k) => `${a} tinggal di lantai ${k + 1}`, gap: (a, b, g) => `ada tepat ${count[g]} lantai di antara lantai ${a} dan lantai ${b}`, adj: (a, b) => `lantai ${a} dan lantai ${b} bersebelahan`, ask: (k) => `Siapa yang tinggal di lantai ${k + 1}?` },
  };
  // aturan: { test(m), text, neg }; m[i] = posisi orang ke-i
  function lineRules(T, w) {
    const out = [], n = w.length, no = { at: (t) => t.replace(/ (berada|diadakan|tinggal) /, " tidak $1 "), adj: (t) => t.replace(/ (bersebelahan|diadakan)/, " tidak $1") };
    for (let a = 0; a < n; a++) {
      for (let k = 0; k < n; k++) { const t = T.at(w[a], k); out.push({ kind: "at", a, k, text: t, test: (m) => m[a] === k }, { kind: "nat", a, k, text: no.at(t), test: (m) => m[a] !== k }); }
      for (let b = 0; b < n; b++) if (a !== b) {
        out.push({ kind: "before", a, b, text: T.before(w[a], w[b]), test: (m) => m[a] < m[b] }, { kind: "next", a, b, text: T.next(w[a], w[b]), test: (m) => m[b] === m[a] + 1 });
        if (a < b) { const t = T.adj(w[a], w[b]); out.push({ kind: "adj", a, b, text: t, test: (m) => Math.abs(m[a] - m[b]) === 1 }, { kind: "nadj", a, b, text: no.adj(t), test: (m) => Math.abs(m[a] - m[b]) !== 1 });
          for (const g of n > 4 ? [1, 2] : [1]) out.push({ kind: "gap", a, b, text: T.gap(w[a], w[b], g), test: (m) => Math.abs(m[a] - m[b]) === g + 1 }); }
      }
    }
    return out;
  }
  function roundRules(w) { // kursi 0..5 searah jarum jam, semua menghadap ke tengah: kursi +1 ada di sebelah kiri
    const out = [], d = (m, a, b) => (m[b] - m[a] + 6) % 6;
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) if (a !== b) {
      out.push({ kind: "left", a, b, text: `${w[b]} duduk tepat di sebelah kiri ${w[a]}`, test: (m) => d(m, a, b) === 1 }, { kind: "right", a, b, text: `${w[b]} duduk tepat di sebelah kanan ${w[a]}`, test: (m) => d(m, a, b) === 5 });
      if (a < b) out.push({ kind: "opp", a, b, text: `${w[a]} duduk berhadapan dengan ${w[b]}`, test: (m) => d(m, a, b) === 3 }, { kind: "adj", a, b, text: `${w[a]} duduk bersebelahan dengan ${w[b]}`, test: (m) => [1, 5].includes(d(m, a, b)) }, { kind: "nadj", a, b, text: `${w[a]} tidak duduk bersebelahan dengan ${w[b]}`, test: (m) => ![1, 5].includes(d(m, a, b)) });
    }
    return out;
  }
  const ROUND = G.permute([1, 2, 3, 4, 5]).map((p) => [0, ...p]), LINE = { 4: G.permute([0, 1, 2, 3]), 5: G.permute([0, 1, 2, 3, 4]) };

  /* Buat teka-teki: pilih satu susunan rahasia, tambahkan aturan yang benar sampai tersisa [min, max] kemungkinan */
  function puzzle(lv, { min, max, round }) {
    let who, intro, all, rules;
    if (round) { who = people(6); intro = `Enam orang (${who.join(", ")}) duduk mengelilingi meja bundar dengan jarak yang sama. Semuanya menghadap ke tengah.`; all = ROUND; rules = roundRules(who); }
    else { const T = THEMES[U.pick(lv === 1 ? ["antre", "lantai"] : ["antre", "jadwal", "lantai"])], x = T.make(lv === 1 ? 4 : 5); who = x.who; intro = x.intro(who); all = LINE[who.length]; rules = lineRules(T, who); rules.theme = T; }
    const secret = U.pick(all), truths = U.shuffle(rules.filter((r) => r.test(secret)));
    const prefer = (r) => (r.kind === "at" ? (lv === 1 ? 0.5 : 0.92) : r.kind === "nat" || r.kind === "nadj" ? 0.6 : 0.3); // sedikit aturan "posisi pasti"
    truths.sort((a, b) => prefer(a) + U.rnd() * 0.5 - prefer(b) - U.rnd() * 0.5);
    let models = all, used = [];
    for (const r of truths) {
      if (models.length <= max) break;
      const m = models.filter(r.test); if (m.length === models.length || m.length < min) continue;
      models = m; used.push(r); if (used.length > 5) break;
    }
    G.must(models.length <= max && models.length >= min);
    // buang aturan yang ternyata tidak diperlukan
    for (const r of used.slice()) { const rest = used.filter((x) => x !== r); if (all.filter((m) => rest.every((x) => x.test(m))).length === models.length) used = rest; }
    G.must(used.length >= 2 && used.length <= 5);
    const same = (a, b) => all.every((m) => a.test(m) === b.test(m));
    return { who, intro, all, rules, models, used, round, isGiven: (r) => used.some((u) => same(u, r)) };
  }
  // terlalu mudah kalau satu aturan saja sudah cukup untuk menilainya
  const direct = (z, r, want) => z.used.some((u) => z.all.every((m) => !u.test(m) || r.test(m) === want));
  const show = (z, extra = "") => `${z.intro}${list(U.shuffle(z.used).map((r) => cap(r.text) + "."))}${extra}`;
  const seat = (z, m) => { const o = []; m.forEach((p, i) => (o[p] = z.who[i])); return o; };
  function solution(z) {
    const s = z.models.slice(0, 5).map((m) => seat(z, m).join(", ")), where = z.round ? "searah jarum jam" : z.rules.theme === THEMES.jadwal ? "Senin sampai Jumat" : z.rules.theme === THEMES.lantai ? "dari lantai 1" : "dari posisi 1";
    const left = (r) => z.all.filter(r.test).length, first = z.used.slice().sort((a, b) => left(a) - left(b))[0]; // aturan yang paling banyak mencoret susunan
    return `Mulai dari aturan yang paling membatasi: “${cap(first.text)}.” Masukkan aturan lain satu per satu, lalu coret yang melanggar. ${z.models.length === 1 ? "Yang tersisa hanya satu susunan" : `Tersisa ${z.models.length} susunan`} (${where}):<ul>${s.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  }
  G.puzzleDebug = null;

  G.def("tiu-analitis", (lv) => {
    const round = lv > 1 && U.rnd() < 0.35, type = lv === 1 ? U.pick(["who", "must"]) : lv === 2 ? U.pick(["who", "must"]) : U.pick(["must", "can"]);
    const z = puzzle(lv, { round, ...(type === "who" ? { min: 1, max: lv === 1 ? 1 : 2 } : type === "must" ? { min: lv === 1 ? 1 : 2, max: lv === 1 ? 2 : 5 } : { min: 2, max: 5 }) });
    G.puzzleDebug = z;
    const cat = round ? "Tempat Duduk" : "Urutan";
    if (type === "who") {
      const n = z.who.length; let q, spots = [];
      if (round) { for (let a = 0; a < 6; a++) for (const [d, t] of [[3, "berhadapan dengan"], [1, "tepat di sebelah kiri"], [5, "tepat di sebelah kanan"]]) { const s = new Set(z.models.map((m) => m.findIndex((p) => p === (m[a] + d) % 6))); if (s.size === 1) spots.push([[...s][0], `Siapa yang duduk ${t} ${z.who[a]}?`, a, d]); }
        spots = spots.filter(([i, , a, d]) => !z.used.some((u) => (u.a === a && u.b === i) || (u.a === i && u.b === a)) && d); }
      else for (let k = 0; k < n; k++) { const s = new Set(z.models.map((m) => m.indexOf(k))); if (s.size === 1 && !z.used.some((u) => u.kind === "at" && u.k === k)) spots.push([[...s][0], z.rules.theme.ask(k)]); }
      G.must(spots.length); q = U.pick(spots); const others = z.who.filter((_, i) => i !== q[0] && i !== q[2]);
      return G.finish({ cat, q: show(z, q[1]) }, z.who[q[0]], U.shuffle(others), solution(z), { n: Math.min(5, others.length + 1) });
    }
    const status = z.rules.filter((r) => !z.isGiven(r) && r.kind !== "nat" && r.kind !== "nadj").map((r) => [r, verdict(z.models, r.test)]), of = (v) => U.shuffle(status.filter((x) => x[1] === v).map((x) => x[0]));
    const T = of(0).filter((r) => !direct(z, r, true)), F = of(1), M = of(2);
    const why = { 0: "Berlaku di semua susunan yang mungkin.", 1: "Tidak berlaku di satu pun susunan.", 2: "Hanya berlaku di sebagian susunan." };
    const pack = (right, wrong, ask, rv) => G.finish({ cat, q: show(z, ask) }, cap(right.text) + ".", wrong.map(([r, v]) => [cap(r.text) + ".", why[v]]), solution(z), { note: why[rv] });
    if (type === "must") { G.must(T.length); const wrong = [...M.slice(0, 3).map((r) => [r, 2]), ...F.slice(0, 4).map((r) => [r, 1])]; G.must(wrong.length >= 4); return pack(T[0], wrong, "Pernyataan mana yang <b>pasti benar</b>?", 0); }
    G.must(M.length && F.length >= 4); return pack(M[0], F.slice(0, 4).map((r) => [r, 1]), "Pernyataan mana yang <b>mungkin benar</b>?", 2);
  });

  /* ======================= BENAR / SALAH / TIDAK DAPAT DITENTUKAN ======================= */
  const NOUNS = [["pelukis", "perantau", "pemain catur"], ["guru", "pesepeda", "pencinta kopi"], ["petani", "penyanyi", "perenang"], ["perawat", "pendaki gunung", "kolektor buku"], ["pedagang", "pemain gitar", "pelari"], ["penulis", "penerjemah", "penggemar film"]];
  // satu kemungkinan = jenis orang mana saja yang ada. Jenis = gabungan keanggotaan dalam 3 kelompok.
  const SETS = Array.from({ length: 256 }, (_, s) => Array.from({ length: 8 }, (_, t) => t).filter((t) => (s >> t) & 1)).filter((w) => [0, 1, 2].every((i) => w.some((t) => (t >> i) & 1)));
  const inn = (t, i) => !!((t >> i) & 1);
  const cats = (w) => { const out = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) {
    out.push({ kind: "all", a, b, text: `semua ${w[a]} adalah ${w[b]}`, test: (m) => m.every((t) => !inn(t, a) || inn(t, b)) });
    if (a < b) out.push({ kind: "none", a, b, text: `tidak ada ${w[a]} yang juga ${w[b]}`, test: (m) => !m.some((t) => inn(t, a) && inn(t, b)) });
    out.push({ kind: "some", a, b, text: `sebagian ${w[a]} adalah ${w[b]}`, test: (m) => m.some((t) => inn(t, a) && inn(t, b)) }, { kind: "somenot", a, b, text: `sebagian ${w[a]} bukan ${w[b]}`, test: (m) => m.some((t) => inn(t, a) && !inn(t, b)) });
  } return out; };
  const want = () => U.pick([0, 1, 2]);
  const tdd = (body, st, key, exp, cat) => G.fixed({ cat, q: `${body}<p class="stmt"><b>Pernyataan:</b> ${cap(st)}.</p>` }, TDD, key, exp,
    ["Berlaku di semua kemungkinan yang sesuai dengan informasi.", "Tidak berlaku di satu pun kemungkinan.", "Berlaku di sebagian kemungkinan, tidak di yang lain."]);
  const RES = ["Pernyataan itu berlaku di <b>semua</b> kemungkinan, jadi <b>Benar</b>.", "Pernyataan itu tidak berlaku di <b>satu pun</b> kemungkinan, jadi <b>Salah</b>.", "Pernyataan itu berlaku di sebagian kemungkinan dan tidak di yang lain, jadi <b>tidak dapat ditentukan</b>."];

  G.def("log-tdd", (lv, ctx) => {
    const type = U.pick({ 1: ["urut", "jika", "himpunan"], 2: ["urut", "jika", "himpunan"], 3: ["urut", "jika", "bundar"] }[lv]), key = (ctx.key ??= want());
    if (type === "urut" || type === "bundar") {
      const z = puzzle(lv, { round: type === "bundar", min: key === 2 ? 2 : 1, max: lv === 1 ? 3 : 5 });
      const c = U.shuffle(z.rules.filter((r) => !z.isGiven(r) && verdict(z.models, r.test) === key && !["nat", "nadj"].includes(r.kind)));
      const good = c.filter((r) => key === 2 || !direct(z, r, key === 0)); G.must(good.length);
      return tdd(show(z), good[0].text, key, `${solution(z)} ${RES[key]}`, type === "bundar" ? "Benar atau Salah: Tempat Duduk" : "Benar atau Salah: Urutan");
    }
    if (type === "himpunan") {
      const w = U.shuffle(U.pick(NOUNS)), all = cats(w), prem = U.shuffle(all).slice(0, 2), [x, y] = prem;
      G.must(new Set([x.a, x.b, y.a, y.b]).size === 3 && (x.kind === "all" || y.kind === "all" || x.kind === "none" || y.kind === "none"));
      if (lv === 1) G.must(x.kind === "all" && (y.kind === "all" || y.kind === "none"));
      const M = SETS.filter((m) => prem.every((r) => r.test(m))); G.must(M.length);
      const shared = [x.a, x.b].find((i) => i === y.a || i === y.b), ends = [0, 1, 2].filter((i) => i !== shared);
      const st = U.shuffle(all.filter((r) => ends.includes(r.a) && ends.includes(r.b) && verdict(M, r.test) === key)); G.must(st.length);
      const link = { 0: "Ikuti hubungan lewat kelompok yang disebut di kedua kalimat.", 1: "Ikuti hubungan lewat kelompok yang disebut di kedua kalimat.", 2: "Gambarkan lingkaran untuk setiap kelompok. Ada gambar yang membuat pernyataan itu benar, dan ada yang membuatnya salah, padahal keduanya sesuai dengan informasi." }[key];
      return tdd(list(prem.map((r) => cap(r.text) + ".")) + '<p class="small">“Sebagian” berarti paling sedikit satu orang.</p>', st[0].text, key, `${link} ${RES[key]}`, "Benar atau Salah: Himpunan");
    }
    const n = lv === 1 ? 2 : lv === 2 ? 3 : 4, P = U.shuffle(PROPS).slice(0, n), lit = (i) => (U.rnd() < 0.3 ? N(V(i)) : V(i)), prem = [];
    for (let i = 0; i < n - 1; i++) prem.push(I(lit(i), lit(i + 1)));
    const fact = U.pick([V(0), V(n - 1), N(V(0)), N(V(n - 1))]); prem.push(fact);
    const M = worlds(n).filter((m) => prem.every((f) => ev(f, m))); G.must(M.length);
    const fi = fact.v !== undefined ? fact.v : fact.not.v, st = U.shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => i !== fi).flatMap((i) => [V(i), N(V(i))]).filter((f) => verdict(M, (m) => ev(f, m)) === key)); G.must(st.length);
    // utamakan pernyataan yang paling jauh dari fakta, supaya perlu beberapa langkah
    st.sort((a, b) => Math.abs((b.v ?? b.not.v) - fi) - Math.abs((a.v ?? a.not.v) - fi));
    const why = key === 2 ? "Faktanya tidak memicu rangkaian jika-maka ke arah pernyataan itu. “Jika P maka Q” tidak mengatakan apa pun ketika P tidak terjadi, dan Q bisa terjadi tanpa P." : "Mulai dari fakta terakhir, lalu ikuti rangkaian jika-maka satu per satu. Ingat, “jika P maka Q” juga berarti “jika tidak Q, maka tidak P”.";
    return tdd(list(prem.map((f) => line(f, P))), say(st[0], P), key, `${why} ${RES[key]}`, "Benar atau Salah: Jika-Maka");
  });
})();
