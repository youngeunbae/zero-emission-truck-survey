import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { clearDataCache, dataUrl, loadData } from '../../src/data/loaders.ts';

afterEach(() => {
  clearDataCache();
  vi.unstubAllGlobals();
});

describe('dataUrl', () => {
  it('serves files from data/ under the site base path', () => {
    expect(dataUrl('policy', '/zero-emission-truck-survey/')).toBe(
      '/zero-emission-truck-survey/data/policy.json',
    );
    expect(dataUrl('policy', '/pr-preview/pr-3')).toBe('/pr-preview/pr-3/data/policy.json');
  });
});

describe('loadData', () => {
  const body = readFileSync('public/data/sample_sizes.json', 'utf8');

  it('fetches a file once, checks it, and shares it', async () => {
    const fetchMock = vi.fn(async () => new Response(body));
    vi.stubGlobal('fetch', fetchMock);
    const [a, b] = await Promise.all([loadData('sample_sizes'), loadData('sample_sizes')]);
    expect(a.sections[0]?.n).toBe(71);
    expect(b).toBe(a);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports a failed download and lets a later call retry', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 404 })),
    );
    await expect(loadData('sample_sizes')).rejects.toThrow(/HTTP 404/);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(body)),
    );
    await expect(loadData('sample_sizes')).resolves.toBeTruthy();
  });

  it('rejects a file with the wrong shape', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{"sections": []}')),
    );
    await expect(loadData('sample_sizes')).rejects.toThrow(/missing/);
  });
});
