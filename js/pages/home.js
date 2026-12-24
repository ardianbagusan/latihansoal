/* Beranda, pemilihan jalur, dan halaman "Tes apa yang akan saya hadapi?" */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc, icon = SL.icon;

  /* ---------- jalur ---------- */
  const trackCards = () => `<div class="tracks">${SL.tracks.map((t) => `<button class="trk" data-track="${t.id}" aria-pressed="${SL.state.get().settings.track === t.id}"><span class="mi">${icon(t.id)}</span><span class="grow"><b>${esc(t.title)}</b><span class="small">${esc(t.desc)}</span></span>${icon("arrow")}</button>`).join("")}</div>`;
  const setTrack = (id) => { const S = SL.state.get(); S.settings.track = id; S.settings.trackSet = true; delete S.settings.mix; S.lastLesson = null; SL.state.save(); ui.refreshTrack(); };
  const wireTracks = (root, done) => U.$$("[data-track]", root).forEach((b) => (b.onclick = () => { setTrack(b.dataset.track); done(); }));
  ui.refreshTrack = () => { const t = SL.track(); U.$("#track").innerHTML = `${icon(t ? t.id : "settings")}<span>${t ? esc(t.short) : "Pilih jalur"}</span>${icon("down")}`; U.$("#track").setAttribute("aria-label", `Jalur: ${t ? t.title : "belum dipilih"}. Ganti jalur`); };
  U.$("#track").onclick = () => {
    const m = U.h(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="tt"><div class="card wide"><div class="spread nowrap"><h2 id="tt">Kamu sedang menyiapkan apa?</h2><button class="icon-btn" data-x aria-label="Tutup">${icon("close")}</button></div><p class="muted">Jalur menentukan materi dan simulasi yang ditampilkan. Bisa diganti kapan saja.</p>${trackCards()}<button class="btn ghost block" style="margin-top:14px" data-track="">Tampilkan semua materi</button></div></div>`);
    const from = document.activeElement, close = () => { m.remove(); document.removeEventListener("keydown", key); from && from.focus(); }, key = (e) => { if (e.key === "Escape") close(); };
    m.onclick = (e) => { if (e.target === m) close(); }; U.$("[data-x]", m).onclick = close; wireTracks(m, () => { close(); SL.navigate(); }); document.addEventListener("keydown", key); document.body.appendChild(m); U.$(".trk", m).focus();
  };

  /* ---------- mencocokkan undangan ---------- */
  function match(text) {
    const t = " " + text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " "; if (!t.trim()) return [];
    return SL.invites.map((v) => [v.words.filter((w) => t.includes(w.length <= 4 ? ` ${w} ` : ` ${w}`) || (t.trim().length >= 3 && w.startsWith(t.trim()))).length, v]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  }
  const simLink = (s) => (SL.sim(s).kind === "skd" ? "#/tryout" : "#/simulasi/" + s);
  const found = (v) => v.co ? `<article class="card"><h2>${esc(v.title)}</h2><p>${esc(v.what)}</p><a class="btn sm" href="${v.link}">Buka halaman persiapan</a></article>` : `<article class="card"><h2>${esc(v.title)}</h2><p>${esc(v.what)}</p>${v.topics.length ? `<p class="small">Pelajari dulu</p><div class="row">${v.topics.map((t) => `<a class="btn sm soft" href="#/pelajaran/${t}">${esc(SL.lessons.byId[t].title)}</a>`).join("")}</div>` : ""}
    ${v.sims.length ? `<p class="small" style="margin-top:16px">Lalu coba simulasinya</p><div class="row">${v.sims.map((s) => `<a class="btn sm" href="${simLink(s)}">${esc(SL.sim(s).title)}</a>`).join("")}</div>` : ""}${v.note ? `<p class="small" style="margin-top:14px">${esc(v.note)}${v.link ? ` <a href="${v.link}">Buka</a>` : ""}</p>` : ""}</article>`;

  SL.route("/tes-apa", "Tes Apa yang Akan Saya Hadapi?", function (root) {
    const S = SL.state.get();
    root.innerHTML = `<div class="wrap narrow"><div class="head"><h1>Tes apa yang akan saya hadapi?</h1><p>Tempel isi undanganmu atau ketik satu kata. Teksnya tetap di perangkatmu.</p></div>
      <label class="sr-only" for="inv">Kata dari undangan</label><textarea id="inv" rows="3" placeholder="Contoh: Anda diundang mengikuti psikotes online, tes numerik, dan tes koran">${esc(S._inv || "")}</textarea>
      <div class="row chips">${SL.invites.filter((v) => !v.co).map((v) => `<button class="tok" data-v="${v.id}">${esc(v.title.split(/,| atau /)[0].replace(/^Seleksi /, "").replace(/^./, (c) => c.toUpperCase()))}</button>`).join("")}</div><div data-out aria-live="polite"></div></div>`;
    const out = U.$("[data-out]", root), inp = U.$("#inv", root);
    const show = (list, asked) => {
      const mods = [...new Set(list.flatMap((v) => v.mods || []))];
      out.innerHTML = (mods.length ? `<div class="card hl"><div class="spread"><div class="grow"><b>${list.length > 1 ? `Undanganmu menyebut ${list.length} jenis tes.` : "Ingin meniru susunan tesnya?"}</b><div class="small">Rakit simulasi dengan bagian dan waktu seperti di undangan.</div></div><button class="btn sm" data-build>Rakit simulasi</button></div></div>` : "") + (list.length ? list.map(found).join("") : asked ? `<div class="card"><p>Tidak ada kata yang cocok. Coba kata lain, pilih salah satu di atas, atau mulai dari <a href="#/simulasi/diagnostik">tes diagnostik</a>.</p></div>` : "");
      const b = U.$("[data-build]", out); if (b) b.onclick = () => { S._draft = mods; SL.go("#/rakit"); };
    };
    inp.oninput = () => { S._inv = ""; show(match(inp.value), inp.value.trim().length > 2); };
    U.$$("[data-v]", root).forEach((b) => (b.onclick = () => { show([SL.invites.find((v) => v.id === b.dataset.v)]); out.scrollIntoView({ block: "nearest" }); }));
    if (inp.value) { show(match(inp.value), true); S._inv = ""; }
    if (S._pick) { show([SL.invites.find((v) => v.id === S._pick)]); delete S._pick; }
  }, "home");

  /* ---------- pencarian: pelajaran, latihan, simulasi, jenis tes, dan perusahaan ---------- */
  const KEY = { "tel-jumlah": "tes koran kraepelin pauli kolom", "tel-kode": "ketelitian teliti", "tel-simbol": "ketelitian teliti digit symbol", "tiu-deret": "deret angka huruf number series pola", "num-tabel": "grafik chart data numerical persen", "tiu-cerita": "matematika hitungan word problem", "tiu-berhitung": "matematika persen aritmetika", "fig-matriks": "tes gambar pola abstrak induktif", "tiu-figural-serial": "tes gambar pola abstrak induktif", "tiu-figural-rotasi": "tes gambar spasial putar", "fig-kubus": "spasial balok jaring", "fig-potongan": "spasial puzzle", "log-tdd": "true false cannot say deduktif", "tiu-silogisme": "deduktif logis", "tiu-analitis": "tempat duduk urutan deduktif", "ver-bacaan": "reading pemahaman teks", "sit-kerja": "sjt situational judgement test", "kep-gaya": "personality disc karakter", "mem-tabel": "daya ingat memory hafalan", "mem-daftar": "daya ingat memory hafalan" };
  const clean = (t) => " " + t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ", NOISE = /^(latihan|soal|tes|contoh|belajar|latsol|test|online|cara|mau|untuk|di|dan)$/;
  let INDEX = null;
  const index = () => (INDEX = INDEX || [
    ...SL.invites.map((v) => ({ t: v.title, d: v.co ? "Persiapan tidak resmi" : "Jenis tes", i: v.co ? "swasta" : "search", h: v.co ? v.link : "#/tes-apa", v: v.co ? "" : v.id, k: clean(v.title + " " + v.words.join(" ")), w: v.co ? 3 : 1 })),
    ...SL.sims.map((x) => ({ t: x.title, d: "Simulasi", i: "sim", h: simLink(x.id), k: clean(x.title + " simulasi tryout " + (x.kind === "skd" ? "skd cpns twk tiu tkp" : x.sections.map((y) => y.name).join(" "))), w: 2 })),
    { t: "Kolom angka berwaktu", d: "Latihan tes koran", i: "ketelitian", h: "#/latihan/kolom", k: clean("tes koran kraepelin pauli kolom angka"), w: 4 },
    { t: "Rakit simulasi sendiri", d: "Tiru susunan tesmu", i: "build", h: "#/rakit", k: clean("rakit simulasi buat sendiri custom format"), w: 1 },
    ...SL.lessons.all.map((l) => ({ t: l.title, d: "Pelajaran " + SL.module(l.module).title.toLowerCase(), i: l.module, h: "#/pelajaran/" + l.id, k: clean(`${l.title} ${SL.module(l.module).title} ${KEY[l.id] || ""} ${l.sub === "TWK" || l.sub === "TKP" || l.sub === "SKD" ? "skd cpns " + l.sub : ""}`), w: l.sub === "TWK" || l.sub === "TKP" ? 0 : 2 })),
  ]);
  function lookup(text) {
    let words = clean(text).trim().split(" ").filter(Boolean); const main = words.filter((w) => !NOISE.test(w)); if (main.length) words = main; if (!words.length) return [];
    return index().map((x) => { let n = 0; for (const w of words) { if (x.k.includes(` ${w} `)) n += 4; else if (x.k.includes(` ${w}`) && w.length > 1) n += 2.5; else return null; } if (clean(x.t).includes(" " + words.join(" "))) n += 3; return [n + x.w * 0.3, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 6).map((x) => x[1]);
  }
  function wireSearch(box, S) {
    const f = U.$("form", box), inp = U.$("input", f), list = U.$("[data-res]", f), x = U.$("[data-clear]", f); let res = [], on = -1;
    const open = (h) => { if (h.v) S._pick = h.v; if (h.h.startsWith("#")) SL.go(h.h); else location.href = h.h; };
    const mark = (k) => { on = k; U.$$("[role=option]", list).forEach((e, n) => e.setAttribute("aria-selected", n === k)); if (k >= 0) inp.setAttribute("aria-activedescendant", "res-" + k); else inp.removeAttribute("aria-activedescendant"); };
    const close = () => { list.hidden = true; inp.setAttribute("aria-expanded", "false"); mark(-1); };
    const show = () => {
      const t = inp.value.trim(); x.hidden = !t; if (!t) { res = []; return close(); } res = lookup(t);
      list.innerHTML = res.length ? res.map((r, k) => `<a role="option" id="res-${k}" aria-selected="false" tabindex="-1" href="${r.h}"><span class="mi">${icon(r.i)}</span><span class="grow"><b>${esc(r.t)}</b><span class="small">${esc(r.d)}</span></span></a>`).join("") : `<p class="none">${t.split(/\s+/).length > 3 ? "Tekan Cari untuk mencocokkan kalimat ini dengan jenis tes." : "Belum ada yang cocok. Coba kata lain, misalnya deret atau logika."}</p>`;
      U.$$("[role=option]", list).forEach((e, k) => { e.onclick = (ev) => { ev.preventDefault(); open(res[k]); }; e.onpointermove = () => on !== k && mark(k); }); list.hidden = false; inp.setAttribute("aria-expanded", "true"); mark(-1);
      U.$("[data-say]", box).textContent = res.length ? `${res.length} hasil` : "Tidak ada hasil";
    };
    inp.oninput = show; inp.onfocus = () => { if (inp.value.trim()) show(); }; x.onclick = () => { inp.value = ""; show(); inp.focus(); };
    inp.onkeydown = (e) => { if (e.key === "Escape") { e.preventDefault(); close(); } if ((e.key === "ArrowDown" || e.key === "ArrowUp") && res.length) { e.preventDefault(); if (list.hidden) show(); mark((on + (e.key === "ArrowDown" ? 1 : on < 0 ? 0 : -1) + res.length) % res.length); } };
    f.addEventListener("focusout", (e) => { if (!f.contains(e.relatedTarget)) setTimeout(() => { if (!f.contains(document.activeElement)) close(); }, 120); });
    f.onsubmit = (e) => { e.preventDefault(); const t = inp.value.trim(); if (!t) return inp.focus(); if (on >= 0) return open(res[on]); if (res.length && t.split(/\s+/).length < 6) return open(res[0]); S._inv = t; SL.go("#/tes-apa"); };
    U.$$("[data-q]", box).forEach((b) => (b.onclick = () => { inp.value = b.dataset.q; inp.focus(); show(); }));
  }
  const heroBand = (S) => { const quick = { skd: ["TWK", "Silogisme", "Deret", "TKP"], mt: ["Logika", "Tabel", "Situasi kerja", "Matriks"], bumn: ["Deret", "Sinonim", "Logika", "Pancasila"] }[S.settings.track] || ["Psikotes", "Deret angka", "Tes koran", "Logika"];
    return `<section class="hero" data-hero><div class="hero-bg" aria-hidden="true"><i></i><i></i><i></i><canvas></canvas></div><div class="hero-in"><h1><span>Hi, Pencari Loker!</span> Mau belajar apa hari ini?</h1><p>Latihan soal psikotes, tes perusahaan, BUMN, dan CPNS. Gratis, tanpa akun.</p>
      <form class="find" role="search">${icon("search")}<label class="sr-only" for="ask">Cari pelajaran, jenis tes, atau perusahaan</label><input id="ask" type="text" role="combobox" aria-expanded="false" aria-controls="res" aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Cari materi atau jenis tes"><button type="button" class="icon-btn" data-clear hidden aria-label="Hapus tulisan">${icon("close")}</button><button class="btn">Cari</button><div class="res" id="res" role="listbox" aria-label="Hasil pencarian" data-res hidden></div></form>
      <div class="quick"><span class="sr-only">Pencarian cepat:</span>${quick.map((q) => `<button data-q="${q}">${q}</button>`).join("")}</div><div class="sr-only" aria-live="polite" data-say></div></div>${SL.hero.calm() ? "" : `<button class="hero-pause" data-pause></button>`}</section>`; };
  const comp3 = [["verbal", 3], ["numerik", 5], ["figural", 4], ["memori", 2], ["ketelitian", 3], ["kepribadian", 2]];
  const buildBand = `<section class="band wash"><div class="build"><div><h2 style="font-size:1.55rem">Format tesmu berbeda? Rakit sendiri.</h2><p>Setiap perusahaan menyusun tesnya dengan cara sendiri. Pilih bagian, jumlah soal, dan waktunya sesuai undangan, lalu kerjakan seperti tes sungguhan.</p><a class="btn" href="#/rakit">${icon("build")}Rakit simulasi</a></div>
    <div class="card" aria-hidden="true"><div class="comp" style="height:46px">${comp3.map(([m, n]) => `<i class="m-${m}" style="flex:${n}"></i>`).join("")}</div><ul class="legend-t">${comp3.map(([m]) => `<li class="m-${m}"><i></i>${SL.module(m).title}</li>`).join("")}</ul></div></div></section>`;
  const simBand = (title) => { const t = SL.track(), ids = t ? t.sims : ["psikotes-umum", "management-trainee", "skd-cpns"]; return `<section class="band"><div class="sec-h"><h2>${title}</h2><a href="#/simulasi">Semua simulasi</a></div><div class="grid g3">${ids.slice(0, 3).map((id) => ui.simCard(SL.sim(id))).join("")}</div></section>`; };

  /* langkah berikutnya: satu saja, yang paling berguna */
  function nextStep(S) {
    const cur = S.sim && SL.sim(S.sim.id), due = SL.bank.due().length, l = SL.lessons.next();
    if (cur) return [`Lanjutkan ${cur.title}`, "#/simulasi/" + cur.id, `Berhenti di bagian ${S.sim.sec + 1} dari ${S.sim.data.length}.`];
    if (S.cur) return ["Lanjutkan tryout SKD", "#/tryout", "Tryout-mu belum selesai."];
    if (!S.sims.length && !S.tryouts.length && !S.xp) return ["Mulai tes diagnostik", "#/simulasi/diagnostik", "15 soal untuk melihat keterampilan mana yang perlu dilatih dulu."];
    if (due) return [`Ulangi ${due} soal`, "#/latihan/ulasan", "Soal yang pernah salah, dijadwalkan ulang untuk hari ini."];
    if (l) return ["Lanjut belajar", "#/pelajaran/" + l.id, `Berikutnya: ${l.title}, ${l.mins} menit.`];
    return ["Latihan campur", "#/latihan/campur", "Semua pelajaran di jalurmu sudah selesai."];
  }

  SL.route("/", "Beranda", function (root) {
    const S = SL.state.get(), t = SL.track(), started = S.settings.trackSet || S.xp; let below;
    if (!started) below = `<section class="band"><div class="sec-h"><h2>Kamu sedang menyiapkan apa?</h2><a href="#/belajar">Lihat semua materi</a></div>${trackCards()}</section>${buildBand}${simBand("Simulasi yang bisa langsung dicoba")}`;
    else {
      const [label, href, why] = nextStep(S), days = S.settings.exam ? Math.ceil((new Date(S.settings.exam + "T00:00").getTime() - U.today()) / 86400000) : null, today = SL.activity.todayCount(), goal = S.settings.goal, streak = SL.activity.streak();
      below = `<section class="band"><div class="now"><div class="card go"><h2>${days > 0 ? `${days} hari lagi menuju tesmu` : days === 0 ? "Hari ini tesmu. Semoga lancar!" : "Lanjutkan dari sini"}</h2><p>${esc(why)}</p><div class="row"><a class="btn pencil" href="${href}">${esc(label)}${icon("arrow")}</a><a class="btn ghost" href="#/latihan/campur">Latihan campur</a></div><div class="day"><div class="spread"><span>Soal hari ini</span><b>${today} dari ${goal}</b></div>${ui.bar(Math.min(1, today / goal))}${streak > 1 ? `<span class="small">${streak} hari berturut-turut</span>` : ""}</div></div>
        <div class="card sheet"><h2>Lembar kesiapanmu</h2>${SL.mods().filter((m) => m.id !== "kepribadian").map((m) => `<a href="#/belajar#${m.id}"><span>${esc(m.title)}</span>${ui.dots(SL.bank.moduleMastery(m.id))}</a>`).join("")}<p class="small">Bulatan terisi mengikuti akurasi latihan terbarumu.</p></div></div></section>${simBand(t ? `Simulasi untuk ${t.short}` : "Simulasi")}${buildBand}`;
    }
    root.innerHTML = heroBand(S) + below; wireTracks(root, SL.navigate);
    const box = U.$("[data-hero]", root), bg = SL.hero.mount(box, S.settings.motion !== false), p = U.$("[data-pause]", box);
    if (p) { const face = () => { p.innerHTML = icon(bg.moving ? "pause" : "play"); p.setAttribute("aria-label", bg.moving ? "Hentikan gerakan latar" : "Jalankan gerakan latar"); }; face(); p.onclick = () => { S.settings.motion = bg.toggle(); SL.state.save(); face(); }; }
    wireSearch(box, S); SL.onLeave(bg.stop);
  }, "home");
})();
