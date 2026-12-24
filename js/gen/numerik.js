/* Generator Numerik: deret, berhitung, soal cerita, tabel dan diagram, matriks angka.
   Kunci selalu dihitung langsung dari angka yang sama dengan yang ditampilkan. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen, N = U.num;
  const signed = (c) => (c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const int = (x) => { G.must(Number.isInteger(Math.round(x * 1e6) / 1e6), "bukan bilangan bulat"); return Math.round(x); };

  /* ======================= DERET ======================= */
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
  const deret = [
    [[1], function arit() {
      const a = U.rint(2, 30), d = U.pick([3, 4, 6, 7, 8, 9, -3, -4]), t = [0, 1, 2, 3, 4, 5].map((i) => a + (d < 0 ? 40 : 0) + i * d);
      return { show: t.slice(0, 5), ans: t[5], wr: [t[5] + d, t[5] + 1, t[5] - 1, t[5] + 2, t[5] - 2], exp: `Selisihnya tetap: ${d > 0 ? "bertambah " + d : "berkurang " + -d}. Jadi ${t[4]}${signed(d)} = <b>${t[5]}</b>.` };
    }],
    [[1, 2], function quad(lv) {
      const a = U.rint(1, 9), d = U.rint(1, 4), dd = lv === 1 ? U.rint(1, 2) : U.rint(2, 5), t = [a];
      for (let i = 0; i < 6; i++) t.push(t[i] + d + i * dd);
      const ans = t[6], last = t[5] - t[4];
      return { show: t.slice(0, 6), ans, wr: [[t[5] + last, "Memakai selisih terakhir lagi, padahal selisihnya terus bertambah."], ans + dd, ans - 1, ans + 1, ans + 2 * dd],
        exp: `Selisih antarsuku: ${t.slice(1, 6).map((x, i) => x - t[i]).join(", ")}. Selisih itu bertambah ${dd}, jadi selisih berikutnya ${last + dd}. ${t[5]} + ${last + dd} = <b>${ans}</b>.` };
    }],
    [[1, 2], function geo(lv) {
      const r = U.pick([2, 3]), c = lv === 1 ? 0 : U.pick([-1, 1, 2, -2, 3]), a = U.rint(1, 5), t = [a];
      for (let i = 0; i < 5; i++) t.push(t[i] * r + c);
      G.must(t[5] < 1500 && t[1] > t[0]);
      const ans = t[5], op = `× ${r}${signed(c)}`;
      return { show: t.slice(0, 5), ans, wr: [[t[4] * r, c ? `Baru dikali ${r}, belum${c > 0 ? " ditambah " + c : " dikurangi " + -c}.` : ""], [t[4] + (t[4] - t[3]), "Memakai selisih terakhir, padahal polanya perkalian."], ans + r, ans - r, ans + 1, ans - 1],
        exp: `Pola: setiap suku = suku sebelumnya ${op}. Jadi ${t[4]} ${op} = <b>${ans}</b>.` };
    }],
    [[2], function rec() {
      const a = U.rint(1, 4), b = U.rint(5, 8), c = U.pick([0, 1, 2, -1]), t = [a, b];
      while (t.length < 7) t.push(t[t.length - 1] + t[t.length - 2] + c);
      const ans = t[6];
      return { show: t.slice(0, 6), ans, wr: [[t[5] + (t[5] - t[4]), "Memakai selisih terakhir."], [t[5] + t[4], c ? `Kurang langkah${signed(c)}.` : ""], ans + 1, ans - 1, 2 * t[5], ans + 2],
        exp: `Setiap suku adalah jumlah dua suku sebelumnya${signed(c)}. Jadi ${t[4]} + ${t[5]}${signed(c)} = <b>${ans}</b>.` };
    }],
    [[2, 3], function powers(lv) {
      const cube = lv === 3 && U.rnd() < 0.5, m = U.rint(1, 4), k = U.pick(lv === 3 ? [1, -1, 2, 3] : [0, 1, -1]);
      const f = (n) => (cube ? n ** 3 : n * n) + k, t = [0, 1, 2, 3, 4, 5].map((i) => f(m + i)), ans = t[5];
      return { show: t.slice(0, 5), ans, wr: [[f(m + 6), "Melompati satu suku."], [t[4] + (t[4] - t[3]), "Memakai selisih terakhir."], ans + 1, ans - 1, ans + 2, ans - 2],
        exp: `Suku-sukunya adalah ${cube ? "pangkat tiga" : "kuadrat"} dari ${m}, ${m + 1}, ${m + 2}, dan seterusnya${k ? (k > 0 ? ", ditambah " + k : ", dikurangi " + -k) : ""}. Berikutnya ${m + 5}${cube ? "³" : "²"}${signed(k)} = <b>${ans}</b>.` };
    }],
    [[2, 3], function selang(lv) { // dua operasi bergantian
      const a = U.rint(1, 6), p = U.rint(2, 7), m = U.pick(lv === 3 ? [2, 3] : [2]), t = [a];
      for (let i = 0; i < 6; i++) t.push(i % 2 ? t[i] * m : t[i] + p);
      const ans = t[6]; G.must(ans < 900); // suku ke-7 didapat dengan perkalian
      return { show: t.slice(0, 6), ans, wr: [[t[5] + p, `Seharusnya giliran dikali ${m}, bukan ditambah ${p}.`], ans + p, ans - m, ans + m, [t[5] + (t[5] - t[4]), "Memakai selisih terakhir."], ans + 1],
        exp: `Dua operasi bergantian: + ${p}, lalu × ${m}. Setelah ${t[4]} + ${p} = ${t[5]}, giliran × ${m}: ${t[5]} × ${m} = <b>${ans}</b>.` };
    }],
    [[3], function interleave() {
      const a = U.rint(1, 9), da = U.rint(2, 6), b = U.rint(10, 24), rb = U.pick([2, 3]);
      const A = [0, 1, 2, 3].map((i) => a + i * da), B = [0, 1, 2, 3].map((i) => b * rb ** i), ans = B[3];
      return { show: [A[0], B[0], A[1], B[1], A[2], B[2], A[3]], ans, wr: [[A[3] + da, "Meneruskan deret yang salah (posisi ganjil)."], [B[2] + (B[2] - B[1]), "Deret genap berupa perkalian, bukan penjumlahan."], ans + rb, ans - b, A[3] + B[2], ans + 10],
        exp: `Ada dua deret yang berselang-seling. Posisi ganjil: ${A.join(", ")} (+ ${da}). Posisi genap: ${B.slice(0, 3).join(", ")} (× ${rb}). Suku ke-8 milik deret genap: ${B[2]} × ${rb} = <b>${ans}</b>.` };
    }],
    [[3], function primes() {
      const s = U.rint(0, 3), sq = U.rnd() < 0.5, k = sq ? 0 : U.pick([1, 2, 3]), f = (p) => (sq ? p * p : p + k);
      const p7 = PRIMES[s + 6], t = PRIMES.slice(s, s + 7).map(f), ans = t[6];
      return { show: t.slice(0, 6), ans, wr: [[t[5] + (t[5] - t[4]), "Memakai selisih terakhir."], f(p7 + 2), f(p7 - 1), ans + 2, ans - 2, f(p7 + 1)],
        exp: `Dasarnya bilangan prima: ${PRIMES.slice(s, s + 6).join(", ")}, lalu ${p7}. Setiap bilangan ${sq ? "dikuadratkan" : "ditambah " + k}: ${sq ? p7 + "²" : p7 + " + " + k} = <b>${ans}</b>.` };
    }],
    [[1, 2], function letters(lv) {
      const start = U.rint(1, 6), step = U.rint(2, 4), t = [start];
      for (let i = 0; i < 5; i++) t.push(t[i] + (lv === 2 ? i + 1 : step));
      G.must(t[5] <= 24);
      const L = (n) => String.fromCharCode(64 + n), ans = L(t[5]);
      return { show: t.slice(0, 5).map(L), ans, wr: [L(t[5] + 1), L(t[5] - 1), L(t[5] + 2), L(t[5] - 2)],
        exp: `Ubah huruf menjadi angka (A = 1): ${t.slice(0, 5).join(", ")}. ${lv === 2 ? "Lompatannya bertambah: 1, 2, 3, 4, jadi berikutnya 5" : "Lompatannya tetap " + step}. ${t[4]} + ${t[5] - t[4]} = ${t[5]}, yaitu <b>${ans}</b>.` };
    }],
  ];
  G.def("tiu-deret", (lv, ctx) => {
    const f = G.family(deret, lv, ctx); G.must(new Set(f.show).size === f.show.length);
    return G.finish({ cat: "Deret", q: f.show.join(", ") + ", …" }, f.ans, f.wr.filter((x) => { const v = Array.isArray(x) ? x[0] : x; return typeof v === "string" || v > 0; }), f.exp);
  });

  /* ======================= BERHITUNG ======================= */
  const lab = (x) => (Math.abs(x) < 1e-9 ? "tetap" : (x > 0 ? "naik " : "turun ") + N(Math.abs(x)) + "%");
  const hitung = [
    [[1], function eighths() {
      const [pa, na] = U.pick([[12.5, 1], [37.5, 3], [62.5, 5], [87.5, 7], [25, 2], [75, 6]]), X = 8 * U.rint(2, 15), ans = (na * X) / 8;
      return { q: `${N(pa)}% dari ${X} adalah …`, ans, wr: [ans + 2, ans - 1, ans + na, [X / 8, na === 1 ? "" : "Baru seperdelapannya."], X - ans, ans + 5, ans + 8], exp: `${N(pa)}% = ${na}/8. Hitung ${X} ÷ 8 = ${X / 8}, lalu × ${na} = <b>${ans}</b>.` };
    }],
    [[1], function order() {
      const a = U.rint(3, 12), b = U.rint(3, 9), c = U.rint(2, 9), d = U.rint(2, 5), ans = a + b * c - d;
      return { q: `${a} + ${b} × ${c} − ${d} = …`, ans, wr: [[(a + b) * c - d, "Menjumlah dulu. Perkalian harus dikerjakan lebih dulu."], [a + b * (c - d), "Mengurangi dulu sebelum mengali."], ans + 2 * d, ans + 10, ans - 1, ans + 1], exp: `Kerjakan perkalian dulu: ${b} × ${c} = ${b * c}. Lalu ${a} + ${b * c} − ${d} = <b>${ans}</b>.` };
    }],
    [[2], function chain2() {
      const a = U.pick([10, 20, 25, 50]), b = U.pick([10, 20, 25, 50]), p = ((1 + a / 100) * (1 - b / 100) - 1) * 100;
      return { q: `Harga sebuah barang naik ${a}%, lalu turun ${b}% dari harga baru. Dibandingkan dengan harga awal, harga akhirnya …`, ans: lab(p), wr: [[lab(a - b), "Menjumlahkan persentase. Persentase berurutan harus dikalikan."], lab(p + 5), lab(-p), lab(p - 5), lab(p + 10), lab(p - 10)],
        exp: `Perubahan berurutan dikalikan: ${N(1 + a / 100)} × ${N(1 - b / 100)} = ${String(Math.round((1 + p / 100) * 1e4) / 1e4).replace(".", ",")}, artinya <b>${lab(p)}</b>.` };
    }],
    [[2], function mix8() {
      const P = [[12.5, 1], [37.5, 3], [62.5, 5], [87.5, 7]], [pa, na] = U.pick(P), [pb, nb] = U.pick(P), X = 8 * U.rint(2, 12), Y = 8 * U.rint(2, 12), ans = (na * X) / 8 + (nb * Y) / 8;
      return { q: `Nilai ${N(pa)}% × ${X} + ${String(pb / 100).replace(".", ",")} × ${Y} adalah …`, ans, wr: [ans + 8, ans - 8, ans + nb, ans + 4, ans - 4], exp: `${N(pa)}% = ${na}/8 dan ${String(pb / 100).replace(".", ",")} = ${nb}/8. ${na}/8 × ${X} = ${(na * X) / 8}, dan ${nb}/8 × ${Y} = ${(nb * Y) / 8}. Jumlahnya <b>${ans}</b>.` };
    }],
    [[2, 3], function ratio() {
      const p = U.rint(1, 5), q = U.rint(2, 6), r = U.rint(1, 5), s = U.rint(2, 7), A = p * r, B = q * r, C = q * s, g = gcd(A + C, B), n1 = (A + C) / g, n2 = B / g;
      G.must(q !== r && gcd(p, q) === 1 && gcd(r, s) === 1);
      return { q: `Jika a : b = ${p} : ${q} dan b : c = ${r} : ${s}, maka (a + c) : b = …`, ans: `${n1} : ${n2}`, wr: [[`${p + s} : ${q}`, "Nilai b belum disamakan."], `${n1 + 1} : ${n2}`, [`${n2} : ${n1}`, "Urutannya terbalik."], `${p + r} : ${q + r}`, `${n1} : ${n2 + 1}`],
        exp: `Samakan b: a : b = ${A} : ${B} dan b : c = ${B} : ${C}, jadi a : b : c = ${A} : ${B} : ${C}. (a + c) : b = ${A + C} : ${B} = <b>${n1} : ${n2}</b>.` };
    }],
    [[3], function unit() {
      const cyc = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6] }, a = +U.pick(Object.keys(cyc)), b = +U.pick(Object.keys(cyc)), n = U.rint(201, 299), m = U.rint(11, 99);
      const ua = cyc[a][(n - 1) % 4], ub = cyc[b][(m - 1) % 4], ans = (ua + ub) % 10, say = (x) => `sisa bagi 4 adalah ${x % 4}, jadi ${x % 4 ? "urutan ke-" + (x % 4) : "urutan terakhir"}`;
      return { q: `Angka terakhir dari ${a}<sup>${n}</sup> + ${b}<sup>${m}</sup> adalah …`, ans, wr: U.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
        exp: `Angka terakhir berulang setiap 4 pangkat. ${a}: ${cyc[a].join(", ")}; pangkat ${n}, ${say(n)}: ${ua}. ${b}: ${cyc[b].join(", ")}; pangkat ${m}, ${say(m)}: ${ub}. ${ua} + ${ub} = ${ua + ub}, angka terakhirnya <b>${ans}</b>.` };
    }],
    [[3], function chain3() {
      const a = U.pick([10, 20, 25, 50]), b = U.pick([10, 20, 25, 50]), c = U.pick([10, 20, 25]), f = (1 + a / 100) * (1 - b / 100) * (1 + c / 100), p = Math.round((f - 1) * 1e4) / 100;
      return { q: `Harga sebuah barang naik ${a}%, turun ${b}% dari harga baru, lalu naik lagi ${c}%. Dibandingkan dengan harga awal, harga akhirnya …`, ans: lab(p), wr: [[lab(a - b + c), "Menjumlahkan persentase. Persentase berurutan harus dikalikan."], lab(((1 + a / 100) * (1 - b / 100) - 1) * 100), lab(p + 5), lab(-p), lab(p - 5)],
        exp: `Perubahan berurutan dikalikan: ${N(1 + a / 100)} × ${N(1 - b / 100)} × ${N(1 + c / 100)} = ${String(Math.round(f * 1e4) / 1e4).replace(".", ",")}, artinya <b>${lab(p)}</b>.` };
    }],
  ];
  const usable = (wr) => wr.filter((x) => { const v = Array.isArray(x) ? x[0] : x; return typeof v === "string" || v >= 0; });
  G.def("tiu-berhitung", (lv, ctx) => { const f = G.family(hitung, lv, ctx); return G.finish({ cat: "Berhitung", q: f.q }, f.ans, usable(f.wr), f.exp); });

  /* ======================= SOAL CERITA ======================= */
  const rp = (x) => "Rp" + Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ".");
  // pasangan bilangan yang hasil a × b ÷ (a + b)-nya bulat, dicari langsung supaya variasinya banyak
  const pairs = (lo, hi, step, k = 1) => { const o = []; for (let a = lo; a <= hi; a += step) for (let b = a + step; b <= hi; b += step) if ((k * a * b) % (a + b) === 0) o.push([a, b]); return o; };
  const KERJA = pairs(3, 60, 1).filter(([a, b]) => b <= 5 * a), LAJU = pairs(20, 100, 4, 2).concat(pairs(20, 100, 5, 2)).filter(([a, b]) => b <= 3 * a);
  const nama = () => U.shuffle(["Ayu", "Bimo", "Citra", "Dewa", "Elok", "Fajar", "Gita", "Hadi", "Intan", "Laras"]);
  const cerita = [
    [[1], function diskon() {
      const d = U.pick([10, 15, 20, 25, 30, 40]), h = 20000 * U.rint(3, 20), ans = h * (1 - d / 100);
      return { q: `Sebuah tas seharga ${rp(h)} mendapat diskon ${d}%. Berapa harga yang harus dibayar?`, ans: rp(ans), wr: [[rp(h - ans), "Ini besar diskonnya, bukan harga setelah diskon."], rp(ans + 5000), rp(ans - 5000), rp(ans + 10000), rp(ans - 2000)], exp: `Harga yang dibayar ${100 - d}% dari ${rp(h)}, yaitu <b>${rp(ans)}</b>.` };
    }],
    [[1, 2], function pekerja() {
      const w = U.rint(3, 12), d = U.rint(4, 15), w2 = U.rint(2, 18); G.must(w !== w2 && (w * d) % w2 === 0); const ans = (w * d) / w2; G.must(ans > 1);
      return { q: `Sebuah pekerjaan selesai dalam ${d} hari oleh ${w} orang. Dengan kecepatan kerja yang sama, berapa hari yang dibutuhkan oleh ${w2} orang?`, ans, wr: [[Math.round((d * w2) / w), "Memakai perbandingan senilai. Makin banyak orang, makin sedikit hari."], ans + 1, ans - 1, ans + 2, ans + 3, d + (w - w2)], exp: `Total pekerjaan: ${w} × ${d} = ${w * d} hari kerja orang. Dibagi ${w2} orang = <b>${ans}</b> hari.` };
    }],
    [[1, 2], function rata() {
      const a = U.rint(2, 6), b = U.rint(2, 6), x = 5 * U.rint(12, 17), y = 5 * U.rint(12, 18); G.must(x !== y && a !== b); const ans = int((a * x + b * y) / (a + b));
      return { q: `Nilai rata-rata ${a} peserta adalah ${x}. Nilai rata-rata ${b} peserta lain adalah ${y}. Berapa rata-rata gabungannya?`, ans, wr: [[(x + y) / 2, "Jumlah peserta kedua kelompok tidak sama, jadi tidak bisa langsung dirata-rata."], ans + 1, ans - 1, ans + 2, ans - 2], exp: `Jumlah nilai: ${a} × ${x} + ${b} × ${y} = ${a * x + b * y}. Dibagi ${a + b} peserta = <b>${ans}</b>.` };
    }],
    [[2], function kerja() {
      const [a, b] = U.shuffle(U.pick(KERJA)), ans = int((a * b) / (a + b));
      return { q: `Tim A menyelesaikan sebuah pekerjaan dalam ${a} hari, Tim B dalam ${b} hari. Jika bekerja bersama, pekerjaan itu selesai dalam berapa hari?`, ans, wr: [[(a + b) / 2, "Rata-rata waktu bukan waktu kerja bersama."], ans + 1, ans + 2, ans - 1, Math.abs(a - b)], exp: `Per hari: 1/${a} + 1/${b} = ${a + b}/${a * b}. Waktu bersama = ${a * b} ÷ ${a + b} = <b>${ans}</b> hari.` };
    }],
    [[2, 3], function kecepatan() {
      const [v1, v2] = U.shuffle(U.pick(LAJU)), ans = int((2 * v1 * v2) / (v1 + v2));
      return { q: `Seorang kurir berangkat dengan kecepatan ${v1} km/jam dan kembali lewat jalan yang sama dengan kecepatan ${v2} km/jam. Berapa kecepatan rata-rata pergi-pulang (km/jam)?`, ans, wr: [[(v1 + v2) / 2, "Rata-rata biasa. Waktu tempuh pergi dan pulang berbeda."], ans + 2, ans - 2, ans + 5, ans - 5], exp: `Jaraknya sama, waktunya berbeda: 2 × ${v1} × ${v2} ÷ (${v1} + ${v2}) = <b>${ans}</b> km/jam.` };
    }],
    [[2, 3], function umur() {
      const [A, B] = nama(), k = U.rint(2, 4), t = U.rint(3, 12), b0 = U.rint(4, 14), a0 = k * b0, r = (a0 + t) / (b0 + t); G.must(Number.isInteger(r * 2) && r < k);
      const s = N(r), ans = a0;
      return { q: `Umur ${A} sekarang ${k} kali umur ${B}. ${t} tahun lagi, umur ${A} menjadi ${s} kali umur ${B}. Berapa umur ${A} sekarang?`, ans, wr: [[b0, `Ini umur ${B}.`], [a0 + t, `Ini umur ${A} ${t} tahun lagi.`], ans + 2, ans - 2, ans + k], exp: `Misalkan umur ${B} = x dan umur ${A} = ${k}x. Maka ${k}x + ${t} = ${s}(x + ${t}), sehingga x = ${b0}. Umur ${A} = ${k} × ${b0} = <b>${a0}</b> tahun.` };
    }],
    [[3], function untung() {
      const m = U.pick([20, 25, 30, 40, 50, 60, 75, 80]), d = U.pick([5, 10, 15, 20, 25]), p = Math.round(((1 + m / 100) * (1 - d / 100) - 1) * 1000) / 10; G.must(p > 0);
      return { q: `Pedagang menetapkan harga jual ${m}% di atas harga beli, lalu memberi diskon ${d}%. Berapa persen keuntungannya dari harga beli?`, ans: N(p) + "%", wr: [[N(m - d) + "%", "Diskon dihitung dari harga jual, bukan dari harga beli."], N(p + 2) + "%", N(p - 2) + "%", N(p + 5) + "%", N(p + 4) + "%"], exp: `Misalkan harga beli 100. Harga jual ${100 + m}, setelah diskon ${d}% menjadi ${N(100 + p)}. Untungnya <b>${N(p)}%</b>.` };
    }],
    [[3], function campur() {
      const a = U.rint(6, 24), b = U.rint(6, 30), bersama = U.rint(2, 6), sisa = 1 - bersama * (1 / a + 1 / b); G.must(a !== b && sisa > 0.01); const lama = int(sisa * b), ans = bersama + lama; G.must(lama > 0);
      return { q: `Mesin A menyelesaikan satu pesanan dalam ${a} jam, mesin B dalam ${b} jam. Keduanya bekerja bersama ${bersama} jam, lalu mesin A rusak. Berapa jam total waktu sampai pesanan selesai?`, ans, wr: [[lama, "Ini baru waktu mesin B bekerja sendiri."], ans + 1, ans - 1, ans + 2, ans - 2], exp: `Bersama ${bersama} jam: ${bersama} × (1/${a} + 1/${b}) bagian selesai. Sisanya dikerjakan mesin B dalam ${lama} jam. Total ${bersama} + ${lama} = <b>${ans}</b> jam.` };
    }],
  ];
  G.def("tiu-cerita", (lv, ctx) => { const f = G.family(cerita, lv, ctx); return G.finish({ cat: "Soal Cerita", q: f.q }, f.ans, usable(f.wr), f.exp); });

  /* ======================= TABEL DAN DIAGRAM ======================= */
  const CTX = [["Penjualan per cabang", "unit", "Cabang", ["Utara", "Selatan", "Timur", "Barat", "Tengah"]], ["Produksi per pabrik", "ton", "Pabrik", ["P", "Q", "R", "S", "T"]],
    ["Pengunjung per lokasi", "orang", "Lokasi", ["Taman", "Museum", "Pantai", "Galeri", "Kebun"]], ["Pesanan per tim", "pesanan", "Tim", ["Merah", "Biru", "Hijau", "Kuning", "Ungu"]]];
  const table = (c, cols, rows) => `<div class="tbl"><table class="t num"><caption>${c[0]} (${c[1]})</caption><thead><tr><th>${c[2]}</th>${cols.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr><th>${c[3][i]}</th>${r.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function chart(c, vals) {
    const W = 320, H = 170, max = Math.max(...vals), top = Math.ceil(max / 20) * 20, bw = 38, gap = (W - 34 - 5 * bw) / 5, y = (v) => 140 - (v / top) * 118;
    return `<figure class="chart"><figcaption>${c[0]} (${c[1]})</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagram batang. ${vals.map((v, i) => `${c[3][i]}: ${v}`).join(", ")}.">
      ${[0, 0.5, 1].map((k) => `<line x1="30" x2="${W}" y1="${y(top * k)}" y2="${y(top * k)}" class="gl"/><text x="26" y="${y(top * k) + 4}" text-anchor="end">${top * k}</text>`).join("")}
      ${vals.map((v, i) => { const x = 34 + gap / 2 + i * (bw + gap); return `<rect x="${x}" y="${y(v)}" width="${bw}" height="${140 - y(v)}" rx="3" class="b"/><text x="${x + bw / 2}" y="${y(v) - 5}" text-anchor="middle" class="v">${v}</text><text x="${x + bw / 2}" y="157" text-anchor="middle">${c[3][i]}</text>`; }).join("")}</svg></figure>`;
  }
  /* tabel yang satuannya berbeda per kolom */
  const NM = ["Utara", "Selatan", "Timur", "Barat", "Tengah"];
  const mixed = (title, head, cols, names, rows) => `<div class="tbl"><table class="t num"><caption>${title}</caption><thead><tr><th>${head}</th>${cols.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr><th>${names[i]}</th>${r.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  /* diagram lingkaran. v: ukuran juring dalam persen, lab: tulisan di sampingnya */
  const PCTS = [[10, 15, 20, 25, 30], [5, 15, 20, 25, 35], [10, 12, 18, 20, 40], [8, 12, 20, 24, 36], [6, 14, 20, 22, 38], [12, 16, 18, 24, 30], [10, 15, 15, 20, 40]].filter((s) => new Set(s).size === 5);
  function pie(title, names, v, lab) {
    const cx = 170, cy = 104, R = 74, at = (a, r) => [cx + r * Math.sin(a), cy - r * Math.cos(a)], f = (x) => x.toFixed(1); let a = 0;
    const cut = v.map((p, i) => { const b = a + (p / 100) * 2 * Math.PI, [x1, y1] = at(a, R), [x2, y2] = at(b, R), m = (a + b) / 2, [lx, ly] = at(m, R + 13), side = Math.abs(Math.sin(m)) < 0.25 ? "middle" : Math.sin(m) > 0 ? "start" : "end", dy = side === "middle" ? (Math.cos(m) > 0 ? -12 : 10) : -1; a = b;
      return `<path class="p${i}" d="M${cx} ${cy}L${f(x1)} ${f(y1)}A${R} ${R} 0 ${p > 50 ? 1 : 0} 1 ${f(x2)} ${f(y2)}Z"/><text x="${f(lx)}" y="${f(ly + dy)}" text-anchor="${side}">${names[i]}</text><text class="v" x="${f(lx)}" y="${f(ly + dy + 14)}" text-anchor="${side}">${lab[i]}</text>`; }).join("");
    return `<figure class="chart pie"><figcaption>${title}</figcaption><svg viewBox="0 -12 340 236" role="img" aria-label="Diagram lingkaran. ${title}. ${names.map((n, i) => `${n}: ${lab[i]}`).join(", ")}.">${cut}</svg></figure>`;
  }
  const PCTX = [["Pengeluaran bulanan", "ribu rupiah", "pengeluaran", ["Makan", "Transpor", "Sewa", "Tabungan", "Hiburan"]], ["Penjualan toko", "unit", "penjualan", ["Buku", "Tas", "Sepatu", "Topi", "Jaket"]], ["Peminjaman perpustakaan", "buku", "peminjaman", ["Novel", "Sejarah", "Sains", "Komik", "Agama"]], ["Karyawan per divisi", "orang", "karyawan", ["Produksi", "Gudang", "Penjualan", "Keuangan", "Teknologi"]]];
  const pct = (v) => v.map((x) => x + "%"), slices = () => { const c = U.pick(PCTX); return { c, n: U.shuffle(c[3]), v: U.shuffle(U.pick(PCTS)) }; };
  /* diagram batang ganda: dua batang per kelompok. rows: [[a, b], ...] */
  function chart2(title, names, keys, rows) {
    const W = 320, H = 192, top = Math.ceil(Math.max(...rows.flat()) / 20) * 20, bw = 21, g = (W - 34) / rows.length, y = (v) => 160 - (v / top) * 112;
    return `<figure class="chart"><figcaption>${title}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagram batang ganda. ${rows.map((r, i) => `${names[i]}: ${keys[0]} ${r[0]}, ${keys[1]} ${r[1]}`).join("; ")}.">
      ${keys.map((k, i) => `<rect x="${34 + i * 120}" y="4" width="11" height="11" rx="2" class="${i ? "b2" : "b"} key"/><text x="${50 + i * 120}" y="14">${k}</text>`).join("")}${[0, 0.5, 1].map((k) => `<line x1="30" x2="${W}" y1="${y(top * k)}" y2="${y(top * k)}" class="gl"/><text x="26" y="${y(top * k) + 4}" text-anchor="end">${top * k}</text>`).join("")}
      ${rows.map((r, i) => { const x = 34 + i * g + (g - 2 * bw - 3) / 2; return r.map((v, k) => `<rect x="${(x + k * (bw + 3)).toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw}" height="${(160 - y(v)).toFixed(1)}" rx="2" class="${k ? "b2" : "b"}"/><text x="${(x + k * (bw + 3) + bw / 2).toFixed(1)}" y="${(y(v) - 4).toFixed(1)}" text-anchor="middle" class="v s">${v}</text>`).join("") + `<text x="${(34 + i * g + g / 2).toFixed(1)}" y="177" text-anchor="middle">${names[i]}</text>`; }).join("")}</svg></figure>`;
  }
  const MON = ["Jan", "Feb", "Mar", "Apr", "Mei"], shape = (q) => (q.includes("chart pie") ? "lingkaran" : q.includes('class="chart"') ? "batang" : "tabel");
  const Q4 = ["Triwulan 1", "Triwulan 2", "Triwulan 3", "Triwulan 4"], Q4s = ["T1", "T2", "T3", "T4"];
  const grid = (n, m, lo, hi) => Array.from({ length: n }, () => Array.from({ length: m }, () => 5 * U.rint(lo, hi)));
  const tabel = [
    [[1], function total() {
      const c = U.pick(CTX), d = grid(4, 4, 4, 24), i = U.rint(0, 3), ans = d[i].reduce((a, b) => a + b, 0);
      return { q: table(c, Q4s, d) + `T1 sampai T4 adalah triwulan. Berapa total ${c[2]} ${c[3][i]} dalam setahun?`, ans, wr: [[d.reduce((s, r) => s + r[i], 0), "Menjumlahkan kolom, bukan baris."], ans + 10, ans - 10, ans + 5, ans - 5], exp: `Jumlahkan satu baris: ${d[i].join(" + ")} = <b>${ans}</b>.` };
    }],
    [[1], function selisihChart() {
      const c = U.pick(CTX), v = U.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 5).map((x) => x * 5 + 5), hi = Math.max(...v), lo = Math.min(...v), ans = hi - lo;
      return { q: chart(c, v) + "Berapa selisih antara nilai tertinggi dan terendah?", ans, wr: [ans + 5, ans - 5, ans + 10, [hi, "Ini nilai tertinggi, belum dikurangi yang terendah."], [hi - v.slice().sort((a, b) => a - b)[1], "Memakai nilai terendah kedua."]], exp: `Tertinggi ${c[3][v.indexOf(hi)]} (${hi}), terendah ${c[3][v.indexOf(lo)]} (${lo}). ${hi} − ${lo} = <b>${ans}</b>.` };
    }],
    [[1], function rerata() {
      const c = U.pick(CTX), v = Array.from({ length: 5 }, () => 5 * U.rint(4, 20)), ans = int(v.reduce((a, b) => a + b, 0) / 5), med = v.slice().sort((a, b) => a - b)[2]; G.must(new Set(v).size > 3);
      return { q: chart(c, v) + "Berapa rata-rata kelima nilai itu?", ans, wr: [[med, "Ini nilai tengah, bukan rata-rata."], ans + 2, ans - 2, ans + 5, ans - 5, ans + 1], exp: `(${v.join(" + ")}) ÷ 5 = ${ans * 5} ÷ 5 = <b>${ans}</b>.` };
    }],
    [[2], function persen() {
      const c = U.pick(CTX), d = grid(4, 4, 4, 24), i = U.rint(0, 3), k = U.rint(0, 2), base = U.pick([40, 50, 60, 80, 100, 120]), p = U.pick([10, 20, 25, 30, 40, 50, 75, -10, -20, -25, -50]);
      d[i][k] = base; d[i][k + 1] = int(base * (1 + p / 100)); const b = d[i][k + 1], s = (x) => (x >= 0 ? "naik " : "turun ") + N(Math.abs(x)) + "%";
      return { q: table(c, Q4s, d) + `T1 sampai T4 adalah triwulan. Dari ${Q4[k]} ke ${Q4[k + 1]}, nilai ${c[2]} ${c[3][i]} …`, ans: s(p), wr: [[s(Math.round(((b - base) / b) * 1000) / 10), "Dibagi nilai baru. Pembaginya harus nilai lama."], [s(-p), "Arahnya terbalik."], s(p + 5), s(p - 5), s(p + 10), s(p - 10)], exp: `Perubahan ${b} − ${base} = ${N(b - base)}. Dibagi nilai lama: ${N(b - base)} ÷ ${base} = <b>${s(p)}</b>.` };
    }],
    [[2], function porsi() {
      const c = U.pick(CTX), total = U.pick([200, 300, 400, 500]), ps = U.pick([[10, 15, 20, 25, 30], [5, 15, 20, 25, 35], [10, 12, 18, 20, 40], [8, 12, 20, 24, 36]]), sh = U.shuffle(ps), v = sh.map((p) => int((p * total) / 100)), i = U.rint(0, 4);
      return { q: chart(c, v) + `Berapa persen bagian ${c[2]} ${c[3][i]} dari keseluruhan?`, ans: sh[i] + "%", wr: [[N(Math.round((v[i] / Math.max(...v)) * 100)) + "%", "Dibandingkan dengan nilai tertinggi, bukan dengan total."], ...U.shuffle([sh[i] + 5, sh[i] - 3, sh[i] + 3, sh[i] + 8, sh[i] - 5].filter((x) => x > 0)).map((x) => x + "%")], exp: `Total: ${v.join(" + ")} = ${total}. ${v[i]} ÷ ${total} = <b>${sh[i]}%</b>.` };
    }],
    [[2], function tumbuh() {
      const c = U.pick(CTX), rows = U.shuffle([20, 40, 50, 80, 100, 120, 60]).slice(0, 5).map((b) => [b, int(b * (1 + U.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]) / 100))]);
      const g = rows.map(([a, b]) => (b - a) / a), s = g.slice().sort((a, b) => b - a), add = rows.map(([a, b]) => b - a), i = g.indexOf(s[0]), j = add.indexOf(Math.max(...add)); G.must(s[0] - s[1] > 0.04 && i !== j);
      return { q: table(c, ["Tahun lalu", "Tahun ini"], rows) + `${c[2]} mana yang <b>persentase</b> kenaikannya paling besar?`, ans: c[3][i], wr: c[3].map((n, k) => [n, `${rows[k][1] - rows[k][0]} ÷ ${rows[k][0]} = ${N(Math.round(g[k] * 1000) / 10)}%${k === j ? ". Tambahannya paling banyak, tetapi persentasenya bukan yang terbesar." : ""}`]), exp: `Bagi kenaikan dengan nilai tahun lalu. ${c[3][i]}: ${add[i]} ÷ ${rows[i][0]} = <b>${N(Math.round(g[i] * 1000) / 10)}%</b>, paling besar. ${c[3][j]} bertambah paling banyak (${add[j]}), tetapi persentasenya hanya ${N(Math.round(g[j] * 1000) / 10)}%.` };
    }],
    [[2], function proyeksi() {
      const c = U.pick(CTX), d = grid(4, 2, 6, 20), i = U.rint(0, 3), base = U.pick([40, 50, 80, 100, 160, 200]), p = U.pick([10, 20, 25, 50]), b = int(base * (1 + p / 100)), ans = int(b * (1 + p / 100)); d[i] = [base, b];
      return { q: table(c, ["Tahun lalu", "Tahun ini"], d) + `Jika tahun depan ${c[2]} ${c[3][i]} naik dengan <b>persentase yang sama</b> seperti tahun ini, berapa nilainya tahun depan?`, ans, wr: [[b + (b - base), "Menambah jumlah yang sama, bukan persentase yang sama."], ans + 5, ans - 5, ans + 10, ans + 2], exp: `Kenaikan tahun ini: ${b - base} ÷ ${base} = ${p}%. Tahun depan: ${b} × ${N(1 + p / 100)} = <b>${ans}</b>.` };
    }],
    [[2], function rasioDua() {
      const c = U.pick(CTX), d = grid(4, 4, 4, 24), [i, j] = U.shuffle([0, 1, 2, 3]), A = d[i].reduce((a, b) => a + b, 0), B = d[j].reduce((a, b) => a + b, 0), g = gcd(A, B), n1 = A / g, n2 = B / g; G.must(n1 < 13 && n2 < 13 && n1 !== n2);
      return { q: table(c, Q4s, d) + `T1 sampai T4 adalah triwulan. Berapa perbandingan total setahun ${c[2]} ${c[3][i]} dengan ${c[2]} ${c[3][j]}?`, ans: `${n1} : ${n2}`, wr: [[`${n2} : ${n1}`, "Urutannya terbalik."], `${n1 + 1} : ${n2}`, `${n1} : ${n2 + 1}`, `${n1 + 1} : ${n2 + 1}`, `${n1 + 2} : ${n2}`], exp: `${c[3][i]}: ${A}. ${c[3][j]}: ${B}. Bagi keduanya dengan ${g}: <b>${n1} : ${n2}</b>.` };
    }],
    /* ---------- tingkat 3: perlu beberapa langkah, dan jawaban yang terlihat jelas biasanya salah ---------- */
    [[3], function pendapatan() { // jumlah x harga, tanyakan urutan kedua
      const n = U.shuffle(NM), r = n.map(() => [5 * U.rint(8, 40), 5 * U.rint(4, 20)]), v = r.map(([a, b]) => a * b), rank = v.slice().sort((a, b) => b - a), i = v.indexOf(rank[1]), top = (k) => r.map((x) => x[k]).indexOf(Math.max(...r.map((x) => x[k])));
      G.must(new Set(v).size === 5 && rank[1] / rank[2] > 1.03 && rank[0] / rank[1] > 1.03 && rank[0] / rank[2] < 1.6 && i !== top(0) && i !== top(1));
      return { q: mixed("Penjualan bulan ini", "Cabang", ["Terjual (unit)", "Harga (ribu rupiah)"], n, r) + "Pendapatan = jumlah terjual × harga. Cabang mana yang pendapatannya <b>terbesar kedua</b>?", ans: n[i], wr: n.map((x, k) => [x, `${r[k][0]} × ${r[k][1]} = ${v[k]}, urutan ke-${rank.indexOf(v[k]) + 1}.`]), exp: `Hitung pendapatan setiap cabang (ribu rupiah): ${n.map((x, k) => `${x} ${r[k][0]} × ${r[k][1]} = ${v[k]}`).join("; ")}. Yang terbesar ${n[v.indexOf(rank[0])]}, dan yang kedua <b>${n[i]}</b>.` };
    }],
    [[3], function porsiDuaTotal() { // persentase turun, tetapi jumlahnya naik
      const n = U.shuffle(["Makanan", "Minuman", "Pakaian", "Mainan", "Alat tulis"]), T1 = U.pick([400, 500, 600, 800]), T2 = int(T1 * U.pick([1.25, 1.5, 1.75, 2])), S = [[10, 15, 20, 25, 30], [5, 15, 20, 25, 35], [10, 12, 18, 20, 40], [8, 12, 20, 24, 36], [6, 14, 20, 22, 38]], a = U.shuffle(U.pick(S)), b = U.shuffle(U.pick(S)), i = U.pick([0, 1, 2, 3, 4].filter((k) => b[k] < a[k])); G.must(i !== undefined);
      const x = (a[i] * T1) / 100, y = (b[i] * T2) / 100, d = y - x; G.must(Number.isInteger(x) && Number.isInteger(y) && d > 0); const say = (z) => (z > 0 ? "bertambah " : "berkurang ") + N(Math.abs(z));
      return { q: mixed("Porsi penjualan per kategori", "Kategori", ["Tahun lalu (%)", "Tahun ini (%)"], n, n.map((_, k) => [a[k], b[k]])) + `Total penjualan tahun lalu ${T1} unit, dan tahun ini ${T2} unit. Dibandingkan dengan tahun lalu, jumlah unit kategori ${n[i]} …`, ans: say(d), wr: [[say(-((a[i] - b[i]) * T2) / 100), "Memakai total yang sama untuk kedua tahun, padahal totalnya berbeda."], [say(-(a[i] - b[i])), "Ini selisih persentase, bukan selisih unit."], [say(-d), "Arahnya terbalik."], say(d + 10), ...(d > 10 ? [say(d - 10)] : []), say(d + 5), say(d + 20)], exp: `Porsinya memang turun dari ${a[i]}% ke ${b[i]}%, tetapi totalnya berbeda. Tahun lalu: ${a[i]} × ${T1} ÷ 100 = ${x} unit. Tahun ini: ${b[i]} × ${T2} ÷ 100 = ${y} unit. Selisihnya ${y} − ${x} = ${d}, jadi <b>${say(d)}</b> unit.` };
    }],
    [[3], function nilaiHilang() { // cari angka yang hilang dari rata-rata, lalu porsinya
      const c = U.pick(CTX), avg = U.pick([40, 50, 60, 80, 100]), total = avg * 5, p = U.pick([12, 14, 16, 18, 22, 24, 26, 28, 30, 32]), miss = int((p * total) / 100), rest = total - miss, i = U.rint(0, 4), o = [0, 0, 0].map(() => 5 * U.rint(Math.ceil(avg / 10), Math.floor((avg * 1.4) / 5))); o.push(rest - o[0] - o[1] - o[2]); G.must(o[3] >= avg * 0.4 && o[3] <= avg * 1.7 && new Set([...o, miss]).size === 5);
      const v = U.shuffle(o); v.splice(i, 0, miss);
      return { q: mixed(`${c[0]} (${c[1]})`, c[2], ["Jumlah"], c[3], v.map((x, k) => [k === i ? "?" : x])) + `Rata-rata kelima nilai itu adalah ${avg}. Berapa persen bagian ${c[2]} ${c[3][i]} dari keseluruhan?`, ans: p + "%", wr: [[N(miss) + "%", "Ini nilainya, bukan persentasenya."], [N(Math.round((miss / rest) * 1000) / 10) + "%", "Dibagi jumlah empat yang lain, bukan total seluruhnya."], ...U.shuffle([p + 2, p - 2, p + 4, p - 4, p + 6]).map((x) => x + "%")], exp: `Total = ${avg} × 5 = ${total}. Empat nilai lain: ${v.filter((_, k) => k !== i).join(" + ")} = ${rest}. Nilai yang hilang: ${total} − ${rest} = ${miss}. Bagiannya ${miss} ÷ ${total} = <b>${p}%</b>.` };
    }],
    [[3], function dampakTotal() { // persentase dengan dasar yang berbeda
      const c = U.pick(CTX), v = [0, 1, 2, 3].map(() => 20 * U.rint(3, 20)), [i, j] = U.shuffle([0, 1, 2, 3]), up = U.pick([10, 15, 20, 25, 30, 40, 50]), dn = U.pick([10, 15, 20, 25, 30]), T = v.reduce((a, b) => a + b, 0), g = (v[i] * up) / 100, h = (v[j] * dn) / 100, d = g - h, p = Math.round((d / T) * 1000) / 10; G.must(up !== dn && v[i] !== v[j] && Math.abs((d / T) * 100 - p) < 1e-9 && p !== 0 && Math.abs(p - (up - dn)) > 0.4);
      const s = (x) => (x >= 0 ? "naik " : "turun ") + N(Math.abs(x)) + "%";
      return { q: table(c, ["Tahun ini"], v.map((x) => [x])) + `Tahun depan ${c[2]} ${c[3][i]} naik ${up}%, ${c[2]} ${c[3][j]} turun ${dn}%, dan yang lain tetap. Total keseluruhan akan …`, ans: s(p), wr: [[s(up - dn), "Persentase tidak bisa langsung dijumlahkan karena dasarnya berbeda."], [s((up - dn) / 2), "Merata-ratakan persentase mengabaikan besar masing-masing nilai."], [s(-p), "Arahnya terbalik."], ...U.shuffle([p + 1, p - 1, p + 2.5, p - 2.5, p + 4]).filter((x) => x !== 0).map((x) => s(Math.round(x * 10) / 10))], exp: `Kenaikan: ${v[i]} × ${up} ÷ 100 = ${N(g)}. Penurunan: ${v[j]} × ${dn} ÷ 100 = ${N(h)}. Perubahan bersih ${N(g)} − ${N(h)} = ${N(d)}. Total sekarang ${v.join(" + ")} = ${T}. Jadi ${N(d)} ÷ ${T} = <b>${s(p)}</b>.` };
    }],
    [[3], function margin() { // keuntungan terbesar bukan margin terbesar
      const n = ["Produk A", "Produk B", "Produk C", "Produk D", "Produk E"], r = n.map(() => { const p = 20 * U.rint(5, 30); return [p, p - Math.round((p * U.rint(12, 38)) / 100)]; }), u = r.map(([a, b]) => a - b), m = r.map(([a], k) => u[k] / a), s = m.slice().sort((a, b) => b - a), i = m.indexOf(s[0]), j = u.indexOf(Math.max(...u)), pc = (x) => N(Math.round(x * 1000) / 10) + "%"; G.must(s[0] - s[1] > 0.012 && s[0] - s[1] < 0.07 && i !== j && u.filter((x) => x === u[j]).length === 1);
      return { q: mixed("Hasil usaha (juta rupiah)", "Produk", ["Pendapatan", "Biaya"], n.map((x) => x.slice(-1)), r) + "Margin = keuntungan ÷ pendapatan. Produk mana yang <b>margin</b> keuntungannya paling besar?", ans: n[i], wr: n.map((x, k) => [x, `Untung ${u[k]}, margin ${pc(m[k])}.${k === j ? " Untungnya paling besar, tetapi marginnya bukan." : ""}`]), exp: `Keuntungan = pendapatan − biaya, lalu dibagi pendapatan. ${n.map((x, k) => `${x}: ${u[k]} ÷ ${r[k][0]} = ${pc(m[k])}`).join("; ")}. Margin terbesar <b>${n[i]}</b>, walaupun keuntungan terbesar ada di ${n[j]}.` };
    }],
    [[3], function capaian(lv, ctx) { // hitung berapa yang memenuhi batas
      ctx.n ??= U.rint(1, 5); const n = ["Merah", "Biru", "Hijau", "Kuning", "Ungu"], lim = U.pick([80, 85, 90]), ok = U.shuffle([0, 1, 2, 3, 4]).slice(0, ctx.n), r = n.map((_, k) => { const t = 20 * U.rint(8, 30), x = lim + (ok.includes(k) ? U.pick([0, 1, 2, 3, 6, 12]) : -U.pick([1, 2, 3, 5, 8])); return [t, Math.round((t * x) / 100)]; }), got = r.filter(([t, x]) => x * 100 >= t * lim).length; G.must(got === ctx.n && r.every(([t, x]) => Math.abs((x / t) * 100 - lim) < 1e-9 || Math.abs((x / t) * 100 - lim) > 0.6));
      return { fixed: true, q: mixed("Target dan hasil penjualan (unit)", "Tim", ["Target", "Hasil"], n, r) + `Berapa tim yang mencapai <b>paling sedikit ${lim}%</b> dari targetnya?`, n: ctx.n, exp: `Bagi hasil dengan target. ${n.map((x, k) => `${x}: ${r[k][1]} ÷ ${r[k][0]} = ${N(Math.round((r[k][1] / r[k][0]) * 1000) / 10)}%${r[k][1] * 100 >= r[k][0] * lim ? " (memenuhi)" : ""}`).join("; ")}. Jadi <b>${ctx.n}</b> tim. Cara cepat: hitung ${lim}% dari target, lalu bandingkan dengan hasilnya.` };
    }],
    [[3], function produktivitas() { // dua pembagi
      const n = ["Merah", "Biru", "Hijau", "Kuning", "Ungu"], rate = U.shuffle([2, 2.5, 3, 3.5, 4, 4.5, 5]).slice(0, 5), r = rate.map((x) => { const w = U.rint(4, 15), h = U.rint(5, 9); return [w * h * x, w, h]; }), i = rate.indexOf(Math.max(...rate)), out = r.map((x) => x[0]), j = out.indexOf(Math.max(...out)); G.must(out.every(Number.isInteger) && i !== j && new Set(out).size === 5);
      const per = r.map(([a, w]) => a / w), k2 = per.indexOf(Math.max(...per)); G.must(k2 !== i);
      return { q: mixed("Hasil kerja sehari", "Tim", ["Hasil (unit)", "Orang", "Jam kerja"], n, r) + "Tim mana yang menghasilkan <b>unit per orang per jam</b> paling banyak?", ans: n[i], wr: n.map((x, k) => [x, `${r[k][0]} ÷ (${r[k][1]} × ${r[k][2]}) = ${N(rate[k])}.${k === j ? " Hasil totalnya paling banyak, tetapi orang atau jamnya juga lebih banyak." : k === k2 ? " Unggul kalau hanya dibagi jumlah orang." : ""}`]), exp: `Bagi hasil dengan jumlah orang × jam kerja. ${n.map((x, k) => `${x}: ${r[k][0]} ÷ (${r[k][1]} × ${r[k][2]}) = ${N(rate[k])}`).join("; ")}. Terbanyak <b>${n[i]}</b>.` };
    }],
    /* ---------- diagram lingkaran ---------- */
    [[1], function lingkaranJumlah() {
      const { c, n, v } = slices(), T = U.pick([200, 300, 400, 500, 600, 800]), i = U.rint(0, 4), ans = int((v[i] * T) / 100);
      return { q: pie(c[0], n, v, pct(v)) + `Jumlah seluruhnya ${T} ${c[1]}. Berapa ${c[1]} bagian ${n[i]}?`, ans, wr: [[v[i], "Ini persentasenya, belum dikalikan jumlah seluruhnya."], [T - ans, "Ini jumlah semua bagian selain yang ditanya."], ans + T / 20, ans - T / 20, ans + T / 10, ans + T / 50], exp: `Kalikan persentasenya dengan jumlah seluruhnya: ${v[i]} × ${T} ÷ 100 = <b>${ans}</b>.` };
    }],
    [[1], function lingkaranGabung() {
      const { c, n, v } = slices(), [i, j] = U.shuffle([0, 1, 2, 3, 4]), T = U.pick([200, 300, 400, 500]), p = v[i] + v[j], ans = int((p * T) / 100);
      return { q: pie(c[0], n, v, pct(v)) + `Jumlah seluruhnya ${T} ${c[1]}. Berapa jumlah ${n[i]} dan ${n[j]} digabung?`, ans, wr: [[p, "Ini persentase gabungannya."], [int((Math.abs(v[i] - v[j]) * T) / 100), "Ini selisihnya, bukan jumlahnya."], [T - ans, "Ini jumlah tiga bagian yang lain."], ans + T / 20, ans - T / 20, ans + T / 10], exp: `Gabungkan persentasenya: ${v[i]} + ${v[j]} = ${p}, jadi ${p}%. Lalu ${p} × ${T} ÷ 100 = <b>${ans}</b>.` };
    }],
    [[2], function lingkaranHilang() { // satu bagian tidak ditulis
      const { c, n, v } = slices(), i = U.rint(0, 4), T = U.pick([250, 400, 500, 600, 800, 1200]), ans = int((v[i] * T) / 100), o = v.filter((_, k) => k !== i), j = v.indexOf(o.slice().sort((a, b) => Math.abs(a - v[i]) - Math.abs(b - v[i]))[0]);
      return { q: pie(c[0], n, v, v.map((x, k) => (k === i ? "?" : x + "%"))) + `Jumlah seluruhnya ${T} ${c[1]}. Berapa ${c[1]} bagian ${n[i]}?`, ans, wr: [[v[i], "Ini persentasenya, bukan jumlahnya."], [Math.round((v[j] * T) / 100), `Ini jumlah ${n[j]}.`], ...U.shuffle([T / 50, -T / 50, T / 25, -T / 25, T / 20]).map((d) => ans + d)], exp: `Semua bagian berjumlah 100%. ${n[i]}: 100 − ${o.join(" − ")} = ${v[i]}, jadi ${v[i]}%. Jumlahnya ${v[i]} × ${T} ÷ 100 = <b>${ans}</b>.` };
    }],
    [[2], function lingkaranSudut() { // persen ke derajat
      const { c, n, v } = slices(), i = U.pick([0, 1, 2, 3, 4].filter((k) => v[k] % 5 === 0)); G.must(i !== undefined); const ans = int(v[i] * 3.6);
      return { q: pie(c[0], n, v, pct(v)) + `Berapa derajat sudut juring untuk ${n[i]}?`, ans: ans + "°", wr: [[v[i] + "°", "Persentase bukan derajat. Satu lingkaran 360°, bukan 100°."], [N(v[i] * 1.8) + "°", "Dihitung dari setengah lingkaran (180°)."], [360 - ans + "°", "Ini sudut sisanya."], ...U.shuffle([18, -18, 9, 36]).map((d) => ans + d).filter((x) => x > 0).map((x) => x + "°")], exp: `Satu lingkaran penuh 360° = 100%, jadi 1% = 3,6°. ${v[i]} × 3,6 = <b>${ans}°</b>.` };
    }],
    [[2], function lingkaranTotal() { // dari satu bagian ke keseluruhan
      const { c, n, v } = slices(), [i, j] = U.shuffle([0, 1, 2, 3, 4]), T = U.pick([200, 300, 400, 500, 600, 900, 1200]), a = int((v[i] * T) / 100), ans = int((v[j] * T) / 100);
      return { q: pie(c[0], n, v, pct(v)) + `Bagian ${n[i]} berjumlah ${a} ${c[1]}. Berapa ${c[1]} bagian ${n[j]}?`, ans, wr: [[T, "Ini jumlah seluruhnya."], [a + v[j] - v[i], "Selisih persentase tidak bisa ditambahkan ke jumlah."], [Math.round((a * v[i]) / v[j]), "Perbandingannya terbalik."], ...U.shuffle([T / 50, -T / 50, T / 20, -T / 20, T / 25]).map((d) => ans + d)], exp: `${v[i]}% = ${a}, jadi 1% = ${a} ÷ ${v[i]} = ${N(a / v[i])}. ${n[j]}: ${v[j]} × ${N(a / v[i])} = <b>${ans}</b>.` };
    }],
    [[3], function duaLingkaran() { // total berbeda, cari kenaikan unit terbesar
      const c = U.pick(PCTX.slice(1)), n = U.shuffle(c[3]), T1 = U.pick([400, 500, 600, 800]), T2 = int(T1 * U.pick([1.25, 1.5, 1.75, 2])), a = U.shuffle(U.pick(PCTS)), b = U.shuffle(U.pick(PCTS)), x = a.map((p) => (p * T1) / 100), y = b.map((p) => (p * T2) / 100), d = y.map((z, k) => z - x[k]), s = d.slice().sort((p, q) => q - p), i = d.indexOf(s[0]), j = b.indexOf(Math.max(...b));
      G.must([...x, ...y].every(Number.isInteger) && s[0] - s[1] >= T2 * 0.01 && s[0] - s[1] <= T2 * 0.16 && i !== j);
      return { q: `<div class="pies">${pie("Tahun lalu", n, a, pct(a))}${pie("Tahun ini", n, b, pct(b))}</div>${c[0]}: tahun lalu ${T1} ${c[1]}, tahun ini ${T2} ${c[1]}. Bagian mana yang <b>jumlahnya</b> bertambah paling banyak?`, ans: n[i], wr: n.map((m, k) => [m, `${x[k]} menjadi ${y[k]}, ${d[k] >= 0 ? "bertambah" : "berkurang"} ${N(Math.abs(d[k]))}.${k === j ? " Porsinya terbesar tahun ini, tetapi bukan yang paling bertambah." : ""}`]), exp: `Ubah persentase menjadi jumlah, karena totalnya berbeda. ${n.map((m, k) => `${m}: ${b[k]} × ${T2} ÷ 100 = ${y[k]}, dikurangi ${x[k]}, hasilnya ${N(d[k])}`).join("; ")}. Yang paling bertambah <b>${n[i]}</b>.` };
    }],
    [[3], function lingkaranDanTabel() { // rata-rata tertimbang
      const n = U.shuffle(PCTX[3][3]), v = U.shuffle(U.pick(PCTS)), T = U.pick([200, 400, 500, 600, 800]), org = v.map((x) => int((x * T) / 100)), p = org.map((x) => U.pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90].filter((y) => (x * y) % 100 === 0)) || 0), ikut = org.map((x, k) => (x * p[k]) / 100), ans = ikut.reduce((a, b) => a + b, 0), flat = (T * p.reduce((a, b) => a + b, 0)) / 500; G.must(p.every(Boolean) && ikut.every(Number.isInteger) && new Set(p).size === 5 && Math.abs(flat - ans) > T * 0.02);
      return { q: pie(`Karyawan per divisi (total ${T} orang)`, n, v, pct(v)) + mixed("Karyawan yang sudah ikut pelatihan", "Divisi", ["Sudah ikut (%)"], n, p.map((x) => [x])) + "Berapa orang dari seluruh karyawan yang sudah ikut pelatihan?", ans, wr: [[Math.round(flat), "Persentasenya dirata-rata begitu saja, padahal jumlah orang di setiap divisi berbeda."], [T - ans, "Ini yang belum ikut."], ...U.shuffle([4, -4, 10, -10, 16]).map((d) => ans + d)], exp: `Hitung orang per divisi, lalu yang ikut. ${n.map((m, k) => `${m}: ${org[k]} × ${p[k]} ÷ 100 = ${ikut[k]}`).join("; ")}. Jumlahnya ${ikut.join(" + ")} = <b>${ans}</b>.` };
    }],
    [[3], function lingkaranDerajat() { // label derajat dan selisih dua bagian
      const c = U.pick(PCTX), n = U.shuffle(c[3]), v = U.shuffle(U.pick(PCTS.filter((s) => s.every((x) => x % 5 === 0)))), deg = v.map((x) => int(x * 3.6)), T = U.pick([200, 300, 400, 500, 600, 800, 900]), [i, j, k] = U.shuffle([0, 1, 2, 3, 4]); G.must(v[i] > v[j]); const diff = int(((v[i] - v[j]) * T) / 100), ans = int((v[k] * T) / 100);
      return { q: pie(c[0], n, v, deg.map((x) => x + "°")) + `${n[i]} lebih banyak ${diff} ${c[1]} daripada ${n[j]}. Berapa ${c[1]} bagian ${n[k]}?`, ans, wr: [[T, "Ini jumlah seluruhnya."], [diff + deg[k], "Derajat tidak bisa dijumlahkan dengan jumlah."], [Math.round((deg[k] * diff) / 100), "Selisih derajatnya belum dipakai."], ...U.shuffle([T / 50, -T / 50, T / 20, -T / 20, T / 10]).map((d) => ans + d)], exp: `Selisih sudutnya ${deg[i]} − ${deg[j]} = ${deg[i] - deg[j]}°, sama dengan ${diff} ${c[1]}. Jadi 1° = ${diff} ÷ ${deg[i] - deg[j]} = ${N(diff / (deg[i] - deg[j]))}${Math.abs(diff / (deg[i] - deg[j]) - Math.round((diff / (deg[i] - deg[j])) * 100) / 100) > 1e-9 ? " (dibulatkan)" : ""}. ${n[k]}: ${deg[k]}/${deg[i] - deg[j]} dari ${diff}, yaitu <b>${ans}</b>.` };
    }],
    /* ---------- diagram batang ---------- */
    [[2], function batangBulan() {
      const t = U.pick([["Penjualan per bulan", "unit"], ["Pengunjung per bulan", "orang"], ["Produksi per bulan", "ton"]]), k = U.rint(0, 3), base = U.pick([40, 50, 60, 80, 100, 120]), p = U.pick([10, 15, 20, 25, 30, 40, 50, 75, -10, -20, -25, -30, -40]), v = MON.map(() => 5 * U.rint(6, 28)); v[k] = base; v[k + 1] = int(base * (1 + p / 100)); const b = v[k + 1], s = (x) => (x >= 0 ? "naik " : "turun ") + N(Math.abs(x)) + "%";
      return { q: chart([...t, "", MON], v) + `Dari ${MON[k]} ke ${MON[k + 1]}, nilainya …`, ans: s(p), wr: [[s(Math.round(((b - base) / b) * 1000) / 10), "Dibagi nilai baru. Pembaginya harus nilai lama."], [s(b - base), "Ini selisih jumlahnya, bukan persentase."], [s(-p), "Arahnya terbalik."], s(p + 5), s(p - 5), s(p + 10)].filter((w) => !/ 0%$/.test(Array.isArray(w) ? w[0] : w)), exp: `Selisih ${b} − ${base} = ${N(b - base)}. Dibagi nilai ${MON[k]}: ${N(b - base)} ÷ ${base} = <b>${s(p)}</b>.` };
    }],
    [[2], function batangLebih() { // "lebih banyak daripada" menentukan pembaginya
      const c = U.pick(CTX), [i, j] = U.shuffle([0, 1, 2, 3, 4]), lo = U.pick([20, 40, 50, 60, 80, 100]), p = U.pick([10, 20, 25, 30, 40, 50, 60, 75, 80]), hi = int(lo * (1 + p / 100)), v = c[3].map(() => 5 * U.rint(4, 30)); v[i] = hi; v[j] = lo; const z = Math.round(((hi - lo) / hi) * 1000) / 10;
      return { q: chart(c, v) + `Berapa persen ${c[2]} ${c[3][i]} lebih banyak daripada ${c[2]} ${c[3][j]}?`, ans: p + "%", wr: [[N(z) + "%", `Dibagi nilai ${c[3][i]}. Karena dibandingkan dengan ${c[3][j]}, pembaginya harus ${lo}.`], [hi - lo + "%", "Ini selisihnya, belum dibagi."], [Math.round((lo / hi) * 100) + "%", "Ini perbandingan keduanya, bukan kelebihannya."], ...U.shuffle([5, -5, 10, 15]).map((d) => p + d + "%")], exp: `Selisih ${hi} − ${lo} = ${hi - lo}. Kata “daripada ${c[3][j]}” berarti dibagi nilai ${c[3][j]}: ${hi - lo} ÷ ${lo} = <b>${p}%</b>.` };
    }],
    [[3], function batangRata() { // dua langkah: rata-rata, lalu persentase di atasnya
      const c = U.pick(CTX), avg = U.pick([40, 50, 60, 80, 100]), p = U.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60]), x = int(avg * (1 + p / 100)), i = U.rint(0, 4), o = [0, 0, 0].map(() => 5 * U.rint(Math.ceil(avg / 10), Math.floor(avg * 0.27))); o.push(avg * 5 - x - o[0] - o[1] - o[2]); G.must(o[3] >= avg * 0.4 && o[3] <= avg * 1.7 && new Set([...o, x]).size === 5); const v = U.shuffle(o); v.splice(i, 0, x);
      return { q: chart(c, v) + `Nilai ${c[2]} ${c[3][i]} berapa persen di atas rata-rata kelimanya?`, ans: p + "%", wr: [[x - avg + "%", "Ini selisihnya dengan rata-rata, belum dibagi."], [N(Math.round(((x - avg) / x) * 1000) / 10) + "%", "Dibagi nilainya sendiri, bukan rata-ratanya."], [N(Math.round((x / (avg * 5)) * 1000) / 10) + "%", "Ini porsinya dari total."], ...U.shuffle([5, -4, 4, 8, 10]).map((d) => p + d).filter((y) => y > 0).map((y) => y + "%")], exp: `Rata-rata: (${v.join(" + ")}) ÷ 5 = ${avg}. ${c[3][i]} lebih tinggi ${x} − ${avg} = ${x - avg}. Dibagi rata-rata: ${x - avg} ÷ ${avg} = <b>${p}%</b>.` };
    }],
    [[3], function batangTotalNaik() { // total dulu, baru persentase
      const c = U.pick(CTX), r = c[3].map(() => { const a = 10 * U.rint(3, 12); return [a, 5 * Math.round((a * (1 + U.rint(-3, 12) / 10)) / 5)]; }), A = r.reduce((s, x) => s + x[0], 0), B = r.reduce((s, x) => s + x[1], 0), p = ((B - A) * 100) / A, flat = Math.round(r.reduce((s, x) => s + ((x[1] - x[0]) / x[0]) * 100, 0) / 5 * 10) / 10; G.must(Number.isInteger(p) && p >= 5 && p <= 70 && Math.abs(flat - p) > 1.4 && new Set(r.map((x) => x[1])).size > 3);
      return { q: chart2(`${c[0]} (${c[1]})`, c[3], ["Tahun lalu", "Tahun ini"], r) + `Secara keseluruhan, total kelima ${c[2].toLowerCase()} naik berapa persen?`, ans: p + "%", wr: [[N(flat) + "%", "Merata-ratakan persentase setiap batang. Dasarnya berbeda, jadi hasilnya keliru."], [N(Math.round(((B - A) / B) * 1000) / 10) + "%", "Dibagi total tahun ini, bukan tahun lalu."], [B - A + "%", "Ini selisih totalnya, belum dibagi."], ...U.shuffle([2, -2, 4, -4, 5]).map((d) => p + d).filter((y) => y > 0).map((y) => y + "%")], exp: `Tahun lalu: ${r.map((x) => x[0]).join(" + ")} = ${A}. Tahun ini: ${r.map((x) => x[1]).join(" + ")} = ${B}. Kenaikannya ${B} − ${A} = ${B - A}. Dibagi total tahun lalu: ${B - A} ÷ ${A} = <b>${p}%</b>.` };
    }],
    [[3], function batangMargin() {
      const r = MON.map(() => { const p = 20 * U.rint(4, 15); return [p, p - Math.round((p * U.rint(12, 40)) / 100)]; }), u = r.map(([a, b]) => a - b), m = r.map(([a], k) => u[k] / a), s = m.slice().sort((a, b) => b - a), i = m.indexOf(s[0]), j = u.indexOf(Math.max(...u)), pc = (x) => N(Math.round(x * 1000) / 10) + "%"; G.must(s[0] - s[1] > 0.012 && s[0] - s[1] < 0.08 && i !== j && u.filter((x) => x === u[j]).length === 1);
      return { q: chart2("Hasil usaha per bulan (juta rupiah)", MON, ["Pendapatan", "Biaya"], r) + "Margin = keuntungan ÷ pendapatan. Bulan mana yang <b>margin</b> keuntungannya paling besar?", ans: MON[i], wr: MON.map((x, k) => [x, `Untung ${u[k]}, margin ${pc(m[k])}.${k === j ? " Untungnya paling besar, tetapi marginnya bukan." : ""}`]), exp: `Keuntungan = pendapatan − biaya, lalu dibagi pendapatan. ${MON.map((x, k) => `${x}: ${u[k]} ÷ ${r[k][0]} = ${pc(m[k])}`).join("; ")}. Margin terbesar <b>${MON[i]}</b>.` };
    }],
    /* ---------- menentukan persentase dari diagram lingkaran yang ditulis dalam jumlah ---------- */
    [[1], function lingkaranPersen() {
      const { c, n, v } = slices(), T = U.pick([200, 300, 400, 500, 600]), x = v.map((p) => int((p * T) / 100)), i = U.rint(0, 4);
      return { q: pie(`${c[0]} (${c[1]})`, n, v, x) + `Jumlah seluruhnya ${T} ${c[1]}. Berapa persen bagian ${n[i]}?`, ans: v[i] + "%", wr: [[x[i] + "%", "Ini jumlahnya, belum dibagi jumlah seluruhnya."], [100 - v[i] + "%", "Ini persentase semua bagian yang lain."], ...U.shuffle([2, -2, 5, -4, 4]).map((d) => v[i] + d).filter((y) => y > 0).map((y) => y + "%")], exp: `Bagi jumlahnya dengan jumlah seluruhnya: ${x[i]} ÷ ${T} = <b>${v[i]}%</b>.` };
    }],
    [[2], function lingkaranPersenTotal() { // totalnya harus dihitung sendiri
      const { c, n, v } = slices(), T = U.pick([150, 200, 250, 300, 350, 400, 450]), x = v.map((p) => int((p * T) / 100)), i = U.rint(0, 4), big = Math.max(...x);
      return { q: pie(`${c[0]} (${c[1]})`, n, v, x) + `Berapa persen bagian ${n[i]} dari seluruhnya?`, ans: v[i] + "%", wr: [[N(Math.round((x[i] / (T - x[i])) * 1000) / 10) + "%", "Dibagi jumlah empat bagian lain, bukan seluruhnya."], ...(x[i] < big ? [[N(Math.round((x[i] / big) * 1000) / 10) + "%", "Dibandingkan dengan bagian terbesar, bukan dengan seluruhnya."]] : []), [x[i] + "%", "Ini jumlahnya, bukan persentasenya."], ...U.shuffle([2, -2, 4, -3, 5]).map((d) => v[i] + d).filter((y) => y > 0).map((y) => y + "%")], exp: `Jumlah seluruhnya: ${x.join(" + ")} = ${T}. ${n[i]}: ${x[i]} ÷ ${T} = <b>${v[i]}%</b>.` };
    }],
    [[3], function lingkaranBerubah() { // satu bagian bertambah, totalnya ikut berubah
      const { c, n, v } = slices(), T = U.pick([200, 300, 400, 500, 600]), x = v.map((p) => int((p * T) / 100)), i = U.rint(0, 4), a = 10 * U.rint(2, 30), p = ((x[i] + a) * 100) / (T + a); G.must(Number.isInteger(p) && p < 75);
      return { q: pie(`${c[0]} (${c[1]})`, n, v, x) + `Bagian ${n[i]} bertambah ${a} ${c[1]}, dan yang lain tetap. Berapa persen bagian ${n[i]} sekarang?`, ans: p + "%", wr: [[N(Math.round(((x[i] + a) / T) * 1000) / 10) + "%", "Jumlah seluruhnya juga bertambah, jadi pembaginya ikut berubah."], [v[i] + "%", "Ini persentase sebelum bertambah."], [N(Math.round((v[i] + (a / T) * 100) * 10) / 10 + 2) + "%", ""], ...U.shuffle([2, -2, 4, -4, 5]).map((d) => p + d).filter((y) => y > 0).map((y) => y + "%")], exp: `Semula ${x.join(" + ")} = ${T}. Setelah bertambah, ${n[i]} menjadi ${x[i]} + ${a} = ${x[i] + a}, dan seluruhnya ${T} + ${a} = ${T + a}. Jadi ${x[i] + a} ÷ ${T + a} = <b>${p}%</b>.` };
    }],
  ];
  G.def("num-tabel", (lv, ctx) => {
    const f = G.family(tabel, lv, ctx);
    if (f.fixed) return G.fixed({ cat: "Tabel dan Diagram", form: shape(f.q), q: f.q }, ["1", "2", "3", "4", "5"], f.n - 1, f.exp);
    const ok = f.wr.filter((w) => { const v = Array.isArray(w) ? w[0] : w; return typeof v === "string" ? !/ : 0$|^0 : /.test(v) && v !== "naik 0%" && v !== "turun 0%" : v > 0; });
    return G.finish({ cat: "Tabel dan Diagram", form: shape(f.q), q: f.q }, f.ans, ok, f.exp);
  });

  /* ======================= MATRIKS ANGKA ======================= */
  // Setiap aturan: c dihitung dari a dan b, dengan satu konstanta k
  const RULES = {
    tambah: { f: (a, b, k) => a + b + k, say: (k) => `a + b${signed(k)}` }, kurang: { f: (a, b, k) => a - b + k, say: (k) => `a − b${signed(k)}` },
    kali: { f: (a, b, k) => a * b + k, say: (k) => `a × b${signed(k)}` }, dua: { f: (a, b, k) => 2 * a + b + k, say: (k) => `2 × a + b${signed(k)}` },
    duab: { f: (a, b, k) => a + 2 * b + k, say: (k) => `a + 2 × b${signed(k)}` }, jumkali: { f: (a, b, k) => (a + b) * k, say: (k) => `(a + b) × ${k}`, ks: [2, 3, 4, 5] },
    selkali: { f: (a, b, k) => (a - b) * k, say: (k) => `(a − b) × ${k}`, ks: [2, 3, 4, 5] }, kuadrat: { f: (a, b, k) => a * a + b + k, say: (k) => `a² + b${signed(k)}` },
    kuadratmin: { f: (a, b, k) => a * a - b + k, say: (k) => `a² − b${signed(k)}` },
  };
  const KS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  G.matrixFits = (rows) => Object.values(RULES).flatMap((r) => (r.ks || KS).filter((k) => rows.every(([a, b, c]) => r.f(a, b, k) === c)).map((k) => (a, b) => r.f(a, b, k)));
  const BYLV = { 1: [["tambah", [0]], ["kali", [0]], ["kurang", [0]]], 2: [["kali", [1, 2, -1, -2]], ["tambah", [2, 3, -1]], ["jumkali", [2, 3]], ["dua", [0]]], 3: [["kuadrat", [0, 1]], ["kuadratmin", [0]], ["selkali", [2, 3]], ["duab", [1, -1, 2]], ["kali", [3, -3]], ["dua", [1, -2]]] };
  /* semua angka x yang cocok di kotak kosong (kolom 0, 1, atau 2) untuk aturan yang sesuai dengan dua baris lengkap */
  G.matrixSolve = (full, row, col) => { const out = new Set(); G.matrixFits(full).forEach((f) => { if (col === 2) return out.add(f(row[0], row[1])); for (let x = 1; x <= 200; x++) if ((col ? f(row[0], x) : f(x, row[1])) === row[2]) out.add(x); }); return [...out]; };
  G.def("num-matriks", (lv, ctx) => {
    ctx.at ??= [U.rint(0, 2), U.rint(0, 2)]; const [R0, C0] = ctx.at; // posisi tanda tanya, dipilih sekali supaya kesembilannya merata
    const [name, ks] = U.pick(BYLV[lv]), k = U.pick(ks), r = RULES[name], hi = lv === 1 ? 12 : 9;
    const ab = Array.from({ length: 3 }, () => { let a = U.rint(2, hi), b = U.rint(2, hi); if (name === "kurang" || name === "selkali") a += 9; return [a, b]; }), rows = ab.map(([a, b]) => [a, b, r.f(a, b, k)]);
    G.must(new Set(ab.map(String)).size === 3 && rows.every((x) => x[2] > 0 && x[2] < 130) && ab.some(([a, b]) => a !== b));
    const full = rows.filter((_, i) => i !== R0), [a, b, c] = rows[R0], ans = rows[R0][C0];
    // tolak kalau ada angka lain yang juga cocok menurut aturan sederhana mana pun
    const all = G.matrixSolve(full, rows[R0], C0); G.must(all.length === 1 && all[0] === ans, "jawaban tidak tunggal");
    const html = `<table class="nm"><tbody>${rows.map((x, i) => `<tr>${x.map((v, j) => (i === R0 && j === C0 ? '<td class="q">?</td>' : `<td>${v}</td>`)).join("")}</tr>`).join("")}</tbody></table>`, put = (t, x, y) => t.replace(/\ba\b/, x).replace(/\bb\b/, y), rule = r.say(k), other = C0 ? a : b;
    const wr = C0 === 2 ? [r.ks ? [c / k, `Belum dikalikan ${k}.`] : k ? [c - k, "Aturannya baru setengah: langkah terakhir belum dikerjakan."] : c + 3, [a + b, "Hanya dijumlahkan."], [a * b, "Hanya dikalikan."]] : [[Math.abs(c - other), "Hanya mengurangkan dua angka yang terlihat."], [c / other, "Hanya membagi dua angka yang terlihat."], [c + other, "Menjumlahkan, padahal harus dihitung mundur."]];
    const good = [...wr, ...G.near(ans)].filter((w) => { const v = Array.isArray(w) ? w[0] : w; return v > 0 && Number.isInteger(v); }), seen = full.map((x) => `${put(rule, x[0], x[1])} = ${x[2]}`).join(", dan ");
    return G.finish({ cat: "Matriks Angka", form: ["kiri", "tengah", "kanan"][C0], q: `Setiap baris memakai aturan yang sama, dibaca dari kiri ke kanan. Angka berapa yang menggantikan tanda tanya?${html}` }, ans, good,
      `Sebut angka pertama a dan angka kedua b. Angka ketiga = <b>${rule}</b>. Cocok di kedua baris yang lengkap: ${seen}. ${C0 === 2 ? `Di baris ${R0 + 1}: ${put(rule, a, b)} = <b>${ans}</b>.` : `Di baris ${R0 + 1}, hitung mundur: ${put(rule, C0 ? a : "?", C0 ? "?" : b)} harus sama dengan ${c}, jadi tanda tanyanya <b>${ans}</b>.`}`);
  });
})();
