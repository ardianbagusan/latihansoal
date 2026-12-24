/* Generator bentuk ruang: tumpukan kubus, jaring-jaring kubus, dan potongan bentuk. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen, INK = "#111";

  /* ======================= TUMPUKAN KUBUS ======================= */
  function stackSvg(h) { // h[baris][kolom], baris dan kolom besar = lebih dekat ke mata
    const s = 26, X = (r, c) => (c - r) * s * 0.866, Y = (r, c, z) => (c + r) * s * 0.5 - z * s, pt = (r, c, z) => `${X(r, c).toFixed(1)},${Y(r, c, z).toFixed(1)}`, R = h.length, C = h[0].length; let f = "";
    const face = (p, fill) => (f += `<polygon points="${p.join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
    for (let d = 0; d <= R + C - 2; d++) for (let r = 0; r < R; r++) { const c = d - r; if (c < 0 || c >= C) continue; for (let z = 0; z < h[r][c]; z++) { face([pt(r + 1, c, z), pt(r + 1, c + 1, z), pt(r + 1, c + 1, z + 1), pt(r + 1, c, z + 1)], "#b9bcc2"); face([pt(r, c + 1, z), pt(r + 1, c + 1, z), pt(r + 1, c + 1, z + 1), pt(r, c + 1, z + 1)], "#8b8f98"); face([pt(r, c, z + 1), pt(r, c + 1, z + 1), pt(r + 1, c + 1, z + 1), pt(r + 1, c, z + 1)], "#fff"); } }
    const x0 = X(R, 0) - 10, w = X(0, C) - x0 + 10, y0 = -3 * s - 8, hh = Y(R, C, 0) - y0 + 8;
    return `<svg class="fig big3d" viewBox="${x0} ${y0} ${w} ${hh}" width="210" height="${Math.round((210 * hh) / w)}" role="img" aria-label="Tumpukan kubus. Tinggi kolom dari belakang ke depan: ${h.map((r) => r.join(" ")).join(" / ")}"><rect x="${x0}" y="${y0}" width="${w}" height="${hh}" fill="#fff"/>${f}</svg>`;
  }
  function stack(lv) {
    const n = lv === 1 ? 2 : 3, h = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) h[r][c] = r + c === 0 ? 3 : Math.max(0, Math.min(r ? h[r - 1][c] : 3, c ? h[r][c - 1] : 3) - U.pick(lv === 1 ? [0, 1, 1, 2] : [0, 0, 1, 1, 2]));
    const total = h.flat().reduce((a, b) => a + b, 0), top = h.flat().filter((x) => x).length, big = n ** 3; G.must(total >= (lv === 1 ? 5 : 9) && total < (lv === 1 ? 12 : big - 1));
    const note = '<p class="small">Tumpukan tidak berongga. Kubus yang tertutup tetap ada.</p>', cols = h.map((r) => r.join(" + ")).join(" + ");
    if (lv === 3) return G.finish({ cat: "Tumpukan Kubus", q: `Berapa kubus lagi yang dibutuhkan supaya tumpukan ini menjadi kubus besar 3 × 3 × 3?${stackSvg(h)}${note}` }, big - total, [[total, "Ini jumlah kubus yang sudah ada."], ...G.near(big - total)].filter((w) => (Array.isArray(w) ? w[0] : w) > 0), `Kubus besar butuh 3 × 3 × 3 = 27. Tinggi setiap kolom: ${cols} = ${total}. Jadi 27 − ${total} = <b>${27 - total}</b>.`);
    return G.finish({ cat: "Tumpukan Kubus", q: `Berapa jumlah kubus dalam tumpukan ini?${stackSvg(h)}${note}` }, total, [[top, "Hanya menghitung kubus di puncak kolom."], ...G.near(total)].filter((w) => (Array.isArray(w) ? w[0] : w) > 0), `Hitung tinggi setiap kolom dari belakang ke depan, lalu jumlahkan: ${cols} = <b>${total}</b>.`);
  }

  /* ======================= JARING-JARING KUBUS ======================= */
  const NETS = [[[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3]], [[0, 2], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]], [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]], [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4]]];
  function fold(cells) { // arah luar setiap sisi setelah dilipat
    const neg = (v) => v.map((x) => -x), at = (r, c) => cells.findIndex((p) => p[0] === r && p[1] === c), out = Array(6).fill(null);
    (function go(i, n, right, down) { if (i < 0 || out[i]) return; out[i] = n; const [r, c] = cells[i]; go(at(r, c + 1), right, neg(n), down); go(at(r, c - 1), neg(right), n, down); go(at(r + 1, c), down, right, neg(n)); go(at(r - 1, c), neg(down), right, n); })(0, [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    return out;
  }
  function net(lv) {
    let cells = U.pick(lv === 1 ? NETS.slice(0, 3) : lv === 2 ? NETS : NETS.slice(3)); if (U.rnd() < 0.5) cells = cells.map(([r, c]) => [r, -c]); if (U.rnd() < 0.5) cells = cells.map(([r, c]) => [c, r]); if (U.rnd() < 0.5) cells = cells.map(([r, c]) => [-r, c]);
    const mr = Math.min(...cells.map((x) => x[0])), mc = Math.min(...cells.map((x) => x[1])); cells = cells.map(([r, c]) => [r - mr, c - mc]);
    const n = fold(cells), L = U.shuffle([..."ABCDEF"]), i = U.rint(0, 5), j = n.findIndex((v) => v.every((x, k) => x === -n[i][k])); if (new Set(n.map(String)).size !== 6 || j < 0) throw new Error("jaring-jaring tidak sah");
    const H = Math.max(...cells.map((x) => x[0])) + 1, W = Math.max(...cells.map((x) => x[1])) + 1, s = 40, opts = [..."ABCDEF"].filter((x) => x !== L[i]), touch = (k) => Math.abs(cells[k][0] - cells[i][0]) + Math.abs(cells[k][1] - cells[i][1]) === 1;
    const pic = `<svg class="fig" viewBox="-4 -4 ${W * s + 8} ${H * s + 8}" width="${W * 44}" height="${H * 44}" role="img" aria-label="Jaring-jaring. ${cells.map(([r, c], k) => `${L[k]} baris ${r + 1} kolom ${c + 1}`).join(", ")}"><rect x="-4" y="-4" width="${W * s + 8}" height="${H * s + 8}" fill="#fff"/>${cells.map(([r, c], k) => `<rect x="${c * s}" y="${r * s}" width="${s}" height="${s}" fill="${k === i ? "#ffd84d" : "#fff"}" stroke="${INK}" stroke-width="2"/><text x="${c * s + s / 2}" y="${r * s + s / 2 + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${L[k]}</text>`).join("")}</svg>`;
    return G.fixed({ cat: "Jaring-jaring Kubus", q: `Jaring-jaring ini dilipat menjadi kubus. Sisi mana yang <b>berhadapan</b> dengan sisi <b>${L[i]}</b>?${pic}` }, opts, opts.indexOf(L[j]), `Setelah dilipat, <b>${L[j]}</b> berada di seberang <b>${L[i]}</b>. Pasangan lain dalam jaring-jaring ini: ${n.map((v, a) => [a, n.findIndex((w) => w.every((x, k) => x === -v[k]))]).filter(([a, b]) => a < b && a !== i && b !== i).map(([a, b]) => `${L[a]} dan ${L[b]}`).join(", ")}. Dalam satu garis lurus, dua sisi yang dipisahkan tepat satu sisi selalu berhadapan.`,
      opts.map((o) => (o === L[j] ? "Berhadapan." : touch(L.indexOf(o)) ? "Bersentuhan langsung, jadi tidak mungkin berhadapan." : "Bersebelahan setelah dilipat.")));
  }
  G.def("fig-kubus", (lv, ctx) => { ctx.type ??= U.rnd() < 0.5 ? "tumpuk" : "jaring"; return ctx.type === "tumpuk" ? stack(lv) : net(lv); });

  /* ======================= POTONGAN BENTUK ======================= */
  const norm = (cs) => { const r = Math.min(...cs.map((x) => x[0])), c = Math.min(...cs.map((x) => x[1])); return cs.map((x) => [x[0] - r, x[1] - c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  const turns = (cs) => { const out = []; let p = norm(cs); for (let i = 0; i < 4; i++) { if (!out.some((o) => String(o) === String(p))) out.push(p); p = norm(p.map(([r, c]) => [c, -r])); } return out; };
  const id = (cs) => turns(cs).map(String).sort()[0], adj = ([r, c]) => [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]], has = (cs, x) => cs.some((y) => y[0] === x[0] && y[1] === x[1]);
  const linked = (cs) => { const seen = [cs[0]]; for (let i = 0; i < seen.length; i++) adj(seen[i]).forEach((x) => { if (has(cs, x) && !has(seen, x)) seen.push(x); }); return seen.length === cs.length; };
  const size = (cs) => { const n = norm(cs); return [Math.max(...n.map((x) => x[0])) + 1, Math.max(...n.map((x) => x[1])) + 1]; };
  function tiles(target, pieces) { // coba semua cara menaruh potongan
    if (!pieces.length) return target.length === 0; const T = norm(target), [r0, c0] = T[0];
    return pieces.some((p, i) => turns(p).some((t) => { const put = t.map(([r, c]) => [r - t[0][0] + r0, c - t[0][1] + c0]); return put.every((x) => has(T, x)) && tiles(T.filter((x) => !has(put, x)), pieces.filter((_, k) => k !== i)); }));
  }
  const grow = (from, n, taken) => { const cs = [from]; for (let t = 0; cs.length < n && t < 60; t++) { const x = U.pick(U.pick(cs.map(adj))); if (!has(cs, x) && !has(taken, x)) cs.push(x); } G.must(cs.length === n); return cs; };
  const draw = (cs, w = 5) => { const n = norm(cs), [H, W] = size(n), s = 100 / (w + 0.5), ox = (100 - W * s) / 2, oy = (100 - H * s) / 2; return `<svg class="fig" viewBox="0 0 100 100" width="96" height="96" role="img" aria-label="Kotak: ${n.map((x) => x.join("-")).join(" ")}"><rect width="100" height="100" fill="#fff"/>${n.map(([r, c]) => `<rect x="${(ox + c * s).toFixed(1)}" y="${(oy + r * s).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="#dfe2e7" stroke="#8b8f98" stroke-width="1"/>`).join("")}${n.flatMap(([r, c]) => [[[r - 1, c], [0, 0, 1, 0]], [[r + 1, c], [0, 1, 1, 1]], [[r, c - 1], [0, 0, 0, 1]], [[r, c + 1], [1, 0, 1, 1]]].filter(([x]) => !has(n, x)).map(([, l]) => `<line x1="${(ox + (c + l[0]) * s).toFixed(1)}" y1="${(oy + (r + l[1]) * s).toFixed(1)}" x2="${(ox + (c + l[2]) * s).toFixed(1)}" y2="${(oy + (r + l[3]) * s).toFixed(1)}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`)).join("")}</svg>`; };
  G.def("fig-potongan", (lv) => {
    const sizes = lv === 1 ? [3, 4] : lv === 2 ? U.pick([[3, 3, 4], [4, 5], [3, 5]]) : [4, 4, 4], pieces = []; let T = [];
    sizes.forEach((n, i) => { const from = i ? U.pick(U.shuffle(T).flatMap(adj).filter((x) => !has(T, x))) : [0, 0], p = grow(from, n, T); pieces.push(p); T = T.concat(p); });
    const [H, W] = size(T); G.must(H <= 5 && W <= 5 && new Set(pieces.map(id)).size === pieces.length);
    const seen = new Set([id(T)]), wrong = [];
    for (let t = 0; wrong.length < 4 && t < 80; t++) { let c = T.slice(); for (let k = 0, m = U.rint(1, lv === 1 ? 3 : 2); k < m; k++) { const d = U.rint(0, c.length - 1); c = c.filter((_, i) => i !== d); const free = c.flatMap(adj).filter((x) => !has(c, x)); c = c.concat([U.pick(free)]); } const [h, w] = size(c), k = id(c); if (h > 5 || w > 5 || c.length !== T.length || !linked(c) || seen.has(k) || tiles(c, pieces)) continue; seen.add(k); wrong.push(c); }
    G.must(wrong.length === 4); const key = U.rint(0, 4), all = wrong.slice(); all.splice(key, 0, T);
    return { cat: "Potongan Bentuk", q: `Bentuk mana yang bisa dibuat dari semua potongan ini? Potongan boleh diputar, tetapi tidak boleh dibalik.<div class="figrow">${pieces.map((p) => draw(U.pick(turns(p)))).join("")}</div>`, opts: all.map((c, i) => ({ t: draw(c), n: i === key ? "Semua potongan pas tanpa sisa." : "Luasnya sama, tetapi potongannya tidak bisa mengisi bentuk ini." })), key,
      exp: `Potongan berisi ${sizes.join(" + ")} = ${T.length} kotak, dan semua pilihan juga ${T.length} kotak, jadi yang menentukan adalah bentuknya. Mulai dari potongan terbesar atau yang paling tidak beraturan, lalu cari tempatnya di setiap pilihan.` };
  });
})();
