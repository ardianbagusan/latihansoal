(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui;

  SL.route("/pelajaran/:id", (id) => (SL.lessons.byId[id] ? SL.lessons.byId[id].title : "Pelajaran"), function (root, id) {
    const L = SL.lessons.byId[id];
    if (!L) { root.innerHTML = `<div class="wrap"><h1>Pelajaran tidak ditemukan</h1><a class="btn" href="#/belajar">Kembali</a></div>`; return; }
    const flow = SL.mods().flatMap((m) => SL.lessons.ofModule(m.id)), nextL = flow[flow.indexOf(L) + 1];
    const S = SL.state.get(); S.lastLesson = id; SL.state.save();
    const steps = L.sections.length + 1; // ditambah kuis
    let i = 0;

    const shell = (inner, k) => `<div class="wrap narrow">
      <a class="back" href="#/belajar">${SL.icon("arrow")}Belajar</a>
      <h1>${U.esc(L.title)}</h1>
      <p class="muted" style="margin-top:0">${U.esc(L.goal)}</p>
      <div class="progress-top"><span class="small">Langkah ${Math.min(k + 1, steps)} dari ${steps}</span>${ui.bar(k / steps)}</div>${inner}</div>`;

    const section = () => {
      const s = L.sections[i];
      root.innerHTML = shell(`<article class="card"><h2>${s.h}</h2>${ui.blocks(s.blocks)}</article>
        <div class="spread no-print" style="margin-top:14px"><button class="btn ghost" data-lprev ${i === 0 ? "disabled" : ""}>Kembali</button>
        <button class="btn" data-lnext>${i === L.sections.length - 1 ? "Cek pemahaman" : "Lanjut"}</button></div>`, i);
      ui.wireBlocks(root);
      U.$("[data-lprev]", root).onclick = () => { i--; section(); window.scrollTo(0, 0); };
      U.$("[data-lnext]", root).onclick = () => { i++; i < L.sections.length ? section() : quiz(); window.scrollTo(0, 0); };
      const h2 = root.querySelector("article h2"); if (h2) { h2.tabIndex = -1; h2.focus({ preventScroll: true }); }
    };

    const quiz = () => {
      const qs = SL.bank.pickFor(L.topics, L.topics.length > 1 ? 5 : 4);
      if (!qs.length) return finish([]);
      root.innerHTML = shell(`<div class="card" style="margin-bottom:12px"><h2>Cek pemahaman</h2><p class="small">Jawab tanpa melihat materi. Upaya mengingat inilah yang memperkuat ingatan. Setiap jawaban langsung diberi pembahasan.</p></div><div data-q></div>`, L.sections.length);
      ui.runQuiz(U.$("[data-q]", root), qs, { title: "Soal", onFinish: finish });
    };

    const finish = (res) => {
      const ok = res.filter((r) => r.right).length, score = res.length ? ok / res.length : 1;
      const first = !SL.lessons.done(L.id);
      SL.lessons.complete(L.id, score);
      if (score >= 0.75) ui.celebrate();
      root.innerHTML = shell(`${res.length ? ui.resultSummary(res) : ""}
        <div class="card"><h2>${first ? "Pelajaran selesai" : "Pelajaran diulang"}</h2>
        <p>${score >= 0.75 ? "Pemahamanmu baik. Lanjutkan ke materi berikutnya atau naikkan tingkat kesulitannya." : "Ulangi bagian yang belum tepat. Soal yang salah akan muncul lagi besok."}</p>
        <div class="row">${nextL ? `<a class="btn" href="#/pelajaran/${nextL.id}">Berikutnya: ${U.esc(nextL.title)}</a>` : `<a class="btn" href="#/simulasi">Coba simulasi</a>`}
        <button class="btn ghost" data-again>Ulangi materi</button>${!["meta-skd", "kep-gaya"].includes(L.id) ? `<a class="btn soft" href="#/latihan/topik-${L.topics[0]}">Latihan topik ini</a>` : ""}</div></div>`, steps);
      U.$("[data-again]", root).onclick = () => { i = 0; section(); };
    };
    section();
  }, "learn", (id) => { const l = SL.lessons.byId[id]; return l ? ["lessons-" + l.module, ...SL.bankOf(l.topics)] : []; });
})();
