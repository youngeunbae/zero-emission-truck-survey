// Draws one result bar as an image for "Download PNG". Drawn from the numbers, not
// copied from the page, so it looks the same on every device.
import { simulatorContent } from '../../content/simulator.ts';
import { NOT_IN_SURVEY, type ResultSetup } from './resultSetup.ts';
import type { ResultView } from './results.ts';

const WIDTH = 1100;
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

const LINE = 24;
const PAD = 20;

interface Style {
  size: number;
  weight: number;
  color: string;
}
const TITLE: Style = { size: 30, weight: 700, color: '--color-text' };
const HEADING: Style = { size: 20, weight: 700, color: '--color-text' };
const BODY: Style = { size: 17, weight: 400, color: '--color-text' };
const STRONG: Style = { ...BODY, weight: 700 };
const MUTED: Style = { ...BODY, color: '--color-text-muted' };
const BIG: Style = { size: 30, weight: 700, color: '--color-text' };

/** Top to bottom: title, result bar, Fleet Profile, Scenario Settings, notes. The two
 *  settings boxes are grey, as on the page. */
export function downloadResultPng(
  view: ResultView,
  setup: ResultSetup,
  n: number,
  fileName: string,
): void {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // Drawn twice: the first time only to learn how tall the image gets.
  const height = draw(ctx, view, setup, n, 0);
  canvas.width = WIDTH * SCALE;
  canvas.height = height * SCALE;
  ctx.scale(SCALE, SCALE);
  draw(ctx, view, setup, n, height);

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

/** Draws everything and returns the height it needs. */
function draw(
  ctx: CanvasRenderingContext2D,
  view: ResultView,
  setup: ResultSetup,
  n: number,
  height: number,
): number {
  const text = simulatorContent;
  const css = getComputedStyle(document.documentElement);
  // Turns "var(--color-truck-bet)" or "--color-text" into the current theme's color.
  const color = (name: string) => css.getPropertyValue(name.replace(/^var\(|\)$/g, '')).trim();
  const setFont = ({ size, weight }: Style) => {
    ctx.font = `${weight} ${size}px ${css.getPropertyValue('--font-sans') || 'sans-serif'}`;
  };
  /** Writes text that wraps at `width` and returns how many lines it took. */
  const write = (words: string, x: number, y: number, width: number, style: Style) => {
    setFont(style);
    ctx.fillStyle = color(style.color);
    const lines = wrapText(words, width, (s) => ctx.measureText(s).width);
    lines.forEach((line, i) => ctx.fillText(line, x, y + i * LINE));
    return lines.length;
  };
  const fill = (x: number, y: number, w: number, h: number, name: string) => {
    ctx.fillStyle = color(name);
    ctx.fillRect(x, y, w, h);
  };
  /** A grey box. Its content is drawn first time to measure, second time to show. */
  const box = (y: number, content: (top: number) => number) => {
    const bottom = content(y + PAD) + PAD;
    fill(MARGIN, y, inner, bottom - y, '--color-input-area');
    content(y + PAD);
    return bottom;
  };
  const inner = WIDTH - 2 * MARGIN;
  const left = MARGIN + PAD;
  const boxInner = inner - 2 * PAD;

  ctx.textBaseline = 'top';
  fill(0, 0, WIDTH, height, '--color-bg');

  let y = MARGIN;
  write(view.title, MARGIN, y, inner, TITLE);
  y += 52;

  // The result bar and its percentages.
  let x = MARGIN;
  view.items.forEach((item, i) => {
    const width = item.share * inner;
    const labelX = MARGIN + (i * inner) / view.items.length;
    ctx.strokeStyle = color('--color-control-border');
    fill(x, y, Math.max(width - 2, 1), 50, item.color);
    ctx.strokeRect(x + 0.5, y + 0.5, Math.max(width - 3, 1), 49);
    fill(labelX, y + 69, 15, 15, item.color);
    ctx.strokeRect(labelX + 0.5, y + 69.5, 14, 14);
    write(item.label, labelX + 23, y + 67, inner, BODY);
    write(item.percent, labelX + 23, y + 90, inner, BIG);
    x += width;
  });
  y += 146;

  y = box(y, (top) => {
    write(text.profile.heading, left, top, boxInner, HEADING);
    let lineY = top + 34;
    setup.profile.forEach(({ label, value }) => {
      write(label, left, lineY, boxInner, MUTED);
      write(value, left + 470, lineY, boxInner, STRONG);
      lineY += LINE + 2;
    });
    return lineY;
  });
  y += 16;

  y = box(y, (top) => {
    write(`${text.scenarios.heading}: ${setup.scenario}`, left, top, boxInner, HEADING);
    const { columns, rows } = setup.table;
    const first = boxInner * 0.36;
    const rest = (boxInner - first) / (columns.length - 1);
    let rowY = top + 38;
    [columns, ...rows].forEach((cells, r) => {
      const lines = cells.map((words, c) =>
        write(
          words,
          c === 0 ? left : left + first + (c - 1) * rest,
          rowY,
          (c === 0 ? first : rest) - 16,
          r === 0 || c > 0 ? STRONG : BODY,
        ),
      );
      rowY += Math.max(...lines) * LINE + 6;
      fill(left, rowY, boxInner, 1, '--color-border');
      rowY += 9;
    });
    if (!setup.hasMark) return rowY - 9;
    write(text.image.notInSurvey(NOT_IN_SURVEY), left, rowY + 2, boxInner, MUTED);
    return rowY + LINE;
  });
  y += 20;

  const notes = [text.results.caption, `${text.image.source} ${text.image.sample(n)}`];
  for (const note of notes) y += write(note, MARGIN, y, inner, MUTED) * LINE + 8;
  return y - 8 + MARGIN;
}
