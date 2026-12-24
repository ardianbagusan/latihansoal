/* Generator Verbal: sinonim, antonim, kata berbeda, analogi. Bahannya dari content/kosakata.json. */
(function () {
  "use strict";
  const SL = window.SL, U = SL.util, G = SL.gen, K = SL.lexicon;
  const q = (w) => `<b class="word">${w}</b>`, cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const others = (x, f) => U.shuffle(K.lex.filter((y) => y.g !== x.g && y.c === x.c)).map((y) => [f(y), y]).filter((y) => y[0]);
  const entry = (lv, need) => U.pick(K.lex.filter((x) => x.lv === lv && x[need]));

  G.def("ver-sinonim", (lv) => {
    const x = entry(lv, "s"), swap = U.rnd() < 0.4, ask = swap ? x.s : x.w, ans = swap ? x.w : x.s, wr = others(x, (y) => (U.rnd() < 0.5 ? y.s || y.w : y.w)).slice(0, 8).map(([v, y]) => [v, `${cap(v)}: ${y.m}.`]);
    if (x.a) wr.unshift([x.a, "Ini lawan katanya."]);
    return G.finish({ cat: "Sinonim", q: `Kata mana yang artinya paling dekat dengan ${q(ask)}?` }, ans, wr, `<b>${cap(ask)}</b> dan <b>${ans}</b> sama-sama berarti ${x.m}.`, { note: "Artinya sama." });
  });
  G.def("ver-antonim", (lv) => {
    const x = entry(lv, "a"), swap = U.rnd() < 0.35, ask = swap ? x.a : x.w, ans = swap ? x.w : x.a, wr = others(x, (y) => (U.rnd() < 0.5 ? y.a || y.w : y.w)).slice(0, 8).map(([v, y]) => [v, v === y.w ? `${cap(v)}: ${y.m}.` : `${cap(v)} adalah lawan dari ${y.w}.`]);
    if (x.s && !swap) wr.unshift([x.s, "Ini persamaan katanya. Yang ditanya adalah lawannya."]);
    return G.finish({ cat: "Antonim", q: `Kata mana yang artinya <b>berlawanan</b> dengan ${q(ask)}?` }, ans, wr, `<b>${cap(x.w)}</b> berarti ${x.m}. Lawannya adalah <b>${x.a}</b>.`, { note: "Artinya berlawanan." });
  });
  G.def("ver-beda", (lv) => {
    const names = Object.keys(K.cats), hard = K.hard.map((h) => h.split("|")), near = K.near.filter((n) => !K.hard.includes(n.join("|")));
    let pair; if (lv === 1) { pair = U.shuffle(names).slice(0, 2); G.must(![...K.near, ...hard].some((n) => n.includes(pair[0]) && n.includes(pair[1])) && !pair.some((p) => /negara|benua/.test(p))); } else pair = U.pick(lv === 2 ? near : hard);
    const [a, b] = U.shuffle(pair), odd = U.pick(K.cats[b]), four = U.shuffle(K.cats[a]).slice(0, 4);
    return G.finish({ cat: "Kata yang Berbeda", q: "Kata mana yang <b>tidak sekelompok</b> dengan yang lain?" }, odd, four.map((w) => [w, `Termasuk ${a}.`]), `Empat kata termasuk <b>${a}</b>: ${four.join(", ")}. <b>${cap(odd)}</b> termasuk ${b}.`, { note: `Termasuk ${b}.` });
  });
  G.def("tiu-analogi", (lv) => {
    const r = U.pick(K.rel.filter((x) => (lv === 3 ? x.lv >= 2 : x.lv <= lv))), [ex, ok, rev] = U.shuffle(r.p), show = ([a, b]) => `${a} : ${b}`, say = (rel, [a, b]) => rel.say.replace("{a}", a).replace("{b}", b);
    const wr = U.shuffle(K.rel.filter((x) => x.id !== r.id && !r.no.includes(x.id))).map((x) => { const p = U.pick(x.p); return [show(p), `Hubungannya lain: ${say(x, p)}.`]; });
    if (r.id !== "lawan") wr.unshift([show([rev[1], rev[0]]), "Hubungannya mirip, tetapi urutannya terbalik."]);
    return G.finish({ cat: "Analogi", q: `${q(show(ex))}<br>Pasangan mana yang hubungannya sama?` }, show(ok), wr, `Buat kalimat: ${say(r, ex)}. Dengan pola yang sama, <b>${say(r, ok)}</b>.`, { note: "Hubungan dan urutannya sama." });
  });
})();
