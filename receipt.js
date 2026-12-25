// receipt.js — kwitansi gambar (dipisah dari app.js)
export function initReceipt({ $, showToast, formatRupiah }) {
    // ---------- Kwitansi (gambar), riwayat hanya sampai pembayaran yang dipilih ----------
    const RCPT_KEY = 'keepnext_penerima';
    const getRecipient = () => { try { return localStorage.getItem(RCPT_KEY) || ''; } catch { return ''; } };
    $('recipientInput').value = getRecipient();
    $('recipientInput').onchange = e => {
      try { localStorage.setItem(RCPT_KEY, e.target.value.trim()); showToast('Nama penerima tersimpan'); } catch { showToast('Gagal menyimpan'); }
    };
    function receiptData(entry, payIdx) {
      const pays = (entry.payments || []).map((p, i) => ({ ...p, i })).sort((a, b) => (a.ts || 0) - (b.ts || 0));
      const rows = pays.slice(0, pays.findIndex(p => p.i === payIdx) + 1);
      const paid = rows.reduce((s, p) => s + (Number(p.amount) || 0), 0);
      return { rows, paid, total: Number(entry.amount) || 0, left: Math.max(0, (Number(entry.amount) || 0) - paid) };
    }
    async function makeReceipt(entry, payIdx) {
      const { rows, paid, total, left } = receiptData(entry, payIdx);
      if (!rows.length) return;
      const W = 820, PAD = 48, recipient = getRecipient();
      const isLunas = left === 0 && total > 0;
      const rowH = 48;

      const headerTopH = 104;
      const titleBlockH = 98;
      const infoCardH = 112;
      const tableHeaderH = 74;
      const tableBodyH = rows.length * rowH;
      const summaryH = 102;
      const bottomRowH = 96;
      const footerH = 68;
      const H = headerTopH + titleBlockH + infoCardH + tableHeaderH + tableBodyH + summaryH + bottomRowH + footerH + 64;

      const SCALE = 3; // HiDPI 3x agar super tajam di layar HP & saat dikirim via WA
      const c = document.createElement('canvas');
      c.width = W * SCALE; c.height = H * SCALE;
      const x = c.getContext('2d');
      x.scale(SCALE, SCALE);

      const dateStr = ts => new Date(ts || Date.now()).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
      const latestTs = rows.at(-1).ts || Date.now();
      const itemCode = ((entry.note || 'KN').replace(/[^A-Za-z0-9]/g, '').slice(0, 2) || 'KN').toUpperCase();
      const refNo = `INV/${new Date(latestTs).toISOString().slice(0, 10).replace(/-/g, '')}/${itemCode}-${String(payIdx + 1).padStart(3, '0')}`;

      const roundRect = (rx, ry, rw, rh, r, fill, stroke, lw = 1.5) => {
        x.beginPath();
        x.moveTo(rx + r, ry);
        x.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
        x.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
        x.arcTo(rx, ry + rh, rx, ry, r);
        x.arcTo(rx, ry, rx + rw, ry, r);
        x.closePath();
        if (fill) { x.fillStyle = fill; x.fill(); }
        if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
      };

      const text = (t, px, py, { size = 20, bold = false, color = '#0f172a', align = 'left', max } = {}) => {
        x.font = `${bold ? '700 ' : '500 '}${size}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        x.fillStyle = color;
        x.textAlign = align;
        x.fillText(String(t ?? ''), px, py, max);
      };

      // Background kartu putih bersih
      x.fillStyle = '#ffffff';
      x.fillRect(0, 0, W, H);

      // Garis aksen teal tipis di bagian paling atas
      x.fillStyle = '#0d9488';
      x.fillRect(0, 0, W, 10);

      // Top Header: Ikon + "BUKTI PEMBAYARAN" di kiri, Badge status di kanan
      roundRect(PAD, 36, 52, 52, 12, '#f8fafc', '#e2e8f0', 1.5);
      // Ikon kwitansi minimalis di dalam kotak
      x.strokeStyle = '#0f766e';
      x.lineWidth = 2.2;
      x.strokeRect(PAD + 15, 48, 22, 26);
      x.beginPath();
      x.moveTo(PAD + 19, 55); x.lineTo(PAD + 33, 55);
      x.moveTo(PAD + 19, 61); x.lineTo(PAD + 33, 61);
      x.moveTo(PAD + 19, 67); x.lineTo(PAD + 28, 67);
      x.stroke();

      text('BUKTI PEMBAYARAN', PAD + 66, 58, { size: 17, bold: true, color: '#0f172a' });
      text('Kwitansi Digital', PAD + 66, 78, { size: 14, color: '#64748b' });

      const badgeText = isLunas ? 'LUNAS' : 'BELUM LUNAS';
      const badgeW = isLunas ? 104 : 138;
      roundRect(W - PAD - badgeW, 44, badgeW, 34, 17, isLunas ? '#16a34a' : '#ea580c', null);
      text(badgeText, W - PAD - badgeW / 2, 66, { size: 14, bold: true, color: '#ffffff', align: 'center' });

      // Garis pemisah tipis
      let y = 112;
      x.strokeStyle = '#f1f5f9';
      x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(PAD, y); x.lineTo(W - PAD, y); x.stroke();

      // Judul & Info Transaksi
      y += 44;
      text('KWITANSI PEMBAYARAN', PAD, y, { size: 32, bold: true, color: '#0f172a' });
      y += 32;
      text(`No. Transaksi: ${refNo}`, PAD, y, { size: 16, color: '#475569' });
      text(`Tanggal: ${dateStr(latestTs)}`, W - PAD, y, { size: 16, bold: true, color: '#334155', align: 'right' });

      // Info Card 2 Kolom: Pelanggan & Barang
      y += 28;
      const cardW = W - PAD * 2;
      const midX = PAD + cardW / 2;
      roundRect(PAD, y, cardW, infoCardH, 14, '#f8fafc', '#e2e8f0', 1.2);
      x.strokeStyle = '#e2e8f0';
      x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(midX, y + 18); x.lineTo(midX, y + infoCardH - 18); x.stroke();

      text('PELANGGAN / PEMBAYAR:', PAD + 22, y + 30, { size: 12, bold: true, color: '#64748b' });
      text(entry.name || '-', PAD + 22, y + 58, { size: 22, bold: true, color: '#0f172a', max: cardW / 2 - 36 });
      text(`Status: ${isLunas ? 'Pembayaran Lunas' : 'Pembayaran Cicilan'}`, PAD + 22, y + 84, { size: 14, color: '#475569' });

      text('BARANG / KETERANGAN:', midX + 22, y + 30, { size: 12, bold: true, color: '#64748b' });
      text(entry.note || '-', midX + 22, y + 58, { size: 20, bold: true, color: '#0f172a', max: cardW / 2 - 36 });
      text(`Harga Total: ${formatRupiah(total)}`, midX + 22, y + 84, { size: 14, bold: true, color: '#334155' });

      // Section Header Riwayat Pembayaran
      y += infoCardH + 34;
      text('RIWAYAT PEMBAYARAN / CICILAN', W / 2, y, { size: 14, bold: true, color: '#475569', align: 'center' });
      y += 18;

      // Header Tabel 5 Kolom
      x.strokeStyle = '#cbd5e1';
      x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(PAD, y); x.lineTo(W - PAD, y); x.stroke();

      const colNo = PAD + 14;
      const colDate = PAD + 66;
      const colMethod = PAD + 230;
      const colStatus = PAD + 480;
      const colAmount = W - PAD - 14;

      text('No.', colNo, y + 26, { size: 14, bold: true, color: '#334155' });
      text('Tanggal', colDate, y + 26, { size: 14, bold: true, color: '#334155' });
      text('Metode', colMethod, y + 26, { size: 14, bold: true, color: '#334155' });
      text('Status', colStatus, y + 26, { size: 14, bold: true, color: '#334155' });
      text('Jumlah', colAmount, y + 26, { size: 14, bold: true, color: '#334155', align: 'right' });
      y += 38;

      x.strokeStyle = '#e2e8f0';
      x.lineWidth = 1;
      x.beginPath(); x.moveTo(PAD, y); x.lineTo(W - PAD, y); x.stroke();

      // Baris Riwayat
      rows.forEach((p, n) => {
        const isCurrent = p.i === payIdx;
        if (isCurrent) {
          x.fillStyle = '#f8fafc';
          x.fillRect(PAD, y + 1, cardW, rowH - 2);
        }
        const howBase = p.method === 'cash' ? 'Cash' : p.method ? 'Transfer Bank' : '-';
        const how = [p.dp ? 'DP' : '', howBase].filter(Boolean).join(' · ') + (isLunas && n === rows.length - 1 ? ' (Pelunasan)' : '');
        const ry = y + 30;
        text(`${n + 1}`, colNo + 4, ry, { size: 15, bold: isCurrent, color: '#334155' });
        text(dateStr(p.ts), colDate, ry, { size: 15, bold: isCurrent, color: '#334155' });
        text(how, colMethod, ry, { size: 15, color: '#334155', max: 235 });
        text('Sukses', colStatus, ry, { size: 15, bold: true, color: '#16a34a' });
        text(formatRupiah(p.amount), colAmount, ry, { size: 15, bold: isCurrent, color: '#0f172a', align: 'right' });

        y += rowH;
        x.strokeStyle = '#f1f5f9';
        x.lineWidth = 1;
        x.beginPath(); x.moveTo(PAD, y); x.lineTo(W - PAD, y); x.stroke();
      });

      // Kotak Ringkasan 3 Kolom
      y += 24;
      const sumW = cardW / 3;
      roundRect(PAD, y, cardW, summaryH, 14, '#f8fafc', '#e2e8f0', 1.2);
      x.strokeStyle = '#e2e8f0';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(PAD + sumW, y + 18); x.lineTo(PAD + sumW, y + summaryH - 18);
      x.moveTo(PAD + sumW * 2, y + 18); x.lineTo(PAD + sumW * 2, y + summaryH - 18);
      x.stroke();

      text('Total Harga', PAD + 20, y + 34, { size: 13, color: '#64748b' });
      text(formatRupiah(total), PAD + 20, y + 68, { size: 22, bold: true, color: '#0f172a', max: sumW - 30 });

      text(`Total Sudah Dibayar (${rows.length}x Bayar)`, PAD + sumW + 20, y + 34, { size: 13, color: '#64748b', max: sumW - 30 });
      text(formatRupiah(paid), PAD + sumW + 20, y + 68, { size: 22, bold: true, color: isLunas ? '#16a34a' : '#0f172a', max: sumW - 30 });

      text(isLunas ? 'Sisa Tagihan (Lunas)' : 'Sisa Tagihan (Belum Lunas)', PAD + sumW * 2 + 20, y + 34, { size: 13, color: '#64748b', max: sumW - 30 });
      text(formatRupiah(left), PAD + sumW * 2 + 20, y + 68, { size: 22, bold: true, color: isLunas ? '#16a34a' : '#dc2626', max: sumW - 30 });

      // Baris Bawah: Penerima di kanan
      y += summaryH + 28;
      if (recipient) {
        text('Penerima Pembayaran:', W - PAD, y + 22, { size: 13, color: '#64748b', align: 'right' });
        text(recipient, W - PAD, y + 52, { size: 22, bold: true, color: '#0f172a', align: 'right', max: 320 });
      }

      // Footer
      const footerY = H - 28;
      roundRect(PAD, footerY - 26, cardW, 38, 10, '#f8fafc', null);
      text('Terima kasih atas pembayaran Anda. Kwitansi ini diterbitkan secara digital dan sah sebagai bukti pembayaran.', W / 2, footerY - 2, { size: 12, color: '#64748b', align: 'center', max: cardW - 24 });

      // Stempel LUNAS merah miring memenuhi tengah kwitansi (semi-transparan agar tulisan tetap terbaca)
      if (isLunas) {
        x.save();
        x.translate(W / 2, H / 2 - 10);
        x.rotate(-0.34); // sekitar -19.5 derajat
        x.globalAlpha = 0.72;
        const sw = 540, sh = 190;
        roundRect(-sw / 2, -sh / 2, sw, sh, 20, null, '#dc2626', 10);
        roundRect(-sw / 2 + 16, -sh / 2 + 16, sw - 32, sh - 32, 12, null, '#dc2626', 4);
        text('LUNAS', 0, 22, { size: 112, bold: true, color: '#dc2626', align: 'center' });
        text('PAID · VALID', 0, 68, { size: 32, bold: true, color: '#dc2626', align: 'center' });
        x.restore();
      }

      const blob = await new Promise(res => c.toBlob(res, 'image/png'));
      if (!blob) return showToast('Gagal membuat kwitansi');
      const name = `kwitansi-${(entry.name || 'bayar').replace(/[^\p{L}\p{N}]+/gu, '-')}-${new Date(latestTs).toISOString().slice(0, 10)}.png`;
      const file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        try { return await navigator.share({ files: [file] }); }
        catch (err) { if (err.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      showToast('Kwitansi diunduh');
    }

    return makeReceipt;
}
