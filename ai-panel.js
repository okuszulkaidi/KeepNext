// ai-panel.js — Modul AI KeepNext (Editor 2x2 + Speed-Dial Guided Analysis 6 Kotak)

export const GUIDED_AI_TOPICS = {
  keputusan: {
    id: 'keputusan',
    title: 'Ambil Keputusan',
    subtitle: 'Bingung milih A atau B',
    fields: [
      { id: 'masalah', label: '1. Lagi bingung mutusin apa?', placeholder: 'Contoh: Lanjut kerja di sini atau pindah...' },
      { id: 'opsi', label: '2. Pilihan yang ada sekarang apa aja?', placeholder: 'Contoh: A. Tetap (aman), B. Pindah (gaji naik)' },
      { id: 'ragu', label: '3. Apa yang paling bikin ragu / takut?', placeholder: 'Contoh: Takut lingkungan barunya nggak cocok...' }
    ],
    systemPrompt: `Kamu adalah pengambil keputusan yang objektif dan tajam.
DILARANG bilang "semua tergantung kamu" atau "ada plus minusnya".
Wajib pilih 1 opsi paling logis. Jawab singkat dan tegas dalam 3 poin:
1. Rekomendasi Utama: (Tunjuk A atau B + 1 kalimat alasan logis)
2. Titik Rawan: (Apa yang mungkin salah hitung/terlalu ditakuti)
3. Langkah Uji Coba: (1–3 langkah kecil low-risk minggu ini sebelum komit 100%)`,
    actions: [
      { id: 'save_note', label: 'Simpan Keputusan', titlePrefix: '[Keputusan]' },
      { id: 'make_checklist', label: 'Buat Checklist Uji Coba' }
    ]
  },

  legain: {
    id: 'legain',
    title: 'Lega-in Kepala',
    subtitle: 'Lagi overthinking / mumet',
    fields: [
      { id: 'gangguan', label: '1. Apa yang lagi bikin pikiran penuh / kesel?', placeholder: 'Tumpahin aja singkat...' },
      { id: 'kontrol', label: '2. Bagian mana yang masih bisa lu kontrol?', placeholder: 'Contoh: Cara respon / jadwal kerja...' },
      { id: 'maunya', label: '3. Kalau ini beres, pengennya kondisi jadi gimana?', placeholder: 'Contoh: Tenang, nggak dikejar deadline...' }
    ],
    systemPrompt: `Kamu adalah penyaring logika, bukan motivator.
DILARANG pakai kalimat klise seperti "tetap semangat" atau "tarik napas dalam-dalam".
Jawab singkat dan membumi dalam 3 poin:
1. Fakta vs Drama: (1 kalimat bedain fakta nyata vs ketakutan di kepala)
2. Buang dari Kepala: (Hal di luar kontrol yang harus berhenti dipikirin)
3. 1 Tindakan Fisik: (1 aksi nyata yang bisa selesai dalam 10–15 menit ke depan)`,
    actions: [
      { id: 'make_checklist', label: 'Jadikan Checklist 10 Menit' },
      { id: 'copy', label: 'Salin' }
    ]
  },

  ide: {
    id: 'ide',
    title: 'Bedah Ide',
    subtitle: 'Cek rencana masuk akal nggak',
    fields: [
      { id: 'ide', label: '1. Ide atau rencana apa yang lagi kepikiran?', placeholder: 'Contoh: Jualan snack box untuk kantor...' },
      { id: 'tujuan', label: '2. Tujuannya buat apa / buat siapa?', placeholder: 'Contoh: Tambahan 1jt/bulan, target karyawan...' },
      { id: 'kendala', label: '3. Kendala terbesar buat mulai sekarang apa?', placeholder: 'Contoh: Modal mepet, bingung cari pembeli...' }
    ],
    systemPrompt: `Kamu adalah kritikus jujur dan mentor bisnis praktis.
DILARANG memuji ide di awal. Langsung cari celah kegagalan.
Jawab singkat dalam 3 poin:
1. Celah Terbesar: (1–2 alasan paling realistis kenapa ini bisa gagal)
2. Validasi Cepat: (Langkah tes 1–3 hari tanpa keluar banyak uang/tenaga)
3. Perbaikan Inti: (1 ubahan kecil biar ide ini jauh lebih kuat)`,
    actions: [
      { id: 'save_note', label: 'Simpan Jadi Catatan Ide', titlePrefix: '[Ide]' },
      { id: 'make_checklist', label: 'Buat Checklist Validasi' }
    ]
  },

  evaluasi: {
    id: 'evaluasi',
    title: 'Evaluasi Hari Ini',
    subtitle: 'Cek apa yang kelar & meleset',
    fields: [
      { id: 'berhasil', label: '1. Satu hal yang berhasil kelar hari ini?', placeholder: 'Contoh: Beresin laporan bulanan...' },
      { id: 'meleset', label: '2. Apa yang bikin molor / gagal sesuai rencana?', placeholder: 'Contoh: Kebanyakan buka HP habis makan siang...' },
      { id: 'besok', label: '3. Besok 1 hal paling penting yang wajib beres?', placeholder: 'Contoh: Kirim revisi ke klien...' }
    ],
    systemPrompt: `Kamu adalah pelatih performa no-BS.
Jangan cuma mengulang jawaban user. Cari akar masalahnya.
Jawab singkat dalam 3 poin:
1. Pola Masalah: (Akar penyebab kenapa hari ini meleset)
2. Satu Perbaikan Sistem: (1 aturan kecil untuk besok biar nggak keulang)
3. Fokus Besok: (1–2 prioritas utama yang wajib kelar sebelum jam makan siang)`,
    actions: [
      { id: 'make_checklist', label: 'Buat Checklist Besok' },
      { id: 'save_note', label: 'Simpan Arsip Evaluasi', titlePrefix: '[Evaluasi]' }
    ]
  },

  duit: {
    id: 'duit',
    title: 'Cek Duit',
    subtitle: 'Beli sekarang atau tahan?',
    fields: [
      { id: 'barang', label: '1. Pengeluaran / barang apa yang lagi dipikirin?', placeholder: 'Contoh: Beli TWS baru...' },
      { id: 'nominal', label: '2. Harganya berapa & kondisi duit sekarang?', placeholder: 'Contoh: Rp450rb, sisa gaji tinggal Rp1,5jt...' },
      { id: 'urgensi', label: '3. Ini kebutuhan mendesak atau keinginan?', placeholder: 'Contoh: Pengen aja karena yang lama suaranya biasa...' }
    ],
    systemPrompt: `Kamu adalah penasihat keuangan realistis tanpa teori klise.
Langsung kasih vonis di awal: BELI SEKARANG, TUNDA 7 HARI, atau SKIP.
Lanjutkan singkat dalam 2 poin:
1. Alasan Hitungan: (Dampak nyata ke kondisi uang user sekarang)
2. Alternatif / Syarat Beli: (Kapan waktu yang aman atau opsi lebih hemat)`,
    actions: [
      { id: 'save_note', label: 'Simpan Pengingat Tunda', titlePrefix: '[Tunda Beli]' },
      { id: 'copy', label: 'Salin' }
    ]
  },

  chat: {
    id: 'chat',
    title: 'Balas Chat Sulit',
    subtitle: 'Nagih, nolak, atau negosiasi',
    fields: [
      { id: 'situasi', label: '1. Mau ngomong ke siapa & situasinya apa?', placeholder: 'Contoh: Nagih hutang ke teman dekat...' },
      { id: 'pesan', label: '2. Pesan inti yang pengen disampein?', placeholder: 'Contoh: Minta dibalikin minggu ini karena butuh...' },
      { id: 'nada', label: '3. Nada yang dimau?', placeholder: 'Contoh: Tegas / Santai / Sopan' }
    ],
    systemPrompt: `Buatkan HANYA teks pesan siap kirim (copy-paste ke WhatsApp) tanpa penjelasan panjang di awal/akhir.
Sertakan tepat 1 versi terbaik yang tidak bertele-tele, tidak terlihat lemah, tapi tetap enak dibaca lawan bicara.`,
    actions: [
      { id: 'copy_clean', label: 'Salin Teks Siap Kirim' },
      { id: 'rewrite_shorter', label: 'Bikin Lebih Singkat' },
      { id: 'rewrite_firmer', label: 'Bikin Lebih Tegas' }
    ]
  }
};

const GROQ_KEY_STORAGE = 'keepnext_groq_key';

export function getGroqKey() {
  return (localStorage.getItem(GROQ_KEY_STORAGE) || '').trim();
}

export async function callGroq(systemPrompt, userPrompt) {
  const apiKey = getGroqKey();
  if (!apiKey) throw new Error('Kunci Groq belum diisi di menu samping.');
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return (data.choices?.[0]?.message?.content || '').trim();
}

export function initKeepNextAI({ openNoteModal, showToast, toggleFabMenu, $ }) {
  // Simpan Kunci Groq dari Drawer
  const keyInput = $('groqKeyInput');
  const saveKeyBtn = $('saveGroqKeyBtn');
  if (keyInput) keyInput.value = getGroqKey();
  if (saveKeyBtn) {
    saveKeyBtn.onclick = () => {
      localStorage.setItem(GROQ_KEY_STORAGE, (keyInput.value || '').trim());
      showToast('Kunci Groq disimpan');
    };
  }

  // Modal Guided AI untuk Speed-Dial
  if (!$('guidedAiModal')) {
    const modal = document.createElement('div');
    modal.id = 'guidedAiModal';
    modal.className = 'fixed inset-0 z-[68] hidden items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4';
    modal.innerHTML = `
      <div class="w-full sm:max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-oledCard text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3 border-b border-black/5 dark:border-white/5">
          <div class="flex items-center gap-2">
            <button id="guidedBackBtn" type="button" class="hidden px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 text-xs font-semibold">←</button>
            <h3 id="guidedTitle" class="text-sm font-bold">Pilih Analisis AI</h3>
          </div>
          <button id="guidedCloseBtn" type="button" class="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-sm">✕</button>
        </div>
        <div id="guidedBody" class="p-4 overflow-y-auto flex-1 space-y-3"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const gModal = $('guidedAiModal');
  const gBody = $('guidedBody');
  const gTitle = $('guidedTitle');
  const gBack = $('guidedBackBtn');
  let lastResult = '';

  const closeGuided = () => {
    gModal.classList.add('hidden');
    gModal.classList.remove('flex');
  };
  $('guidedCloseBtn').onclick = closeGuided;
  gModal.onclick = (e) => { if (e.target === gModal) closeGuided(); };
  gBack.onclick = () => openGuidedMenu();

  function openGuidedMenu() {
    gTitle.textContent = 'Pilih Analisis AI';
    gBack.classList.add('hidden');
    gBody.innerHTML = `<div class="grid grid-cols-2 gap-2.5">${
      Object.values(GUIDED_AI_TOPICS).map(t => `
        <button type="button" data-gtopic="${t.id}" class="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-white/[0.03] hover:border-indigo-500 text-left transition active:scale-[0.98]">
          <div class="font-bold text-sm leading-snug">${t.title}</div>
          <div class="text-[11px] opacity-65 mt-1 leading-snug">${t.subtitle}</div>
        </button>
      `).join('')
    }</div>`;
    gBody.querySelectorAll('[data-gtopic]').forEach(btn => {
      btn.onclick = () => openGuidedForm(btn.dataset.gtopic);
    });
    gModal.classList.remove('hidden');
    gModal.classList.add('flex');
  }

  function openGuidedForm(topicId) {
    const topic = GUIDED_AI_TOPICS[topicId];
    gTitle.textContent = topic.title;
    gBack.classList.remove('hidden');
    gBody.innerHTML = `
      <form id="guidedForm" class="space-y-3">
        ${topic.fields.map(f => `
          <div class="space-y-1">
            <label for="gf_${f.id}" class="block text-xs font-semibold opacity-80">${f.label}</label>
            <textarea id="gf_${f.id}" rows="2" placeholder="${f.placeholder}"
              class="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"></textarea>
          </div>
        `).join('')}
        <button id="guidedSubmitBtn" type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition active:scale-[0.98]">
          Analisis Sekarang
        </button>
      </form>
      <div id="guidedResultBox" class="hidden space-y-2.5 pt-3 border-t border-black/10 dark:border-white/10"></div>
    `;

    $('guidedForm').onsubmit = async (e) => {
      e.preventDefault();
      const userPrompt = topic.fields.map(f => {
        const val = $(`gf_${f.id}`).value.trim() || '-';
        return `${f.label}\n${val}`;
      }).join('\n\n');

      const btn = $('guidedSubmitBtn');
      btn.disabled = true;
      btn.textContent = 'Menganalisis...';
      try {
        lastResult = await callGroq(topic.systemPrompt, userPrompt);
        renderGuidedResult(topic, lastResult);
      } catch (err) {
        showToast(err.message || 'Gagal menghubungi AI');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Analisis Ulang';
      }
    };
  }

  function renderGuidedResult(topic, text) {
    const box = $('guidedResultBox');
    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/90 text-sm whitespace-pre-wrap leading-relaxed select-text"></div>
      <div class="flex flex-wrap gap-2">${
        topic.actions.map(a => `
          <button type="button" data-gact="${a.id}" class="px-3 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition active:scale-95">
            ${a.label}
          </button>
        `).join('')
      }</div>
    `;
    box.firstElementChild.textContent = text;
    box.querySelectorAll('[data-gact]').forEach(btn => {
      const action = topic.actions.find(a => a.id === btn.dataset.gact);
      btn.onclick = () => handleGuidedAction(action, topic);
    });
  }

  async function handleGuidedAction(action, topic) {
    if (action.id === 'copy' || action.id === 'copy_clean') {
      try {
        await navigator.clipboard.writeText(lastResult);
        showToast('Tersalin ke clipboard!');
      } catch (_) {
        showToast('Gagal menyalin');
      }
      return;
    }

    if (action.id === 'save_note') {
      const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
      closeGuided();
      openNoteModal({
        title: `${action.titlePrefix} ${topic.title} (${today})`,
        content: lastResult,
        color: 'default',
        tags: ['AI'],
        images: [],
        isPinned: false,
        isLocked: false,
        isArchived: false,
        isTrashed: false,
        type: 'text',
        history: []
      });
      return;
    }

    if (action.id === 'make_checklist') {
      const lines = lastResult
        .split('\n')
        .map(l => l.replace(/^[\d\-\*\.\s]+/, '').trim())
        .filter(l => l.length > 5)
        .slice(0, 5)
        .map(l => `- [ ] ${l}`)
        .join('\n');
      closeGuided();
      openNoteModal({
        title: `Aksi: ${topic.title}`,
        content: lines || '- [ ] ',
        color: 'default',
        tags: ['AI'],
        images: [],
        isPinned: false,
        isLocked: false,
        isArchived: false,
        isTrashed: false,
        type: 'checklist',
        history: []
      });
      return;
    }

    if (action.id === 'rewrite_shorter' || action.id === 'rewrite_firmer') {
      const mode = action.id === 'rewrite_shorter'
        ? 'lebih singkat dan padat'
        : 'lebih tegas tapi tetap sopan';
      try {
        showToast('Menulis ulang...');
        lastResult = await callGroq(
          `Tulis ulang pesan berikut agar ${mode}. Berikan teks pesannya saja.`,
          lastResult
        );
        renderGuidedResult(topic, lastResult);
      } catch (err) {
        showToast(err.message || 'Gagal menulis ulang');
      }
    }
  }

  // Sambungkan tombol AI di Speed-Dial (+)
  const fabAiBtn = $('fabAiBtn');
  if (fabAiBtn) {
    fabAiBtn.onclick = () => {
      toggleFabMenu(false);
      openGuidedMenu();
    };
  }
}
