/* Rakit simulasi sendiri: pilih bagian, jumlah soal, dan waktu sesuai undangan. Bisa dibagikan lewat tautan. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, ui = SL.ui, esc = U.esc, icon = SL.icon, R = (SL.rakit = {});
  const MODS = ["numerik", "verbal", "logika", "figural", "ketelitian", "situasional"], clamp = (x, a, b, d) => (Number.isFinite(+x) ? Math.max(a, Math.min(b, Math.round(+x))) : d);
  const SPECIAL = { memori: "Memori", kolom: "Penjumlahan kolom (tes koran)", gaya: "Kepribadian" }, topics = Object.keys(SL.topics).filter((t) => !["meta-skd", "kep-gaya"].includes(t) && !t.startsWith("mem-") && !["TWK", "TKP"].includes(SL.topics[t].sub));
  const DEF = { numerik: [15, 15], verbal: [15, 10], logika: [15, 20], figural: [15, 12], ketelitian: [30, 6], situasional: [15, 20], memori: [5, 2], kolom: [20, 20], gaya: [20, 5] };
  const kinds = (k) => MODS.includes(k) || SPECIAL[k] || topics.includes(k), label = (k) => (MODS.includes(k) ? SL.module(k).title : SPECIAL[k] || SL.topics[k].title), modOf = (k) => (MODS.includes(k) ? k : { memori: "memori", kolom: "ketelitian", gaya: "kepribadian" }[k] || SL.topics[k].module);

  function mix(k, n) { // bagi rata ke semua topik; topik tanpa pembuat soal dibatasi oleh jumlah soalnya
    const list = MODS.includes(k) ? topics.filter((t) => SL.topics[t].module === k && t !== "tiu-pk") : [k], out = {}; let left = n;
    for (let round = 0; left > 0 && round < 200; round++) for (const t of list) { if (!left) break; if (!SL.topics[t].gen && (out[t] || 0) >= SL.bank.byTopic(t).length) continue; out[t] = (out[t] || 0) + 1; left--; }
    return [out, n - left];
  }
  /* satu baris [jenis, jumlah, menit atau detik] menjadi bagian simulasi */
  function section([k, n, m]) {
    const name = label(k).replace(/ \(.*/, ""), skill = modOf(k);
    if (k === "kolom") return { name, skill, type: "kolom", columns: n, secondsPerColumn: m };
    if (k === "gaya") return { name, skill, type: "gaya", seconds: m * 60 };
    if (k === "memori") { const s = Math.ceil(n / 5); return { name, skill, type: "memori", sets: Array.from({ length: s }, (_, i) => ["mem-tabel", "mem-daftar"][i % 2]), perSet: 5, study: 60 * s, seconds: m * 60 }; }
    const [x, count] = mix(k, n); return { name, skill, count, seconds: m * 60, mix: x };
  }
  const clean = (rows) => (Array.isArray(rows) ? rows : []).filter((r) => Array.isArray(r) && kinds(r[0])).slice(0, 12).map(([k, n, m]) => { const d = DEF[k] || DEF[modOf(k)]; return k === "kolom" ? [k, clamp(n, 1, 50, d[0]), clamp(m, 5, 60, d[1])] : k === "memori" ? [k, clamp(Math.ceil(n / 5) * 5, 5, 20, 5), clamp(m, 1, 30, 2)] : [k, k === "gaya" ? 20 : clamp(n, 1, 60, d[0]), clamp(m, 1, 120, d[1])]; });
  const pack = (name, rows) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([name, rows])))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unpack = (c) => { try { const [n, r] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/-/g, "+").replace(/_/g, "/")), (x) => x.charCodeAt(0)))); return { name: String(n).slice(0, 60), rows: clean(r) }; } catch (e) { return null; } };
  R.toSim = (id, name, rows) => ({ id, kind: "simulasi", custom: true, title: name || "Simulasi buatanku", desc: "Susunan yang kamu rakit sendiri.", rows, sections: rows.map(section) }); R.pack = pack; R.unpack = unpack;

  function page(root, code) {
    const S = SL.state.get(), edit = code && S.custom.find((c) => c.id === code), shared = code && !edit ? unpack(code) : null, draft = S._draft; delete S._draft;
    let name = edit ? edit.title : shared ? shared.name : "", rows = edit ? edit.rows.map((r) => r.slice()) : shared ? shared.rows : clean((draft || ["verbal", "numerik", "figural"]).map((k) => (k === "kepribadian" ? "gaya" : k)).filter((k) => DEF[k]).map((k) => [k, ...DEF[k]]));
    root.innerHTML = `<div class="wrap narrow"><a class="back" href="#/simulasi">${icon("arrow")}Simulasi</a><div class="head"><h1>Rakit simulasi</h1><p>${shared ? "Seseorang membagikan susunan ini. Periksa, ubah kalau perlu, lalu simpan." : "Tiru susunan di undanganmu. Kalau jumlah soalnya tidak disebutkan, pakai angka yang sudah diisi."}</p></div>
      <label for="rk-name"><b>Nama</b></label><br><input id="rk-name" type="text" maxlength="60" placeholder="Contoh: Tes tanggal 12 Januari" value="${esc(name)}" style="width:100%;margin:4px 0 22px"><div data-comp></div><div data-rows></div>
      <button class="btn ghost" data-add style="margin:18px 0">${icon("plus")}Tambah bagian</button><div class="row" style="padding-top:18px;border-top:1px solid var(--line)"><button class="btn" data-save>Simpan dan mulai</button><button class="btn soft" data-share>${icon("link")}Salin tautan</button></div><p class="small" style="margin-top:12px">Tautan hanya berisi nama dan susunan bagian, bukan hasil latihanmu.</p></div>`;
    const $ = (s) => U.$(s, root), body = $("[data-rows]");
    const total = (list = rows) => { const secs = list.map(section); $("[data-comp]").innerHTML = list.length ? ui.comp({ sections: secs }) : '<p class="muted">Belum ada bagian.</p>'; };
    const draw = () => {
      body.innerHTML = rows.map(([k, n, m], i) => `<div class="rk"><label>Bagian ${i + 1}<select data-k="${i}"><optgroup label="Keterampilan">${MODS.concat("memori").map((x) => `<option value="${x}" ${x === k ? "selected" : ""}>${esc(label(x))}</option>`).join("")}</optgroup><optgroup label="Bentuk khusus">${["kolom", "gaya"].map((x) => `<option value="${x}" ${x === k ? "selected" : ""}>${esc(label(x))}</option>`).join("")}</optgroup>${SL.modules.filter((x) => topics.some((t) => SL.topics[t].module === x.id)).map((x) => `<optgroup label="Hanya satu jenis: ${esc(x.title)}">${topics.filter((t) => SL.topics[t].module === x.id).map((t) => `<option value="${t}" ${t === k ? "selected" : ""}>${esc(SL.topics[t].title)}</option>`).join("")}</optgroup>`).join("")}</select></label>
        <label>${k === "kolom" ? "Kolom" : k === "gaya" ? "Pernyataan" : "Soal"}<input type="number" inputmode="numeric" data-n="${i}" min="1" max="60" ${k === "memori" ? 'step="5"' : ""} value="${n}" ${k === "gaya" ? "disabled" : ""}></label><label>${k === "kolom" ? "Detik per kolom" : "Menit"}<input type="number" inputmode="numeric" data-m="${i}" min="1" max="120" value="${m}"></label>
        <div class="tools"><button class="icon-btn" data-up="${i}" aria-label="Naikkan bagian ${i + 1}" ${i ? "" : "disabled"}>${icon("up")}</button><button class="icon-btn" data-dn="${i}" aria-label="Turunkan bagian ${i + 1}" ${i < rows.length - 1 ? "" : "disabled"}>${icon("down")}</button><button class="icon-btn" data-rm="${i}" aria-label="Hapus bagian ${i + 1}">${icon("trash")}</button></div></div>`).join("");
      U.$$("[data-k]", body).forEach((e) => (e.onchange = () => { const i = +e.dataset.k; rows[i] = [e.value, ...(DEF[e.value] || [10, e.value.startsWith("tel-") ? 3 : 10])]; draw(); U.$(`[data-k="${i}"]`, body).focus(); }));
      [["n", 1], ["m", 2]].forEach(([a, j]) => U.$$(`[data-${a}]`, body).forEach((e) => { e.oninput = () => { if (e.value) { rows[+e.dataset[a]][j] = +e.value; total(clean(rows)); } }; e.onchange = () => { const i = +e.dataset[a]; rows[i][j] = +e.value || 1; rows[i] = clean([rows[i]])[0]; const got = section(rows[i]).count; if (j === 1 && got && got < rows[i][1]) { rows[i][1] = got; ui.toast(`Baru ada ${got} soal untuk bagian ini.`); } e.value = rows[i][j]; total(); }; }));
      const move = (i, d) => { [rows[i], rows[i + d]] = [rows[i + d], rows[i]]; draw(); }; U.$$("[data-up]", body).forEach((b) => (b.onclick = () => move(+b.dataset.up, -1))); U.$$("[data-dn]", body).forEach((b) => (b.onclick = () => move(+b.dataset.dn, 1))); U.$$("[data-rm]", body).forEach((b) => (b.onclick = () => { rows.splice(+b.dataset.rm, 1); draw(); }));
      $("[data-add]").disabled = rows.length >= 12; $("[data-save]").disabled = $("[data-share]").disabled = !rows.length; total();
    };
    $("[data-add]").onclick = () => { const k = MODS.find((x) => !rows.some((r) => r[0] === x)) || "numerik"; rows.push([k, ...DEF[k]]); draw(); U.$(`[data-k="${rows.length - 1}"]`, body).focus(); };
    $("[data-save]").onclick = () => { rows = clean(rows); const id = edit ? edit.id : "c" + Date.now().toString(36), c = R.toSim(id, $("#rk-name").value.trim(), rows); S.custom = S.custom.filter((x) => x.id !== id).concat(c).slice(-20); if (S.sim && S.sim.id === id) S.sim = null; SL.state.save(); SL.go("#/simulasi/" + id); };
    $("[data-share]").onclick = async () => { const url = location.href.split("#")[0] + "#/rakit/" + pack($("#rk-name").value.trim(), clean(rows)); try { await navigator.clipboard.writeText(url); ui.toast("Tautan disalin"); } catch (e) { window.prompt("Salin tautan ini:", url); } };
    draw();
  }
  /* tautan langsung dari halaman tes/: simpan susunannya sekali, lalu buka simulasinya */
  SL.route("/coba/:code", "Simulasi", function (root, code) {
    const x = unpack(code); if (!x || !x.rows.length) return location.replace("#/simulasi");
    const S = SL.state.get(), key = JSON.stringify(x.rows); let c = S.custom.find((y) => JSON.stringify(y.rows) === key);
    if (!c) { c = R.toSim("c" + Date.now().toString(36), x.name, x.rows); S.custom = S.custom.concat(c).slice(-20); SL.state.save(); }
    location.replace("#/simulasi/" + c.id);
  }, "sim");
  SL.route("/rakit", "Rakit Simulasi", (root) => page(root), "sim"); SL.route("/rakit/:code", "Rakit Simulasi", page, "sim");
})();
