/* Panduan, Ringkasan, Pengaturan, Tentang, Lainnya. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc;

  SL.route("/panduan", "Panduan", function (root) {
    root.innerHTML = `<div class="wrap narrow"><h1>Panduan hari tes</h1><p class="muted">Persiapan praktis sebelum, saat, dan sesudah tes.</p>${SL.guide.map((s) => `<section class="card"><h2>${s.h}</h2>${ui.blocks(s.blocks)}</section>`).join("")}</div>`;
  }, "guide");

  SL.route("/ringkasan", "Ringkasan", function (root) {
    const keep = (b) => ["key", "trap", "table", "timeline", "cards", "list"].includes(b.t);
    root.innerHTML = `<div class="wrap"><div class="spread"><h1>Ringkasan</h1><button class="btn ghost no-print" onclick="window.print()">Cetak atau simpan PDF</button></div>
      <p class="muted">Inti setiap pelajaran dalam satu halaman. Untuk mengulang, bukan pengganti latihan.</p>
      <nav class="card no-print" aria-label="Lompat ke keterampilan"><div class="row">${SL.mods().map((m) => `<a href="#/ringkasan#r-${m.id}">${esc(m.title)}</a>`).join("")}</div></nav>
      ${SL.mods().map((m) => `<h2 id="r-${m.id}" class="mt">${esc(m.title)}</h2>${SL.lessons.ofModule(m.id).map((l) => `<article class="card"><h3>${esc(l.title)}</h3>${l.sections.map((s) => { const bs = s.blocks.filter(keep); return bs.length ? `<h4>${s.h}</h4>${ui.blocks(bs)}` : ""; }).join("")}<a class="small no-print" href="#/pelajaran/${l.id}">Buka pelajaran lengkap</a></article>`).join("")}`).join("")}</div>`;
  }, "summary", () => SL.modules.map((m) => "lessons-" + m.id));

  SL.route("/pengaturan", "Pengaturan", function (root) {
    const S = SL.state.get(), st = S.settings;
    const seg = (name, label, opts, cur) => `<div><b id="sg-${name}">${label}</b><br><div class="seg" role="group" aria-labelledby="sg-${name}" data-seg="${name}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join("")}</div></div>`;
    root.innerHTML = `<div class="wrap narrow"><h1>Pengaturan</h1>
      <section class="card stack"><h2>Tampilan</h2>${seg("theme", "Tema", [["light", "Putih"], ["dark", "Gelap"], ["system", "Ikuti perangkat"]], st.theme)}${seg("fs", "Ukuran teks", [[15, "Kecil"], [16, "Normal"], [18, "Besar"], [20, "Sangat besar"]], st.fs)}</section>
      <section class="card stack"><h2>Target</h2>${seg("goal", "Target soal per hari", [[10, "10"], [20, "20"], [40, "40"], [60, "60"]], st.goal)}
        <div><label><b>Tanggal tes</b><br><input type="date" data-exam value="${esc(st.exam || "")}"></label> <span class="small">Beranda akan menampilkan hitung mundur.</span></div>
        <fieldset><legend><b>Ambang batas untuk tryout SKD</b></legend>${Object.entries(SL.PROF).map(([k, p]) => `<label class="opt-line"><input type="radio" name="prof" value="${k}" ${st.prof === k ? "checked" : ""}><span>${esc(p.label)}: TWK ${p.TWK}, TIU ${p.TIU}, TKP ${p.TKP}</span></label>`).join("")}</fieldset></section>
      <section class="card stack"><h2>Data progres</h2><p class="small">Progres hanya disimpan di peramban ini dan tidak dikirim ke mana pun. Ekspor kalau ingin memindahkannya ke perangkat lain.</p>
        <div class="row"><button class="btn ghost" data-export>Ekspor progres</button><label class="btn ghost" tabindex="0" data-pick>Impor progres<input type="file" accept="application/json,.json" data-import hidden></label><button class="btn danger" data-reset>Hapus semua progres</button></div></section></div>`;
    U.$$("[data-seg]", root).forEach((g) => U.$$("button", g).forEach((b) => (b.onclick = () => { st[g.dataset.seg] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; SL.state.save(); U.$$("button", g).forEach((x) => x.setAttribute("aria-pressed", x === b)); ui.applyTheme(); })));
    U.$("[data-exam]", root).onchange = (e) => { st.exam = e.target.value; SL.state.save(); ui.toast("Tanggal tes disimpan"); };
    U.$$("input[name=prof]", root).forEach((r) => (r.onchange = () => { st.prof = r.value; SL.state.save(); ui.toast("Ambang batas disimpan"); }));
    U.$("[data-export]", root).onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([SL.state.export()], { type: "application/json" })); a.download = "latihan-soal-progres-" + U.dayKey() + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
    U.$("[data-pick]", root).onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); U.$("[data-import]", root).click(); } };
    U.$("[data-import]", root).onchange = async (e) => { try { SL.state.import(await e.target.files[0].text()); ui.applyTheme(); ui.toast("Progres diimpor"); SL.navigate(); } catch (err) { ui.toast("File ini bukan ekspor progres yang sah."); } };
    U.$("[data-reset]", root).onclick = async () => { if (await ui.confirm("Hapus semua progres?", "Riwayat, jadwal ulasan, dan pengaturan di peramban ini akan dihapus dan tidak bisa dikembalikan.", "Hapus", true)) { SL.state.reset(); ui.applyTheme(); SL.go("#/"); } };
  }, "settings");

  SL.route("/tentang", "Tentang", function (root) {
    const gens = Object.values(SL.topics).filter((t) => t.gen).length;
    root.innerHTML = `<div class="wrap narrow"><h1>Tentang ${SL.NAME}</h1>
      <section class="card"><p>Situs belajar gratis dan terbuka untuk siapa saja di Indonesia yang sedang mempersiapkan tes kerja: perusahaan swasta, management trainee, BUMN, maupun CPNS. Tidak ada akun, pembayaran, iklan, atau pelacakan.</p>
        <ul><li>${SL.lessons.all.length} pelajaran dalam ${SL.modules.length} keterampilan</li><li>${SL.bank.all.length} soal tetap dan ${gens} jenis soal yang dibuat baru setiap kali</li><li>${SL.cards.all().length} kartu hafalan untuk SKD</li></ul>
        <p class="small">Belum tersedia: tes bahasa Inggris, tes menggambar, serta panduan CV dan wawancara.</p></section>
      <section class="card"><h2>Dari mana soalnya?</h2><ul><li>Semua soal kami susun sendiri. Tidak ada soal asli dari perusahaan, BKN, atau lembaga tes mana pun.</li><li>Untuk soal yang dibuat otomatis, kuncinya dihitung atau diperiksa dengan mencoba semua kemungkinan.</li><li>Skor soal situasi kerja dan TKP (1 sampai 5) adalah penilaian penyusun. BKN tidak mempublikasikan bobot resmi TKP, dan setiap perusahaan bisa menilai berbeda.</li><li>Situs ini tidak berafiliasi dengan perusahaan, BKN, maupun KemenPANRB.</li></ul></section>
      <section class="card"><h2>Menemukan kesalahan?</h2><p>Tekan <b>Laporkan soal ini</b> di bawah pembahasan. ID soalnya ikut tercatat, jadi kami bisa membuka soal yang persis sama.</p><p>Tolong jangan mengirim soal tes asli atau tangkapan layar tes. Kiriman seperti itu akan dihapus.</p></section>
      <section class="card"><h2>Privasi</h2><p>Progresmu hanya disimpan di peramban ini. Situs ini tidak mengirim data apa pun dan tidak memakai skrip pihak lain. Kalau data peramban dihapus, progres ikut hilang, jadi gunakan <a href="#/pengaturan">Ekspor progres</a> untuk cadangan.</p></section>
      <section class="card"><h2>Lisensi</h2><p>Kode dan isinya memakai Lisensi MIT: boleh dipakai, disalin, dan diubah oleh siapa saja selama keterangan lisensinya tetap disertakan, tanpa jaminan apa pun.</p></section>
      <section class="card"><h2>Pintasan keyboard</h2><p><kbd>A</kbd> sampai <kbd>E</kbd> memilih jawaban · <kbd>Enter</kbd> lanjut · <kbd>←</kbd> <kbd>→</kbd> pindah soal dalam simulasi · <kbd>0</kbd> sampai <kbd>9</kbd> untuk penjumlahan kolom.</p></section>
      <section class="card"><h2>Sumber</h2><ul class="small"><li>Format dan ambang batas SKD: KepmenPANRB 321/2024 (CPNS) dan <a href="https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb406.pdf" target="_blank" rel="noopener">KepmenPANRB 406/2026</a> (Sekolah Kedinasan). Terakhir diperiksa 9 November 2026. Aturan bisa berubah, jadi periksa pengumuman resmi tahun berjalan.</li>
        <li>Latihan menguji diri dan belajar berjarak: <a href="https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html" target="_blank" rel="noopener">Dunlosky dkk. (2013), ringkasan APS</a></li><li>Latihan campur: <a href="https://doi.org/10.1037/edu0000367" target="_blank" rel="noopener">Rohrer dkk.</a></li><li>Pembahasan yang lengkap: <a href="https://doi.org/10.3389/fpsyg.2019.03087" target="_blank" rel="noopener">Wisniewski, Zierer, dan Hattie (2020)</a></li></ul></section></div>`;
  }, "about");

  SL.route("/lainnya", "Lainnya", function (root) {
    const skd = !SL.track() || SL.track().id === "skd", items = [["#/tes-apa", "search", "Tes apa yang akan saya hadapi?", "Cocokkan dengan undanganmu"], ["#/rakit", "build", "Rakit simulasi", "Tiru susunan tes yang kamu hadapi"], ["#/panduan", "guide", "Panduan hari tes", "Sebelum, saat, dan sesudah"], ["#/ringkasan", "summary", "Ringkasan", "Inti semua pelajaran, bisa dicetak"], ...(skd ? [["#/kartu", "card", "Kartu hafalan SKD", "Pasal, tokoh, dan rumus"]] : []), ["#/arena", "game", "Permainan cepat", "Adu cepat 90 sampai 120 detik"], ["#/pengaturan", "settings", "Pengaturan", "Tema, target, dan data progres"], ["#/tentang", "info", "Tentang", "Sumber, privasi, dan lisensi"]];
    root.innerHTML = `<div class="wrap narrow"><h1>Lainnya</h1><ul class="list" style="margin-top:18px">${items.map(([h, i, t, d]) => `<li><a class="item" href="${h}"><span class="mi">${SL.icon(i)}</span><span class="grow"><b>${t}</b><span class="small">${d}</span></span>${SL.icon("arrow")}</a></li>`).join("")}</ul></div>`;
  }, "more");
})();
