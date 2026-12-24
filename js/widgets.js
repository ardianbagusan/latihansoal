/* Widget interaktif dalam pelajaran. Semua bisa dipakai dengan keyboard atau ketukan, tanpa menyeret. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, esc = U.esc;
  const W = (SL.widgets = {});
  const DATA = SL.cards.widgets;

  W.mount = function (el, name, cfg) { (W[name] || ((e) => (e.innerHTML = "")))(el, cfg || {}); };

  /* ---------- order: arrange items with ↑/↓ ---------- */
  W.order = function (el, cfg, onScore) {
    const set = DATA.order[cfg.set]; let items = U.shuffle(set.items);
    if (items.join() === set.items.join()) items = items.reverse();
    const render = (checked) => {
      el.innerHTML = `<h4>${esc(set.title)}</h4><ol class="wl">${items.map((it, i) => {
        const cls = checked ? (it === set.items[i] ? "ok" : "no") : "";
        return `<li class="${cls}"><span class="grow">${i + 1}. ${esc(it)}</span>
          <button class="btn sm ghost" data-up="${i}" aria-label="Naikkan ${esc(it)}" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="btn sm ghost" data-dn="${i}" aria-label="Turunkan ${esc(it)}" ${i === items.length - 1 ? "disabled" : ""}>↓</button></li>`;
      }).join("")}</ol><div class="row"><button class="btn sm" data-check>Periksa</button><button class="btn sm ghost" data-reset>Acak ulang</button><span class="small" data-msg aria-live="polite"></span></div>`;
      U.$$("[data-up]", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.up; [items[i - 1], items[i]] = [items[i], items[i - 1]]; render(); U.$(`[data-up="${i - 1}"]`, el)?.focus() || U.$(`[data-dn="${i - 1}"]`, el)?.focus(); }));
      U.$$("[data-dn]", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.dn; [items[i + 1], items[i]] = [items[i], items[i + 1]]; render(); U.$(`[data-dn="${i + 1}"]`, el)?.focus() || U.$(`[data-up="${i + 1}"]`, el)?.focus(); }));
      U.$("[data-check]", el).onclick = () => { const ok = items.filter((it, i) => it === set.items[i]).length; render(true); U.$("[data-msg]", el).textContent = ok === items.length ? "Sempurna! " : `${ok}/${items.length} posisi tepat. Perbaiki yang merah.`; onScore && onScore(ok, items.length); if (ok === items.length) SL.activity.addXP(5); };
      U.$("[data-reset]", el).onclick = () => { items = U.shuffle(set.items); render(); };
    };
    render();
  };

  /* ---------- sort2: put tokens into buckets ---------- */
  W.sort2 = function (el, cfg, onScore) {
    const set = DATA.sort2[cfg.set]; const items = U.shuffle(set.items.map((x, i) => ({ t: x[0], b: x[1], i, at: null })));
    let sel = null;
    const render = (checked) => {
      const pool = items.filter((x) => x.at === null);
      el.innerHTML = `<h4>${esc(set.title)}</h4><p class="small">Pilih kartu, lalu pilih kelompoknya.</p>
        <div data-pool>${pool.map((x) => `<button class="tok ${sel === x.i ? "sel" : ""}" data-t="${x.i}" aria-pressed="${sel === x.i}">${esc(x.t)}</button>`).join("") || '<span class="small">Semua sudah dikelompokkan.</span>'}</div>
        <div class="grid ${set.buckets.length > 2 ? "g3" : "g2"}" style="margin-top:10px">${set.buckets.map((b, k) => `<div class="bucket"><h5><button class="btn sm soft" data-b="${k}">⇢ ${esc(b)}</button></h5>
          ${items.filter((x) => x.at === k).map((x) => `<button class="tok ${checked ? (x.b === k ? "ok" : "no") : ""}" data-back="${x.i}" title="Kembalikan">${esc(x.t)}</button>`).join("")}</div>`).join("")}</div>
        <div class="row" style="margin-top:10px"><button class="btn sm" data-check ${pool.length ? "disabled" : ""}>Periksa</button><span class="small" data-msg aria-live="polite"></span></div>`;
      U.$$("[data-t]", el).forEach((b) => (b.onclick = () => { sel = +b.dataset.t; render(); }));
      U.$$("[data-b]", el).forEach((b) => (b.onclick = () => { if (sel === null) return SL.ui.toast("Pilih kartu dulu"); items.find((x) => x.i === sel).at = +b.dataset.b; sel = null; render(); }));
      U.$$("[data-back]", el).forEach((b) => (b.onclick = () => { items.find((x) => x.i === +b.dataset.back).at = null; render(); }));
      U.$("[data-check]", el).onclick = () => { const ok = items.filter((x) => x.at === x.b).length; render(true); U.$("[data-msg]", el).textContent = ok === items.length ? "Semua tepat! " : `${ok}/${items.length} tepat. Ketuk kartu merah untuk mengembalikannya.`; onScore && onScore(ok, items.length); };
    };
    render();
  };

  /* ---------- match: front ↔ back from a flashcard deck ---------- */
  W.match = function (el, cfg, onScore) {
    const deck = SL.cards.decks[cfg.deck]; const pairs = U.shuffle(deck.cards).slice(0, cfg.n || 5);
    const L = U.shuffle(pairs), R = U.shuffle(pairs); const done = new Set(); let selL = null, miss = 0;
    const render = () => {
      el.innerHTML = `<h4>Pasangkan: ${esc(deck.title)}</h4><p class="small">Pilih item kiri, lalu pasangannya di kanan.</p><div class="grid g2">
        <div>${L.map((c) => `<button class="tok ${done.has(c.id) ? "ok" : selL === c.id ? "sel" : ""}" style="display:flex;width:100%" data-l="${c.id}" ${done.has(c.id) ? "disabled" : ""}>${esc(c.f)}</button>`).join("")}</div>
        <div>${R.map((c) => `<button class="tok ${done.has(c.id) ? "ok" : ""}" style="display:flex;width:100%;text-align:left" data-r="${c.id}" ${done.has(c.id) ? "disabled" : ""}>${esc(c.b)}</button>`).join("")}</div></div>
        <p class="small" data-msg aria-live="polite">${done.size === pairs.length ? `Selesai! Salah pasang: ${miss}. ` : ""}</p>`;
      U.$$("[data-l]", el).forEach((b) => (b.onclick = () => { selL = b.dataset.l; render(); }));
      U.$$("[data-r]", el).forEach((b) => (b.onclick = () => {
        if (!selL) return SL.ui.toast("Pilih item kiri dulu");
        if (b.dataset.r === selL) { done.add(selL); selL = null; if (done.size === pairs.length) { onScore && onScore(pairs.length - Math.min(miss, pairs.length), pairs.length); SL.activity.addXP(5); } }
        else { miss++; b.classList.add("no"); setTimeout(() => b.classList.remove("no"), 500); return; }
        render();
      }));
    };
    render();
  };

  /* ---------- baku: pick the standard word ---------- */
  W.baku = function (el, cfg, onScore) {
    const list = U.shuffle(DATA.baku).slice(0, cfg.n || 10); let i = 0, ok = 0;
    const render = () => {
      if (i >= list.length) { el.innerHTML = `<h4>Kata baku</h4><p><b>${ok}/${list.length}</b> tepat.</p><button class="btn sm" data-again>Main lagi</button>`; U.$("[data-again]", el).onclick = () => W.baku(el, cfg, onScore); onScore && onScore(ok, list.length); return; }
      const [b, nb] = list[i]; const pair = U.shuffle([b, nb]);
      el.innerHTML = `<h4>Mana yang baku? (${i + 1}/${list.length})</h4><div class="row">${pair.map((w) => `<button class="btn ghost" data-w="${esc(w)}">${esc(w)}</button>`).join("")}</div><p class="small" data-msg aria-live="polite"></p>`;
      U.$$("[data-w]", el).forEach((btn) => (btn.onclick = () => {
        const right = btn.dataset.w === b; if (right) ok++;
        U.$("[data-msg]", el).innerHTML = right ? "Benar" : `Yang baku: <b>${esc(b)}</b>`;
        U.$$("[data-w]", el).forEach((x) => (x.disabled = true));
        setTimeout(() => { i++; render(); }, right ? 450 : 1200);
      }));
    };
    render();
  };

  /* ---------- truth table explorer ---------- */
  W.truth = function (el) {
    const cols = [["p → q", (p, q) => !p || q], ["¬q → ¬p", (p, q) => q || !p], ["¬p ∨ q", (p, q) => !p || q], ["q → p", (p, q) => !q || p], ["¬p → ¬q", (p, q) => p || !q], ["p ∧ ¬q", (p, q) => p && !q]];
    const rows = [[1, 1], [1, 0], [0, 1], [0, 0]];
    let cmp = 1;
    const render = () => {
      el.innerHTML = `<h4>Tabel kebenaran: bandingkan dengan p → q</h4><div class="seg" role="group" aria-label="Pilih kolom pembanding">${cols.slice(1).map((c, i) => `<button data-c="${i + 1}" aria-pressed="${cmp === i + 1}">${c[0]}</button>`).join("")}</div>
        <div class="tbl"><table class="tt"><thead><tr><th>p</th><th>q</th><th>p → q</th><th>${cols[cmp][0]}</th></tr></thead><tbody>
        ${rows.map(([p, q]) => { const a = !!cols[0][1](p, q), b = !!cols[cmp][1](p, q); return `<tr class="${a !== b ? "hl" : ""}"><td>${p ? "B" : "S"}</td><td>${q ? "B" : "S"}</td><td class="${a ? "T" : "F"}">${a ? "B" : "S"}</td><td class="${b ? "T" : "F"}">${b ? "B" : "S"}</td></tr>`; }).join("")}</tbody></table></div>
        <p data-msg aria-live="polite"><b>${rows.every(([p, q]) => !!cols[0][1](p, q) === !!cols[cmp][1](p, q)) ? "Ekuivalen: semua baris sama." : cmp === 5 ? "Selalu berlawanan, sehingga ini <i>ingkaran</i> p → q." : "Tidak ekuivalen: baris yang disorot berbeda."}</b></p>`;
      U.$$("[data-c]", el).forEach((b) => (b.onclick = () => { cmp = +b.dataset.c; render(); }));
    };
    render();
  };

  /* ---------- grid: scratchpad for ordering puzzles ---------- */
  W.grid = function (el, cfg) {
    const n = cfg.rows || 6, letters = "KLMNOP".slice(0, n).split("");
    el.innerHTML = `<h4>Kertas buram: susun posisi</h4><p class="small">Gunakan untuk mencoba cabang kemungkinan. Tidak dinilai.</p>
      <div class="row">${Array.from({ length: n }, (_, i) => `<label class="small">${i + 1}<br><select aria-label="Posisi ${i + 1}"><option></option>${letters.map((l) => `<option>${l}</option>`).join("")}</select></label>`).join("")}</div>
      <p class="small" data-msg aria-live="polite"></p>`;
    U.$$("select", el).forEach((s) => (s.onchange = () => {
      const v = U.$$("select", el).map((x) => x.value).filter(Boolean); const dup = v.filter((x, i) => v.indexOf(x) !== i);
      U.$("[data-msg]", el).textContent = dup.length ? `Huruf ganda: ${[...new Set(dup)].join(", ")}` : "";
    }));
  };

  /* ---------- gen: embedded unlimited practice ---------- */
  W.gen = function (el, cfg) {
    if (cfg.kind === "tkprank") return W.tkprank(el, cfg);
    let i = 0; const n = cfg.n || 3;
    const next = () => {
      if (i >= n) { el.innerHTML = `<h4>Latihan selesai</h4><div class="row"><button class="btn sm" data-more>Lagi ${n} soal</button><a class="btn sm ghost" href="#/latihan">Latihan lain</a></div>`; U.$("[data-more]", el).onclick = () => { i = 0; next(); }; return; }
      const q = SL.gen.make(cfg.kind), show = () => { el.innerHTML = `<h4>Latihan ${i + 1} dari ${n}</h4>`; el.appendChild(SL.ui.question(q, { onDone: () => { i++; next(); } })); };
      if (q.study) { el.innerHTML = `<h4>Latihan ${i + 1} dari ${n}</h4><button class="btn sm" data-s>Mulai menghafal</button>`; U.$("[data-s]", el).onclick = () => SL.ui.study(el, q, show); } else show();
    };
    next();
  };

  /* ---------- tkprank: order TKP options best → worst ---------- */
  W.tkprank = function (el, cfg, onScore) {
    const pool = SL.bank.all.filter((q) => q.sub === "TKP" && (!cfg.topic || q.topic === cfg.topic));
    let rounds = cfg.n || 1, r = 0, total = 0;
    const play = () => {
      const q = U.pick(pool); const order = [];
      const render = (done) => {
        el.innerHTML = `<h4>Urutkan opsi dari terbaik ke terburuk (${r + 1}/${rounds})</h4><p>${q.q}</p>
          <ul class="opts">${q.opts.map((o, j) => { const pos = order.indexOf(j);
            return `<li><button class="opt ${pos >= 0 ? "sel" : ""}" data-j="${j}" ${done ? "disabled" : ""}><span class="L">${pos >= 0 ? pos + 1 : "·"}</span><span class="body">${o.t}${done ? `<span class="note">Bobot: <b>${o.s}</b>. ${o.n}</span>` : ""}</span></button></li>`; }).join("")}</ul>
          <div class="row" style="margin-top:10px">${done ? "" : '<button class="btn sm ghost" data-undo>Batalkan pilihan terakhir</button>'}<span data-msg aria-live="polite"></span></div>`;
        U.$$("[data-j]", el).forEach((b) => (b.onclick = () => { const j = +b.dataset.j; if (order.includes(j)) return; order.push(j); if (order.length === 5) finishRound(); else render(); }));
        const u = U.$("[data-undo]", el); if (u) u.onclick = () => { order.pop(); render(); };
      };
      const finishRound = () => {
        const truth = q.opts.map((o, j) => [o.s, j]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
        const dist = order.reduce((s, j, pos) => s + Math.abs(pos - truth.indexOf(j)), 0); // max 12
        const sc = Math.round((1 - dist / 12) * 100); total += sc;
        render(true);
        U.$("[data-msg]", el).innerHTML = `Kecocokan urutan: <b>${sc}%</b> ${sc >= 80 ? "" : ""} ${r + 1 < rounds ? '<button class="btn sm" data-nx>Berikutnya</button>' : '<button class="btn sm" data-nx>Main lagi</button>'}`;
        U.$("[data-nx]", el).onclick = () => { r++; if (r >= rounds) { onScore && onScore(total / rounds, 100); r = 0; total = 0; } play(); };
        SL.activity.answered(); SL.activity.addXP(Math.round(sc / 20));
      };
      render();
    };
    play();
  };
})();
