import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, h, reactive } from 'vue';
import { startUserActivityTracking } from '@/telemetry/user-activity';
import { useUserActivity } from '@/extensions/use-user-activity';

const START = Date.parse('2026-11-20T08:00:00Z');
const endpoint = 'https://erp.example/api/activity/heartbeat';
const fetchMock = vi.fn<typeof fetch>();
const session = reactive({
  getAuth: { id: 7, token: 'first' } as { id: number; token: string } | null,
  _sessionRevision: 1
});

vi.mock('@/stores/auth', () => ({
  useAuthStore: (): typeof session => session
}));
vi.mock('@/utils/path', () => ({ default: 'https://erp.example/' }));

let stop: (() => void) | undefined;
let listeners: ReturnType<typeof vi.spyOn<typeof window, 'addEventListener'>>;

/** Вызывает браузерный обработчик, не превращая синтетические DOM-события в реальные. */
async function act(type = 'pointerdown', trusted = true): Promise<void> {
  const listener = listeners.mock.calls.find(call => call[0] === type)?.[1];

  if (typeof listener !== 'function') throw new Error(`No listener: ${type}`);

  listener.call(window, { isTrusted: trusted } as Event);
  await vi.advanceTimersByTimeAsync(0);
}

/** Возвращает время действия, переданное конкретным запросом. */
function sentAt(index: number): number {
  return JSON.parse(String(fetchMock.mock.calls[index][1]?.body))
    .lastActivityAt;
}

beforeEach((): void => {
  vi.useFakeTimers();
  vi.setSystemTime(START);
  vi.stubEnv('VITE_OTEL_LOGS_ENABLED', 'true');
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
  listeners = vi.spyOn(window, 'addEventListener');
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  session.getAuth = { id: 7, token: 'first' };
  session._sessionRevision = 1;
});

afterEach((): void => {
  stop?.();
  stop = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('user activity transport', (): void => {
  it('does not count opening a page, focus or background polling as activity', async (): Promise<void> => {
    stop = startUserActivityTracking(endpoint);
    window.dispatchEvent(new Event('focus'));
    window.dispatchEvent(new Event('scroll'));
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['pointerdown', 'keydown', 'wheel', 'touchmove'])(
    'reports a real %s with cookies and no client-supplied user ID',
    async (type): Promise<void> => {
      stop = startUserActivityTracking(endpoint);
      await act(type);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lastActivityAt: START }),
        signal: expect.any(AbortSignal)
      });
    }
  );

  it('ignores synthetic events and actions in a hidden tab', async (): Promise<void> => {
    stop = startUserActivityTracking(endpoint);
    await act('pointerdown', false);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await act();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('coalesces actions to 30 seconds while retaining the last action time', async (): Promise<void> => {
    stop = startUserActivityTracking(endpoint);
    await act();
    await vi.advanceTimersByTimeAsync(10_000);
    await act('keydown');
    await vi.advanceTimersByTimeAsync(10_000);
    await act('wheel');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sentAt(1)).toBe(START + 20_000);
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await act();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it.each(['90', new Date(START + 90_000).toUTCString()])(
    'honors Retry-After %s and sends only the latest action',
    async (retryAfter): Promise<void> => {
      fetchMock.mockResolvedValueOnce(
        new Response(null, {
          status: 429,
          headers: { 'Retry-After': retryAfter }
        })
      );
      stop = startUserActivityTracking(endpoint);
      await act();
      await vi.advanceTimersByTimeAsync(10_000);
      await act();
      await vi.advanceTimersByTimeAsync(79_999);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(sentAt(1)).toBe(START + 10_000);
    }
  );

  it('does not replay an action at the five minute boundary', async (): Promise<void> => {
    fetchMock.mockResolvedValueOnce(
      new Response(null, { status: 429, headers: { 'Retry-After': '300' } })
    );
    stop = startUserActivityTracking(endpoint);
    await act();
    await vi.advanceTimersByTimeAsync(300_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sentAt(1)).toBe(START + 300_000);
  });

  it.each([503, 'network'])(
    'retries %s without replacing the time of the action',
    async (failure): Promise<void> => {
      if (typeof failure === 'number') {
        fetchMock.mockResolvedValueOnce(
          new Response(null, { status: failure })
        );
      } else {
        fetchMock.mockRejectedValueOnce(new TypeError('offline'));
      }

      stop = startUserActivityTracking(endpoint);
      await act();
      await vi.advanceTimersByTimeAsync(30_000);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(sentAt(1)).toBe(START);
    }
  );

  it('stops on 401 without changing authorization', async (): Promise<void> => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    stop = startUserActivityTracking(endpoint);
    await act();
    await vi.advanceTimersByTimeAsync(60_000);
    await act();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(session.getAuth?.id).toBe(7);
  });

  it('aborts a stuck request after five seconds and releases handlers on stop', async (): Promise<void> => {
    fetchMock.mockImplementationOnce(
      (_input, init): Promise<Response> =>
        new Promise((_resolve, reject): void => {
          init?.signal?.addEventListener('abort', (): void => {
            reject(new DOMException('aborted', 'AbortError'));
          });
        })
    );
    const remove = vi.spyOn(window, 'removeEventListener');
    stop = startUserActivityTracking(endpoint);
    await act();
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    stop();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(4);
  });
});

describe('activity session lifecycle', (): void => {
  /** Монтирует composable с настоящими Vue watch и lifecycle hooks. */
  function mountTracker(): void {
    const container = document.createElement('div');
    const app = createApp({
      setup(): () => ReturnType<typeof h> {
        useUserActivity();

        return (): ReturnType<typeof h> => h('div');
      }
    });
    app.mount(container);
    stop = (): void => app.unmount();
  }

  it('keeps throttling during token rotation and clears pending actions on account switch', async (): Promise<void> => {
    mountTracker();
    await act();
    await vi.advanceTimersByTimeAsync(10_000);
    await act();
    session.getAuth = { id: 7, token: 'rotated' };
    expect(
      listeners.mock.calls.filter(call => call[0] === 'pointerdown')
    ).toHaveLength(1);
    session._sessionRevision++;
    session.getAuth = { id: 8, token: 'next' };
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    session.getAuth = null;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('aborts in-flight activity on logout and starts fresh after login', async (): Promise<void> => {
    fetchMock.mockReturnValueOnce(new Promise<Response>((): void => {}));
    mountTracker();
    await act();
    session.getAuth = null;
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    session._sessionRevision++;
    session.getAuth = { id: 8, token: 'next' };
    // Последний зарегистрированный обработчик относится к новому аккаунту.
    const listener = listeners.mock.calls
      .filter(call => call[0] === 'keydown')
      .at(-1)?.[1];
    if (typeof listener !== 'function') throw new Error('No new listener');
    listener.call(window, { isTrusted: true } as Event);
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('respects disabling client telemetry', (): void => {
    vi.stubEnv('VITE_OTEL_LOGS_ENABLED', 'false');
    mountTracker();
    expect(
      listeners.mock.calls.filter(call => call[0] === 'pointerdown')
    ).toHaveLength(0);
  });
});
