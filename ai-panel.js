// ai-panel.js — Modul AI KeepNext (Speed-Dial Guided Analysis - Simple 1-Box)

const cleanAi = (t = '') =>
  t.split('```')
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/^#{1,6}\s+/gm, '')
    )
    .join('```')
    .trim();

export const GUIDED_AI_TOPICS = {
  keputusan: {
    id: 'keputusan',
    title: 'Ambil Keputusan',
    subtitle: 'Bingung milih A atau B',
    placeholder: 'Ceritain singkat lagi bingung mutusin apa & pilihannya apa aja...',
    chips: [],
    systemPrompt: `Kamu adalah pengambil keputusan yang objektif dan tajam.
DILARANG bilang "semua tergantung kamu" atau "ada plus minusnya".
Wajib pilih 1 opsi paling logis. Jawab dalam teks polos TANPA tanda ** atau #.
Jawab singkat dan tegas dalam 3 poin:
1. Rekomendasi Utama: (Tunjuk pilihan terbaik + 1 kalimat alasan logis)
2. Titik Rawan: (Apa yang mungkin salah hitung/terlalu ditakuti)
3. Langkah Uji Coba: (1–3 langkah kecil low-risk minggu ini sebelum komit 100%)
Jika ada info krusial yang kurang, tambahkan 1 baris pertanyaan singkat di paling bawah.`,
    actions: [
      { id: 'save_note', label: 'Simpan Jadi Catatan' },
      { id: 'copy', label: 'Salin' },
      { id: 'make_checklist', label: 'Buat Checklist' }
    ]
  },

  legain: {
    id: 'legain',
    title: 'Lega-in Kepala',
    subtitle: 'Lagi overthinking / mumet',
    placeholder: 'Tumpahin aja yang lagi bikin pikiran penuh atau kesel...',
    chips: [],
    systemPrompt: `Kamu adalah penyaring logika, bukan motivator.
DILARANG pakai kalimat klise seperti "tetap semangat" atau "tarik napas dalam-dalam".
Jawab dalam teks polos TANPA tanda ** atau #.
Jawab singkat dan membumi dalam 3 poin:
1. Fakta vs Drama: (1 kalimat bedain fakta nyata vs ketakutan di kepala)
2. Buang dari Kepala: (Hal di luar kontrol yang harus berhenti dipikirin)
3. 1 Tindakan Fisik: (1 aksi nyata yang bisa selesai dalam 10–15 menit ke depan)`,
    actions: [
      { id: 'save_note', label: 'Simpan Jadi Catatan' },
      { id: 'copy', label: 'Salin' },
      { id: 'make_checklist', label: 'Buat Checklist' }
    ]
  },

  ide: {
    id: 'ide',
    title: 'Bedah Ide',
    subtitle: 'Cek rencana masuk akal nggak',
    placeholder: 'Tulis ide/rencana kamu, buat apa, dan kendalanya...',
    chips: [],
    systemPrompt: `Kamu adalah kritikus jujur dan mentor bisnis praktis.
DILARANG memuji ide di awal. Langsung cari celah kegagalan.
Jawab dalam teks polos TANPA tanda ** atau #.
Jawab singkat dalam 3 poin:
1. Celah Terbesar: (1–2 alasan paling realistis kenapa ini bisa gagal)
2. Validasi Cepat: (Langkah tes 1–3 hari tanpa keluar banyak uang/tenaga)
3. Perbaikan Inti: (1 ubahan kecil biar ide ini jauh lebih kuat)`,
    actions: [
      { id: 'save_note', label: 'Simpan Jadi Catatan' },
      { id: 'copy', label: 'Salin' },
      { id: 'make_checklist', label: 'Buat Checklist' }
    ]
  },

  evaluasi: {
    id: 'evaluasi',
    title: 'Evaluasi Hari Ini',
    subtitle: 'Cek apa yang kelar & meleset',
    placeholder: 'Apa yang kelar hari ini, apa yang molor, dan target besok...',
    chips: [],
    systemPrompt: `Kamu adalah pelatih performa no-BS.
Jangan cuma mengulang jawaban user. Cari akar masalahnya.
Jawab dalam teks polos TANPA tanda ** atau #.
Jawab singkat dalam 3 poin:
1. Pola Masalah: (Akar penyebab kenapa hari ini meleset)
2. Satu Perbaikan Sistem: (1 aturan kecil untuk besok biar nggak keulang)
3. Fokus Besok: (1–2 prioritas utama yang wajib kelar sebelum jam makan siang)`,
    actions: [
      { id: 'save_note', label: 'Simpan Jadi Catatan' },
      { id: 'copy', label: 'Salin' },
      { id: 'make_checklist', label: 'Buat Checklist' }
    ]
  },

  duit: {
    id: 'duit',
    title: 'Cek Duit',
    subtitle: 'Beli sekarang atau tahan?',
    placeholder: 'Mau beli apa, harganya berapa, dan kondisi duit sekarang...',
    chips: [],
    systemPrompt: `Kamu adalah penasihat keuangan realistis tanpa teori klise.
Langsung kasih vonis di awal: BELI SEKARANG, TUNDA 7 HARI, atau SKIP.
Jawab dalam teks polos TANPA tanda ** atau #.
Lanjutkan singkat dalam 2 poin:
1. Alasan Hitungan: (Dampak nyata ke kondisi uang user sekarang)
2. Alternatif / Syarat Beli: (Kapan waktu yang aman atau opsi lebih hemat)`,
    actions: [
      { id: 'save_note', label: 'Simpan Jadi Catatan' },
      { id: 'copy', label: 'Salin' }
    ]
  },

  chat: {
    id: 'chat',
    title: 'Balas Chat Sulit',
    subtitle: 'Nagih, nolak, atau negosiasi',
    placeholder: 'Contoh: Nagih hutang ke teman dekat, minta balikin minggu ini karena butuh...',
    chips: ['Sopan', 'Tegas', 'Santai'],
    systemPrompt: `Buatkan HANYA teks pesan siap kirim (copy-paste ke WhatsApp) tanpa penjelasan panjang di awal/akhir dan TANPA tanda ** atau #.
Sertakan tepat 1 versi terbaik yang tidak bertele-tele, tidak terlihat lemah, tapi tetap enak dibaca lawan bicara.`,
    actions: [
      { id: 'save_note', label: 'Simpan Jadi Catatan' },
      { id: 'copy', label: 'Salin' },
      { id: 'rewrite_shorter', label: 'Bikin Lebih Singkat' },
      { id: 'rewrite_firmer', label: 'Bikin Lebih Tegas' }
    ]
  }
};

const GROQ_KEY_STORAGE = 'keepnext_groq_key';
const AI_BIG_MODEL = 'openai/gpt-oss-120b';

export function getGroqKey() {
  try {
    const k = (localStorage.getItem(GROQ_KEY_STORAGE) || '').trim();
    return k.startsWith('gsk_') ? k : '';
  } catch {
    return '';
  }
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
      model: AI_BIG_MODEL,
      reasoning_effort: 'medium',
      max_completion_tokens: 2000,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });

  if (!res.ok) {
    let errDetail = `HTTP ${res.status}`;
    try {
      const errData = await res.json();
      if (errData?.error?.message) errDetail = errData.error.message;
    } catch (_) {}
    throw new Error(errDetail);
  }

  const data = await res.json();
  const raw = (data.choices?.[0]?.message?.content || '').trim();
  const out = cleanAi(raw);
  if (!out) throw new Error('AI tidak mengembalikan jawaban.');
  return out;
}

export function initKeepNextAI({ openNoteModal, showToast, toggleFabMenu, $ }) {
  // Tidak menimpa saveGroqKeyBtn.onclick milik app.js agar validasi gsk_ & placeholder tetap utuh.

  // Modal Guided AI untuk Speed-Dial (+)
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
  let selectedChip = '';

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
    selectedChip = '';
    gTitle.textContent = topic.title;
    gBack.classList.remove('hidden');

    const chipsHtml = (topic.chips && topic.chips.length > 0)
      ? `<div id="guidedChips" class="flex flex-wrap gap-2">
          ${topic.chips.map(c => `
            <button type="button" data-chip="${c}" class="px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 transition active:scale-95">
              ${c}
            </button>
          `).join('')}
        </div>`
      : '';

    gBody.innerHTML = `
      <form id="guidedForm" class="space-y-3">
        <textarea id="guidedInput" rows="4" placeholder="${topic.placeholder}"
          class="w-full rounded-2xl bg-slate-100 dark:bg-slate-800 px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed"></textarea>
        ${chipsHtml}
        <button id="guidedSubmitBtn" type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition active:scale-[0.98]">
          Analisis Sekarang
        </button>
      </form>
      <div id="guidedResultBox" class="hidden space-y-2.5 pt-3 border-t border-black/10 dark:border-white/10"></div>
    `;

    // Toggle opsional chip
    gBody.querySelectorAll('[data-chip]').forEach(btn => {
      btn.onclick = () => {
        const val = btn.dataset.chip;
        selectedChip = selectedChip === val ? '' : val;
        gBody.querySelectorAll('[data-chip]').forEach(b => {
          const active = b.dataset.chip === selectedChip;
          b.className = active
            ? 'px-3 py-1.5 rounded-full text-xs font-semibold border border-indigo-600 bg-indigo-600 text-white transition active:scale-95'
            : 'px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 transition active:scale-95';
        });
      };
    });

    $('guidedForm').onsubmit = async (e) => {
      e.preventDefault();
      const rawText = $('guidedInput').value.trim();
      if (!rawText) return showToast('Tulis ceritanya dulu singkat');

      const userPrompt = selectedChip
        ? `Nada/gaya yang diinginkan: ${selectedChip}\n\n${rawText}`
        : rawText;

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

    setTimeout(() => $('guidedInput')?.focus(), 80);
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
      // Judul & tag dikosongkan supaya fitur autoMeta otomatis di app.js yang buatkan saat catatan ditutup
      closeGuided();
      openNoteModal({
        title: '',
        content: lastResult,
        color: 'default',
        tags: [],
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
        title: '',
        content: lines || '- [ ] ',
        color: 'default',
        tags: [],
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
          `Tulis ulang pesan berikut agar ${mode}. Berikan teks pesannya saja tanpa tanda ** atau #.`,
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
