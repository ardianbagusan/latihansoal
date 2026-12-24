/* Ikon garis dan komponen gambar kecil. Tidak ada gambar dari luar. */
(function () {
  "use strict";
  const SL = (window.SL = window.SL || {});
  const P = {
    home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", learn: "M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z", practice: "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4", sim: "M12 8v5l3 2M9 2h6M12 21a8 8 0 100-16 8 8 0 000 16z", more: "M4 7h16M4 12h16M4 17h16",
    settings: "M4 8h9M17 8h3M4 16h3M11 16h9M15 5.5v5M9 13.5v5", search: "M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5", pause: "M9 6v12M15 6v12", play: "M8 5l11 7-11 7z", arrow: "M5 12h14M13 6l6 6-6 6", down: "M6 9l6 6 6-6", up: "M6 15l6-6 6 6", plus: "M12 5v14M5 12h14", trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13", check: "M5 13l5 5L19 7", close: "M6 6l12 12M18 6L6 18", link: "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1", build: "M4 5h16v4H4zM4 11h10v4H4zM4 17h13v3H4z",
    guide: "M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3", card: "M4 7h12v13H4zM8 7V4h12v13h-4", game: "M7 8h10a4 4 0 014 4v3a3 3 0 01-5 2l-1-1H9l-1 1a3 3 0 01-5-2v-3a4 4 0 014-4zM8 11v3M6.500 12.500h3", info: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 7.500v.5", summary: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
    numerik: "M9 4L7 20M17 4l-2 16M4 9h16M4 15h16", verbal: "M4 18L9 6l5 12M6 14h6M20 18v-7M20 14a3 3 0 10-6 1 3 3 0 006 0", logika: "M6 6h5v5H6zM14 14h5v5h-5zM8.500 11v5.500H14", figural: "M4 13h7v7H4zM16.500 20a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM12 3l4 7H8z", ketelitian: "M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M8 12h8", memori: "M8 4h12v12H8zM4 8v12h12M12 8h4M12 12h4", situasional: "M4 5h11v8H9l-3 3v-3H4zM18 9h2v8h-2v3l-3-3h-4", kepribadian: "M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-5 7-5s6 1 7 5", kebangsaan: "M6 21V4M6 5h12l-3 4 3 4H6",
    swasta: "M5 20V6h9v14M14 11h5v9M8 9h3M8 13h3M8 17h3M3 20h18", mt: "M4 19l5-6 4 3 7-9M15 7h5v5", bumn: "M4 9l8-5 8 5zM6 9v8M10 9v8M14 9v8M18 9v8M4 20h16", skd: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4",
  };
  SL.icon = (n, cls = "") => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.info}"/></svg>`;
  document.querySelectorAll("[data-icon]").forEach((e) => (e.innerHTML = SL.icon(e.dataset.icon)));
})();
