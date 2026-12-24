(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc;

  SL.route("/kartu", "Kartu Hafalan", function (root) {
    const S = SL.state.get(), D = SL.cards.decks;
    root.innerHTML = `<div class="wrap"><h1>Kartu hafalan</h1>
      <p class="muted">Untuk fakta yang memang harus dihafal (pasal, tanggal, tokoh, rumus). Jadwalnya otomatis: kartu yang kamu “ingat” muncul makin jarang, yang “lupa” muncul besok.</p>
      <div class="row" style="margin-bottom:12px"><a class="btn" href="#/kartu/semua">Ulas semua yang jatuh tempo (${SL.cards.due().length})</a></div>
      <div class="grid g3">${Object.entries(D).map(([k, d]) => { const due = SL.cards.due(k).length, learned = d.cards.filter((c) => S.cards[c.id] && S.cards[c.id].box >= 3).length;
        return `<a class="card" href="#/kartu/${k}"><h2>${esc(d.title)}</h2><p class="small">${d.cards.length} kartu · ${due} jatuh tempo · ${learned} dikuasai</p>${ui.bar(learned / d.cards.length, "ok")}</a>`; }).join("")}</div></div>`;
  }, "cards");

  SL.route("/kartu/:deck", "Sesi Kartu", function (root, deck) {
    const all = deck === "semua" ? SL.cards.due() : SL.cards.due(deck);
    const S = SL.state.get();
    // seen-due first, then up to 15 new
    const list = U.shuffle(all.filter((c) => S.cards[c.id])).concat(U.shuffle(all.filter((c) => !S.cards[c.id])).slice(0, 15)).slice(0, 25);
    let i = 0, tally = [0, 0, 0];
    const title = deck === "semua" ? "Semua dek" : SL.cards.decks[deck] ? SL.cards.decks[deck].title : deck;
    const show = (flipped) => {
      if (i >= list.length) {
        root.innerHTML = `<div class="wrap narrow"><h1>Sesi selesai</h1><div class="card"><p>Ingat: <b>${tally[2]}</b> · Ragu: <b>${tally[1]}</b> · Lupa: <b>${tally[0]}</b></p>
          <div class="row"><a class="btn" href="#/kartu">Kembali ke dek</a><a class="btn ghost" href="#/latihan/campur">Lanjut latihan soal</a></div></div></div>`;
        if (list.length && tally[2] === list.length) ui.celebrate(); return;
      }
      const c = list[i];
      root.innerHTML = `<div class="wrap narrow"><a class="back" href="#/kartu">${SL.icon("arrow")}Kartu</a><h1>${esc(title)}</h1>
        <div class="progress-top"><span class="small">${i + 1}/${list.length}</span>${ui.bar(i / list.length)}</div>
        <div class="flip"><div class="face" aria-live="polite">${flipped ? `<div class="small">${esc(c.f)}</div><p style="margin-top:8px">${esc(c.b)}</p>` : `<b>${esc(c.f)}</b><p class="small" style="margin-top:12px">Ingat jawabannya dalam hati, lalu buka.</p>`}</div></div>
        <div class="row" style="justify-content:center;margin-top:14px">${flipped
          ? `<button class="btn danger" data-g="0">Lupa <kbd>1</kbd></button><button class="btn warn" data-g="1">Ragu <kbd>2</kbd></button><button class="btn" data-g="2">Ingat <kbd>3</kbd></button>`
          : `<button class="btn" data-flip>Tampilkan jawaban <kbd>Spasi</kbd></button>`}</div></div>`;
      const f = U.$("[data-flip]", root); if (f) { f.onclick = () => show(true); f.focus(); }
      U.$$("[data-g]", root).forEach((b) => (b.onclick = () => { const g = +b.dataset.g; SL.cards.grade(c.id, g); tally[g]++; if (g === 0) list.push(c); i++; show(false); }));
      if (flipped) U.$("[data-g='2']", root).focus();
    };
    const key = (e) => { if (!root.isConnected) return; if (e.key === " " && U.$("[data-flip]", root)) { e.preventDefault(); show(true); } else if ("123".includes(e.key) && U.$(`[data-g='${+e.key - 1}']`, root)) U.$(`[data-g='${+e.key - 1}']`, root).click(); };
    document.addEventListener("keydown", key); SL.onLeave(() => document.removeEventListener("keydown", key));
    if (!list.length) { root.innerHTML = `<div class="wrap"><h1>${esc(title)}</h1><div class="card empty">Tidak ada kartu jatuh tempo. Kembali besok! <div class="row" style="justify-content:center;margin-top:10px"><a class="btn" href="#/kartu">Dek lain</a></div></div></div>`; return; }
    show(false);
  }, "cards");
})();
