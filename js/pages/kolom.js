/* Penjumlahan kolom cepat. SL.kolom.run dipakai oleh halaman latihan dan oleh simulasi. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui;
  const LEN = 60; // angka per kolom, cukup panjang supaya tidak habis
  const K = (SL.kolom = {});

  /* cols: hasil kolom yang sudah selesai [{ n, ok }]. onColumn dipanggil setiap kolom selesai. Mengembalikan fungsi untuk berhenti. */
  K.run = function (host, { columns, seconds, cols = [], onColumn, onFinish }) {
    let d, ans, end, tick, stopped = false;
    host.innerHTML = `<div class="kol"><div class="spread"><b data-c></b><span class="chip timer" data-t></span></div>
      <div class="bar" aria-hidden="true"><i data-b style="transition:none"></i></div>
      <div class="kol-body"><div class="kol-list" data-list></div>
      <div class="pad" role="group" aria-label="Papan angka">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<button data-n="${x}">${x}</button>`).join("")}<button data-del aria-label="Hapus angka terakhir">⌫</button><button data-n="0">0</button></div></div>
      <p class="small center">Jumlahkan dua angka yang disorot, lalu ketik angka terakhirnya. Bisa juga dengan keyboard.</p><div class="sr-only" aria-live="polite" data-live></div></div>`;
    const $ = (s) => U.$(s, host);
    const draw = () => {
      const i = ans.length; let h = "";
      for (let k = i - 2; k <= i + 4; k++) h += `<div class="kd ${k === i || k === i + 1 ? "on" : ""}">${k >= 0 && k <= LEN ? d[k] : ""}<span class="ka ${k === i ? "now" : ""}">${k >= 0 && k < i ? ans[k] : k === i ? "?" : ""}</span></div>`;
      $("[data-list]").innerHTML = h; $("[data-live]").textContent = `${d[i]} tambah ${d[i + 1]}`;
    };
    const start = () => { d = Array.from({ length: LEN + 1 }, () => U.rint(1, 9)); ans = []; end = Date.now() + seconds * 1000; $("[data-c]").textContent = `Kolom ${cols.length + 1} dari ${columns}`; draw(); upd(); };
    const close = () => { const c = { n: ans.length, ok: ans.filter((x, i) => x === (d[i] + d[i + 1]) % 10).length }; cols.push(c); onColumn && onColumn(c); if (cols.length >= columns) { stop(); onFinish(cols); } else start(); };
    const upd = () => { const s = (end - Date.now()) / 1000; if (s <= 0) return close(); $("[data-t]").textContent = U.fmtTime(Math.ceil(s)); $("[data-b]").style.width = (s / seconds) * 100 + "%"; };
    const press = (n) => { if (stopped || Date.now() >= end) return; ans.push(n); if (ans.length >= LEN) return close(); draw(); };
    const del = () => { if (ans.length) { ans.pop(); draw(); } };
    const key = (e) => { if (document.querySelector(".modal") || e.ctrlKey || e.metaKey || e.altKey) return; if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(+e.key); } else if (e.key === "Backspace") { e.preventDefault(); del(); } };
    const stop = () => { stopped = true; clearInterval(tick); document.removeEventListener("keydown", key); };
    U.$$("[data-n]", host).forEach((b) => (b.onclick = () => press(+b.dataset.n))); $("[data-del]").onclick = del;
    document.addEventListener("keydown", key); start(); tick = setInterval(() => { if (!host.isConnected) return stop(); upd(); }, 100);
    return stop;
  };

  K.stats = function (cols) {
    const n = cols.reduce((s, c) => s + c.n, 0), ok = cols.reduce((s, c) => s + c.ok, 0), t = Math.max(1, Math.floor(cols.length / 3)), avg = (a) => a.reduce((s, c) => s + c.ok, 0) / a.length;
    return { n, ok, acc: n ? ok / n : 0, per: cols.length ? ok / cols.length : 0, first: avg(cols.slice(0, t)), last: avg(cols.slice(-t)) };
  };
  K.report = function (cols) {
    const s = K.stats(cols), W = 320, H = 120, max = Math.max(4, ...cols.map((c) => c.n)), w = W / cols.length;
    const trend = cols.length < 3 || !s.n ? "" : s.last >= s.first * 1.1 ? "Kecepatanmu naik menjelang akhir." : s.last <= s.first * 0.9 ? "Kecepatanmu menurun menjelang akhir. Coba mulai sedikit lebih santai." : "Kecepatanmu stabil dari awal sampai akhir.";
    return `<div class="grid g3"><div class="score-box"><div class="small">Benar per kolom</div><div class="kpi">${U.num(Math.round(s.per * 10) / 10)}</div></div><div class="score-box"><div class="small">Ketepatan</div><div class="kpi">${U.pct(s.acc)}%</div></div><div class="score-box"><div class="small">Total dijumlahkan</div><div class="kpi">${s.n}</div></div></div>
      <figure class="chart"><figcaption>Jawaban benar di setiap kolom</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Benar per kolom: ${cols.map((c) => c.ok).join(", ")}"><line x1="0" x2="${W}" y1="${H - 1}" y2="${H - 1}" class="gl"/>${cols.map((c, i) => { const h = (c.ok / max) * (H - 18); return `<rect x="${i * w + w * 0.12}" y="${H - 1 - h}" width="${w * 0.76}" height="${h}" class="b"/>${cols.length <= 15 ? `<text x="${i * w + w / 2}" y="${H - 6 - h}" text-anchor="middle" class="v">${c.ok}</text>` : ""}`; }).join("")}</svg></figure><p>${trend}</p>`;
  };
  K.record = function (cols) { const s = K.stats(cols); if (!s.n) return; const S = SL.state.get(), t = (S.topics["tel-jumlah"] = S.topics["tel-jumlah"] || { h: [] }); t.h.push(s.acc); if (t.h.length > 12) t.h.shift(); SL.activity.answered(cols.length); SL.activity.addXP(cols.length * 3); };

  SL.route("/latihan/kolom", "Penjumlahan Kolom", function (root) {
    const S = SL.state.get(), hist = S.kolom.slice(-8).reverse();
    root.innerHTML = `<div class="wrap narrow"><a class="back" href="#/latihan">${SL.icon("arrow")}Latihan</a><h1>Kolom angka berwaktu</h1><div data-host><section class="card">
      <p>Jumlahkan dua angka yang bersebelahan dan ketik <b>angka terakhirnya</b>. Contoh: 7 dan 8 berjumlah 15, ketik 5. Kolom berganti otomatis saat waktunya habis.</p>
      <div class="row"><label>Jumlah kolom <select data-k><option>5</option><option selected>10</option><option>20</option><option>30</option></select></label><label>Detik per kolom <select data-s><option>15</option><option selected>20</option><option>30</option></select></label></div>
      <div class="row" style="margin-top:12px"><button class="btn" data-go>Mulai</button><a class="btn ghost" href="#/pelajaran/tel-jumlah">Pelajari caranya</a></div></section>
      ${hist.length ? `<section class="card"><h2>Riwayat</h2><div class="tbl"><table class="t"><tr><th>Tanggal</th><th>Kolom</th><th>Benar per kolom</th><th>Ketepatan</th></tr>${hist.map((h) => `<tr><td>${new Date(h.at).toLocaleDateString("id-ID")}</td><td>${h.k} × ${h.s} detik</td><td>${U.num(Math.round(h.per * 10) / 10)}</td><td>${U.pct(h.acc)}%</td></tr>`).join("")}</table></div></section>` : ""}</div></div>`;
    const host = U.$("[data-host]", root);
    U.$("[data-go]", root).onclick = () => {
      const k = +U.$("[data-k]", root).value, s = +U.$("[data-s]", root).value;
      host.innerHTML = '<section class="card" data-run></section>';
      SL.onLeave(K.run(U.$("[data-run]", host), { columns: k, seconds: s, onFinish(cols) {
        const st = K.stats(cols); S.kolom.push({ at: Date.now(), k, s, per: st.per, acc: st.acc }); S.kolom = S.kolom.slice(-30); K.record(cols); SL.state.save();
        host.innerHTML = `<section class="card"><h2>Hasil</h2>${K.report(cols)}<div class="row"><button class="btn" data-again>Ulangi</button><a class="btn ghost" href="#/latihan">Latihan lain</a></div></section>`;
        U.$("[data-again]", host).onclick = SL.navigate;
      } }));
    };
  }, "practice");
})();
