import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn
} from 'bun:test';

mock.module('../src/utils/path', () => ({ default: 'http://erp.test/' }));
mock.module('../src/utils/index.ts', () => ({
  showMessage: mock((): void => {})
}));
const handleUnauthorized = mock((): void => {});
mock.module('../src/stores/auth.ts', () => ({
  useAuthStore: () => ({ handleUnauthorized })
}));

const dispatchEvent = mock((): boolean => true);
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { location: new URL('http://client.test/warehouse') }
});
Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: { dispatchEvent }
});
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { removeItem: mock((): void => {}) }
});

const { default: Req } = await import('../src/utils/req');
const timers: Array<() => void> = [];
const timerSpy = spyOn(globalThis, 'setTimeout').mockImplementation(handler => {
  if (typeof handler === 'function') timers.push(() => handler());
  return 0 as ReturnType<typeof setTimeout>;
});
const originalFetch = globalThis.fetch;

/** Выполняет сохранённый cleanup после прежней задержки без ожидания реального таймера. */
const flushCleanup = async (): Promise<void> => {
  await Promise.resolve();
  while (timers.length) timers.shift()?.();
  await Promise.resolve();
};

beforeEach(() => {
  window.REQUEST_STATE = [];
  timers.length = 0;
  dispatchEvent.mockClear();
  handleUnauthorized.mockClear();
});

afterAll(() => {
  timerSpy.mockRestore();
  globalThis.fetch = originalFetch;
});

describe('legacy ERP request tracker', () => {
  it('preserves the response and delayed completion notification', async (): Promise<void> => {
    globalThis.fetch = mock(
      async (): Promise<Response> => Response.json({ id: 7 })
    );
    expect(await Req('api/product')).toEqual({ id: 7 });
    expect(window.REQUEST_STATE).toHaveLength(1);
    expect(dispatchEvent).not.toHaveBeenCalled();
    expect(timerSpy).toHaveBeenLastCalledWith(expect.any(Function), 1000);
    await flushCleanup();
    expect(window.REQUEST_STATE).toHaveLength(0);
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
  });

  it.each([
    new Error('network failure'),
    new DOMException('aborted', 'AbortError')
  ])(
    'releases rejected requests without swallowing their error',
    async (error): Promise<void> => {
      globalThis.fetch = mock(async (): Promise<Response> => {
        throw error;
      });
      await expect(Req('api/product')).rejects.toBe(error);
      await flushCleanup();
      expect(window.REQUEST_STATE).toHaveLength(0);
      expect(dispatchEvent).toHaveBeenCalledTimes(1);
    }
  );

  it('keeps unauthorized handling and releases its early return', async (): Promise<void> => {
    const response = new Response(null, { status: 401 });
    globalThis.fetch = mock(async (): Promise<Response> => response);
    expect(await Req('api/product')).toBe(response);
    expect(handleUnauthorized).toHaveBeenCalledTimes(1);
    await flushCleanup();
    expect(window.REQUEST_STATE).toHaveLength(0);
  });

  it('removes the completed request rather than an earlier pending request', async (): Promise<void> => {
    let finishFirst: (value: Response) => void;
    const first = new Promise<Response>(resolve => {
      finishFirst = resolve;
    });
    const second = Promise.resolve(Response.json({ id: 2 }));
    let call = 0;
    globalThis.fetch = mock(
      (): Promise<Response> => (call++ === 0 ? first : second)
    );
    const firstResult = Req('api/first');
    expect(await Req('api/second')).toEqual({ id: 2 });
    await flushCleanup();
    expect(window.REQUEST_STATE).toEqual([first]);
    expect(dispatchEvent).not.toHaveBeenCalled();
    finishFirst!(Response.json({ id: 1 }));
    expect(await firstResult).toEqual({ id: 1 });
    await flushCleanup();
    expect(window.REQUEST_STATE).toHaveLength(0);
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
    window.watchRequest?.(first);
    await Promise.resolve();
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
  });
});
