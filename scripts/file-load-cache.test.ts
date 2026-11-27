import { describe, expect, it } from 'bun:test';
import createFileLoadCache from '../src/extensions/file/file-load-cache';

describe('createFileLoadCache', () => {
  it('keeps zero byte metadata as a successful result', async () => {
    const cache = createFileLoadCache<number>();
    let calls = 0;
    const loader = async (): Promise<number> => {
      calls += 1;

      return 0;
    };

    await expect(cache.load('empty.png', loader)).resolves.toBe(0);
    expect(cache.get('empty.png')).toBe(0);
    await expect(cache.load('empty.png', loader)).resolves.toBe(0);
    expect(calls).toBe(1);
  });

  it('deduplicates concurrent loads and caches a successful result', async () => {
    const cache = createFileLoadCache();
    let calls = 0;
    let finishLoad: ((url: string) => void) | undefined;
    const loader = (): Promise<string | null> => {
      calls += 1;

      return new Promise(resolve => {
        finishLoad = resolve;
      });
    };

    const firstLoad = cache.load('img:/avatar.png', loader);
    const secondLoad = cache.load('img:/avatar.png', loader);

    expect(firstLoad).toBe(secondLoad);
    expect(calls).toBe(1);

    finishLoad?.('/avatar.png');

    await expect(firstLoad).resolves.toBe('/avatar.png');
    expect(cache.get('img:/avatar.png')).toBe('/avatar.png');
    await expect(cache.load('img:/avatar.png', loader)).resolves.toBe(
      '/avatar.png'
    );
    expect(calls).toBe(1);
  });

  it('loads different URLs independently', async () => {
    const cache = createFileLoadCache();
    let calls = 0;
    const loader = async (url: string): Promise<string> => {
      calls += 1;

      return url;
    };

    await Promise.all([
      cache.load('img:/first.png', () => loader('/first.png')),
      cache.load('img:/second.png', () => loader('/second.png'))
    ]);

    expect(calls).toBe(2);
  });

  it('does not keep a negative result in the successful cache', async () => {
    const cache = createFileLoadCache();
    let calls = 0;
    const loader = async (): Promise<null> => {
      calls += 1;

      return null;
    };

    await cache.load('img:/missing.png', loader);
    await cache.load('img:/missing.png', loader);

    expect(cache.get('img:/missing.png')).toBeNull();
    expect(calls).toBe(2);
  });

  it('removes a rejected request from the in-flight cache', async () => {
    const cache = createFileLoadCache();
    let calls = 0;
    const loader = async (): Promise<string> => {
      calls += 1;

      throw new Error('Network error');
    };

    await expect(cache.load('img:/avatar.png', loader)).rejects.toThrow(
      'Network error'
    );
    await expect(cache.load('img:/avatar.png', loader)).rejects.toThrow(
      'Network error'
    );

    expect(calls).toBe(2);
  });

  it('evicts the least recently used successful result', async () => {
    const cache = createFileLoadCache(2);

    await cache.load('img:/first.png', async () => '/first.png');
    await cache.load('img:/second.png', async () => '/second.png');
    cache.get('img:/first.png');
    await cache.load('img:/third.png', async () => '/third.png');

    expect(cache.get('img:/first.png')).toBe('/first.png');
    expect(cache.get('img:/second.png')).toBeNull();
    expect(cache.get('img:/third.png')).toBe('/third.png');
  });

  it('evicts by byte size while retaining recently used images', async (): Promise<void> => {
    const cache = createFileLoadCache<Blob>(10, {
      maxBytes: 6,
      getSize: blob => blob.size
    });
    const first = new Blob(['123']);
    const second = new Blob(['12']);
    const third = new Blob(['12']);
    await cache.load('first', async (): Promise<Blob> => first);
    await cache.load('second', async (): Promise<Blob> => second);
    cache.get('first');
    await cache.load('third', async (): Promise<Blob> => third);

    expect(cache.get('first')).toBe(first);
    expect(cache.get('second')).toBeNull();
    expect(cache.get('third')).toBe(third);
  });

  it('returns oversized images without storing them or evicting small images', async (): Promise<void> => {
    const cache = createFileLoadCache<Blob>(10, {
      maxBytes: 3,
      getSize: blob => blob.size
    });
    const small = new Blob(['12']);
    const large = new Blob(['1234']);
    await cache.load('small', async (): Promise<Blob> => small);

    expect(await cache.load('large', async (): Promise<Blob> => large)).toBe(
      large
    );
    expect(cache.get('large')).toBeNull();
    expect(cache.get('small')).toBe(small);
  });
});
