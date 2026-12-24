(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc;
  const SKD = SL.sim("skd-cpns"), needs = () => SL.bankOf(Object.values(SKD.full.quota).flatMap((q) => Object.keys(q)));
  const MODES = { full: { label: "Tryout penuh", min: SKD.full.minutes, quota: () => SKD.full.quota }, mini: { label: "Tryout mini", min: SKD.mini.minutes, quota: () => SKD.mini.quota } };
  const lessonOf = SL.lessons.forTopic;

  function build(mode) {
    const Q = MODES[mode].quota(), ids = [], used = SL.state.get().used;
    for (const sub of ["TWK", "TIU", "TKP"]) for (const [tp, n] of Object.entries(Q[sub])) {
      // utamakan soal yang paling jarang dipakai dalam tryout, acak di antara yang sama
      const pool = U.shuffle(SL.bank.byTopic(tp)).sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0)).slice(0, n);
      pool.forEach((q) => { used[q.id] = (used[q.id] || 0) + 1; ids.push(q.id); });
    }
    return ids;
  }

  SL.route("/tryout", "Tryout SKD CPNS", function (root) {
    const S = SL.state.get();
    if (S.cur && !S.cur.done) return exam(root);
    const hist = S.tryouts.slice(-10);
    root.innerHTML = `<div class="wrap"><a class="back" href="#/simulasi">${SL.icon("arrow")}Simulasi</a><h1>Tryout SKD CPNS</h1><p class="muted">Jumlah soal, waktu, dan ambang batas mengikuti keputusan resmi. Soalnya kami susun sendiri, bukan soal resmi BKN.</p>
      <div class="grid g2"><section class="card"><h2>Mulai tryout</h2>
        <label class="opt-line"><input type="radio" name="m" value="full" checked><span><b>Tryout penuh</b>: 110 soal (30/35/45), 100 menit, urutan TWK → TIU → TKP.</span></label>
        <label class="opt-line"><input type="radio" name="m" value="mini"><span><b>Tryout mini</b>: 37 soal (10/12/15), 35 menit. Ambang batas diskalakan proporsional.</span></label>
        <hr class="sep"><label class="opt-line"><input type="checkbox" data-timed checked><span>Gunakan timer (otomatis selesai saat waktu habis)</span></label>
        <p class="small">Profil ambang: <b>${esc(SL.PROF[S.settings.prof].label)}</b> (ubah di <a href="#/pengaturan">Pengaturan</a>). Soal diambil acak per materi sesuai kuota kisi-kisi. Tidak ada pembahasan sampai selesai, sama seperti ujian sebenarnya.</p>
        <button class="btn" data-go>Mulai sekarang</button></section>
        <section class="card"><h2>Riwayat</h2>${hist.length ? trend(hist) + `<div class="tbl"><table class="t"><tr><th>Tanggal</th><th>Mode</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th></tr>
          ${hist.slice().reverse().map((h) => `<tr><td>${new Date(h.at).toLocaleDateString("id-ID")}</td><td>${h.mode === "full" ? "Penuh" : "Mini"}</td><td>${h.s.TWK}</td><td>${h.s.TIU}</td><td>${h.s.TKP}</td><td><b class="${h.pass ? "pass" : "fail"}">${h.total}</b></td></tr>`).join("")}</table></div>
          ${S.lastTry ? '<a class="btn sm ghost" href="#/tryout/hasil">Lihat hasil & pembahasan terakhir</a>' : ""}` : '<p class="muted">Belum ada riwayat.</p>'}</section></div>${ready(S)}</div>`;
    U.$("[data-go]", root).onclick = async (e) => {
      e.target.disabled = true;
      try { await SL.load(needs()); } catch (err) { e.target.disabled = false; return ui.toast("Soal belum bisa dimuat. Periksa internetmu."); }
      const mode = U.$("input[name=m]:checked", root).value, timed = U.$("[data-timed]", root).checked, ids = build(mode);
      S.cur = { mode, timed, ids, ans: Array(ids.length).fill(null), flag: Array(ids.length).fill(false), end: Date.now() + MODES[mode].min * 60000, prof: S.settings.prof, i: 0 };
      SL.state.save(); exam(root); window.scrollTo(0, 0);
    };
  }, "sim", () => (SL.state.get().cur ? needs() : []));

  function ready(S) {
    const R = SL.readiness(), prof = SL.PROF[S.settings.prof];
    return `<section class="card" style="margin-top:14px"><div class="spread"><h2>Perkiraan kesiapan</h2><span class="small">${esc(prof.label)}</span></div>
      <div class="grid g3">${["TWK", "TIU", "TKP"].map((s) => { const r = R[s]; return `<div><div class="spread"><span>${ui.subPill(s)} <b>${r.est ?? "-"}</b> / ${SL.MAX[s]}</span><span class="small">ambang ${prof[s]}</span></div>${ui.bar(r.est ? r.est / SL.MAX[s] : 0, s, prof[s] / SL.MAX[s])}<div class="small">data ${U.pct(r.coverage)}% materi</div></div>`; }).join("")}</div>
      <p class="small">Dihitung dari akurasi latihan terbaru per materi. Garis merah adalah ambang batas. Baru bermakna kalau datanya mendekati 100% materi.</p></section>`;
  }

  function trend(hist) {
    const W = 300, H = 80, pts = hist.map((h, i) => [hist.length === 1 ? W / 2 : (i / (hist.length - 1)) * (W - 20) + 10, H - 10 - (h.total / h.max) * (H - 20)]);
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Tren persentase skor tryout"><polyline fill="none" stroke="var(--brand)" stroke-width="2.5" points="${pts.map((p) => p.join(",")).join(" ")}"/>${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--brand)"/>`).join("")}</svg><p class="small">Tren skor (% dari maksimum).</p>`;
  }

  function exam(root) {
    const S = SL.state.get(), C = S.cur, Q = C.ids.map((id) => SL.bank.byId[id]);
    let tick;
    root.innerHTML = `<div class="wrap"><div class="spread nowrap exam-top"><h1>${MODES[C.mode].label}</h1><div class="row"><span class="chip timer" data-timer>--:--</span><span class="chip" data-count></span></div></div>
      <div class="cat"><section class="card" data-main></section><aside class="card"><div data-grid></div>
      <div class="small" style="margin-top:8px">Bulatan hitam sudah dijawab, kuning ragu-ragu.</div>
      <button class="btn block" data-finish>Selesai ujian</button>
      <button class="btn ghost block" style="margin-top:8px" data-quit>Simpan & keluar</button></aside></div></div>`;
    const render = () => {
      const q = Q[C.i], a = C.ans[C.i];
      U.$("[data-main]", root).innerHTML = `<div class="q-head"><div class="row">${ui.subPill(q.sub)}<b>Soal ${C.i + 1}</b></div><span class="small">${C.i + 1}/${Q.length}</span></div>
        <div class="q-text">${q.q}</div>${ui.optList(q, (o, j) => (a === j ? "sel" : ""))}
        <div class="row nav-q"><button class="btn ghost" data-tprev ${C.i === 0 ? "disabled" : ""}>Kembali</button>
        <button class="btn ${C.flag[C.i] ? "pencil" : "ghost"}" data-flag aria-pressed="${C.flag[C.i]}">Ragu-ragu</button><button class="btn" data-tnext ${C.i === Q.length - 1 ? "disabled" : ""}>Lanjut</button></div>`;
      U.$$("[data-j]", root).forEach((b) => (b.onclick = () => { C.ans[C.i] = +b.dataset.j; SL.state.save(); render(); grid(); }));
      U.$("[data-tprev]", root).onclick = () => { C.i--; render(); grid(); };
      U.$("[data-tnext]", root).onclick = () => { C.i++; render(); grid(); };
      U.$("[data-flag]", root).onclick = () => { C.flag[C.i] = !C.flag[C.i]; SL.state.save(); render(); grid(); };
    };
    const grid = () => {
      let h = "", last = "";
      Q.forEach((q, k) => { if (q.sub !== last) { if (last) h += "</div>"; h += `<div class="small" style="font-weight:800;margin:8px 0 4px;color:var(--${q.sub.toLowerCase()})">${q.sub}</div><div class="cgrid">`; last = q.sub; }
        h += `<button class="cell ${C.flag[k] ? "flag" : C.ans[k] !== null ? "ans" : ""} ${k === C.i ? "cur" : ""}" data-k="${k}" aria-label="Soal ${k + 1}${C.ans[k] !== null ? ", dijawab" : ""}${C.flag[k] ? ", ragu-ragu" : ""}">${k + 1}</button>`; });
      U.$("[data-grid]", root).innerHTML = h + "</div>";
      U.$$("[data-k]", root).forEach((b) => (b.onclick = () => { C.i = +b.dataset.k; SL.state.save(); render(); grid(); }));
      U.$("[data-count]", root).textContent = `Terjawab ${C.ans.filter((x) => x !== null).length}/${Q.length}`;
    };
    const timer = () => {
      const el = U.$("[data-timer]", root); if (!el) return clearInterval(tick);
      if (!C.timed) { el.textContent = "Tanpa timer"; return; }
      const s = (C.end - Date.now()) / 1000; el.textContent = U.fmtTime(s); el.classList.toggle("low", s < 300);
      if (s <= 0) { clearInterval(tick); finish(root); }
    };
    U.$("[data-finish]", root).onclick = async () => {
      const un = C.ans.filter((x) => x === null).length, fl = C.flag.filter(Boolean).length;
      if (await ui.confirm("Akhiri tryout?", `Belum dijawab: <b>${un}</b>. Ragu-ragu: <b>${fl}</b>. Ingat: tidak ada nilai minus, jadi lebih baik jawab semua.`, "Ya, selesai", true)) finish(root);
    };
    U.$("[data-quit]", root).onclick = () => { SL.state.save(); SL.go("#/simulasi"); ui.toast("Tryout disimpan. Lanjutkan dari halaman Simulasi."); };
    const key = (e) => { if (!root.isConnected || !S.cur) return; if (document.querySelector(".modal")) return;
      const k = e.key.toLowerCase(); if ("abcde".includes(k) && k.length === 1) { C.ans[C.i] = "abcde".indexOf(k); SL.state.save(); render(); grid(); }
      if (e.key === "ArrowRight" && C.i < Q.length - 1) { C.i++; render(); grid(); } if (e.key === "ArrowLeft" && C.i > 0) { C.i--; render(); grid(); } };
    document.addEventListener("keydown", key);
    document.body.classList.add("focus"); SL.onLeave(() => { document.body.classList.remove("focus"); clearInterval(tick); document.removeEventListener("keydown", key); });
    render(); grid(); timer(); tick = setInterval(timer, 1000);
  }

  function finish(root) {
    const S = SL.state.get(), C = S.cur; if (!C) return;
    const Q = C.ids.map((id) => SL.bank.byId[id]);
    const s = { TWK: 0, TIU: 0, TKP: 0 }, by = {};
    Q.forEach((q, k) => { const a = C.ans[k]; const p = SL.bank.points(q, a); s[q.sub] += p;
      by[q.topic] = by[q.topic] || { n: 0, pts: 0, max: 0 }; by[q.topic].n++; by[q.topic].pts += p; by[q.topic].max += 5;
      if (a !== null) SL.bank.record(q, a); });
    const scale = C.mode === "full" ? 1 : { TWK: 10 / 30, TIU: 12 / 35, TKP: 15 / 45 };
    const prof = SL.PROF[C.prof], th = {}; for (const k of ["TWK", "TIU", "TKP"]) th[k] = Math.ceil(prof[k] * (C.mode === "full" ? 1 : scale[k]));
    const max = Q.length * 5, total = s.TWK + s.TIU + s.TKP, pass = ["TWK", "TIU", "TKP"].every((k) => s[k] >= th[k]);
    S.tryouts.push({ at: Date.now(), mode: C.mode, s, total, max, pass });
    S.lastTry = { ids: C.ids, ans: C.ans, s, th, by, mode: C.mode, prof: C.prof, total, max, pass };
    S.cur = null; SL.state.save(); SL.activity.addXP(C.mode === "full" ? 100 : 40);
    if (pass) ui.celebrate();
    SL.go("#/tryout/hasil");
  }

  SL.route("/tryout/hasil", "Hasil Tryout", function (root) {
    const S = SL.state.get(), T = S.lastTry;
    if (!T) { root.innerHTML = `<div class="wrap"><h1>Belum ada hasil</h1><a class="btn" href="#/tryout">Mulai tryout</a></div>`; return; }
    const Q = T.ids.map((id) => SL.bank.byId[id]);
    const maxS = { TWK: 0, TIU: 0, TKP: 0 }; Q.forEach((q) => (maxS[q.sub] += 5));
    const weak = Object.entries(T.by).map(([t, v]) => [t, v.pts / v.max]).sort((a, b) => a[1] - b[1]).slice(0, 4);
    root.innerHTML = `<div class="wrap"><h1>Hasil ${T.mode === "full" ? "tryout penuh" : "tryout mini"}</h1>
      <p style="font-size:1.1rem">${T.pass ? '<span class="pass">Memenuhi seluruh ambang batas</span>' : '<span class="fail">Belum memenuhi seluruh ambang batas</span>'} <span class="small">(${esc(SL.PROF[T.prof].label)}${T.mode === "mini" ? ", ambang diskalakan" : ""})</span></p>
      <div class="grid g4">${["TWK", "TIU", "TKP"].map((k) => `<div class="score-box"><div class="small">${k} · ambang ${T.th[k]}</div><div class="kpi">${T.s[k]}<span class="small"> / ${maxS[k]}</span></div>
        <div class="${T.s[k] >= T.th[k] ? "pass" : "fail"}">${T.s[k] >= T.th[k] ? "Lulus ambang" : "Kurang " + (T.th[k] - T.s[k])}</div>${ui.bar(T.s[k] / maxS[k], k, T.th[k] / maxS[k])}</div>`).join("")}
        <div class="score-box"><div class="small">Total</div><div class="kpi">${T.total}<span class="small"> / ${T.max}</span></div><div class="small">${T.ans.filter((a) => a !== null).length} dijawab</div></div></div>
      <div class="grid g2" style="margin-top:14px"><section class="card"><h2>Prioritas belajar</h2><ol>${weak.map(([t, r]) => { const l = lessonOf(t); return `<li>${l ? `<a href="#/pelajaran/${l.id}">${esc(l.title)}</a>` : t}: ${U.pct(r)}%</li>`; }).join("")}</ol>
        <p class="small">Materi dengan skor terendah pada tryout ini. Soal yang salah sudah masuk Ulasan.</p></section>
        <section class="card"><h2>Rincian per materi</h2><div class="tbl"><table class="t"><tr><th>Materi</th><th>Skor</th></tr>${Object.entries(T.by).map(([t, v]) => { const l = lessonOf(t); return `<tr><td>${l ? esc(l.title) : t}</td><td>${v.pts}/${v.max}</td></tr>`; }).join("")}</table></div></section></div>
      <section class="card" style="margin-top:14px"><div class="spread"><h2>Pembahasan</h2><div class="seg" role="group" aria-label="Filter">${[["all", "Semua"], ["wrong", "Salah/kosong"], ["TWK", "TWK"], ["TIU", "TIU"], ["TKP", "TKP"]].map(([f, n], i) => `<button data-f="${f}" aria-pressed="${i === 0}">${n}</button>`).join("")}</div></div><div data-rev></div></section>
      <div class="row" style="margin-top:14px"><a class="btn" href="#/tryout">Tryout lagi</a><a class="btn ghost" href="#/latihan/salah">Latih kesalahan</a></div></div>`;
    const rev = (f) => {
      U.$("[data-rev]", root).innerHTML = Q.map((q, k) => [q, k]).filter(([q, k]) => f === "all" || (f === "wrong" ? !(T.ans[k] !== null && SL.bank.isCorrect(q, T.ans[k])) : q.sub === f)).map(([q, k]) => {
        return ui.reviewItem(q, T.ans[k], k); }).join("") || '<p class="empty">Tidak ada soal untuk filter ini.</p>';
    };
    U.$$("[data-f]", root).forEach((b) => (b.onclick = () => { U.$$("[data-f]", root).forEach((x) => x.setAttribute("aria-pressed", x === b)); rev(b.dataset.f); }));
    rev("all");
  }, "sim", () => (SL.state.get().lastTry ? needs() : []));
})();
