// Splash screen OKUS: tampil sekali per sesi aplikasi (tidak berulang saat muat ulang / pembaruan versi)
(function () {
  var el = document.getElementById('okus-splash');
  if (!el) return;
  try {
    if (sessionStorage.getItem('okus_splash_seen') === '1') { el.remove(); return; }
    sessionStorage.setItem('okus_splash_seen', '1');
  } catch (e) {}
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(function () {
    el.classList.add('is-done');
    setTimeout(function () { el.remove(); }, 800);
  }, reduce ? 1200 : 3000);
})();
