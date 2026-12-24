(function () {
  const DISMISS_KEY = 'keepnext_pwa_gate_dismissed';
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

  function hideGate(remember = false) {
    const gate = document.getElementById('pwaGateScreen');
    if (gate) {
      gate.classList.add('hidden');
      gate.classList.remove('flex');
      gate.style.pointerEvents = 'none';
    }
    document.body.style.overflow = '';
    if (remember) {
      try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (_) {}
    }
  }

  function updateGate() {
    const gate = document.getElementById('pwaGateScreen');
    const hint = document.getElementById('pwaGateHint');
    if (!gate) return;

    let dismissed = false;
    try { dismissed = sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (_) {}

    if (isStandalone() || dismissed) {
      hideGate(false);
      return;
    }

    gate.classList.remove('hidden');
    gate.classList.add('flex');
    gate.style.pointerEvents = 'auto';
    document.body.style.overflow = 'hidden';

    if (hint) {
      if (isInAppBrowser()) {
        hint.classList.remove('hidden');
        hint.innerHTML = 'Kamu membuka link dari dalam aplikasi (seperti WhatsApp). Tekan <b>⋮ (pojok kanan atas) → Buka di Chrome</b> (Android) atau <b>ikon Safari</b> (iPhone) agar tombol Install muncul.';
      } else if (isIOS()) {
        hint.classList.remove('hidden');
        hint.innerHTML = 'Di iPhone/iPad: tekan ikon <b>Share</b> di Safari → pilih <b>Add to Home Screen</b>.';
      }
    }

    if (window.lucide) lucide.createIcons();
  }

  async function triggerInstall() {
    const hint = document.getElementById('pwaGateHint');
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      hideGate(true);
      return;
    }
    if (hint) {
      hint.classList.remove('hidden');
      hint.innerHTML = isInAppBrowser()
        ? 'Buka di luar WhatsApp dulu: tekan <b>⋮ → Buka di Chrome</b>.'
        : 'Tekan menu browser (<b>⋮</b>) → <b>Tambahkan ke layar utama / Install app</b>.';
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateGate();
  });

  window.addEventListener('appinstalled', () => hideGate(true));

  document.addEventListener('DOMContentLoaded', () => {
    const gateBtn = document.getElementById('pwaGateInstallBtn');
    const closeBtn = document.getElementById('pwaGateCloseBtn');
    if (gateBtn) gateBtn.addEventListener('click', triggerInstall);
    if (closeBtn) closeBtn.addEventListener('click', () => hideGate(true));
    updateGate();
  });

  if (document.readyState !== 'loading') updateGate();
})();
