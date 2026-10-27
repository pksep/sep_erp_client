import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  setSystemTime
} from 'bun:test';
import { createRenderer, nextTick, type ComputedRef } from 'vue';
import {
  BadRequestError,
  ForbiddenError,
  TooManyRequestsError,
  UnauthorizedError
} from '@pksep/reqi';
import {
  BROWSER_LOGIN_ATTEMPTS_KEY,
  browserLoginBlockedUntil,
  syncBrowserLoginBlock,
  withBrowserLoginAttempts
} from '../src/utils/api/browser-login-attempts';
import { useBrowserLoginBlock } from '../src/extensions/use-browser-login-block';

const stored = new Map<string, string>();
const previousStorage = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage'
);
const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const events = new EventTarget();

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string): string | null => stored.get(key) ?? null,
    setItem: (key: string, value: string): void => {
      stored.set(key, value);
    },
    removeItem: (key: string): void => {
      stored.delete(key);
    }
  }
});
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: events
});

/** Имитирует неверный пароль без отправки запроса рабочему серверу. */
const failPassword = async (): Promise<never> => {
  throw new UnauthorizedError('Неверный табельный номер или пароль');
};

beforeEach((): void => {
  stored.clear();
  syncBrowserLoginBlock();
  setSystemTime();
});

afterAll((): void => {
  setSystemTime();
  for (const [key, previous] of [
    ['localStorage', previousStorage],
    ['window', previousWindow]
  ] as const) {
    if (previous) Object.defineProperty(globalThis, key, previous);
    else Reflect.deleteProperty(globalThis, key);
  }
});

describe('Browser-wide login attempts', () => {
  it('counts failures across users and blocks a different correct account without a request', async (): Promise<void> => {
    const accounts: string[] = [];

    for (const account of ['A', 'B', 'C']) {
      const result = withBrowserLoginAttempts(async (): Promise<never> => {
        accounts.push(account);
        return failPassword();
      });
      await expect(result).rejects.toBeInstanceOf(
        account === 'C' ? TooManyRequestsError : UnauthorizedError
      );
    }

    const until = browserLoginBlockedUntil.value;
    await expect(
      withBrowserLoginAttempts(async (): Promise<string> => {
        accounts.push('D');
        return 'valid account';
      })
    ).rejects.toBeInstanceOf(TooManyRequestsError);

    expect(accounts).toEqual(['A', 'B', 'C']);
    expect(browserLoginBlockedUntil.value).toBe(until);
    expect(JSON.parse(stored.get(BROWSER_LOGIN_ATTEMPTS_KEY)!)).toEqual({
      failures: 3,
      blockedUntil: until
    });
  });

  it('preserves the block after remount and restores three attempts exactly at expiry', async (): Promise<void> => {
    const now = Date.now();
    stored.set(
      BROWSER_LOGIN_ATTEMPTS_KEY,
      JSON.stringify({ failures: 3, blockedUntil: now + 60000 })
    );
    browserLoginBlockedUntil.value = 0;
    syncBrowserLoginBlock();
    setSystemTime(now + 59999);
    await expect(withBrowserLoginAttempts(failPassword)).rejects.toBeInstanceOf(
      TooManyRequestsError
    );
    expect(browserLoginBlockedUntil.value).toBe(now + 60000);

    setSystemTime(now + 60000);
    await expect(withBrowserLoginAttempts(failPassword)).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    await expect(withBrowserLoginAttempts(failPassword)).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    await expect(withBrowserLoginAttempts(failPassword)).rejects.toBeInstanceOf(
      TooManyRequestsError
    );
  });

  it('resets the count after a successful login', async (): Promise<void> => {
    await expect(withBrowserLoginAttempts(failPassword)).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    await expect(withBrowserLoginAttempts(failPassword)).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    expect(
      await withBrowserLoginAttempts(async (): Promise<string> => 'success')
    ).toBe('success');
    expect(stored.has(BROWSER_LOGIN_ATTEMPTS_KEY)).toBe(false);
    await expect(withBrowserLoginAttempts(failPassword)).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    expect(JSON.parse(stored.get(BROWSER_LOGIN_ATTEMPTS_KEY)!).failures).toBe(
      1
    );
  });

  it('serializes concurrent submissions so only three requests reach authentication', async (): Promise<void> => {
    let requests = 0;
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () =>
        withBrowserLoginAttempts(async (): Promise<never> => {
          requests += 1;
          await Promise.resolve();
          return failPassword();
        })
      )
    );

    expect(requests).toBe(3);
    expect(
      results.filter(
        result =>
          result.status === 'rejected' &&
          result.reason instanceof TooManyRequestsError
      )
    ).toHaveLength(8);
  });

  it('uses the same exclusive Web Lock for concurrent tab submissions', async (): Promise<void> => {
    const previousNavigator = Object.getOwnPropertyDescriptor(
      globalThis,
      'navigator'
    );
    let queue: Promise<void> = Promise.resolve();
    let requests = 0;
    const lockNames: string[] = [];

    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        locks: {
          /** Моделирует общую очередь Web Locks между независимыми вкладками. */
          request<T>(name: string, action: () => Promise<T>): Promise<T> {
            lockNames.push(name);
            const pending = queue.then(action);
            queue = pending.then(
              (): void => {},
              (): void => {}
            );
            return pending;
          }
        }
      }
    });

    try {
      await Promise.allSettled(
        Array.from({ length: 6 }, () =>
          withBrowserLoginAttempts(async (): Promise<never> => {
            requests += 1;
            return failPassword();
          })
        )
      );

      expect(lockNames).toEqual(Array(6).fill(BROWSER_LOGIN_ATTEMPTS_KEY));
      expect(requests).toBe(3);
    } finally {
      if (previousNavigator)
        Object.defineProperty(globalThis, 'navigator', previousNavigator);
      else Reflect.deleteProperty(globalThis, 'navigator');
    }
  });

  it.each([
    new TypeError('Network failed'),
    new BadRequestError('Validation failed'),
    new ForbiddenError('Forbidden')
  ])('does not count unrelated errors: %s', async (error): Promise<void> => {
    await expect(
      withBrowserLoginAttempts(async (): Promise<never> => {
        throw error;
      })
    ).rejects.toBe(error);
    expect(stored.has(BROWSER_LOGIN_ATTEMPTS_KEY)).toBe(false);
  });

  it('applies a server block to every account in this browser', async (): Promise<void> => {
    await expect(
      withBrowserLoginAttempts(async (): Promise<never> => {
        throw new TooManyRequestsError();
      })
    ).rejects.toBeInstanceOf(TooManyRequestsError);
    await expect(
      withBrowserLoginAttempts(async (): Promise<string> => 'another account')
    ).rejects.toBeInstanceOf(TooManyRequestsError);
    expect(browserLoginBlockedUntil.value).toBeGreaterThan(Date.now());
  });

  it('updates mounted controls from another tab and unlocks them when the minute ends', async (): Promise<void> => {
    const renderer = createRenderer<object, object>({
      patchProp: (): void => {},
      insert: (): void => {},
      remove: (): void => {},
      createElement: (): object => ({}),
      createText: (): object => ({}),
      createComment: (): object => ({}),
      setText: (): void => {},
      setElementText: (): void => {},
      parentNode: (): object | null => null,
      nextSibling: (): object | null => null
    });
    let blocked: ComputedRef<boolean>;
    const app = renderer.createApp({
      setup(): () => null {
        blocked = useBrowserLoginBlock();
        return (): null => null;
      }
    });
    app.mount({});

    try {
      expect(blocked!.value).toBe(false);
      stored.set(
        BROWSER_LOGIN_ATTEMPTS_KEY,
        JSON.stringify({ failures: 3, blockedUntil: Date.now() + 80 })
      );
      events.dispatchEvent(
        Object.assign(new Event('storage'), { key: BROWSER_LOGIN_ATTEMPTS_KEY })
      );
      await nextTick();
      expect(blocked!.value).toBe(true);
      await new Promise<void>(resolve => setTimeout(resolve, 110));
      await nextTick();
      expect(blocked!.value).toBe(false);
    } finally {
      app.unmount();
    }
  });
});
