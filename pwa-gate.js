(function () {
  let deferredInstallPrompt = null;

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true
      || document.referrer.startsWith('android-app://');
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || '';
    return /WhatsApp|FBAN|FBAV|Instagram|Line|TikTok|Snapchat|MicroMessenger/i.test(ua);
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent || '') && !window.MSStream;
  }

  function updateGate() {
    const gate = document.getElementById('pwaGateScreen');
    const installBtn = document.getElementById('installPwaBtn');
    const hint = document.getElementById('pwaGateHint');
    if (!gate) return;

    const standalone = isStandalone();
    gate.classList.toggle('hidden', standalone);
    gate.classList.toggle('flex', !standalone);

    if (installBtn) {
      installBtn.classList.toggle('hidden', standalone || !deferredInstallPrompt);
    }

    document.body.style.overflow = standalone ? '' : 'hidden';

    if (!standalone && hint) {
      if (isInAppBrowser()) {
        hint.classList.remove('hidden');
        hint.innerHTML = 'Kamu membuka link dari dalam aplikasi (seperti WhatsApp). Tekan <b>⋮ (pojok kanan atas) → Buka di Chrome</b> (Android) atau <b>ikon Safari</b> (iPhone) agar tombol Install muncul.';
      } else if (isIOS()) {
        hint.classList.remove('hidden');
        hint.innerHTML = 'Di iPhone/iPad: tekan ikon <b>Share (kotak dengan panah ke atas)</b> di Safari → pilih <b>Add to Home Screen</b>.';
      }
    }

    if (window.lucide) lucide.createIcons();
  }

  async function triggerInstall() {
    const hint = document.getElementById('pwaGateHint');
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (outcome === 'accepted') {
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) installBtn.classList.add('hidden');
      }
      return;
    }

    if (hint) {
      hint.classList.remove('hidden');
      if (isInAppBrowser()) {
        hint.innerHTML = 'Buka di luar WhatsApp dulu: tekan <b>⋮ (pojok kanan atas) → Buka di Chrome</b>.';
      } else if (isIOS()) {
        hint.innerHTML = 'Di iPhone/iPad: tekan <b>Share → Add to Home Screen</b>.';
      } else {
        hint.innerHTML = 'Buka menu browser (<b>⋮</b>) → pilih <b>Tambahkan ke layar utama / Install app</b>.';
      }
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const hint = document.getElementById('pwaGateHint');
    if (hint && !isInAppBrowser()) hint.classList.add('hidden');
    updateGate();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const gate = document.getElementById('pwaGateScreen');
    const installBtn = document.getElementById('installPwaBtn');
    if (gate) {
      gate.classList.add('hidden');
      gate.classList.remove('flex');
    }
    if (installBtn) installBtn.classList.add('hidden');
    document.body.style.overflow = '';
  });

  document.addEventListener('DOMContentLoaded', () => {
    updateGate();

    const gateBtn = document.getElementById('pwaGateInstallBtn');
    const installBtn = document.getElementById('installPwaBtn');

    if (gateBtn) gateBtn.addEventListener('click', triggerInstall);
    if (installBtn) installBtn.addEventListener('click', triggerInstall);
  });

  // Jalankan pengecekan awal segera jika script dimuat di akhir body
  if (document.readyState !== 'loading') {
    updateGate();
  }
})();
