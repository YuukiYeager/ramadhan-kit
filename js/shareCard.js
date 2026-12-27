/**
 * Shareable Card generator for Ramadhan Kit.
 * Supports Feed (1080x1350) and Story (1080x1920) PNG cards
 * in 3 templates: 'progress', 'quote', and 'eid'.
 * Supports direct download and Web Share API on mobile.
 */

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function renderCardCanvas({
  aspect = 'feed',
  cardType = 'progress',
  activeDays = 0,
  totalQuranPages = 0,
  totalHabitsCompleted = 0,
  hijriLabel = 'Ramadhan 1448 H',
  quoteText = '',
  quoteSource = '',
  senderName = '',
  totalSadaqahDays = 0,
  isNightTheme = false,
} = {}) {
  const width = 1080;
  const height = aspect === 'story' ? 1920 : 1350;
  const isStory = aspect === 'story';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const palette = isNightTheme
    ? {
        bgTop: '#0B132B',
        bgBottom: '#1C2541',
        card: '#131C36',
        border: 'rgba(245, 158, 11, 0.35)',
        text: '#F8FAFC',
        muted: '#A9B4C9',
        primary: '#F59E0B',
        accent: '#FBBF24',
        track: '#1C2541',
      }
    : {
        bgTop: '#14532D',
        bgBottom: '#0F3D23',
        card: '#FAF7F0',
        border: 'rgba(251, 191, 36, 0.45)',
        text: '#1F2933',
        muted: '#5C6773',
        primary: '#14532D',
        accent: '#D97706',
        track: '#E6DFCE',
      };

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Decorative soft lantern glows
  ctx.save();
  ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.beginPath();
  ctx.arc(width - 140, isStory ? 260 : 160, 230, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(140, height - (isStory ? 280 : 180), 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const headerY = isStory ? 260 : 140;
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  const eyebrowMap = {
    progress: 'CATATAN PERJALANAN IBADAH',
    quote: 'PENGINGAT HARI INI',
    eid: 'IDUL FITRI 1448 H',
    wrapped: 'RAMADHAN WRAPPED 1448 H',
  };
  ctx.fillText(eyebrowMap[cardType] || eyebrowMap.progress, width / 2, headerY);

  ctx.fillStyle = '#FAF7F0';
  ctx.font = '800 72px "Plus Jakarta Sans", system-ui, sans-serif';
  const titleText =
    cardType === 'eid'
      ? 'Selamat Lebaran'
      : cardType === 'wrapped'
        ? 'Kilas Ramadhan'
        : 'Ramadhan Kit';
  ctx.fillText(titleText, width / 2, headerY + 88);

  ctx.fillStyle = 'rgba(250, 247, 240, 0.82)';
  ctx.font = '600 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(hijriLabel, width / 2, headerY + 146);

  // Main Card Container
  const cardX = 84;
  const cardW = width - cardX * 2;
  const cardH = isStory ? 980 : 780;
  const cardY = isStory ? 500 : 350;

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = palette.border;
  ctx.stroke();

  if (cardType === 'quote') {
    ctx.fillStyle = palette.accent;
    ctx.font = '700 120px Georgia, serif';
    ctx.fillText('“', width / 2, cardY + (isStory ? 220 : 180));

    ctx.fillStyle = palette.text;
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    const lines = wrapText(ctx, quoteText, cardW - 150);
    const lineHeight = 68;
    const startY = cardY + cardH / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lineHeight);
    });

    ctx.fillStyle = palette.primary;
    ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`— ${quoteSource || 'Pengingat Harian'}`, width / 2, cardY + cardH - 130);
  } else if (cardType === 'eid') {
    ctx.fillStyle = palette.accent;
    ctx.font = '700 58px "Amiri", Georgia, serif';
    ctx.fillText('تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ', width / 2, cardY + (isStory ? 230 : 190));

    ctx.fillStyle = palette.primary;
    ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Mohon Maaf Lahir & Batin', width / 2, cardY + (isStory ? 350 : 295));

    ctx.fillStyle = palette.muted;
    ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
    const eidLines = wrapText(
      ctx,
      'Semoga amal ibadah Ramadhan kita diterima dan keberkahan selalu menyertai keluarga Anda.',
      cardW - 150
    );
    eidLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, cardY + (isStory ? 445 : 380) + idx * 50);
    });

    if (senderName.trim()) {
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 160, cardY + cardH - 220);
      ctx.lineTo(width / 2 + 160, cardY + cardH - 220);
      ctx.stroke();

      ctx.fillStyle = palette.muted;
      ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Dari kami yang hangat,', width / 2, cardY + cardH - 165);

      ctx.fillStyle = palette.accent;
      ctx.font = '800 42px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(senderName.trim().slice(0, 32), width / 2, cardY + cardH - 108);
    }
  } else if (cardType === 'wrapped') {
    const safeDays = Math.max(0, Math.min(30, Math.round(activeDays)));
    const topOff = isStory ? 60 : 0;

    ctx.fillStyle = palette.accent;
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('RINGKASAN KEBAIKANMU', width / 2, cardY + 95 + topOff);

    const rows = [
      { value: `${safeDays} / 30`, label: 'Hari Ramadhan Terisi', color: palette.primary },
      { value: `${totalQuranPages} hal`, label: 'Al-Qur’an Dibaca', color: palette.accent },
      { value: `${totalHabitsCompleted}`, label: 'Micro-Habits Selesai', color: palette.primary },
      { value: `${totalSadaqahDays} hari`, label: 'Sedekah & Kebaikan', color: palette.accent },
    ];

    rows.forEach((item, idx) => {
      const y = cardY + 215 + topOff + idx * 125;
      ctx.fillStyle = item.color;
      ctx.font = '800 64px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(item.value, width / 2, y);
      ctx.fillStyle = palette.muted;
      ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(item.label, width / 2, y + 36);
    });

    ctx.fillStyle = palette.muted;
    ctx.font = '500 25px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      '“Semoga kebaikan ini terus berlanjut di bulan-bulan berikutnya.”',
      width / 2,
      cardY + cardH - 72
    );
  } else {
    // Progress summary card
    const safeDays = Math.max(0, Math.min(30, Math.round(activeDays)));
    const dayPct = Math.round((safeDays / 30) * 100);
    const topOffset = isStory ? 60 : 0;

    ctx.fillStyle = palette.accent;
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('PROGRES 30 HARI RAMADHAN', width / 2, cardY + 95 + topOffset);

    ctx.fillStyle = palette.primary;
    ctx.font = '800 108px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${safeDays} / 30`, width / 2, cardY + 215 + topOffset);

    ctx.fillStyle = palette.muted;
    ctx.font = '600 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Hari terisi (${dayPct}%)`, width / 2, cardY + 266 + topOffset);

    const barX = cardX + 70;
    const barY = cardY + 306 + topOffset;
    const barW = cardW - 140;
    const barH = 26;

    drawRoundedRect(ctx, barX, barY, barW, barH, 13);
    ctx.fillStyle = palette.track;
    ctx.fill();

    if (dayPct > 0) {
      const fillW = Math.max(barH, (barW * dayPct) / 100);
      drawRoundedRect(ctx, barX, barY, fillW, barH, 13);
      const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      barGrad.addColorStop(0, palette.primary);
      barGrad.addColorStop(1, palette.accent);
      ctx.fillStyle = barGrad;
      ctx.fill();
    }

    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 70, cardY + 390 + topOffset);
    ctx.lineTo(cardX + cardW - 70, cardY + 390 + topOffset);
    ctx.stroke();

    const colLeftX = width / 2 - 220;
    const colRightX = width / 2 + 220;
    const statsY = cardY + 520 + topOffset * 1.4;

    ctx.fillStyle = palette.primary;
    ctx.font = '800 84px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(String(totalQuranPages), colLeftX, statsY);

    ctx.fillStyle = palette.muted;
    ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Halaman Al-Qur’an', colLeftX, statsY + 48);

    ctx.fillStyle = palette.accent;
    ctx.font = '800 84px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(String(totalHabitsCompleted), colRightX, statsY);

    ctx.fillStyle = palette.muted;
    ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Micro-Habits Selesai', colRightX, statsY + 48);

    ctx.fillStyle = palette.muted;
    ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('“Setiap langkah kecil yang istiqamah tetap bernilai besar.”', width / 2, cardY + cardH - 90);
  }

  // Footer
  ctx.fillStyle = 'rgba(250, 247, 240, 0.88)';
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Ramadhan Kit · Pendamping Ibadah Harian', width / 2, height - (isStory ? 180 : 110));

  ctx.fillStyle = 'rgba(250, 247, 240, 0.62)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('100% Bebas Iklan · Data Hanya di Perangkat Anda', width / 2, height - (isStory ? 136 : 68));

  return canvas;
}

export function downloadProgressCard(options = {}) {
  const canvas = renderCardCanvas(options);
  if (!canvas) return false;
  const suffix = `${options.cardType || 'progress'}-${options.aspect || 'feed'}`;
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `ramadhan-kit-${suffix}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  return true;
}

export async function shareOrDownloadCard(options = {}, { preferShare = true } = {}) {
  const canvas = renderCardCanvas(options);
  if (!canvas) return { ok: false, mode: 'none' };

  const filename = `ramadhan-kit-${options.cardType || 'progress'}-${options.aspect || 'feed'}.png`;

  if (preferShare && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) {
        const file = new File([blob], filename, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Ramadhan Kit',
            text:
              options.cardType === 'eid'
                ? 'Selamat Idul Fitri, Mohon Maaf Lahir & Batin.'
                : 'Berbagi catatan kebaikan dari Ramadhan Kit.',
          });
          return { ok: true, mode: 'share' };
        }
      }
    } catch {
      // User cancelled or share unsupported — fall through cleanly.
      return { ok: true, mode: 'cancelled' };
    }
  }

  downloadProgressCard(options);
  return { ok: true, mode: 'download' };
}
