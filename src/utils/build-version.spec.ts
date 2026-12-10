import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Router } from 'vue-router';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe('проверка версии приложения', () => {
  it('сообщает об обновлении после перехода, не мешая ему', async () => {
    vi.stubEnv('PROD', true);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ version: 'current-build' })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ version: 'new-build' })
      });
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(window, 'setInterval').mockReturnValue(1);
    let afterNavigation: (() => void) | undefined;
    const router = {
      afterEach: (callback: () => void) => {
        afterNavigation = callback;
      }
    } as Router;
    const { installBuildVersionCheck, isNewBuildAvailable } = await import(
      './build-version'
    );

    installBuildVersionCheck(router);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    await vi.waitFor(() => expect(isNewBuildAvailable.value).toBe(false));
    await new Promise(resolve => setTimeout(resolve, 0));
    afterNavigation?.();

    await vi.waitFor(() => expect(isNewBuildAvailable.value).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][1]).toEqual({ cache: 'no-store' });
  });

  it('не сообщает об обновлении при ошибке сети или некорректном ответе', async () => {
    vi.stubEnv('PROD', true);
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce({ ok: true, json: async () => ({ version: '' }) });
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(window, 'setInterval').mockReturnValue(1);
    let afterNavigation: (() => void) | undefined;
    const router = {
      afterEach: (callback: () => void) => {
        afterNavigation = callback;
      }
    } as Router;
    const { installBuildVersionCheck, isNewBuildAvailable } = await import(
      './build-version'
    );

    installBuildVersionCheck(router);
    await new Promise(resolve => setTimeout(resolve, 0));
    afterNavigation?.();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(isNewBuildAvailable.value).toBe(false);
  });
});
