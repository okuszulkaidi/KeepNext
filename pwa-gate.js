(function () {
  let deferredInstallPrompt = null;
  const $ = (id) => document.getElementById(id);
  const ua = navigator.userAgent || '';

  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true
    || document.referrer.startsWith('android-app://');
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  // "; wv)" = WebView Android (browser di dalam aplikasi)
  const isInApp = /; wv\)|WhatsApp|FBAN|FBAV|Instagram|\bLine\/|TikTok|Snapchat|MicroMessenger/i.test(ua);

  function showHint(html) {
    const hint = $('pwaGateHint');
    if (!hint) return;
    hint.innerHTML = html;
    hint.classList.remove('hidden');
  }

  function manualHint() {
    if (isIOS) return 'Di iPhone/iPad: buka link ini di <b>Safari</b> → tekan <b>Share</b> → <b>Add to Home Screen</b>.';
    if (isInApp) return 'Buka di Chrome dulu: tekan <b>⋮</b> → <b>Buka di Chrome</b>.';
    return 'Di Chrome: tekan <b>⋮</b> (kanan atas) → <b>Tambahkan ke layar utama</b> / <b>Instal aplikasi</b>.<br><br>Kalau pernah diinstal, buka lewat ikon <b>KeepNext</b> di daftar aplikasi HP.';
  }

  function updateGate() {
    const gate = $('pwaGateScreen');
    if (!gate) return;
    const standalone = isStandalone();
    gate.classList.toggle('hidden', standalone);
    gate.classList.toggle('flex', !standalone);
    document.body.style.overflow = standalone ? '' : 'hidden';
    if (window.lucide) lucide.createIcons();
  }

  async function triggerInstall() {
    if (deferredInstallPrompt) {
      const p = deferredInstallPrompt;
      deferredInstallPrompt = null;
      p.prompt();
      const { outcome } = await p.userChoice;
      if (outcome !== 'accepted') showHint(manualHint());
      return;
    }
    showHint(manualHint());
    if (isInApp && isAndroid) {
      // Coba lempar ke Chrome
      location.href = 'intent://' + location.host + location.pathname +
        '#Intent;scheme=https;package=com.android.chrome;end';
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    $('pwaGateHint')?.classList.add('hidden');
    updateGate();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    showHint('Aplikasi terpasang. Buka lewat ikon <b>KeepNext</b> di HP.');
  });

  // Script ada di akhir body, jadi elemen sudah tersedia: tidak perlu menunggu Firebase selesai dimuat
  updateGate();
  $('pwaGateInstallBtn')?.addEventListener('click', triggerInstall);

  if (!isStandalone()) {
    if (isInApp || isIOS) showHint(manualHint());
    else setTimeout(() => { if (!deferredInstallPrompt) showHint(manualHint()); }, 3000);
  }
})();
