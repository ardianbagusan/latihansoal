/* Simulasi berwaktu. Bentuknya dibaca dari content/simulations/*.json atau dari halaman Rakit simulasi.
   Jenis bagian: biasa (mix), memori (menghafal lalu menjawab), kolom, dan gaya (kepribadian, tanpa nilai). */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc, icon = SL.icon;
  const NOTICE = '<p class="notice">Simulasi ini kami rancang sendiri untuk latihan. Soalnya bukan soal asli dari perusahaan mana pun, dan format tes yang kamu hadapi bisa berbeda.</p>';
  const secTime = ui.secTime, secCount = (s) => (s.type === "kolom" ? `${s.columns} kolom` : s.type === "memori" ? `${s.sets.length * s.perSet} soal` : s.type === "gaya" ? "tanpa nilai" : `${s.count} soal`);
  const total = (c) => c.sections.reduce((t, s) => t + secTime(s), 0), long = (s) => (s >= 5400 ? `${Math.floor(s / 3600)} jam ${Math.round((s % 3600) / 60)} menit` : U.mins(s));
  const fixedBanks = (c) => SL.bankOf(c.sections.flatMap((s) => Object.keys(s.mix || {})).filter((t) => !SL.topics[t].gen)), running = () => { const s = SL.state.get().sim; return s && SL.sim(s.id) ? s : null; };
  const kolVal = (x) => U.num(Math.round(x * 10) / 10), back = `<a class="back" href="#/simulasi">${icon("arrow")}Simulasi</a>`;

  /* ---------------- memilih soal ---------------- */
  function pick(sec, levels, seen) {
    const used = SL.state.get().used, out = [];
    for (const [t, n] of Object.entries(sec.mix)) {
      if (!SL.topics[t].gen) { // soal tetap: yang paling jarang dipakai dulu
        U.shuffle(SL.bank.byTopic(t)).sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0)).slice(0, n).forEach((q) => { used[q.id] = (used[q.id] || 0) + 1; out.push([2, q.id]); }); continue;
      }
      for (let k = 0, tries = 0; k < n && tries < n * 30; tries++) { const lv = levels[k % levels.length], q = SL.gen.next(t, lv); if (q && !seen.has(q.sig)) { seen.add(q.sig); out.push([lv, q.id]); k++; } }
    }
    const list = U.shuffle(out).sort((a, b) => a[0] - b[0]).map((x) => x[1]); // dari mudah ke sulit
    const read = list.filter((x) => x.startsWith("ver-bac")).sort(); return list.filter((x) => !x.startsWith("ver-bac")).concat(read); // bacaan yang sama berdekatan
  }
  function start(cfg) {
    const S = SL.state.get(), seen = new Set(), lv = cfg.levels || [1, 2, 2, 3], blank = (ids) => ({ ids, ans: ids.map(() => null), flag: ids.map(() => false), i: 0 });
    S.sim = { id: cfg.id, sec: 0, phase: "intro", at: Date.now(), data: cfg.sections.map((s) => (s.type === "kolom" ? { cols: [] } : s.type === "gaya" ? { gaya: null } : s.type === "memori" ? blank(s.sets.flatMap((t) => SL.gen.makeSet(t, Math.min(2, Math.max(...lv)), s.perSet).map((q) => q.id))) : blank(pick(s, lv, seen)))) };
    SL.state.save();
  }

  /* ---------------- daftar ---------------- */
  SL.route("/simulasi", "Simulasi", function (root) {
    const S = SL.state.get(), cur = running(), t = SL.track(), all = SL.sims.filter((s) => s.kind === "simulasi").sort((a, b) => a.order - b.order), skd = SL.sim("skd-cpns"), first = t ? t.sims.map(SL.sim) : [...all, skd], rest = t ? [...all, skd].filter((s) => !first.includes(s)) : [];
    const last = (id) => { const h = S.sims.filter((x) => x.id === id).pop(); return h ? ` Terakhir: ${h.secs.filter((s) => s.n).map((s) => `${esc(s.name)} ${s.ok}/${s.n}`).join(", ")}.` : ""; };
    const row = (c) => `<li class="sim-row"><div><h2>${esc(c.title)}</h2><p>${c.kind === "skd" ? "Format resmi: TWK, TIU, dan TKP. Ada juga versi mini 35 menit." : esc(c.desc)}${last(c.id)}</p></div><div>${ui.comp(c)}</div><div class="row"><a class="btn ${c.custom ? "sm" : ""}" href="${c.kind === "skd" ? "#/tryout" : "#/simulasi/" + c.id}" aria-label="Buka ${esc(c.title)}">Buka</a>${c.custom ? `<a class="btn sm ghost" href="#/rakit/${c.id}">Ubah</a><button class="icon-btn" data-rm="${c.id}" aria-label="Hapus ${esc(c.title)}">${icon("trash")}</button>` : ""}</div></li>`;
    root.innerHTML = `<div class="wrap"><div class="spread head"><div class="grow"><h1>Simulasi</h1><p>Tes berwaktu, dibahas setelah selesai. Soalnya baru setiap kali kamu mulai.</p></div><a class="btn pencil" href="#/rakit">${icon("build")}Rakit sendiri</a></div>
      ${cur ? `<div class="card hl"><div class="spread"><div><b>${esc(SL.sim(cur.id).title)}</b><div class="small">Belum selesai, bagian ${cur.sec + 1} dari ${cur.data.length}</div></div><a class="btn sm" href="#/simulasi/${cur.id}">Lanjutkan</a></div></div>` : ""}
      ${S.custom.length ? `<h2 class="mt">Rakitanmu</h2><ul class="plain">${S.custom.slice().reverse().map(row).join("")}</ul>` : ""}${t || S.custom.length ? `<h2 class="mt">${t ? "Untuk jalur " + esc(t.short) : "Siap pakai"}</h2>` : ""}<ul class="plain">${first.map(row).join("")}</ul>
      ${rest.length ? `<h2 class="mt">Simulasi lain</h2><ul class="plain">${rest.map(row).join("")}</ul>` : ""}<div class="card" style="margin-top:28px;background:var(--wash);border:none"><div class="spread"><div><b>Belum tahu kemampuanmu di mana?</b><div class="small">Tes diagnostik: 15 soal, 18 menit</div></div><a class="btn sm" href="#/simulasi/diagnostik">Mulai</a></div></div>${NOTICE}</div>`;
    U.$$("[data-rm]", root).forEach((b) => (b.onclick = async () => { const c = SL.sim(b.dataset.rm); if (await ui.confirm("Hapus rakitan ini?", `“${esc(c.title)}” akan dihapus dari perangkat ini.`, "Hapus", true)) { S.custom = S.custom.filter((x) => x.id !== c.id); if (S.sim && S.sim.id === c.id) S.sim = null; SL.state.save(); SL.navigate(); } }));
  }, "sim");

  /* ---------------- hasil ---------------- */
  SL.route("/simulasi/hasil", "Hasil Simulasi", function (root) {
    const T = SL.state.get().lastSim, cfg = T && (SL.sim(T.id) || T.cfg);
    if (!cfg) { root.innerHTML = '<div class="wrap narrow"><h1>Belum ada hasil</h1><p class="muted">Selesaikan satu simulasi untuk melihat hasilnya di sini.</p><a class="btn" href="#/simulasi">Pilih simulasi</a></div>'; return; }
    const items = [], by = {}; T.data.forEach((d, s) => (d.ids || []).forEach((id, k) => { const q = SL.q(id); if (q) items.push({ q, a: d.ans[k], k, s }); }));
    items.forEach(({ q, a }) => { const t = (by[q.topic] = by[q.topic] || { n: 0, ok: 0 }); t.n++; if (a != null && SL.bank.isCorrect(q, a)) t.ok++; });
    T.data.forEach((d) => { if (d.cols && d.cols.length) { const st = SL.kolom.stats(d.cols); by["tel-jumlah"] = { n: st.n, ok: st.ok }; } });
    const diag = cfg.kind === "diagnostik", rank = Object.entries(by).filter(([, v]) => v.n).map(([t, v]) => [t, v.ok / v.n, v]).sort((a, b) => a[1] - b[1]), weak = rank.filter((x) => x[1] < 0.8).slice(0, 3), mods = {};
    rank.forEach(([t, , v]) => { const m = SL.topics[t].module, x = (mods[m] = mods[m] || { n: 0, ok: 0 }); x.n += v.n; x.ok += v.ok; });
    const box = T.data.map((d, i) => { const c = cfg.sections[i], h = `<b>${esc(c.name)}</b>`; if (c.type === "gaya") return `<div class="score-box">${h}<div class="small">Tidak dinilai</div></div>`; if (d.cols) { const st = SL.kolom.stats(d.cols); return `<div class="score-box">${h}<div class="kpi">${kolVal(st.per)}</div><div class="small">benar per kolom, ketepatan ${U.pct(st.acc)}%</div></div>`; }
      const s = T.secs[i], ranked = c.skill === "situasional"; return `<div class="score-box">${h}<div class="kpi">${s.ok}<span class="small"> dari ${s.n}</span></div>${ui.bar(s.ok / s.n)}<div class="small">${ranked ? "pilihan terbaik. " : ""}${s.ans} dijawab, ${U.fmtTime(s.used)} dari ${U.fmtTime(c.seconds)}</div></div>`; }).join("");
    root.innerHTML = `<div class="wrap"><div class="head"><h1>Hasil ${esc(cfg.title)}</h1>${diag ? "" : `<p>${new Date(T.at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>`}</div>${diag ? `<section class="card">${Object.entries(mods).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([m, v]) => `<div class="mrow"><span>${esc(SL.module(m).title)}</span>${ui.bar(v.ok / v.n)}<b>${v.ok}/${v.n}</b></div>`).join("")}<p class="small">Baru petunjuk awal, karena setiap keterampilan hanya diwakili beberapa soal.</p></section>` : `<div class="grid g3">${box}</div>`}
      <section class="mt"><h2>Latih ini berikutnya</h2>${weak.length ? `<ul class="list">${weak.map(([t, , v]) => { const l = SL.lessons.forTopic(t); return `<li><div class="item t"><span class="grow"><b>${esc(l.title)}</b><span class="small">${v.ok} dari ${v.n} benar</span></span><span class="row"><a class="btn sm" href="#/pelajaran/${l.id}">Pelajari</a><a class="btn sm ghost" href="#/latihan/topik-${t}">Latih</a></span></div></li>`; }).join("")}</ul>` : "<p>Semua jenis soal di atas 80%. Coba simulasi lain atau latihan tingkat 3.</p>"}</section>
      ${T.data.map((d, i) => (d.cols && d.cols.length ? `<section class="mt"><h2>${esc(cfg.sections[i].name)}</h2>${SL.kolom.report(d.cols)}</section>` : d.gaya ? `<section class="mt"><h2>${esc(cfg.sections[i].name)}</h2>${SL.gaya.report(d.gaya)}</section>` : "")).join("")}
      <section class="mt"><div class="spread"><h2>Pembahasan</h2><div class="seg" role="group" aria-label="Saring soal"><button data-f="wrong" aria-pressed="true">Salah dan kosong</button><button data-f="all" aria-pressed="false">Semua</button></div></div><div data-rev></div></section>${NOTICE}<div class="row"><a class="btn" href="#/simulasi/${cfg.id}">Ulangi dengan soal baru</a><a class="btn ghost" href="#/simulasi">Simulasi lain</a></div></div>`;
    const rev = (f) => (U.$("[data-rev]", root).innerHTML = cfg.sections.map((c, s) => { const l = items.filter((x) => x.s === s && (f === "all" || x.a == null || !SL.bank.isCorrect(x.q, x.a))); return l.length ? `${cfg.sections.length > 1 ? `<h3 style="margin-top:22px">${esc(c.name)}</h3>` : ""}${l.map((x) => ui.reviewItem(x.q, x.a, x.k)).join("")}` : ""; }).join("") || '<p class="empty">Tidak ada. Semua jawabanmu benar.</p>');
    U.$$("[data-f]", root).forEach((b) => (b.onclick = () => { U.$$("[data-f]", root).forEach((x) => x.setAttribute("aria-pressed", x === b)); rev(b.dataset.f); })); rev("wrong");
  }, "sim", () => { const T = SL.state.get().lastSim; return T ? SL.bankFor(T.data.flatMap((d) => d.ids || [])) : []; });

  /* ---------------- pengantar ---------------- */
  SL.route("/simulasi/:id", (id) => (SL.sim(id) ? SL.sim(id).title : "Simulasi"), function (root, id) {
    const cfg = SL.sim(id); if (!cfg) return SL.go("#/simulasi"); if (cfg.kind === "skd") return SL.go("#/tryout");
    const cur = running(); if (cur && cur.id === id) return step(root);
    root.innerHTML = `<div class="wrap narrow">${back}<div class="head"><h1>${esc(cfg.title)}</h1><p>${esc(cfg.desc)}</p></div>${cfg.sections.length > 1 ? ui.comp(cfg, false) : ""}<ul class="list" style="margin-top:14px">${cfg.sections.map((s) => `<li class="item"><span class="mi" style="width:38px;height:38px">${icon(s.skill === "campuran" ? "guide" : s.skill)}</span><span class="grow"><b>${esc(s.name)}</b><span class="small">${secCount(s)}</span></span><span>${U.mins(secTime(s))}</span></li>`).join("")}<li class="item"><b class="grow">Total</b><b>${long(total(cfg))}</b></li></ul>
      <ul class="small" style="padding-left:20px;margin:18px 0"><li>Waktu setiap bagian mulai saat kamu menekan “Mulai bagian”.</li><li>Bagian yang sudah selesai tidak bisa dibuka lagi sampai akhir.</li><li>Tidak ada nilai minus, jadi jangan biarkan kosong.</li><li>Kalau halaman tertutup, kamu bisa melanjutkan. Waktu bagian yang sedang berjalan tetap berjalan.</li></ul>
      ${cur ? `<p class="callout trap"><b>${esc(SL.sim(cur.id).title)}</b> belum selesai. Memulai yang ini akan menghapusnya.</p>` : ""}<div class="row"><button class="btn" data-go>Siapkan soal</button>${cfg.custom ? `<a class="btn ghost" href="#/rakit/${cfg.id}">Ubah susunan</a>` : ""}</div>${NOTICE}</div>`;
    U.$("[data-go]", root).onclick = (e) => { e.target.disabled = true; e.target.textContent = "Menyiapkan soal …"; setTimeout(() => { start(cfg); step(root); }, 30); };
  }, "sim", (id) => { const c = SL.sim(id); return c && c.kind !== "skd" ? fixedBanks(c) : []; });

  /* ---------------- menjalankan bagian demi bagian ---------------- */
  const focusOn = (stop) => { document.body.classList.add("focus"); SL.onLeave(() => { document.body.classList.remove("focus"); stop && stop(); }); };
  const cancel = async () => { if (await ui.confirm("Batalkan simulasi?", "Jawaban di simulasi ini akan dihapus. Progres lain tidak berubah.", "Batalkan simulasi", true)) { SL.state.get().sim = null; SL.state.save(); SL.go("#/simulasi"); } };
  function step(root) {
    SL.leave(); window.scrollTo(0, 0);
    const S = SL.state.get(), T = running(); if (!T) return SL.go("#/simulasi");
    const cfg = SL.sim(T.id), sec = cfg.sections[T.sec], d = T.data[T.sec];
    if (!sec || !d || (d.ids && d.ids.some((x) => !SL.q(x)))) { S.sim = null; SL.state.save(); ui.toast("Isi situs sudah diperbarui, jadi simulasi lama tidak bisa dilanjutkan.", 5000); return SL.go("#/simulasi"); }
    if (T.phase === "intro") {
      const how = sec.type === "kolom" ? `Jumlahkan dua angka yang disorot dan ketik angka terakhir hasilnya. Kolom berganti otomatis setiap ${sec.secondsPerColumn} detik.` : sec.type === "memori" ? `Kamu mendapat ${U.mins(sec.study)} untuk menghafal. Setelah itu datanya disembunyikan dan kamu menjawab ${secCount(sec)} dalam ${U.mins(sec.seconds)}.` : sec.type === "gaya" ? "Jawab sesuai kebiasaanmu. Tidak ada jawaban benar atau salah, dan bagian ini tidak dinilai." : sec.skill === "situasional" ? "Pilih tindakan yang menurutmu paling tepat." : `Rata-rata ${U.num(Math.round(sec.seconds / sec.count))} detik per soal. Tandai yang ragu dan kembali lagi kalau masih ada waktu.`;
      root.innerHTML = `<div class="wrap narrow"><p class="muted">${esc(cfg.title)}, bagian ${T.sec + 1} dari ${cfg.sections.length}</p><h1>${esc(sec.name)}</h1>${cfg.sections.length > 1 ? `<div class="bar" style="margin:16px 0 22px"><i style="width:${(T.sec / cfg.sections.length) * 100}%"></i></div>` : ""}<div class="row" style="gap:34px;margin-bottom:14px"><div><div class="kpi">${secCount(sec)}</div></div><div><div class="kpi">${U.mins(secTime(sec))}</div></div></div><p>${how}</p>${T.sec && cfg.sections.length > 3 ? '<p class="muted">Boleh istirahat dulu. Waktu belum berjalan.</p>' : ""}
        <div class="row" style="margin-top:22px"><button class="btn" data-run>${d.cols && d.cols.length ? "Lanjutkan dari kolom " + (d.cols.length + 1) : "Mulai bagian"}</button><button class="btn ghost" data-stop>Batalkan simulasi</button></div></div>`;
      U.$("[data-run]", root).onclick = () => { if (sec.type === "memori") { T.phase = "study"; d.studyEnd = Date.now() + sec.study * 1000; } else begin(T, d, sec); SL.state.save(); step(root); }; U.$("[data-stop]", root).onclick = cancel;
      const h = U.$("h1", root); h.tabIndex = -1; h.focus({ preventScroll: true }); return;
    }
    if (T.phase === "study") {
      const go = () => { begin(T, d, sec); SL.state.save(); step(root); }, sets = [...new Map(d.ids.map((id) => [SL.q(id).set, SL.q(id).study])).values()]; if (Date.now() >= d.studyEnd) return go();
      root.innerHTML = `<div class="wrap narrow"><div class="spread exam-top"><h1>Hafalkan</h1><span class="chip timer" role="timer" data-t></span></div>${sets.map((x) => `<section class="card">${x}</section>`).join("")}<button class="btn" data-go style="margin-top:18px">Saya siap menjawab</button></div>`;
      const time = () => { const s = (d.studyEnd - Date.now()) / 1000, e = U.$("[data-t]", root); if (!e) return clearInterval(iv); e.textContent = U.fmtTime(s); if (s <= 0) { clearInterval(iv); go(); } }, iv = setInterval(time, 300); focusOn(() => clearInterval(iv)); time(); U.$("[data-go]", root).onclick = go; return;
    }
    if (sec.type === "kolom" || sec.type === "gaya") {
      root.innerHTML = `<div class="wrap narrow"><h1>${esc(sec.name)}</h1><section ${d.cols ? 'class="card"' : ""} data-run></section></div>`; const host = U.$("[data-run]", root);
      const stop = d.cols ? SL.kolom.run(host, { columns: sec.columns, seconds: sec.secondsPerColumn, cols: d.cols, onColumn: () => SL.state.save(), onFinish: () => next(root) }) : SL.gaya.run(host, { seconds: sec.seconds, onFinish: (r) => { d.gaya = r; next(root); } });
      T.phase = "intro"; SL.state.save(); return focusOn(stop); // kalau halaman ditutup, lanjut lewat layar pengantar
    }
    if (Date.now() >= d.end) { ui.toast(`Waktu bagian ${sec.name} sudah habis.`, 4000); return next(root); }
    exam(root, T, cfg, sec, d);
  }
  const begin = (T, d, sec) => { T.phase = "run"; if (d.ids) { d.start = Date.now(); d.end = d.start + sec.seconds * 1000; } };

  function exam(root, T, cfg, sec, d) {
    const n = d.ids.length, fast = sec.skill === "ketelitian"; let tick, over = false, warned = false;
    root.innerHTML = `<div class="wrap"><div class="spread nowrap exam-top"><h1>${esc(sec.name)}</h1><div class="row nowrap"><span class="chip" data-count></span><span class="chip timer" role="timer" data-t></span><button class="icon-btn" data-out aria-label="Keluar dari simulasi">${icon("close")}</button></div></div>
      <div class="cat"><section class="card" data-main></section><aside class="card"><div class="cgrid" data-grid></div><p class="small">Bulatan hitam sudah dijawab, kuning ragu-ragu.</p><label class="opt-line"><input type="checkbox" data-auto ${fast ? "checked" : ""}><span>Langsung lanjut setelah menjawab</span></label><button class="btn block" data-end>${T.sec === cfg.sections.length - 1 ? "Selesai" : "Selesaikan bagian ini"}</button></aside></div><div class="sr-only" aria-live="assertive" data-live></div></div>`;
    const $ = (s) => U.$(s, root);
    const render = (focus) => {
      const q = SL.q(d.ids[d.i]), a = d.ans[d.i];
      $("[data-main]").innerHTML = `<div class="q-head"><b>Soal ${d.i + 1} dari ${n}</b><span class="small">${esc(q.cat)}</span></div><div class="q-text">${q.q}</div>${ui.optList(q, (o, j) => (a === j ? "sel" : ""))}<div class="row nav-q"><button class="btn ghost" data-p ${d.i ? "" : "disabled"}>Kembali</button><button class="btn ${d.flag[d.i] ? "pencil" : "ghost"}" data-flag aria-pressed="${d.flag[d.i]}">Ragu-ragu</button><button class="btn" data-n2 ${d.i === n - 1 ? "disabled" : ""}>Lanjut</button></div>`;
      U.$$(".opt", root).forEach((b) => { b.setAttribute("aria-pressed", +b.dataset.j === a); b.onclick = () => answer(+b.dataset.j); });
      $("[data-p]").onclick = () => go(d.i - 1); $("[data-n2]").onclick = () => go(d.i + 1); $("[data-flag]").onclick = () => { d.flag[d.i] = !d.flag[d.i]; SL.state.save(); render(); };
      $("[data-grid]").innerHTML = d.ids.map((_, k) => `<button class="cell ${d.flag[k] ? "flag" : d.ans[k] != null ? "ans" : ""} ${k === d.i ? "cur" : ""}" data-k="${k}" aria-label="Soal ${k + 1}${d.ans[k] != null ? ", dijawab" : ""}${d.flag[k] ? ", ragu-ragu" : ""}">${k + 1}</button>`).join(""); U.$$("[data-k]", root).forEach((b) => (b.onclick = () => go(+b.dataset.k)));
      $("[data-count]").textContent = `${d.ans.filter((x) => x != null).length}/${n}`; $("[data-count]").setAttribute("aria-label", `${d.ans.filter((x) => x != null).length} dari ${n} dijawab`);
      if (focus) { const f = $(".opt"); f && f.focus({ preventScroll: true }); if ($("[data-main]").getBoundingClientRect().top < 0) window.scrollTo(0, 0); }
    };
    const go = (i) => { if (i < 0 || i >= n) return; d.i = i; SL.state.save(); render(true); };
    const answer = (j) => { if (over || j >= SL.q(d.ids[d.i]).opts.length) return; d.ans[d.i] = j; SL.state.save(); if ($("[data-auto]").checked && d.i < n - 1) go(d.i + 1); else render(); };
    const done = () => { if (over) return; over = true; stop(); next(root); };
    const time = () => { const s = (d.end - Date.now()) / 1000, el = $("[data-t]"); if (!el) return stop(); el.textContent = U.fmtTime(s); const low = s <= Math.min(60, sec.seconds * 0.2); el.classList.toggle("low", low); if (low && !warned) { warned = true; $("[data-live]").textContent = `Sisa waktu ${Math.round(s)} detik`; } if (s <= 0) { U.$$(".modal").forEach((m) => m.remove()); ui.toast(`Waktu habis untuk bagian ${sec.name}.`, 3500); done(); } };
    const key = (e) => { if (document.querySelector(".modal") || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(), j = k.length === 1 ? ("abcde".indexOf(k) >= 0 ? "abcde".indexOf(k) : "12345".indexOf(k)) : -1; if (j >= 0) answer(j); else if (e.key === "ArrowRight") go(d.i + 1); else if (e.key === "ArrowLeft") go(d.i - 1); };
    const stop = () => { clearInterval(tick); document.removeEventListener("keydown", key); };
    $("[data-end]").onclick = async () => { const un = d.ans.filter((x) => x == null).length, fl = d.flag.filter(Boolean).length; if (await ui.confirm("Selesaikan bagian ini?", `Belum dijawab: <b>${un}</b>. Ragu-ragu: <b>${fl}</b>. Kamu tidak bisa kembali ke bagian ini.`, "Ya, selesai")) done(); };
    $("[data-out]").onclick = async () => { if (await ui.confirm("Keluar dari simulasi?", "Jawabanmu tersimpan dan bisa dilanjutkan, tetapi waktu bagian ini tetap berjalan.", "Keluar")) SL.go("#/simulasi"); };
    document.addEventListener("keydown", key); focusOn(stop); render(true); time(); if (!over) tick = setInterval(time, 500);
  }

  function next(root) {
    const T = running(); if (!T) return; const d = T.data[T.sec]; if (d.ids) d.used = Math.min(SL.sim(T.id).sections[T.sec].seconds, Math.round((Date.now() - d.start) / 1000));
    T.sec++; T.phase = "intro"; if (T.sec < T.data.length) { SL.state.save(); step(root); } else finish();
  }
  function finish() {
    const S = SL.state.get(), T = S.sim, cfg = SL.sim(T.id);
    const secs = T.data.map((d, i) => { const name = cfg.sections[i].name; if (cfg.sections[i].type === "gaya") return { name }; if (d.cols) { SL.kolom.record(d.cols); const st = SL.kolom.stats(d.cols); return { name, per: st.per, acc: st.acc }; }
      let ok = 0, ans = 0; d.ids.forEach((id, k) => { if (d.ans[k] == null) return; ans++; if (SL.bank.record(SL.q(id), d.ans[k])) ok++; }); return { name, ok, n: d.ids.length, ans, used: d.used }; });
    S.sims.push({ id: T.id, at: Date.now(), secs }); S.sims = S.sims.slice(-30);
    S.lastSim = { id: T.id, at: Date.now(), secs, cfg: cfg.custom ? cfg : undefined, data: T.data.map((d) => (d.cols ? { cols: d.cols } : d.ids ? { ids: d.ids, ans: d.ans } : { gaya: d.gaya })) }; S.sim = null; SL.state.save(); SL.go("#/simulasi/hasil");
  }
})();
