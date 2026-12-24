/* Mengenal bentuk tes kepribadian. Tidak ada nilai, tidak ada jawaban ideal, dan jawaban tidak disimpan. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc, T = SL.traits, GY = (SL.gaya = {});
  const ITEMS = [...T.likert.map((x) => ["skala", x]), ...T.pairs.map((x) => ["pilih", x]), ...T.groups.map((x) => ["paling", x])], HELP = { skala: "Seberapa setuju kamu dengan pernyataan ini?", pilih: "Pilih yang lebih menggambarkan dirimu.", paling: "Pilih satu yang paling sesuai dan satu yang paling tidak sesuai." };

  GY.run = function (host, { seconds, onFinish }) {
    let i = 0, tick, over = false; const ans = {}, end = Date.now() + seconds * 1000;
    host.innerHTML = `<div class="progress-top"><span class="small" data-c></span><div class="bar"><i data-b></i></div><span class="chip timer" data-t></span></div><div class="card" data-m></div>`;
    const $ = (s) => U.$(s, host), stop = () => { over = true; clearInterval(tick); };
    const finish = () => { if (over) return; stop(); const by = {}; T.likert.forEach(([t, k, d], n) => { if (k && ans[n] !== undefined) (by[k] = by[k] || []).push([t, d, ans[n]]); });
      const clash = Object.values(by).filter((v) => v.length === 2 && ((v[0][2] > 2 && v[1][2] > 2) || (v[0][2] < 2 && v[1][2] < 2))).map((v) => v.map((x) => x[0])); onFinish({ n: i, of: ITEMS.length, clash }); };
    const next = () => { i++; if (i >= ITEMS.length) finish(); else draw(); };
    const draw = () => {
      const [kind, x] = ITEMS[i]; $("[data-c]").textContent = `${i + 1} dari ${ITEMS.length}`; $("[data-b]").style.width = (i / ITEMS.length) * 100 + "%"; const m = $("[data-m]");
      if (kind === "skala") { m.innerHTML = `<p class="small">${HELP.skala}</p><h2>${esc(x[0])}</h2><div class="scale" role="group">${T.scale.map((s, k) => `<button data-k="${k}">${s}</button>`).join("")}</div>`; U.$$("[data-k]", m).forEach((b) => (b.onclick = () => { ans[i] = +b.dataset.k; next(); })); }
      if (kind === "pilih") { m.innerHTML = `<p class="small">${HELP.pilih}</p><ul class="opts">${x.map((s, k) => `<li><button class="opt" data-k="${k}"><span class="L">${"AB"[k]}</span><span class="body">${esc(s)}</span></button></li>`).join("")}</ul>`; U.$$("[data-k]", m).forEach((b) => (b.onclick = next)); }
      if (kind === "paling") { const v = [null, null], paint = () => { m.innerHTML = `<p class="small">${HELP.paling}</p><div class="ml"><span></span><span class="c">Paling sesuai</span><span class="c">Paling tidak</span>${x.map((s, k) => `<span>${esc(s)}</span>${[0, 1].map((c) => `<span class="c"><button data-p="${k},${c}" aria-pressed="${v[c] === k}" aria-label="${esc(s)}: ${c ? "paling tidak sesuai" : "paling sesuai"}"></button></span>`).join("")}`).join("")}</div><button class="btn" data-ok style="margin-top:18px" ${v.includes(null) ? "disabled" : ""}>Lanjut</button>`;
        U.$$("[data-p]", m).forEach((b) => (b.onclick = () => { const [k, c] = b.dataset.p.split(",").map(Number); v[c] = k; if (v[1 - c] === k) v[1 - c] = null; paint(); U.$(`[data-p="${k},${c}"]`, m).focus(); })); U.$("[data-ok]", m).onclick = next; }; paint(); }
      const f = m.querySelector("button"); f && f.focus({ preventScroll: true });
    };
    const time = () => { if (!host.isConnected) return stop(); const s = (end - Date.now()) / 1000; $("[data-t]").textContent = U.fmtTime(s); if (s <= 0) finish(); };
    draw(); time(); tick = setInterval(time, 500); return stop;
  };
  GY.report = (r) => `<p>${r.n} dari ${r.of} pernyataan dijawab. Bagian ini tidak dinilai.</p>${r.clash.length ? `<p>Ada pernyataan yang isinya berlawanan, tetapi kamu jawab searah:</p><ul>${r.clash.map(([a, b]) => `<li>“${esc(a)}” dan “${esc(b)}”</li>`).join("")}</ul><p class="small">Ini tidak salah, karena orang bisa berbeda di situasi berbeda. Dalam tes sungguhan, bayangkan satu situasi yang sama, misalnya di tempat kerja, supaya jawabanmu lebih konsisten.</p>` : r.n === r.of ? '<p class="small">Pernyataan yang berlawanan kamu jawab secara konsisten.</p>' : ""}`;

  SL.route("/latihan/gaya", "Bentuk Tes Kepribadian", function (root) {
    root.innerHTML = `<div class="wrap narrow"><a class="back" href="#/latihan">${SL.icon("arrow")}Latihan</a><h1>Bentuk tes kepribadian</h1><div data-h><section class="card"><p>${ITEMS.length} pernyataan dalam tiga bentuk yang umum, sekitar 5 menit. Tidak ada nilai atau jawaban benar, dan jawabanmu tidak disimpan.</p><button class="btn" data-go>Mulai</button></section></div></div>`;
    const h = U.$("[data-h]", root); U.$("[data-go]", root).onclick = () => SL.onLeave(GY.run(h, { seconds: 600, onFinish: (r) => { h.innerHTML = `<section class="card"><h2>Selesai</h2>${GY.report(r)}<div class="row"><a class="btn" href="#/pelajaran/kep-gaya">Pelajari cara menjawab</a><a class="btn ghost" href="#/latihan">Latihan lain</a></div></section>`; } }));
  }, "practice");
})();
