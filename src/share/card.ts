import type { Session, Verdict } from '../game/types';
import type { Terms } from '../game/terms';
import type { VerdictCopy } from '../game/copy';
import { displayName } from '../game/logic';
import { formatDate } from '../utils/format';

const W = 750;
const H = 1120;
const SERIF = '"Songti SC", "STSong", "Noto Serif SC", "SimSun", "Source Han Serif SC", serif';

const BADGE_COLORS: Record<string, { bg: string; fg: string }> = {
  sheng: { bg: '#e8b55c', fg: '#3a1208' },
  xiao: { bg: '#f4e7cd', fg: '#5a3a1c' },
  yin: { bg: '#93a6ba', fg: '#1a1d24' },
  li: { bg: '#d9b8ff', fg: '#26123e' },
};

const VERDICT_COLORS: Record<Verdict, { bg: string; fg: string }> = {
  granted: { bg: '#e8b55c', fg: '#3a1208' },
  denied: { bg: '#93a6ba', fg: '#1a1d24' },
  unclear: { bg: '#f4e7cd', fg: '#4a2c18' },
  'no-answer': { bg: '#c98a7c', fg: '#2e0f0b' },
  li: { bg: '#d9b8ff', fg: '#26123e' },
};

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line.length > 0) lines.push(line);
  return lines;
}

function drawFrame(ctx: CanvasRenderingContext2D): void {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#6f160f');
  bg.addColorStop(0.45, '#4a0e0a');
  bg.addColorStop(1, '#210706');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 220, 30, W / 2, 220, 520);
  glow.addColorStop(0, 'rgba(244, 200, 120, 0.22)');
  glow.addColorStop(1, 'rgba(244, 200, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(230, 195, 122, 0.8)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, W - 52, H - 52);
  ctx.strokeStyle = 'rgba(230, 195, 122, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.strokeStyle = 'rgba(230, 195, 122, 0.65)';
  ctx.lineWidth = 2;
  const corners: [number, number, number, number][] = [
    [40, 40, 1, 1],
    [W - 40, 40, -1, 1],
    [40, H - 40, 1, -1],
    [W - 40, H - 40, -1, -1],
  ];
  for (const [x, y, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + 34 * sx, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + 34 * sy);
    ctx.stroke();
  }
}

function drawHeader(ctx: CanvasRenderingContext2D, terms: Terms): void {
  ctx.save();
  ctx.translate(W / 2, 112);
  ctx.fillStyle = '#9b2218';
  ctx.strokeStyle = '#e6c37a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-34, -34, 68, 68, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4e7cd';
  ctx.font = `700 40px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('杯', 0, 2);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f2d595';
  ctx.font = `700 64px ${SERIF}`;
  ctx.fillText('丢圣杯', W / 2, 220);
  ctx.fillStyle = 'rgba(244, 231, 205, 0.72)';
  ctx.font = `400 24px ${SERIF}`;
  ctx.fillText(`${terms.label} · ${terms.action}问事`, W / 2, 262);
}

function drawBody(ctx: CanvasRenderingContext2D, session: Session, terms: Terms): void {
  const panelX = 70;
  const panelY = 304;
  const panelW = W - 140;
  const panelH = 442;

  ctx.fillStyle = 'rgba(18, 5, 4, 0.38)';
  ctx.strokeStyle = 'rgba(230, 195, 122, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(244, 231, 205, 0.72)';
  ctx.font = `400 26px ${SERIF}`;
  ctx.fillText(`「${displayName(session.username)}」问`, panelX + 40, panelY + 62);

  ctx.fillStyle = '#f6ebd4';
  ctx.font = `600 38px ${SERIF}`;
  const lines = wrapLines(ctx, session.question, panelW - 80).slice(0, 3);
  lines.forEach((line, i) => {
    ctx.fillText(line, panelX + 40, panelY + 118 + i * 52);
  });
  const afterQ = panelY + 118 + (lines.length - 1) * 52;

  const divY = afterQ + 42;
  ctx.strokeStyle = 'rgba(230, 195, 122, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(panelX + 40, divY);
  ctx.lineTo(panelX + panelW - 40, divY);
  ctx.stroke();

  ctx.fillStyle = 'rgba(244, 231, 205, 0.6)';
  ctx.font = `400 22px ${SERIF}`;
  ctx.fillText('掷杯经过', panelX + 40, divY + 42);
  ctx.textAlign = 'right';
  ctx.fillText(`共掷 ${session.throws.length} 杯`, panelX + panelW - 40, divY + 42);
  ctx.textAlign = 'left';

  const throws = session.throws;
  const n = throws.length;
  const r = n > 7 ? 19 : n > 5 ? 22 : 25;
  const gap = n > 7 ? 12 : 16;
  const total = n * r * 2 + Math.max(0, n - 1) * gap;
  const startX = panelX + panelW / 2 - total / 2 + r;
  const cy = Math.min(divY + 98, panelY + panelH - r - 26);

  throws.forEach((t, i) => {
    const cx = startX + i * (r * 2 + gap);
    const colors = BADGE_COLORS[t.outcome];
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = colors.bg;
    ctx.fill();
    ctx.fillStyle = colors.fg;
    ctx.font = `700 ${Math.round(r * 1.08)}px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(terms[t.outcome].slice(0, 1), cx, cy + 2);
  });

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawVerdict(
  ctx: CanvasRenderingContext2D,
  verdictKey: Verdict,
  verdict: VerdictCopy,
  session: Session,
): void {
  const vc = VERDICT_COLORS[verdictKey];
  const stampCy = 796;

  ctx.save();
  ctx.translate(W / 2, stampCy);
  ctx.rotate((-6 * Math.PI) / 180);
  ctx.beginPath();
  ctx.arc(0, 0, 84, 0, Math.PI * 2);
  ctx.fillStyle = vc.bg;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(30, 10, 6, 0.5)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 71, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(30, 10, 6, 0.4)';
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  const stampText = verdict.stamp;
  ctx.fillStyle = vc.fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${stampText.length > 1 ? 46 : 58}px ${SERIF}`;
  ctx.fillText(stampText, 0, 2);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f2d595';
  ctx.font = `700 38px ${SERIF}`;
  ctx.fillText(verdict.title, W / 2, 944);
  ctx.fillStyle = 'rgba(244, 231, 205, 0.78)';
  ctx.font = `400 23px ${SERIF}`;
  ctx.fillText(verdict.line, W / 2, 986);

  ctx.fillStyle = 'rgba(244, 231, 205, 0.55)';
  ctx.font = `400 20px ${SERIF}`;
  const dateTs = session.endedAt ?? session.startedAt;
  ctx.textAlign = 'left';
  ctx.fillText(formatDate(dateTs), 70, 1046);
  ctx.textAlign = 'right';
  ctx.fillText('心诚则灵 · 一事一问', W - 70, 1046);
}

export interface ShareCardInput {
  session: Session;
  terms: Terms;
  verdict: VerdictCopy;
  verdictKey: Verdict;
}

function drawCard(ctx: CanvasRenderingContext2D, input: ShareCardInput): void {
  drawFrame(ctx);
  drawHeader(ctx, input.terms);
  drawBody(ctx, input.session, input.terms);
  drawVerdict(ctx, input.verdictKey, input.verdict, input.session);
}

export async function downloadShareCard(input: ShareCardInput): Promise<void> {
  const canvas = document.createElement('canvas');
  const scale = 2;
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.scale(scale, scale);
  drawCard(ctx, input);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
  if (!blob) throw new Error('failed to encode image');

  const url = URL.createObjectURL(blob);
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const link = document.createElement('a');
  link.href = url;
  link.download = `丢圣杯-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
