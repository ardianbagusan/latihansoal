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
  G.def("tiu-deret", (lv) => {
    const f = G.family(deret, lv); G.must(new Set(f.show).size === f.show.length);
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
  G.def("tiu-berhitung", (lv) => { const f = G.family(hitung, lv); return G.finish({ cat: "Berhitung", q: f.q }, f.ans, usable(f.wr), f.exp); });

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
  G.def("tiu-cerita", (lv) => { const f = G.family(cerita, lv); return G.finish({ cat: "Soal Cerita", q: f.q }, f.ans, usable(f.wr), f.exp); });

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
    [[1, 2], function rerata() {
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
    [[3], function tumbuh() {
      const c = U.pick(CTX), rows = U.shuffle([20, 40, 50, 80, 100, 120, 60]).slice(0, 5).map((b) => [b, int(b * (1 + U.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]) / 100))]);
      const g = rows.map(([a, b]) => (b - a) / a), s = g.slice().sort((a, b) => b - a), add = rows.map(([a, b]) => b - a), i = g.indexOf(s[0]), j = add.indexOf(Math.max(...add)); G.must(s[0] - s[1] > 0.04 && i !== j);
      return { q: table(c, ["Tahun lalu", "Tahun ini"], rows) + `${c[2]} mana yang <b>persentase</b> kenaikannya paling besar?`, ans: c[3][i], wr: c[3].map((n, k) => [n, `${rows[k][1] - rows[k][0]} ÷ ${rows[k][0]} = ${N(Math.round(g[k] * 1000) / 10)}%${k === j ? ". Tambahannya paling banyak, tetapi persentasenya bukan yang terbesar." : ""}`]), exp: `Bagi kenaikan dengan nilai tahun lalu. ${c[3][i]}: ${add[i]} ÷ ${rows[i][0]} = <b>${N(Math.round(g[i] * 1000) / 10)}%</b>, paling besar. ${c[3][j]} bertambah paling banyak (${add[j]}), tetapi persentasenya hanya ${N(Math.round(g[j] * 1000) / 10)}%.` };
    }],
    [[3], function proyeksi() {
      const c = U.pick(CTX), d = grid(4, 2, 6, 20), i = U.rint(0, 3), base = U.pick([40, 50, 80, 100, 160, 200]), p = U.pick([10, 20, 25, 50]), b = int(base * (1 + p / 100)), ans = int(b * (1 + p / 100)); d[i] = [base, b];
      return { q: table(c, ["Tahun lalu", "Tahun ini"], d) + `Jika tahun depan ${c[2]} ${c[3][i]} naik dengan <b>persentase yang sama</b> seperti tahun ini, berapa nilainya tahun depan?`, ans, wr: [[b + (b - base), "Menambah jumlah yang sama, bukan persentase yang sama."], ans + 5, ans - 5, ans + 10, ans + 2], exp: `Kenaikan tahun ini: ${b - base} ÷ ${base} = ${p}%. Tahun depan: ${b} × ${N(1 + p / 100)} = <b>${ans}</b>.` };
    }],
    [[2, 3], function rasioDua() {
      const c = U.pick(CTX), d = grid(4, 4, 4, 24), [i, j] = U.shuffle([0, 1, 2, 3]), A = d[i].reduce((a, b) => a + b, 0), B = d[j].reduce((a, b) => a + b, 0), g = gcd(A, B), n1 = A / g, n2 = B / g; G.must(n1 < 13 && n2 < 13 && n1 !== n2);
      return { q: table(c, Q4s, d) + `T1 sampai T4 adalah triwulan. Berapa perbandingan total setahun ${c[2]} ${c[3][i]} dengan ${c[2]} ${c[3][j]}?`, ans: `${n1} : ${n2}`, wr: [[`${n2} : ${n1}`, "Urutannya terbalik."], `${n1 + 1} : ${n2}`, `${n1} : ${n2 + 1}`, `${n1 + 1} : ${n2 + 1}`, `${n1 + 2} : ${n2}`], exp: `${c[3][i]}: ${A}. ${c[3][j]}: ${B}. Bagi keduanya dengan ${g}: <b>${n1} : ${n2}</b>.` };
    }],
  ];
  G.def("num-tabel", (lv) => {
    const f = G.family(tabel, lv), ok = f.wr.filter((w) => { const v = Array.isArray(w) ? w[0] : w; return typeof v === "string" ? !/ : 0$|^0 : /.test(v) && v !== "naik 0%" && v !== "turun 0%" : v > 0; });
    return G.finish({ cat: "Tabel dan Diagram", q: f.q }, f.ans, ok, f.exp);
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
  G.def("num-matriks", (lv) => {
    const [name, ks] = U.pick(BYLV[lv]), k = U.pick(ks), r = RULES[name], hi = lv === 1 ? 12 : 9;
    const ab = Array.from({ length: 3 }, () => { let a = U.rint(2, hi), b = U.rint(2, hi); if (name === "kurang" || name === "selkali") { a += 9; } return [a, b]; });
    const rows = ab.map(([a, b]) => [a, b, r.f(a, b, k)]);
    G.must(new Set(ab.map(String)).size === 3 && rows.every((x) => x[2] > 0 && x[2] < 130) && ab.some(([a, b]) => a !== b));
    const [a, b, ans] = rows[2];
    // Tolak kalau aturan sederhana lain juga cocok di dua baris pertama tetapi memberi jawaban berbeda
    G.must(G.matrixFits(rows.slice(0, 2)).every((f) => f(a, b) === ans), "aturan lain juga cocok");
    const cell = (v) => `<td>${v}</td>`, html = `<table class="nm"><tbody>${rows.map((x, i) => `<tr>${cell(x[0])}${cell(x[1])}${i === 2 ? '<td class="q">?</td>' : cell(x[2])}</tr>`).join("")}</tbody></table>`;
    const wr = [r.ks ? [ans / k, `Belum dikalikan ${k}.`] : k ? [ans - k, "Aturannya baru setengah: langkah terakhir belum dikerjakan."] : ans + 3, [a + b, "Hanya dijumlahkan."], [a * b, "Hanya dikalikan."], ...G.near(ans)].filter((w) => (Array.isArray(w) ? w[0] : w) > 0);
    return G.finish({ cat: "Matriks Angka", q: `Setiap baris memakai aturan yang sama. Angka berapa yang menggantikan tanda tanya?${html}` }, ans, wr,
      `Sebut angka pertama a dan angka kedua b. Angka ketiga = <b>${r.say(k)}</b>. Baris 1: a = ${rows[0][0]}, b = ${rows[0][1]}, hasilnya ${rows[0][2]}. Baris 2: a = ${rows[1][0]}, b = ${rows[1][1]}, hasilnya ${rows[1][2]}. Baris 3: a = ${a}, b = ${b}, hasilnya <b>${ans}</b>.`);
  });
})();
