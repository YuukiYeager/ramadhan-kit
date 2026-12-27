/**
 * Shareable Progress Card generator for Ramadhan Kit.
 * Uses native HTML5 Canvas API to render a crisp 1080x1350 PNG summary card
 * and triggers a direct browser download.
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

export function downloadProgressCard({
  activeDays = 0,
  totalQuranPages = 0,
  totalHabitsCompleted = 0,
  hijriLabel = 'Ramadhan 1448 H',
  isNightTheme = false,
} = {}) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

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

  // Subtle decorative glow circles
  ctx.save();
  ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.beginPath();
  ctx.arc(width - 140, 160, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(140, height - 180, 240, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Header brand & Hijri date
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CATATAN PERJALANAN IBADAH', width / 2, 140);

  ctx.fillStyle = '#FAF7F0';
  ctx.font = '800 72px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Ramadhan Kit', width / 2, 228);

  ctx.fillStyle = 'rgba(250, 247, 240, 0.8)';
  ctx.font = '600 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(hijriLabel, width / 2, 286);

  // Main Summary Card
  const cardX = 84;
  const cardY = 350;
  const cardW = width - cardX * 2;
  const cardH = 780;

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = palette.border;
  ctx.stroke();

  // Day progress highlight
  const safeDays = Math.max(0, Math.min(30, Math.round(activeDays)));
  const dayPct = Math.round((safeDays / 30) * 100);

  ctx.fillStyle = palette.accent;
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PROGRES 30 HARI RAMADHAN', width / 2, cardY + 95);

  ctx.fillStyle = palette.primary;
  ctx.font = '800 108px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${safeDays} / 30`, width / 2, cardY + 215);

  ctx.fillStyle = palette.muted;
  ctx.font = '600 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Hari terisi (${dayPct}%)`, width / 2, cardY + 266);

  // Progress bar
  const barX = cardX + 70;
  const barY = cardY + 306;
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

  // Divider
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 70, cardY + 390);
  ctx.lineTo(cardX + cardW - 70, cardY + 390);
  ctx.stroke();

  // Two-column stats: Quran pages & Micro-habits
  const colLeftX = width / 2 - 220;
  const colRightX = width / 2 + 220;
  const statsY = cardY + 510;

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

  // Subtle encouragement line
  ctx.fillStyle = palette.muted;
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('“Setiap langkah kecil yang istiqamah tetap bernilai besar.”', width / 2, cardY + 690);

  // Footer
  ctx.fillStyle = 'rgba(250, 247, 240, 0.85)';
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Ramadhan Kit · Pendamping Ibadah Harian', width / 2, height - 110);

  ctx.fillStyle = 'rgba(250, 247, 240, 0.6)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Dibuat lokal di perangkat ini tanpa login', width / 2, height - 68);

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'ramadhan-kit-progres.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
  return true;
}
