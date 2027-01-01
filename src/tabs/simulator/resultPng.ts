// Draws the results as images for "Download PNG". Drawn from the numbers, not copied
// from the page, so they look the same on every device.
import type { ShareBarItem } from '../../components/shareBarItem.ts';
import { simulatorContent } from '../../content/simulator.ts';
import { NOT_IN_SURVEY, type ResultSetup } from './resultSetup.ts';
import type { ResultView } from './results.ts';
import type { ScenarioComparison } from './scenarioComparison.ts';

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

const INNER = WIDTH - 2 * MARGIN;
const LEFT = MARGIN + PAD;
const BOX_INNER = INNER - 2 * PAD;

/** One bar with its percentages: title, result bar, Fleet Profile, Scenario Settings,
 *  notes. The two settings boxes are grey, as on the page. */
export function downloadResultPng(
  view: ResultView,
  setup: ResultSetup,
  n: number,
  fileName: string,
): void {
  savePng(fileName, (pen) => {
    let y = MARGIN;
    pen.write(view.title, MARGIN, y, INNER, TITLE);
    y = pen.bar(view.items, y + 52, BIG) + 24;
    y = pen.profileBox(setup.profile, y) + 16;
    y = pen.box(y, (top) => drawSettings(pen, setup, top)) + 20;
    return pen.notes(n, y);
  });
}

/** The three preset scenarios: one group of bars per choice, then Fleet Profile and notes. */
export function downloadComparisonPng(
  comparison: ScenarioComparison,
  profile: ResultSetup['profile'],
  n: number,
  fileName: string,
): void {
  savePng(fileName, (pen) => {
    let y = MARGIN;
    pen.write(simulatorContent.comparison.title, MARGIN, y, INNER, TITLE);
    y += 56;
    for (const choice of comparison.choices) {
      pen.write(choice.title, MARGIN, y, INNER, HEADING);
      y += 36;
      for (const row of choice.rows) {
        pen.write(row.label, MARGIN, y, INNER, BODY);
        y = pen.bar(row.items, y + 28, HEADING) + 18;
      }
      y += 10;
    }
    y = pen.profileBox(profile, y) + 20;
    return pen.notes(n, y);
  });
}

/** Runs `draw`, which returns the height it needs, and downloads the result. */
function savePng(fileName: string, draw: (pen: Pen) => number): void {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // Drawn twice: the first time only to learn how tall the image gets.
  const pen = createPen(ctx);
  const height = draw(pen);
  canvas.width = WIDTH * SCALE;
  canvas.height = height * SCALE;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = 'top'; // setting the size resets the canvas
  pen.fill(0, 0, WIDTH, height, '--color-bg');
  draw(pen);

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

type Pen = ReturnType<typeof createPen>;

/** The drawing steps both images share. Steps that take up height return where they end. */
function createPen(ctx: CanvasRenderingContext2D) {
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
    fill(MARGIN, y, INNER, bottom - y, '--color-input-area');
    content(y + PAD);
    return bottom;
  };
  /** A result bar with names under it. Big percentages get a line of their own. */
  const bar = (items: readonly ShareBarItem[], y: number, percent: Style) => {
    const big = percent === BIG;
    const height = big ? 50 : 28;
    let x = MARGIN;
    items.forEach((item, i) => {
      const width = item.share * INNER;
      const labelX = MARGIN + (i * INNER) / items.length;
      const labelY = y + height + (big ? 17 : 8);
      ctx.strokeStyle = color('--color-control-border');
      fill(x, y, Math.max(width - 2, 1), height, item.color);
      ctx.strokeRect(x + 0.5, y + 0.5, Math.max(width - 3, 1), height - 1);
      fill(labelX, labelY + 2, 15, 15, item.color);
      ctx.strokeRect(labelX + 0.5, labelY + 2.5, 14, 14);
      write(item.label, labelX + 23, labelY, INNER, BODY);
      const percentX = big ? 0 : ctx.measureText(`${item.label} `).width;
      write(item.percent, labelX + 23 + percentX, labelY + (big ? 23 : -2), INNER, percent);
      x += width;
    });
    return y + height + (big ? 72 : 34);
  };
  const profileBox = (profile: ResultSetup['profile'], y: number) =>
    box(y, (top) => {
      write(text.profile.heading, LEFT, top, BOX_INNER, HEADING);
      let lineY = top + 34;
      profile.forEach(({ label, value }) => {
        write(label, LEFT, lineY, BOX_INNER, MUTED);
        write(value, LEFT + 470, lineY, BOX_INNER, STRONG);
        lineY += LINE + 2;
      });
      return lineY;
    });
  /** The last lines; returns the height of the whole image. */
  const notes = (n: number, y: number) => {
    const lines = [text.results.caption, `${text.image.source} ${text.image.sample(n)}`];
    let noteY = y;
    for (const line of lines) noteY += write(line, MARGIN, noteY, INNER, MUTED) * LINE + 8;
    return noteY - 8 + MARGIN;
  };
  return { write, fill, box, bar, profileBox, notes };
}

/** Attribute table for the trucks in the bar. */
function drawSettings(pen: Pen, setup: ResultSetup, top: number): number {
  const text = simulatorContent;
  pen.write(`${text.scenarios.heading}: ${setup.scenario}`, LEFT, top, BOX_INNER, HEADING);
  const { columns, rows } = setup.table;
  const first = BOX_INNER * 0.36;
  const rest = (BOX_INNER - first) / (columns.length - 1);
  let rowY = top + 38;
  [columns, ...rows].forEach((cells, r) => {
    const lines = cells.map((words, c) =>
      pen.write(
        words,
        c === 0 ? LEFT : LEFT + first + (c - 1) * rest,
        rowY,
        (c === 0 ? first : rest) - 16,
        r === 0 || c > 0 ? STRONG : BODY,
      ),
    );
    rowY += Math.max(...lines) * LINE + 6;
    pen.fill(LEFT, rowY, BOX_INNER, 1, '--color-border');
    rowY += 9;
  });
  if (!setup.hasMark) return rowY - 9;
  pen.write(text.image.notInSurvey(NOT_IN_SURVEY), LEFT, rowY + 2, BOX_INNER, MUTED);
  return rowY + LINE;
}
