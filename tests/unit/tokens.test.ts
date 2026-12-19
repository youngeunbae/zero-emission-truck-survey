import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Checks tokens.css against the color table in SPEC §8 (light and dark values).
const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

function block(selector: string): string {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`Selector not found: ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  return css.slice(open + 1, close);
}

function value(cssBlock: string, name: string): string | undefined {
  const match = cssBlock.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  return match?.[1]?.toLowerCase();
}

const spec: Record<string, [light: string, dark: string]> = {
  '--color-truck-bet': ['#257de0', '#338ced'],
  '--color-truck-hfcet': ['#00b894', '#00a888'],
  '--color-truck-cngt': ['#f2a600', '#d28e05'],
  '--color-truck-dt': ['#5c5c5c', '#d6d6d6'],
  '--color-fleet-small': ['#4f7d2a', '#7cad45'],
  '--color-fleet-large': ['#e24d8b', '#e8609c'],
};

describe('design tokens match SPEC §8', () => {
  const light = block(':root {');
  const darkSystem = block(":root:not([data-theme='light'])");
  const darkChosen = block(":root[data-theme='dark']");

  for (const [name, [lightHex, darkHex]] of Object.entries(spec)) {
    it(`${name} is ${lightHex} light / ${darkHex} dark`, () => {
      expect(value(light, name)).toBe(lightHex);
      expect(value(darkSystem, name)).toBe(darkHex);
      expect(value(darkChosen, name)).toBe(darkHex);
    });
  }

  it('dark values are identical for system dark and chosen dark', () => {
    expect(darkSystem.replace(/\s+/g, ' ').trim()).toBe(darkChosen.replace(/\s+/g, ' ').trim());
  });
});
