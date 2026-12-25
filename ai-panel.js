// ai-panel.js — Modul AI KeepNext (Chat-First Full-Screen + Bedah Tajam & Cek Risiko)

const cleanAi = (t = '') =>
  t.split('```')
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/^#{1,6}\s+/gm, '')
    )
    .join('```')
    .trim();

const GROQ_KEY_STORAGE = 'keepnext_groq_key';
const AI_BIG_MODEL = 'openai/gpt-oss-120b';

const DEFAULT_SYSTEM_PROMPT = `Kamu adalah asisten AI di dalam aplikasi catatan pribadi KeepNext.
Jawab dengan bahasa Indonesia yang natural, tajam, langsung ke inti, dan praktis.
DILARANG memakai format markdown bintang ganda (**), pagar heading (#), atau kalimat basa-basi yang tidak perlu.
Jawab secukupnya dengan paragraf pendek atau poin angka sederhana yang enak dibaca di layar HP.`;

const DEEP_ANALYSIS_SYSTEM_PROMPT = `Kamu sekarang berperan sebagai analis strategis yang sangat tajam, no-BS, langsung membongkar akar masalah, jujur, dan objektif.
DILARANG memuji, basa-basi, atau memberi saran klise/motivasi murahan.
DILARANG memakai tanda markdown ** atau #.
Bedah percakapan/topik sebelumnya secara mendalam dan tajam dalam struktur ringkas berikut:
1. Akar Masalah Sebenarnya: (Bongkar apa yang sebenarnya terjadi di balik permukaan, bukan sekadar gejala)
2. Asumsi / Titik Buta: (Celah logika, bias, atau hal yang selama ini dihindari/salah hitung)
3. Realita & Konsekuensi: (Apa yang akan terjadi jika pola ini dibiarkan vs jika diubah)
4. Langkah Tajam Selanjutnya: (1-3 aksi paling berdampak dan realistis yang bisa langsung dieksekusi sekarang)`;

const RISK_CHECK_SYSTEM_PROMPT = `Kamu sekarang berperan sebagai penguji risiko (pre-mortem analyst) yang kritis dan realistis.
Bayangkan rencana, keputusan, atau langkah yang baru dibahas GAGAL TOTAL dalam 6 bulan ke depan.
DILARANG memuji, basa-basi, atau memberi semangat kosong.
DILARANG memakai tanda markdown ** atau #.
Uraikan secara tajam dan ringkas dalam struktur berikut:
1. Penyebab Kegagalan Paling Mungkin: (2-3 alasan paling realistis kenapa ini bisa berantakan)
2. Sinyal Bahaya Awal: (Tanda-tanda kecil yang harus diwaspadai sejak minggu pertama)
3. Langkah Pencegahan: (Apa yang wajib diamankan sekarang supaya risiko terburuk tidak terjadi)`;

export function getGroqKey() {
  try {
    const k = (localStorage.getItem(GROQ_KEY_STORAGE) || '').trim();
    return k.startsWith('gsk_') ? k : '';
  } catch {
    return '';
  }
}

export async function callGroq(systemPrompt, userPrompt, historyMessages = []) {
  const apiKey = getGroqKey();
  if (!apiKey) throw new Error('Kunci Groq belum diisi di menu samping.');

  const messages = [{ role: 'system', content: systemPrompt }];
  if (Array.isArray(historyMessages) && historyMessages.length > 0) {
    messages.push(...historyMessages);
  }
  if (userPrompt) {
    messages.push({ role: 'user', content: userPrompt });
  }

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
      messages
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

  if (!$('guidedAiModal')) {
    const modal = document.createElement('div');
    modal.id = 'guidedAiModal';
    modal.className = 'fixed inset-0 z-[68] hidden flex-col bg-white dark:bg-oled text-slate-800 dark:text-slate-100';
    modal.innerHTML = `
      <header class="flex items-center justify-between px-4 py-3 border-b border-black/5 dark:border-white/10 shrink-0">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">AI</span>
          <div>
            <h3 class="text-sm font-bold leading-tight">Tanya AI</h3>
            <p class="text-[11px] opacity-60 leading-tight">Ketik bebas · Bedah Tajam &amp; Cek Risiko</p>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
          <button id="aiResetChatBtn" type="button" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 transition">Baru</button>
          <button id="guidedCloseBtn" type="button" class="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-base transition">✕</button>
        </div>
      </header>

      <main id="aiChatScroll" class="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <div id="aiChatEmpty" class="h-full flex flex-col items-center justify-center text-center px-6 py-12 opacity-65">
          <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl font-bold mb-3">✦</div>
          <p class="text-sm font-semibold">Ada yang lagi dipikirin?</p>
          <p class="text-xs mt-1 leading-relaxed">Tumpahin masalah, rencana, atau tempel chat yang mau dibalas. Nanti tinggal pilih Simpan, Salin, Bedah Tajam, atau Cek Risiko.</p>
        </div>
        <div id="aiChatList" class="space-y-4 hidden"></div>
      </main>

      <footer class="px-3 py-3 border-t border-black/5 dark:border-white/10 bg-white dark:bg-oled shrink-0">
        <form id="aiChatForm" class="flex items-end gap-2">
          <textarea id="aiChatInput" rows="1" placeholder="Tulis apa saja di sini..."
            class="flex-1 max-h-36 rounded-2xl bg-slate-100 dark:bg-slate-800/90 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed"></textarea>
          <button id="aiChatSendBtn" type="submit"
            class="h-11 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold shrink-0 transition active:scale-95">
            Kirim
          </button>
        </form>
      </footer>
    `;
    document.body.appendChild(modal);
  }

  const modal = $('guidedAiModal');
  const closeBtn = $('guidedCloseBtn');
  const resetBtn = $('aiResetChatBtn');
  const scrollArea = $('aiChatScroll');
  const emptyState = $('aiChatEmpty');
  const chatList = $('aiChatList');
  const chatForm = $('aiChatForm');
  const chatInput = $('aiChatInput');
  const sendBtn = $('aiChatSendBtn');

  let conversation = []; // [{ role: 'user'|'assistant', content: string, mode?: 'deep'|'risk' }]
  let isBusy = false;

  const autoResize = () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 144) + 'px';
  };
  chatInput.addEventListener('input', autoResize);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      scrollArea.scrollTop = scrollArea.scrollHeight;
    });
  };

  const openChat = () => {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => chatInput?.focus(), 100);
  };

  const closeChat = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  closeBtn.onclick = closeChat;

  resetBtn.onclick = () => {
    if (isBusy) return;
    conversation = [];
    chatList.innerHTML = '';
    chatList.classList.add('hidden');
    emptyState.classList.remove('hidden');
    chatInput.value = '';
    autoResize();
    chatInput.focus();
  };

  function createBubbleUser(text) {
    const wrap = document.createElement('div');
    wrap.className = 'flex justify-end';
    const bubble = document.createElement('div');
    bubble.className = 'max-w-[85%] rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed select-text';
    bubble.textContent = text;
    wrap.appendChild(bubble);
    return wrap;
  }

  function createBubbleAssistant(text, mode = null) {
    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col items-start gap-2';

    let bubbleClass = 'w-full rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800/90 px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed select-text';
    if (mode === 'deep') {
      bubbleClass = 'w-full rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800/90 border-l-4 border-indigo-600 px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed select-text';
    } else if (mode === 'risk') {
      bubbleClass = 'w-full rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800/90 border-l-4 border-amber-500 px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed select-text';
    }

    const bubble = document.createElement('div');
    bubble.className = bubbleClass;

    if (mode === 'deep') {
      const badge = document.createElement('div');
      badge.className = 'text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mb-1.5 uppercase tracking-wide';
      badge.textContent = 'Bedah Tajam';
      bubble.appendChild(badge);
    } else if (mode === 'risk') {
      const badge = document.createElement('div');
      badge.className = 'text-[11px] font-bold text-amber-600 dark:text-amber-400 mb-1.5 uppercase tracking-wide';
      badge.textContent = 'Cek Risiko';
      bubble.appendChild(badge);
    }

    const body = document.createElement('div');
    body.textContent = text;
    bubble.appendChild(body);
    wrap.appendChild(bubble);

    // 4 Tombol aksi cepat di bawah setiap jawaban AI
    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap gap-2';

    const btnSave = document.createElement('button');
    btnSave.type = 'button';
    btnSave.className = 'px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition active:scale-95';
    btnSave.textContent = 'Simpan';
    btnSave.onclick = () => {
      closeChat();
      openNoteModal({
        title: '',
        content: text,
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
    };

    const btnCopy = document.createElement('button');
    btnCopy.type = 'button';
    btnCopy.className = 'px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-xs font-semibold transition active:scale-95';
    btnCopy.textContent = 'Salin';
    btnCopy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        showToast('Tersalin ke clipboard!');
      } catch (_) {
        showToast('Gagal menyalin');
      }
    };

    const btnDeep = document.createElement('button');
    btnDeep.type = 'button';
    btnDeep.className = 'px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 text-xs font-semibold transition active:scale-95';
    btnDeep.textContent = 'Bedah Tajam';
    btnDeep.onclick = () => runFollowUpAnalysis('deep', text, btnDeep);

    const btnRisk = document.createElement('button');
    btnRisk.type = 'button';
    btnRisk.className = 'px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-semibold transition active:scale-95';
    btnRisk.textContent = 'Cek Risiko';
    btnRisk.onclick = () => runFollowUpAnalysis('risk', text, btnRisk);

    actions.appendChild(btnSave);
    actions.appendChild(btnCopy);
    actions.appendChild(btnDeep);
    actions.appendChild(btnRisk);
    wrap.appendChild(actions);

    return wrap;
  }

  function appendLoading(label = 'Mengetik...') {
    const wrap = document.createElement('div');
    wrap.className = 'flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800/70 text-xs opacity-75 w-fit';
    wrap.textContent = label;
    chatList.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  function setBusy(state) {
    isBusy = state;
    sendBtn.disabled = state;
    sendBtn.textContent = state ? '...' : 'Kirim';
  }

  async function runFollowUpAnalysis(mode, targetText, triggerBtn) {
    if (isBusy) return;
    setBusy(true);
    if (triggerBtn) triggerBtn.disabled = true;

    const isDeep = mode === 'deep';
    const loader = appendLoading(isDeep ? 'Membedah secara tajam...' : 'Mengecek risiko & celah gagal...');
    const sysPrompt = isDeep ? DEEP_ANALYSIS_SYSTEM_PROMPT : RISK_CHECK_SYSTEM_PROMPT;
    const userPrompt = isDeep
      ? `Bedah lebih dalam topik dan jawaban terakhir ini secara tajam, no-BS, bongkar akar masalah & titik buta:

"${targetText}"`
      : `Lakukan Cek Risiko (pre-mortem) terhadap topik dan jawaban terakhir ini. Bayangkan ini gagal total 6 bulan lagi, lalu bongkar penyebab dan pencegahannya:

"${targetText}"`;
    const historyLabel = isDeep ? 'Lakukan Bedah Tajam.' : 'Lakukan Cek Risiko.';

    try {
      const historyForApi = conversation.map(m => ({ role: m.role, content: m.content }));
      const reply = await callGroq(sysPrompt, userPrompt, historyForApi);
      loader.remove();

      conversation.push({ role: 'user', content: historyLabel });
      conversation.push({ role: 'assistant', content: reply, mode });

      chatList.appendChild(createBubbleAssistant(reply, mode));
      scrollToBottom();
    } catch (err) {
      loader.remove();
      showToast(err.message || 'Gagal menganalisis jawaban');
    } finally {
      setBusy(false);
      if (triggerBtn) triggerBtn.disabled = false;
    }
  }

  chatForm.onsubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;
    const text = chatInput.value.trim();
    if (!text) return;

    emptyState.classList.add('hidden');
    chatList.classList.remove('hidden');

    chatList.appendChild(createBubbleUser(text));
    chatInput.value = '';
    autoResize();
    scrollToBottom();

    const historyForApi = conversation.map(m => ({ role: m.role, content: m.content }));
    conversation.push({ role: 'user', content: text });

    setBusy(true);
    const loader = appendLoading('Menganalisis...');
    try {
      const reply = await callGroq(DEFAULT_SYSTEM_PROMPT, text, historyForApi);
      loader.remove();
      conversation.push({ role: 'assistant', content: reply });
      chatList.appendChild(createBubbleAssistant(reply, null));
      scrollToBottom();
    } catch (err) {
      loader.remove();
      conversation.pop();
      showToast(err.message || 'Gagal menghubungi AI');
    } finally {
      setBusy(false);
      chatInput.focus();
    }
  };

  // Sambungkan tombol AI di Speed-Dial (+)
  const fabAiBtn = $('fabAiBtn');
  if (fabAiBtn) {
    fabAiBtn.onclick = () => {
      toggleFabMenu(false);
      openChat();
    };
  }
}
