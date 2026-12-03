import { describe, expect, it, vi } from 'vitest';
import { createTableImageThumbnailLoader } from '@/extensions/file/table-image-thumbnails';

vi.mock('@/api/documents', () => ({ fetchDocumentThumbnailPaths: vi.fn() }));

describe('table image thumbnail batches', () => {
  it('deduplicates concurrent paths and caches the result', async (): Promise<void> => {
    const fetchPaths = vi.fn().mockResolvedValue({ 'one.png': 'one.webp' });
    const load = createTableImageThumbnailLoader(fetchPaths);
    const first = load('one.png', 'session-1');
    const repeated = load('one.png', 'session-1');
    const missing = load('two.png', 'session-1');

    expect(first).toBe(repeated);
    expect(await Promise.all([first, repeated, missing])).toEqual([
      'one.webp',
      'one.webp',
      null
    ]);
    expect(fetchPaths).toHaveBeenCalledTimes(1);
    expect(fetchPaths).toHaveBeenCalledWith(['one.png', 'two.png']);
    expect(await load('one.png', 'session-1')).toBe('one.webp');
    expect(await load('two.png', 'session-1')).toBeNull();
    expect(fetchPaths).toHaveBeenCalledTimes(1);
  });

  it('splits large tables into sequential batches of at most 100 paths', async (): Promise<void> => {
    const fetchPaths = vi.fn().mockResolvedValue({});
    const load = createTableImageThumbnailLoader(fetchPaths);

    await Promise.all(
      Array.from({ length: 205 }, (_, index) => load(`${index}.png`, 'session'))
    );

    expect(fetchPaths.mock.calls.map(([paths]) => paths.length)).toEqual([
      100, 100, 5
    ]);
  });

  it('rechecks missing thumbnails after 30 seconds', async (): Promise<void> => {
    let now = 1000;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    const fetchPaths = vi
      .fn()
      .mockResolvedValueOnce({})
      .mockResolvedValue({ 'one.png': 'one.webp' });
    const load = createTableImageThumbnailLoader(fetchPaths);

    try {
      expect(await load('one.png', 'session')).toBeNull();
      now += 29999;
      expect(await load('one.png', 'session')).toBeNull();
      expect(fetchPaths).toHaveBeenCalledTimes(1);
      now += 1;
      expect(await load('one.png', 'session')).toBe('one.webp');
      expect(fetchPaths).toHaveBeenCalledTimes(2);
    } finally {
      clock.mockRestore();
    }
  });

  it('falls back on request errors and allows a later retry', async (): Promise<void> => {
    let now = 1000;
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    const fetchPaths = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ 'one.png': 'one.webp' });
    const load = createTableImageThumbnailLoader(fetchPaths);

    try {
      expect(await load('one.png', 'session')).toBeNull();
      expect(await load('one.png', 'session')).toBeNull();
      expect(fetchPaths).toHaveBeenCalledTimes(1);
      now += 5000;
      expect(await load('one.png', 'session')).toBe('one.webp');
    } finally {
      clock.mockRestore();
    }
  });

  it('discards queued requests when the account changes', async (): Promise<void> => {
    const fetchPaths = vi.fn().mockResolvedValue({ 'one.png': 'new.webp' });
    const load = createTableImageThumbnailLoader(fetchPaths);
    const previous = load('one.png', 'old-session');
    const current = load('one.png', 'new-session');

    expect(await previous).toBeNull();
    expect(await current).toBe('new.webp');
    expect(fetchPaths).toHaveBeenCalledTimes(1);
  });

  it('does not cache an in-flight response from the previous session', async (): Promise<void> => {
    let complete: (paths: Record<string, string>) => void;
    const oldResponse = new Promise<Record<string, string>>(resolve => {
      complete = resolve;
    });
    const fetchPaths = vi
      .fn()
      .mockReturnValueOnce(oldResponse)
      .mockResolvedValue({ 'one.png': 'new.webp' });
    const load = createTableImageThumbnailLoader(fetchPaths);
    const previous = load('one.png', 'old-session');
    await Promise.resolve();
    const current = load('one.png', 'new-session');
    complete({ 'one.png': 'old.webp' });

    expect(await previous).toBeNull();
    expect(await current).toBe('new.webp');
    expect(await load('one.png', 'new-session')).toBe('new.webp');
    expect(fetchPaths).toHaveBeenCalledTimes(2);
  });
});
