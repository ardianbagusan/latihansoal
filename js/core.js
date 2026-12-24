/* Inti: data, penyimpanan progres, pengulangan berjarak, penguasaan materi, router.
   Skrip biasa tanpa modul supaya situs tetap jalan saat dibuka langsung dari file. */
(function () {
  "use strict";
  const SL = (window.SL = window.SL || {});
  SL.NAME = "Latihan Soal";
  const KEY = "latihansoal_v1";
  const DAY = 86400000;
  // Jarak ulang (hari) untuk kotak 0..5. Benar: naik satu kotak. Salah: kembali ke kotak 1.
  const INTERVALS = [0, 1, 3, 7, 14, 30];

  /* ---------------- alat bantu ---------------- */
  let R = Math.random;
  function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const U = (SL.util = {
    $: (s, el = document) => el.querySelector(s),
    $$: (s, el = document) => Array.from(el.querySelectorAll(s)),
    h(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; },
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); },
    dayKey(t = Date.now()) { const d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); },
    // Semua pengacakan lewat sini. withSeed membuat hasilnya bisa diulang persis.
    rnd: () => R(),
    withSeed(seed, fn) { const old = R; R = mulberry(seed); try { return fn(); } finally { R = old; } },
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    pick: (a) => a[Math.floor(R() * a.length)],
    rint: (lo, hi) => lo + Math.floor(R() * (hi - lo + 1)),
    pct: (x) => Math.round(x * 100),
    num: (x) => (typeof x === "number" ? String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−") : String(x)),
    fmtTime(s) { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); },
    mins: (s) => (s % 60 ? U.num(Math.round(s / 6) / 10) : s / 60) + " menit",
    LET: "ABCDE",
  });

  /* ---------------- data dari folder data/ ---------------- */
  const store = window.SLDATA.items, D = store.index;
  SL.modules = D.modules; SL.topics = D.topics; SL.sims = D.sims; SL.invites = D.invites; SL.guide = D.guide;
  SL.tracks = D.tracks; SL.lexicon = D.lexicon; SL.traits = D.traits;
  SL.module = (id) => D.modules.find((m) => m.id === id) || { id, title: id, desc: "" };
  SL.sim = (id) => D.sims.find((s) => s.id === id) || (S.custom || []).find((s) => s.id === id);
  const skd = D.sims.find((s) => s.id === "skd-cpns");

  let S;
  const byId = Object.fromEntries(D.bank.map((q) => [q.id, q]));
  const lessonById = Object.fromEntries(D.lessons.map((l) => [l.id, l]));
  const loaded = new Set(), pending = {};
  function absorb(name) { // gabungkan isi file ke daftar ringkas yang sudah ada
    if (loaded.has(name)) return; loaded.add(name);
    const target = name.startsWith("bank-") ? byId : lessonById;
    store[name].forEach((x) => Object.assign(target[x.id], x));
  }
  SL.load = function (names) {
    return Promise.all([...new Set(names)].filter((n) => !loaded.has(n)).map((n) => (pending[n] = pending[n] || new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = "data/" + n + ".js";
      s.onload = () => { if (store[n]) { absorb(n); ok(); } else no(new Error(n)); };
      s.onerror = () => { delete pending[n]; s.remove(); no(new Error(n)); };
      document.head.appendChild(s);
    }))));
  };
  SL.bankOf = (topics) => [...new Set(topics.map((t) => SL.topics[t] && SL.topics[t].module))].filter((m) => D.banks.includes(m)).map((m) => "bank-" + m);
  SL.bankFor = (ids) => SL.bankOf(ids.filter((id) => byId[id]).map((id) => byId[id].topic));

  /* ---------------- progres ---------------- */
  const blank = () => ({
    v: 1, xp: 0, streak: { n: 0, last: null }, daily: { day: null, n: 0 },
    lessons: {}, q: {}, cards: {}, topics: {}, tryouts: [], games: {}, used: {}, turn: {}, sims: [], kolom: [], custom: [], lastLesson: null,
    settings: { theme: "light", fs: 16, goal: 20, prof: "cpns", exam: "", track: "" },
  });
  const merge = (o) => { const b = blank(), s = Object.assign(b, o || {}); s.settings = Object.assign(blank().settings, s.settings || {}); if (s.settings.theme === "auto") s.settings.theme = "light"; return s; };
  try { S = merge(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* penyimpanan tidak tersedia: tetap di memori */ } };
  SL.state = {
    get: () => S, save,
    reset() { S = blank(); save(); },
    export() { return JSON.stringify(S, null, 1); },
    import(txt) { const o = JSON.parse(txt); if (!o || o.v !== 1 || typeof o.q !== "object") throw new Error("format tidak dikenali"); S = merge(o); save(); },
  };

  /* ---------------- jalur: apa yang ditampilkan untuk tujuan pengguna ---------------- */
  SL.track = () => D.tracks.find((t) => t.id === S.settings.track) || null;
  // TWK dan TKP hanya untuk jalur CPNS (TWK juga BUMN). Tanpa jalur, semuanya tampil.
  const fits = (module, sub) => { const t = SL.track(); if (!t) return true; if (!t.modules.includes(module)) return false; if (t.id === "skd") return !!sub; if (!sub || sub === "TIU") return true; return t.id === "bumn" && sub === "TWK"; };
  SL.onTrack = (topic) => { const t = SL.topics[topic]; return !!t && fits(t.module, t.sub); };
  SL.mods = () => { const t = SL.track(); return t ? t.modules.map(SL.module) : D.modules; };
  SL.topicsOf = (m) => Object.keys(SL.topics).filter((t) => SL.topics[t].module === m && SL.onTrack(t) && !["meta-skd", "kep-gaya"].includes(t));

  /* ---------------- aktivitas: XP, hari beruntun, target harian ---------------- */
  SL.activity = {
    touch() {
      const k = U.dayKey();
      if (S.daily.day !== k) S.daily = { day: k, n: 0 };
      if (S.streak.last !== k) { S.streak.n = S.streak.last === U.dayKey(Date.now() - DAY) ? S.streak.n + 1 : 1; S.streak.last = k; }
    },
    addXP(n) { this.touch(); S.xp += n; save(); },
    answered(n = 1) { this.touch(); S.daily.n += n; save(); },
    streak() { const k = U.dayKey(), y = U.dayKey(Date.now() - DAY); return S.streak.last === k || S.streak.last === y ? S.streak.n : 0; },
    todayCount() { return S.daily.day === U.dayKey() ? S.daily.n : 0; },
  };

  /* ---------------- bank soal, jadwal ulang, penguasaan ---------------- */
  const BANK = D.bank;
  SL.q = (id) => byId[id] || SL.gen.byId(id); // soal tetap, atau soal acak yang dibuat ulang dari ID-nya
  const tracked = (test) => Object.keys(S.q).filter((id) => test(S.q[id])).map(SL.q).filter(Boolean);
  SL.bank = {
    all: BANK, quota: skd.full.quota, byId,
    byTopic: (t) => BANK.filter((q) => q.topic === t),
    ranked: (q) => q.opts[0].s !== undefined, // soal situasi: setiap pilihan punya skor 1 sampai 5
    isCorrect(q, a) { return SL.bank.ranked(q) ? q.opts[a].s === 5 : a === q.key; },
    points(q, a) { if (a == null) return 0; return SL.bank.ranked(q) ? q.opts[a].s : (a === q.key ? 5 : 0); },
    record(q, a) {
      const right = SL.bank.isCorrect(q, a);
      const tp = (S.topics[q.topic] = S.topics[q.topic] || { h: [] });
      tp.h.push(SL.bank.ranked(q) ? q.opts[a].s / 5 : right ? 1 : 0); if (tp.h.length > 12) tp.h.shift();
      // Soal acak hanya dijadwalkan ulang kalau pernah salah, supaya progres tidak membengkak.
      if (!q.gen || !right || S.q[q.id]) {
        const r = (S.q[q.id] = S.q[q.id] || { n: 0, ok: 0, box: 0, due: 0, last: null });
        r.n++; if (right) r.ok++;
        r.box = right ? Math.min(5, r.box + 1) : 1;
        r.due = U.today() + INTERVALS[r.box] * DAY;
        r.last = right ? 1 : 0;
        if (q.gen && r.box === 5) delete S.q[q.id];
      }
      SL.activity.answered(); SL.activity.addXP(right ? 10 : 3);
      return right;
    },
    due() { const t = Date.now(); return tracked((r) => r.due <= t); },
    mistakes() { return tracked((r) => r.last === 0); },
    mastery(topic) { // akurasi terbaru berbobot (0..1), atau null kalau datanya kurang
      const tp = S.topics[topic]; if (!tp || tp.h.length < 3) return null;
      let w = 0, s = 0; tp.h.slice(-8).forEach((x, i) => { w += i + 1; s += x * (i + 1); });
      return s / w;
    },
    moduleMastery(m) {
      const v = Object.keys(SL.topics).filter((t) => SL.topics[t].module === m && SL.onTrack(t)).map((t) => SL.bank.mastery(t)).filter((x) => x !== null);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
    },
    levelFor(topic) { const m = SL.bank.mastery(topic); return m === null ? U.pick([1, 2]) : m < 0.6 ? 1 : m < 0.85 ? 2 : 3; },
    // n soal untuk beberapa topik: soal tetap yang belum pernah dilihat dulu, sisanya soal acak
    pickFor(topics, n, { lv = null } = {}) {
      if (topics.length === 1 && topics[0].startsWith("mem-")) { const out = []; while (out.length < n) out.push(...SL.gen.makeSet(topics[0], lv || SL.bank.levelFor(topics[0]), Math.min(5, n - out.length))); return out; }
      const skdOn = S.settings.track === "skd"; // soal tetap TIU bernuansa instansi pemerintah, jadi hanya dicampur di jalur CPNS
      const score = (q) => { const r = S.q[q.id]; return r ? 1 + r.ok / r.n + U.rnd() * 0.5 : U.rnd(); };
      let fixed = BANK.filter((q) => topics.includes(q.topic) && (skdOn || !SL.topics[q.topic].gen)).map((q) => [score(q), q]).sort((a, b) => a[0] - b[0]);
      const gt = topics.filter((t) => SL.topics[t] && SL.topics[t].gen);
      if (!gt.length) return fixed.slice(0, n).map((x) => x[1]);
      fixed = lv ? [] : fixed.filter((x) => x[0] < 1).slice(0, Math.ceil(n / 2)).map((x) => x[1]);
      const out = fixed.slice(), seen = new Set();
      for (let k = 0; out.length < n && k < n * 20; k++) {
        const t = gt[out.length % gt.length], q = SL.gen.next(t, lv || SL.bank.levelFor(t));
        if (q && !seen.has(q.sig)) { seen.add(q.sig); out.push(q); }
      }
      return U.shuffle(out);
    },
  };

  /* ---------------- kartu hafalan ---------------- */
  SL.cards = {
    decks: D.cards.decks, widgets: D.cards.widgets,
    all() { return Object.values(this.decks).flatMap((d) => d.cards); },
    due(deck) { const t = Date.now(); return (deck ? this.decks[deck].cards : this.all()).filter((c) => !S.cards[c.id] || S.cards[c.id].due <= t); },
    grade(id, g) { // 0 lupa, 1 ragu, 2 ingat
      const r = (S.cards[id] = S.cards[id] || { box: 0, due: 0 });
      r.box = g === 0 ? 1 : g === 1 ? Math.max(1, r.box) : Math.min(5, r.box + 1);
      r.due = U.today() + INTERVALS[r.box] * DAY;
      SL.activity.answered(); SL.activity.addXP(g === 2 ? 4 : 2);
    },
  };

  /* ---------------- pelajaran ---------------- */
  SL.lessons = {
    all: D.lessons, byId: lessonById,
    ofModule: (m) => D.lessons.filter((l) => l.module === m && fits(l.module, l.sub)),
    forTopic: (t) => D.lessons.find((l) => l.topics.length === 1 && l.topics[0] === t) || D.lessons.find((l) => l.topics.includes(t)),
    done: (id) => !!(S.lessons[id] && S.lessons[id].done),
    complete(id, score) { S.lessons[id] = { done: true, score, at: Date.now() }; SL.activity.addXP(30); save(); },
    // berikutnya: keterampilan yang sedang dipelajari, lalu yang terlemah, lalu urutan biasa
    next() {
      const left = SL.mods().flatMap((m) => this.ofModule(m.id)).filter((l) => !this.done(l.id)); if (!left.length) return null;
      const cur = S.lastLesson && lessonById[S.lastLesson];
      const same = cur && left.find((l) => l.module === cur.module); if (same) return same;
      const weak = left.map((l) => [SL.bank.moduleMastery(l.module), l]).filter((x) => x[0] !== null).sort((a, b) => a[0] - b[0])[0];
      return weak && weak[0] < 0.7 ? weak[1] : left[0];
    },
    progress(m) { const ls = this.ofModule(m); return ls.length ? ls.filter((l) => this.done(l.id)).length / ls.length : 0; },
  };

  /* ---------------- perkiraan kesiapan SKD ---------------- */
  SL.readiness = function () {
    const out = {};
    for (const [sub, quota] of Object.entries(SL.bank.quota)) {
      let est = 0, covered = 0, total = 0;
      for (const [tp, n] of Object.entries(quota)) { total += n; const m = SL.bank.mastery(tp); if (m !== null) { covered += n; est += n * 5 * m; } }
      out[sub] = { est: covered ? Math.round((est / covered) * total) : null, coverage: covered / total };
    }
    return out;
  };
  SL.PROF = { cpns: { TWK: 65, TIU: 80, TKP: 166, label: "CPNS formasi umum (KepmenPANRB 321/2024)" },
              kedinasan: { TWK: 65, TIU: 80, TKP: 156, label: "Sekolah Kedinasan TA 2026 (KepmenPANRB 406/2026)" } };
  SL.MAX = { TWK: 150, TIU: 175, TKP: 225 };

  /* ---------------- router ---------------- */
  const routes = [];
  // needs(...args) mengembalikan daftar file data yang harus dimuat sebelum halaman digambar
  SL.route = (pattern, title, render, nav, needs) => routes.push({ re: new RegExp("^" + pattern.replace(/:(\w+)/g, "([^/]+)") + "$"), title, render, nav, needs });
  SL.go = (h) => { if (location.hash === h) SL.navigate(); else location.hash = h; };
  let cleanup = null, turn = 0;
  SL.onLeave = (fn) => { cleanup = fn; };
  SL.leave = () => { if (cleanup) { const c = cleanup; cleanup = null; try { c(); } catch (e) {} } };
  SL.navigate = async function () {
    SL.leave();
    const mine = ++turn;
    const path = ((location.hash || "#/").slice(1) || "/").split("#")[0].split("?")[0] || "/";
    const r = routes.find((x) => x.re.test(path)) || routes.find((x) => x.re.test("/"));
    const args = path.match(r.re) ? path.match(r.re).slice(1).map(decodeURIComponent) : [];
    const main = document.getElementById("view"), title = typeof r.title === "function" ? r.title(...args) : r.title;
    main.innerHTML = ""; document.title = path === "/" ? "Latihan Soal Psikotes, Tes Kerja, dan CPNS Gratis" : title + " · " + SL.NAME;
    U.$$("[data-nav]").forEach((a) => { if (a.dataset.nav === r.nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const need = (r.needs ? r.needs(...args) : []).filter((n) => !loaded.has(n));
    if (need.length) {
      main.innerHTML = '<div class="wrap"><p class="muted" role="status">Memuat materi …</p></div>';
      try { await SL.load(need); } catch (e) {
        if (mine !== turn) return;
        main.innerHTML = '<div class="wrap"><div class="card"><h1>Materi belum bisa dimuat</h1><p>Periksa koneksi internetmu, lalu coba lagi. Progresmu tetap aman.</p><button class="btn" data-retry>Coba lagi</button></div></div>';
        U.$("[data-retry]", main).onclick = SL.navigate; return;
      }
      if (mine !== turn) return;
      main.innerHTML = "";
    }
    r.render(main, ...args);
    const anchor = location.hash.split("#")[2], el = anchor && document.getElementById(anchor);
    if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
    const h1 = main.querySelector("h1"); if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  };
})();
