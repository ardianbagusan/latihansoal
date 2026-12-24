(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc;
  const GAMES = {
    deret: { t: "Deret Sprint", d: "Tebak suku berikutnya sebanyak mungkin dalam 90 detik.", sec: 90, kind: "deret" },
    hitung: { t: "Hitung Kilat", d: "Persen, pecahan, angka satuan, kecepatan, dan kerja dalam 90 detik.", sec: 90, kind: "hitung" },
    logika: { t: "Lab Logika", d: "Ingkaran, ekuivalensi, dan penarikan kesimpulan dalam 120 detik.", sec: 120, kind: "logic" },
    figural: { t: "Rotasi & Cermin", d: "Analogi gambar dan mencari yang berbeda dalam 120 detik.", sec: 120, kind: "figural" },
    baku: { t: "Baku atau Tidak?", d: "Pilih kata baku dari 15 pasangan.", widget: ["baku", { n: 15 }] },
    susun: { t: "Susun Urutan", d: "Hierarki peraturan dan kronologi sejarah.", widget: "order" },
    tkp: { t: "Ranking TKP", d: "Urutkan 5 opsi TKP dari terbaik ke terburuk (3 ronde).", widget: ["tkprank", { n: 3 }] },
    pasal: { t: "Pasangkan Pasal", d: "Cocokkan pasal UUD, fakta sejarah, atau rumus.", widget: "match" },
  };

  SL.route("/arena", "Permainan", function (root) {
    const best = SL.state.get().games;
    root.innerHTML = `<div class="wrap"><h1>Permainan cepat</h1><p class="muted">Permainan singkat untuk melatih kecepatan dan ketelitian. Soal dibuat acak dan kuncinya diperiksa otomatis.</p>
      <div class="grid g4">${Object.entries(GAMES).filter(([k]) => !SL.track() || SL.track().id === "skd" || !["baku", "susun", "tkp", "pasal"].includes(k)).map(([k, g]) => `<a class="card" href="#/arena/${k}"><h2>${g.t}</h2><p class="small">${g.d}</p>${best[k] != null ? `<span class="tag">Rekor: ${best[k]}</span>` : ""}</a>`).join("")}</div></div>`;
  }, "practice");

  SL.route("/arena/:g", (g) => (GAMES[g] ? GAMES[g].t : "Arena"), function (root, gk) {
    const g = GAMES[gk]; if (!g) return SL.go("#/arena");
    const S = SL.state.get();
    const saveBest = (v) => { if (S.games[gk] == null || v > S.games[gk]) { S.games[gk] = v; SL.state.save(); ui.toast("Rekor baru"); } };
    root.innerHTML = `<div class="wrap narrow"><a class="back" href="#/arena">${SL.icon("arrow")}Permainan</a><h1>${g.t}</h1><p class="muted">${g.d}</p><div data-host></div></div>`;
    const host = U.$("[data-host]", root);

    if (g.widget) {
      if (g.widget === "order") {
        host.innerHTML = `<div class="seg" role="group">${[["hierarki", "Hierarki peraturan"], ["proklamasi", "Kronologi 1945"], ["pergerakan", "Pergerakan nasional"]].map(([k, n], i) => `<button data-s="${k}" aria-pressed="${i === 0}">${n}</button>`).join("")}</div><div class="widget" data-w></div>`;
        const go = (k) => SL.widgets.order(U.$("[data-w]", host), { set: k }, (ok, n) => saveBest(Math.round((ok / n) * 100)));
        U.$$("[data-s]", host).forEach((b) => (b.onclick = () => { U.$$("[data-s]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); go(b.dataset.s); }));
        return go("hierarki");
      }
      if (g.widget === "match") {
        host.innerHTML = `<div class="seg" role="group">${Object.entries(SL.cards.decks).map(([k, d], i) => `<button data-s="${k}" aria-pressed="${i === 0}">${esc(d.title)}</button>`).join("")}</div><div class="widget" data-w></div>`;
        const go = (k) => SL.widgets.match(U.$("[data-w]", host), { deck: k, n: 6 }, (ok, n) => saveBest(Math.round((ok / n) * 100)));
        U.$$("[data-s]", host).forEach((b) => (b.onclick = () => { U.$$("[data-s]", host).forEach((x) => x.setAttribute("aria-pressed", x === b)); go(b.dataset.s); }));
        return go("pasal");
      }
      const [name, cfg] = g.widget; host.innerHTML = `<div class="widget" data-w></div>`;
      return SL.widgets[name](U.$("[data-w]", host), cfg, (ok, n) => saveBest(Math.round((ok / n) * 100)));
    }

    // timed generator sprint: answer fast; wrong answers are listed with explanation at the end
    let score = 0, n = 0, end, tick; const wrong = [];
    const startScreen = () => {
      host.innerHTML = `<div class="card"><p>Waktu: <b>${g.sec} detik</b>. Benar +1. Soal yang salah dibahas di akhir.</p>${S.games[gk] != null ? `<p class="small">Rekormu: ${S.games[gk]}</p>` : ""}<button class="btn" data-start>Mulai</button></div>`;
      U.$("[data-start]", host).onclick = () => { score = 0; n = 0; wrong.length = 0; end = Date.now() + g.sec * 1000; tick = setInterval(upd, 250); next(); };
    };
    const upd = () => { const t = U.$("[data-t]", host); const s = (end - Date.now()) / 1000; if (t) t.textContent = U.fmtTime(s); if (s <= 0) { clearInterval(tick); over(); } };
    const next = () => {
      if (Date.now() >= end) return over();
      const q = SL.gen.make(g.kind);
      host.innerHTML = `<div class="game-hud"><span class="big-timer" data-t>${U.fmtTime((end - Date.now()) / 1000)}</span><span class="chip">Skor ${score} · ${n} soal</span></div>
        <div class="card"><div class="q-text">${q.q}</div>${ui.optList(q)}</div>`;
      U.$$("[data-j]", host).forEach((b) => (b.onclick = () => {
        const j = +b.dataset.j, right = j === q.key; n++; SL.bank.record(q, j);
        U.$$("[data-j]", host).forEach((x, k) => { x.disabled = true; if (k === q.key) x.classList.add("right"); else if (k === j) x.classList.add("wrong"); });
        if (right) score++; else wrong.push({ q, j });
        setTimeout(next, right ? 350 : 900);
      }));
      const f = host.querySelector(".opt"); f && f.focus({ preventScroll: true });
    };
    const over = () => {
      clearInterval(tick); saveBest(score);
      host.innerHTML = `<div class="card"><h2>Waktu habis! Skor ${score} dari ${n}</h2>${ui.bar(n ? score / n : 0, "ok")}
        <div class="row" style="margin-top:10px"><button class="btn" data-again>Main lagi</button><a class="btn ghost" href="#/arena">Permainan lain</a></div></div>
        ${wrong.length ? `<div class="card"><h2>Pembahasan soal yang salah</h2>${wrong.map(({ q, j }, k) => ui.reviewItem(q, j, k)).join("")}</div>` : ""}`;
      U.$("[data-again]", host).onclick = startScreen;
    };
    const key = (e) => { if (!root.isConnected) return; const k = e.key.toLowerCase(); const b = U.$(`.opt[data-j="${"abcde".indexOf(k)}"]`, host); if (k.length === 1 && "abcde".includes(k) && b && !b.disabled) b.click(); };
    document.addEventListener("keydown", key); SL.onLeave(() => { clearInterval(tick); document.removeEventListener("keydown", key); });
    startScreen();
  }, "practice", (g) => (g === "tkp" ? ["bank-situasional"] : []));
})();
