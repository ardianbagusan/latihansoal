(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, L = SL.lessons;
  ui.modHead = (m) => `<div class="mod-h" id="${m.id}"><span class="mi">${SL.icon(m.id)}</span><div class="grow"><h2>${U.esc(m.title)}</h2><p class="small">${U.esc(m.desc)}</p></div>${m.id === "kepribadian" ? "" : ui.dots(SL.bank.moduleMastery(m.id))}</div>`;

  SL.route("/belajar", "Belajar", function (root) {
    const t = SL.track();
    root.innerHTML = `<div class="wrap narrow"><div class="head"><h1>Belajar</h1><p>${t ? `Materi untuk jalur ${U.esc(t.title)}. ` : ""}Penjelasan singkat, contoh, lalu latihan. Mulai dari mana saja.</p></div>
      ${SL.mods().map((m) => { const ls = L.ofModule(m.id); return ls.length ? `<section>${ui.modHead(m)}<ul class="list">${ls.map((l, i) => `<li><a class="item" href="#/pelajaran/${l.id}"><span class="num ${L.done(l.id) ? "done" : ""}">${L.done(l.id) ? SL.icon("check") : i + 1}</span><span class="grow"><b>${U.esc(l.title)}</b><span class="small">${U.esc(l.goal)}</span></span><span class="small" style="white-space:nowrap">${l.mins} mnt${L.done(l.id) ? '<span class="sr-only">, sudah selesai</span>' : ""}</span></a></li>`).join("")}</ul></section>` : ""; }).join("")}</div>`;
  }, "learn");
})();
