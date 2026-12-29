// Draws one result bar as an image for "Download PNG". Drawn from the numbers, not
// copied from the page, so it looks the same on every device.
import { simulatorContent } from '../../content/simulator.ts';
import type { ResultView } from './results.ts';

const WIDTH = 1000;
const MARGIN = 40;
const SCALE = 2;

/** Breaks text into lines that fit. `measure` gives a line's width in pixels. */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word;
    if (line && measure(longer) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return line ? [...lines, line] : lines;
}

export function downloadResultPng(
  view: ResultView,
  n: number,
  setup: string,
  fileName: string,
): void {
  const style = getComputedStyle(document.documentElement);
  // Turns "var(--color-truck-bet)" or "--color-text" into the current theme's color.
  const color = (name: string) => style.getPropertyValue(name.replace(/^var\(|\)$/g, '')).trim();
  const font = (size: number, weight = 400) =>
    `${weight} ${size}px ${style.getPropertyValue('--font-sans') || 'sans-serif'}`;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const inner = WIDTH - 2 * MARGIN;

  ctx.font = font(18);
  const measure = (s: string) => ctx.measureText(s).width;
  const setupLines = wrapText(setup, inner, measure);
  const noteLines = wrapText(
    `${simulatorContent.results.caption} ${simulatorContent.source} ${simulatorContent.sampleBadge(n)}`,
    inner,
    measure,
  );
  const barTop = MARGIN + 44 + setupLines.length * 26 + 12;
  const height = barTop + 70 + 90 + noteLines.length * 26 + MARGIN;

  canvas.width = WIDTH * SCALE;
  canvas.height = height * SCALE;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = 'top';
  ctx.fillStyle = color('--color-bg');
  ctx.fillRect(0, 0, WIDTH, height);

  const write = (
    text: string,
    x: number,
    y: number,
    size: number,
    weight: number,
    name: string,
  ) => {
    ctx.font = font(size, weight);
    ctx.fillStyle = color(name);
    ctx.fillText(text, x, y);
  };
  write(view.title, MARGIN, MARGIN, 28, 700, '--color-text');
  setupLines.forEach((l, i) =>
    write(l, MARGIN, MARGIN + 44 + i * 26, 18, 400, '--color-text-muted'),
  );

  let x = MARGIN;
  view.items.forEach((item, i) => {
    const width = item.share * inner;
    ctx.fillStyle = color(item.color);
    ctx.fillRect(x, barTop, Math.max(width - 2, 1), 50);
    ctx.strokeStyle = color('--color-control-border');
    ctx.strokeRect(x + 0.5, barTop + 0.5, Math.max(width - 3, 1), 49);
    x += width;

    const labelX = MARGIN + (i * inner) / view.items.length;
    ctx.fillRect(labelX, barTop + 72, 14, 14);
    write(item.label, labelX + 22, barTop + 68, 18, 400, '--color-text');
    write(item.percent, labelX + 22, barTop + 92, 30, 700, '--color-text');
  });
  noteLines.forEach((l, i) =>
    write(l, MARGIN, barTop + 146 + i * 26, 18, 400, '--color-text-muted'),
  );

  canvas.toBlob((blob) => {
    if (!blob) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    // Give the browser time to start the download before the address is freed.
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }, 'image/png');
}
