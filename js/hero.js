/* Latar hero: bulatan lembar jawaban yang terisi mengikuti kursor atau sentuhan, ditambah gelombang pelan.
   Berhenti saat tidak terlihat, saat tab disembunyikan, dan saat pengguna memilih gerak minimal. */
(function () {
  "use strict";
  const SL = window.SL, H = (SL.hero = {});
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* box: elemen hero. Mengembalikan { stop, toggle, moving } */
  H.mount = function (box, startMoving) {
    const cv = box.querySelector("canvas"), ctx = cv.getContext("2d"), css = getComputedStyle(document.documentElement), col = (n) => css.getPropertyValue(n).trim();
    const line = col("--rose"), fills = [col("--rose"), col("--pencil"), col("--solid")];
    let dots = [], W = 0, Hh = 0, raf = 0, last = 0, seen = true, moving = startMoving && !calm(), ptr = null, rings = [];

    function layout() {
      const r = box.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), gap = r.width < 700 ? 42 : 52; W = r.width; Hh = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(Hh * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      const cols = Math.ceil(W / gap) + 1, rows = Math.ceil(Hh / gap) + 1, ox = (W - (cols - 1) * gap) / 2, oy = (Hh - (rows - 1) * gap) / 2; dots = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) dots.push({ x: ox + x * gap, y: oy + y * gap, r: gap * 0.24, f: 0, c: fills[(x * 7 + y * 13 + ((x * y) % 5)) % 3] });
      draw(performance.now());
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, Hh); rings = rings.filter((g) => t - g.t < 1400);
      for (const p of dots) {
        // gelombang pelan yang berjalan diagonal, hanya puncaknya yang mengisi bulatan
        let want = Math.max(0, Math.sin(p.x * 0.006 + p.y * 0.009 - t * 0.00055) * Math.sin(p.x * 0.011 - p.y * 0.007 + t * 0.00035) - 0.62) * 1.5;
        if (ptr) { const d = Math.hypot(p.x - ptr.x, p.y - ptr.y); if (d < 150) want = Math.max(want, 1 - d / 150); }
        for (const g of rings) { const d = Math.abs(Math.hypot(p.x - g.x, p.y - g.y) - (t - g.t) * 0.55); if (d < 46) want = Math.max(want, (1 - d / 46) * (1 - (t - g.t) / 1400)); }
        p.f += (want - p.f) * (moving ? 0.12 : 1);
        ctx.globalAlpha = 0.2 + p.f * 0.5; ctx.strokeStyle = line; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + p.f * 0.25), 0, 6.2832); ctx.stroke();
        if (p.f > 0.03) { ctx.globalAlpha = Math.min(0.92, p.f * 1.15); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.25 * Math.sqrt(p.f), 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    const loop = (t) => { raf = requestAnimationFrame(loop); if (t - last < 30) return; last = t; draw(t); }; // sekitar 30 gambar per detik, hemat baterai
    const sync = () => { const on = moving && seen && !document.hidden; if (on && !raf) raf = requestAnimationFrame(loop); if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } box.classList.toggle("still", !moving); };
    const at = (e) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const move = (e) => { ptr = at(e); box.style.setProperty("--mx", (ptr.x / W - 0.5).toFixed(3)); box.style.setProperty("--my", (ptr.y / Hh - 0.5).toFixed(3)); };
    const leave = () => { ptr = null; }, tap = (e) => { if (moving) rings.push({ ...at(e), t: performance.now() }); if (e.pointerType !== "mouse") setTimeout(leave, 500); };
    const io = "IntersectionObserver" in window ? new IntersectionObserver((x) => { seen = x[0].isIntersecting; sync(); }) : null, ro = "ResizeObserver" in window ? new ResizeObserver(() => { const r = box.getBoundingClientRect(); if (Math.abs(r.width - W) > 1 || Math.abs(r.height - Hh) > 1) layout(); }) : null;
    if (!calm()) { box.addEventListener("pointermove", move, { passive: true }); box.addEventListener("pointerleave", leave); box.addEventListener("pointerdown", tap, { passive: true }); }
    document.addEventListener("visibilitychange", sync); io && io.observe(box); ro && ro.observe(box); layout(); sync();
    return { get moving() { return moving; }, toggle() { moving = !moving; ptr = null; rings = []; sync(); return moving; }, stop() { moving = false; sync(); io && io.disconnect(); ro && ro.disconnect(); document.removeEventListener("visibilitychange", sync); } };
  };
  H.calm = calm;
})();
