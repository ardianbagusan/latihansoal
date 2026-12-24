/* Komponen bersama: statistik, dialog, blok pelajaran, kartu soal, ulasan jawaban. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, esc = U.esc;

  const ui = (SL.ui = {});

  ui.applyTheme = function () {
    const s = SL.state.get().settings;
    const dark = s.theme === "dark" || (s.theme === "system" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.style.setProperty("--fs", (s.fs || 16) + "px");
  };

  ui.toast = function (msg, ms = 2200) {
    const t = U.h(`<div class="toast" role="status">${esc(msg)}</div>`);
    document.body.appendChild(t); setTimeout(() => t.remove(), ms);
  };

  ui.confirm = function (title, body, okLabel = "Ya", danger = false) {
    return new Promise((res) => {
      const m = U.h(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><div class="card">
        <h2 id="mt">${esc(title)}</h2><p>${body}</p>
        <div class="row"><button class="btn ${danger ? "danger" : ""}" data-ok>${esc(okLabel)}</button><button class="btn ghost" data-no>Batal</button></div></div></div>`);
      const done = (v) => { m.remove(); document.removeEventListener("keydown", key); res(v); };
      const key = (e) => { if (e.key === "Escape") done(false); };
      m.querySelector("[data-ok]").onclick = () => done(true);
      m.querySelector("[data-no]").onclick = () => done(false);
      document.addEventListener("keydown", key);
      document.body.appendChild(m); m.querySelector("[data-ok]").focus();
    });
  };

  ui.celebrate = function () {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.createElement("canvas"); c.className = "confetti"; document.body.appendChild(c);
    const ctx = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
    const cols = ["#c9184a", "#ffc83d", "#2a2930", "#fbdfe7"];
    const ps = Array.from({ length: 90 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.3, v: 2 + Math.random() * 4, r: 3 + Math.random() * 4, c: U.pick(cols), w: Math.random() * 6 }));
    let f = 0; (function tick() { ctx.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.y += p.v; p.x += Math.sin((f + p.w) / 10); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.r, p.r * 1.6); }); if (++f < 120) requestAnimationFrame(tick); else c.remove(); })();
  };

  ui.subPill = (sub) => `<span class="pill ${sub}">${sub}</span>`;
  ui.modPill = (m) => `<span class="pill">${esc(SL.module(m).title)}</span>`;
  ui.topicPill = (t) => ui.modPill(SL.topics[t] ? SL.topics[t].module : "kebangsaan");
  /* lima bulatan lembar jawaban: penguasaan 0 sampai 1, null berarti belum ada data */
  ui.dots = (v) => { const n = v === null ? 0 : Math.max(1, Math.round(v * 5)); return `<span class="dots" role="img" aria-label="${v === null ? "belum ada data" : `akurasi ${U.pct(v)}%`}">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span>`; };
  /* susunan simulasi sebagai pita, lebar sesuai waktunya */
  ui.secTime = (s) => (s.type === "kolom" ? s.columns * s.secondsPerColumn : s.type === "memori" ? s.study + s.seconds : s.seconds);
  const SKD = [{ name: "TWK", skill: "kebangsaan", seconds: 30 }, { name: "TIU", skill: "numerik", seconds: 35 }, { name: "TKP", skill: "situasional", seconds: 45 }];
  ui.comp = (c, legend = true) => { const l = c.kind === "skd" ? SKD : c.sections, t = c.kind === "skd" ? c.full.minutes * 60 : l.reduce((s, x) => s + ui.secTime(x), 0), names = [...new Map(l.map((x) => [x.name, x])).values()]; return `<div class="comp" aria-hidden="true">${l.map((x) => `<i class="m-${x.skill}" style="flex-grow:${ui.secTime(x)}"></i>`).join("")}</div>${legend ? `<ul class="legend-t">${names.map((x) => `<li class="m-${x.skill}"><i></i>${esc(x.name)}</li>`).join("")}<li><b>${U.mins(Math.round(t / 60) * 60)}</b></li></ul>` : ""}`; };
  ui.simCard = (c) => `<a class="card" href="${c.kind === "skd" ? "#/tryout" : "#/simulasi/" + c.id}"><h3 style="font-size:1.2rem">${esc(c.title)}</h3><p class="small">${c.kind === "skd" ? "TWK, TIU, dan TKP dengan format resmi, plus versi mini." : esc(c.desc)}</p>${ui.comp(c)}</a>`;
  /* layar menghafal sebelum soal memori */
  ui.study = function (host, q, done) {
    const end = Date.now() + q.studySec * 1000; host.innerHTML = `<section class="card"><div class="spread"><h2 style="margin:0">Hafalkan dulu</h2><span class="chip timer" data-st></span></div>${q.study}<button class="btn" data-ready>Saya sudah hafal</button></section>`;
    let over = false; const go = () => { if (over) return; over = true; clearInterval(iv); done(); }, time = () => { const e = U.$("[data-st]", host); if (!e) return clearInterval(iv); const s = (end - Date.now()) / 1000; e.textContent = U.fmtTime(s); if (s <= 0) go(); }, iv = setInterval(time, 300);
    time(); U.$("[data-ready]", host).onclick = go; U.$("[data-ready]", host).focus({ preventScroll: true });
  };
  ui.optList = (q, cls = () => "", extra = () => "", tag = "button") => `<ul class="opts ${q.opts.every((o) => o.t.startsWith("<svg")) ? "pics" : ""}">${q.opts.map((o, j) => `<li><${tag} class="opt ${cls(o, j)}" ${tag === "button" ? `data-j="${j}"` : ""}><span class="L">${U.LET[j]}</span><span class="body">${o.t}${extra(o, j)}</span></${tag}></li>`).join("")}</ul>`;

  /* satu soal yang sudah dijawab, bisa dibuka untuk melihat pembahasan */
  ui.reviewItem = function (q, a, k) {
    const tkp = SL.bank.ranked(q), st = a == null ? '<span class="fail">kosong</span>' : tkp ? `skor ${q.opts[a].s}` : SL.bank.isCorrect(q, a) ? '<span class="pass">benar</span>' : '<span class="fail">salah</span>';
    return `<details class="ex"><summary><b>Soal ${k + 1}</b> · ${esc(q.cat)} · ${st}</summary>${q.study ? `<details class="recall"><summary>Lihat bahan hafalannya</summary>${q.study}</details>` : ""}<div class="q-text">${q.q}</div>
      ${ui.optList(q, (o, j) => (tkp ? (o.s === 5 ? "right" : a === j ? "wrong" : "") : j === q.key ? "right" : a === j ? "wrong" : ""), (o, j) => `<span class="note">${a === j ? "<b>Jawabanmu.</b> " : ""}${tkp ? `Skor ${o.s}. ` : ""}${o.n || ""}</span>`, "div")}
      <div class="feedback"><b>Pembahasan:</b> ${q.exp}<div><button class="link" data-report="${esc(q.id)}">Laporkan soal ini</button></div></div></details>`;
  };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-report]"); if (b) ui.report(b.dataset.report); });

  /* laporan kunci salah: buka formulir kalau alamat repositori sudah diisi, kalau belum salin teksnya */
  ui.report = async function (id) {
    const q = SL.q(id), repo = SL.config.repo, txt = `Laporan soal ${id}\nJenis: ${q ? q.cat : "-"}\nYang menurut saya salah: `;
    if (repo) return window.open(`${repo}/issues/new?title=${encodeURIComponent("Kunci salah: " + id)}&body=${encodeURIComponent(txt + "\n\n(Tolong jangan menulis soal tes asli atau menempel tangkapan layar tes.)")}`, "_blank", "noopener");
    if (await ui.confirm("Laporkan soal", `ID soal ini <code>${esc(id)}</code>. Formulir laporan belum aktif karena situs belum diluncurkan. Salin teks laporannya, lalu kirim ke pengelola situs.`, "Salin teks")) {
      try { await navigator.clipboard.writeText(txt); ui.toast("Teks laporan disalin"); } catch (e) { ui.toast("Tidak bisa menyalin otomatis. Catat ID: " + id, 6000); }
    }
  };
  ui.bar = (frac, cls = "", mark) => `<div class="bar ${cls}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${U.pct(frac || 0)}"><i style="width:${U.pct(frac || 0)}%"></i>${mark != null ? `<b style="left:${U.pct(mark)}%"></b>` : ""}</div>`;

  /* ---------------- lesson blocks ---------------- */
  ui.blocks = function (blocks) {
    return blocks.map((b) => {
      switch (b.t) {
        case "p": return `<p>${b.html}</p>`;
        case "list": return `<ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
        case "cards": return `<div class="cards">${b.items.map((c) => `<div><b>${c.t}</b>${c.b}</div>`).join("")}</div>`;
        case "table": return `<div class="tbl"><table class="t"><thead><tr>${b.head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        case "key": return `<div class="callout key"><b class="lbl">Inti</b>${b.html}</div>`;
        case "trap": return `<div class="callout trap"><b class="lbl">Hati-hati</b>${b.html}</div>`;
        case "tip": return `<div class="callout tip"><b class="lbl">Tips</b>${b.html}</div>`;
        case "timeline": return `<ul class="timeline">${b.items.map((i) => `<li><span class="d">${i.d}</span>${i.e}</li>`).join("")}</ul>`;
        case "recall": return `<details class="recall"><summary>Coba ingat dulu: ${b.q}</summary><p>${b.a}</p></details>`;
        case "ex": return `<div class="ex" data-ex><b>Contoh: ${b.title}</b><p>${b.problem}</p>
            <ol>${b.steps.map((s, i) => `<li ${i ? "hidden" : ""}>${s}</li>`).join("")}</ol>
            <div class="ans" hidden>${b.answer}</div>
            <button class="btn sm soft" data-next>Tampilkan langkah berikutnya</button>
            <p class="small">Tebak langkah berikutnya dulu, baru buka.</p></div>`;
        case "widget": return `<div class="widget" data-widget="${b.name}" data-cfg='${esc(JSON.stringify(b.cfg))}'></div>`;
        default: return "";
      }
    }).join("");
  };
  ui.wireBlocks = function (root) {
    U.$$("[data-ex]", root).forEach((ex) => {
      const btn = ex.querySelector("[data-next]");
      btn.onclick = () => {
        const hid = ex.querySelector("ol li[hidden]");
        if (hid) { hid.hidden = false; if (!ex.querySelector("ol li[hidden]")) btn.textContent = "Tampilkan jawaban"; }
        else { ex.querySelector(".ans").hidden = false; btn.remove(); }
      };
    });
    U.$$("[data-widget]", root).forEach((w) => SL.widgets.mount(w, w.dataset.widget, JSON.parse(w.dataset.cfg)));
  };

  /* ---------------- question card with immediate elaborated feedback ---------------- */
  ui.question = function (q, opts = {}) {
    // returns element; calls opts.onDone(right, answerIdx) after user presses "Lanjut"
    const el = U.h(`<section class="card" aria-live="polite"></section>`);
    const header = `<div class="q-head"><div class="row">${ui.topicPill(q.topic)}<span class="tag">${esc(q.cat)}</span>${q.gen ? `<span class="tag">tingkat ${q.difficulty}</span>` : ""}</div>${opts.counter || ""}</div>`;
    el.innerHTML = header + `<div class="q-text">${q.q}</div>${ui.optList(q)}<div data-fb></div>`;
    let answered = false;
    const choose = (j) => {
      if (answered) return; answered = true;
      const right = opts.record === false ? SL.bank.isCorrect(q, j) : SL.bank.record(q, j);
      U.$$(".opt", el).forEach((b, k) => {
        b.disabled = true;
        const o = q.opts[k];
        if (SL.bank.ranked(q)) { if (o.s === 5) b.classList.add("right"); else if (k === j) b.classList.add("wrong"); b.insertAdjacentHTML("beforeend", `<span class="sc">skor ${o.s}</span>`); }
        else { if (k === q.key) b.classList.add("right"); else if (k === j) b.classList.add("wrong"); }
        if (o.n) b.querySelector(".body").insertAdjacentHTML("beforeend", `<span class="note">${k === j ? "<b>Pilihanmu.</b> " : ""}${o.n}</span>`);
      });
      const pts = SL.bank.points(q, j);
      const verdict = SL.bank.ranked(q)
        ? (pts === 5 ? "Tepat, ini pilihan terbaik (skor 5)." : `Skor ${pts} dari 5. Pilihan terbaik ditandai hijau.`)
        : (right ? "Benar!" : `Belum tepat. Kunci: ${U.LET[q.key]}.`);
      U.$("[data-fb]", el).innerHTML = `<div class="feedback ${right ? "good" : "bad"}"><h3>${verdict}</h3><div>${q.exp}</div><button class="link" data-report="${esc(q.id)}">Laporkan soal ini</button>
        <div class="row" style="margin-top:10px"><button class="btn" data-go>${opts.lastLabel || "Lanjut"}</button><span class="small">atau tekan <kbd>Enter</kbd></span></div></div>`;
      const go = U.$("[data-go]", el); go.focus();
      go.onclick = () => { document.removeEventListener("keydown", key); opts.onDone && opts.onDone(right, j); };
    };
    U.$$(".opt", el).forEach((b) => (b.onclick = () => choose(+b.dataset.j)));
    const key = (e) => {
      if (!el.isConnected) return document.removeEventListener("keydown", key);
      if (e.target.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      if (!answered && "abcde12345".includes(k) && k.length === 1) { const j = "abcde".includes(k) ? "abcde".indexOf(k) : +k - 1; if (j < q.opts.length) choose(j); }
      else if (answered && e.key === "Enter" && document.activeElement && !document.activeElement.matches("[data-go]")) { const g = U.$("[data-go]", el); g && g.click(); }
    };
    document.addEventListener("keydown", key);
    return el;
  };

  /* run a sequence of questions in a container; resolves with results */
  ui.runQuiz = function (host, list, { title = "", onFinish, record = true } = {}) {
    let i = 0, set = null; const res = [];
    const next = () => {
      host.innerHTML = "";
      if (i >= list.length) return onFinish && onFinish(res);
      const q = typeof list[i] === "function" ? list[i]() : list[i];
      if (q.study && q.set !== set) { set = q.set; return ui.study(host, q, next); }
      const top = U.h(`<div class="progress-top"><span class="small">${esc(title)} ${i + 1}/${list.length}</span>${ui.bar(i / list.length)}</div>`);
      host.appendChild(top);
      host.appendChild(ui.question(q, { record, lastLabel: i === list.length - 1 ? "Lihat hasil" : "Lanjut", onDone: (r, j) => { res.push({ q, a: j, right: r }); i++; next(); } }));
      const f = host.querySelector(".opt"); f && f.focus({ preventScroll: true });
      if (i && host.getBoundingClientRect().top < 0) host.scrollIntoView();
    };
    next();
  };

  ui.resultSummary = function (res) {
    const n = res.length, ok = res.filter((r) => r.right).length;
    const wrong = res.filter((r) => !r.right);
    return `<div class="card"><h2>${ok} dari ${n} benar</h2>${ui.bar(n ? ok / n : 0, "ok")}
      ${wrong.length ? `<p class="small" style="margin-top:10px">Soal yang belum tepat akan muncul lagi besok di <b>Ulangi yang pernah salah</b>.</p>` : `<p class="small" style="margin-top:10px">Semua tepat. Pertahankan, lalu coba tingkat yang lebih sulit.</p>`}</div>`;
  };
})();
