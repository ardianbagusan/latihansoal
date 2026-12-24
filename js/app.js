/* Mulai: tema, statistik, dan perpindahan halaman lewat hash. */
(function () {
  "use strict";
  const SL = window.SL;
  SL.ui.applyTheme();
  SL.ui.refreshTrack();
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", SL.ui.applyTheme);
  window.addEventListener("hashchange", SL.navigate);
  SL.navigate();
})();
