/* Generator Memori. Satu bahan hafalan (set) dipakai oleh beberapa soal. Bahan ditentukan oleh benih tanpa angka terakhir. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen;
  const NAMES = ["Ayu", "Bimo", "Citra", "Dewa", "Elok", "Fajar", "Gita", "Hadi", "Intan", "Joko", "Laras", "Nanda", "Putra", "Rani", "Sari", "Tono"];
  const CITY = ["Medan", "Padang", "Bogor", "Solo", "Malang", "Kupang", "Ambon", "Manado", "Pontianak", "Jambi", "Mataram", "Palu"];
  const ITEM = ["payung", "kamera", "gitar", "helm", "botol", "senter", "peta", "sepatu", "topi", "kunci", "jaket", "bola", "sisir", "ember", "lilin", "kipas", "tali", "gelas", "bantal", "koper", "jam", "buku", "gunting", "termos", "kompas"];
  const build = (seed, lv, fn) => U.withSeed(Math.floor(seed / 10) * 31 + lv, fn), idx = (seed) => seed % 10;

  G.def("mem-tabel", (lv, ctx, seed) => {
    const s = build(seed, lv, () => {
      const n = [4, 6, 8][lv - 1], who = U.shuffle(NAMES).slice(0, n), city = U.shuffle(CITY).slice(0, n), item = U.shuffle(ITEM).slice(0, n), rooms = new Set(); while (rooms.size < n) rooms.add(100 * U.rint(1, 4) + U.rint(1, 29));
      const room = [...rooms].map(String), ask = [];
      who.forEach((w, i) => ask.push([`Dari kota mana ${w} berasal?`, city, i], [`Barang apa yang dibawa ${w}?`, item, i], [`Di ruang berapa ${w} bekerja?`, room, i], [`Siapa yang berasal dari ${city[i]}?`, who, i], [`Siapa yang membawa ${item[i]}?`, who, i], [`Siapa yang bekerja di ruang ${room[i]}?`, who, i]));
      // paling banyak dua soal per orang, dan tidak menanyakan hubungan yang sama dari dua arah
      const per = {}, pair = new Set(); return { n, who, city, item, room, ask: U.shuffle(ask.map((a, k) => [...a, `${(k % 6) % 3}.${a[2]}`])).filter((a) => { if (pair.has(a[3]) || per[a[2]] >= 2) return false; pair.add(a[3]); per[a[2]] = (per[a[2]] || 0) + 1; return true; }) };
    });
    const a = s.ask[idx(seed) % s.ask.length], own = (i) => `${s.who[i]}: ${s.city[i]}, ${s.item[i]}, ruang ${s.room[i]}.`;
    return Object.assign(G.finish({ cat: "Mengingat Data Orang", q: a[0] }, a[1][a[2]], U.shuffle(a[1].map((v, i) => [v, own(i)]).filter((_, i) => i !== a[2])), `Datanya: <b>${own(a[2])}</b> Coba bayangkan ketiganya dalam satu adegan supaya saling mengingatkan.`, { n: Math.min(5, s.n) }),
      { set: `mt${lv}.${Math.floor(seed / 10)}`, studySec: [40, 60, 80][lv - 1], study: `<table class="t memo"><thead><tr><th>Nama</th><th>Asal</th><th>Membawa</th><th>Ruang</th></tr></thead><tbody>${s.who.map((w, i) => `<tr><th>${w}</th><td>${s.city[i]}</td><td>${s.item[i]}</td><td>${s.room[i]}</td></tr>`).join("")}</tbody></table>` });
  });

  G.def("mem-daftar", (lv, ctx, seed) => {
    const s = build(seed, lv, () => {
      const n = [8, 10, 12][lv - 1], all = U.shuffle(ITEM), inn = all.slice(0, n), out = all.slice(n), kinds = U.shuffle(["ada", "tidak", "sesudah", "ke", "sebelum"]), pos = U.shuffle(inn.map((_, i) => i).slice(1, -1));
      return { inn, out, kinds, pos, o2: U.shuffle(out) };
    });
    const i = idx(seed) % 5, k = s.kinds[i], p = s.pos[i], near = (x) => U.shuffle(s.inn.filter((v) => v !== x)).map((v) => [v, `Ada di urutan ${s.inn.indexOf(v) + 1}.`]), order = `Urutannya: ${s.inn.map((v, j) => `${j + 1}. ${v}`).join(", ")}.`; let r;
    if (k === "ada") r = [["Barang mana yang <b>ada</b> dalam daftar?"], s.inn[p], s.o2.map((v) => [v, "Tidak ada dalam daftar."])];
    if (k === "tidak") r = [["Barang mana yang <b>tidak ada</b> dalam daftar?"], s.o2[0], near("")];
    if (k === "sesudah") r = [[`Barang apa yang berada tepat <b>sesudah</b> ${s.inn[p]}?`], s.inn[p + 1], near(s.inn[p + 1]).filter((v) => v[0] !== s.inn[p])];
    if (k === "sebelum") r = [[`Barang apa yang berada tepat <b>sebelum</b> ${s.inn[p]}?`], s.inn[p - 1], near(s.inn[p - 1]).filter((v) => v[0] !== s.inn[p])];
    if (k === "ke") r = [[`Barang apa yang berada di urutan <b>${p + 1}</b>?`], s.inn[p], near(s.inn[p])];
    return Object.assign(G.finish({ cat: "Mengingat Daftar Barang", q: r[0][0] }, r[1], r[2], `${order} Jawabannya <b>${r[1]}</b>.`), { set: `md${lv}.${Math.floor(seed / 10)}`, studySec: [30, 45, 60][lv - 1], study: `<ol class="memo-list">${s.inn.map((v) => `<li>${v}</li>`).join("")}</ol>` });
  });
})();
