(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc, icon = SL.icon;
  const mods = () => SL.mods().filter((m) => SL.topicsOf(m.id).length), topicsOf = (ids) => ids.flatMap((m) => SL.topicsOf(m));
  const cfgNow = () => { const all = mods().map((m) => m.id), c = SL.state.get().settings.mix, on = c ? c.mods.filter((m) => all.includes(m)) : []; return { mods: on.length ? on : all.filter((m) => m !== "memori"), n: c ? c.n : 20 }; };

  SL.route("/latihan", "Latihan", function (root) {
    const S = SL.state.get(), due = SL.bank.due().length, bad = SL.bank.mistakes().length, cfg = cfgNow(), skd = !SL.track() || SL.track().id === "skd";
    root.innerHTML = `<div class="wrap narrow"><div class="head"><h1>Latihan</h1><p>Setiap jawaban langsung dibahas. Soal yang salah akan muncul lagi beberapa hari kemudian.</p></div>
      <section class="card" style="background:var(--wash);border:none"><h2>Latihan campur</h2><p class="small">Yang masih lemah lebih sering muncul.</p><div class="toggles" role="group" aria-label="Keterampilan">${mods().map((m) => `<label class="pick"><input type="checkbox" value="${m.id}" ${cfg.mods.includes(m.id) ? "checked" : ""}>${esc(m.title)}</label>`).join("")}</div>
        <div class="row" style="margin-top:18px"><div class="seg" role="group" aria-label="Jumlah soal">${[10, 20, 30].map((x) => `<button data-n="${x}" aria-pressed="${x === cfg.n}">${x} soal</button>`).join("")}</div><button class="btn" data-mix>Mulai latihan</button></div></section>
      ${due || bad ? `<section class="card"><div class="spread"><div><h2 style="margin:0">Ulangi yang pernah salah</h2><span class="small">${due} untuk hari ini, ${bad} seluruhnya</span></div><div class="row">${due ? '<a class="btn sm" href="#/latihan/ulasan">Hari ini</a>' : ""}${bad ? '<a class="btn sm ghost" href="#/latihan/salah">Semua</a>' : ""}</div></div></section>` : ""}
      <h2 class="mt" style="font-size:1.55rem">Pilih jenis soal</h2><p class="muted">Angka 1 sampai 3 adalah tingkat kesulitannya.</p>
      ${mods().map((m) => `<section>${ui.modHead(m)}<ul class="list">${SL.topicsOf(m.id).map((t) => { const x = SL.topics[t]; return `<li><div class="item t"><span class="grow"><b>${esc(x.title)}</b></span><span class="lv">${x.gen ? [1, 2, 3].map((v) => `<a href="#/latihan/topik-${t}.${v}" aria-label="${esc(x.title)}, tingkat ${v}">${v}</a>`).join("") : ""}<a class="main" href="#/latihan/topik-${t}" aria-label="Latih ${esc(x.title)}">Latih</a></span></div></li>`; }).join("")}${m.id === "ketelitian" ? '<li><div class="item t"><span class="grow"><b>Kolom angka berwaktu</b><span class="small">Mirip tes koran, dengan papan angka</span></span><span class="lv"><a class="main" href="#/latihan/kolom">Buka</a></span></div></li>' : ""}</ul></section>`).join("")}
      <h2 class="mt" style="font-size:1.55rem">Lainnya</h2><div class="grid g2" style="margin-top:14px">${[["#/latihan/gaya", "kepribadian", "Bentuk tes kepribadian", "Kenali tiga bentuknya, tanpa nilai"], ["#/arena", "game", "Permainan cepat", "Adu cepat 90 sampai 120 detik"], ...(skd ? [["#/kartu", "card", "Kartu hafalan SKD", "Pasal, tokoh, lembaga, dan rumus"]] : [])].map(([h, i, a, b]) => `<a class="card tile" href="${h}"><span class="mi">${icon(i)}</span><span><b>${a}</b><span class="small">${b}</span></span></a>`).join("")}</div></div>`;
    let n = cfg.n; U.$$("[data-n]", root).forEach((b) => (b.onclick = () => { n = +b.dataset.n; U.$$("[data-n]", root).forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    U.$("[data-mix]", root).onclick = () => { const on = U.$$("input:checked", root).map((x) => x.value); if (!on.length) return ui.toast("Pilih paling sedikit satu keterampilan"); S.settings.mix = { mods: on, n }; SL.state.save(); SL.go("#/latihan/campur"); };
  }, "practice");

  function pickMixed(ids, n) { // topik lemah lebih sering muncul, dan topik yang sama tidak berurutan
    const topics = topicsOf(ids), out = [], seen = new Set(); let last = null;
    const weight = (t) => { const m = SL.bank.mastery(t); return m === null ? 1.2 : 1.6 - m; };
    for (let k = 0; k < n * 6 && out.length < n; k++) {
      const c = topics.length > 1 ? topics.filter((t) => t !== last) : topics; let r = U.rnd() * c.reduce((s, t) => s + weight(t), 0), tp = c[0];
      for (const t of c) { r -= weight(t); if (r <= 0) { tp = t; break; } }
      const q = SL.bank.pickFor([tp], tp.startsWith("mem-") || SL.topics[tp].gen ? 1 : 4).find((x) => !seen.has(x.sig || x.id)); if (q) { out.push(q); seen.add(q.sig || q.id); last = tp; }
    }
    return out;
  }
  const parse = (mode) => { const [t, lv] = mode.slice(6).split("."); return { t, lv: +lv || null }; };

  SL.route("/latihan/:mode", (m) => (m === "ulasan" ? "Ulasan" : m === "salah" ? "Soal yang Salah" : m.startsWith("topik-") && SL.topics[parse(m).t] ? SL.topics[parse(m).t].title : "Latihan Campur"), function (root, mode) {
    let list = [], title = "Latihan campur";
    if (mode === "ulasan") { list = U.shuffle(SL.bank.due()).slice(0, 20); title = "Ulasan hari ini"; }
    else if (mode === "salah") { list = U.shuffle(SL.bank.mistakes()).slice(0, 20); title = "Soal yang pernah salah"; }
    else if (mode.startsWith("topik-")) { const { t, lv } = parse(mode); if (SL.topics[t]) { list = SL.bank.pickFor([t], 10, { lv }); title = SL.topics[t].title + (lv ? `, tingkat ${lv}` : ""); } }
    else { const c = cfgNow(); list = pickMixed(c.mods, c.n); }
    root.innerHTML = `<div class="wrap narrow"><a class="back" href="#/latihan">${icon("arrow")}Latihan</a><h1>${esc(title)}</h1><div data-q></div></div>`;
    const host = U.$("[data-q]", root);
    if (!list.length) { host.innerHTML = `<div class="card empty"><p>${mode === "ulasan" ? "Tidak ada yang perlu diulang hari ini." : mode === "salah" ? "Belum ada soal yang salah." : "Tidak ada soal."}</p><a class="btn" href="#/latihan/campur">Latihan campur</a></div>`; return; }
    ui.runQuiz(host, list, { title: "Soal", onFinish: (res) => {
      const by = {}; res.forEach((r) => { const v = (by[r.q.topic] = by[r.q.topic] || { n: 0, ok: 0 }); v.n++; if (r.right) v.ok++; });
      host.innerHTML = ui.resultSummary(res) + `<div class="card"><ul class="todo">${Object.entries(by).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([t, v]) => `<li class="spread"><span><b>${esc(SL.topics[t].title)}</b> <span class="small">${v.ok} dari ${v.n}</span></span><a class="btn sm ghost" href="#/pelajaran/${SL.lessons.forTopic(t).id}">Pelajari</a></li>`).join("")}</ul></div><div class="row" style="margin-top:18px"><button class="btn" data-again>Latihan lagi</button><a class="btn ghost" href="#/latihan">Pilih latihan lain</a></div>`;
      U.$("[data-again]", host).onclick = SL.navigate; window.scrollTo(0, 0); if (res.every((r) => r.right)) ui.celebrate();
    } });
  }, "practice", (mode) => (mode === "ulasan" ? SL.bankFor(SL.bank.due().map((q) => q.id)) : mode === "salah" ? SL.bankFor(SL.bank.mistakes().map((q) => q.id)) : mode.startsWith("topik-") ? SL.bankOf([parse(mode).t]) : SL.bankOf(topicsOf(cfgNow().mods))));
})();
