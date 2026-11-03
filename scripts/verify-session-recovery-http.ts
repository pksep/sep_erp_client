import assert from 'node:assert/strict';
import { mock } from 'bun:test';
import { createPinia, defineStore, setActivePinia } from 'pinia';
import { Reqi } from '@pksep/reqi';

const simulation = process.env.AUTH_RECOVERY_SIM_URL;

if (!simulation || new URL(simulation).hostname !== '127.0.0.1') {
  throw new Error('AUTH_RECOVERY_SIM_URL must point to a local simulation');
}

process.env.VITE_BOARD_SERVICE_URL = `${simulation}/board-api`;
process.env.VITE_NOTIFICATION_SERVICE_URL = `${simulation}/notification-service`;

const nativeFetch = globalThis.fetch;
const stored = new Map<string, string>();
const storage = {
  getItem: (key: string): string | null => stored.get(key) ?? null,
  setItem: (key: string, value: string): void => {
    stored.set(key, value);
  },
  removeItem: (key: string): void => {
    stored.delete(key);
  }
};
let cookie = 'access_token=expired; refresh_token=synthetic';

Object.defineProperty(globalThis, 'localStorage', { value: storage });
Object.defineProperty(globalThis, 'sessionStorage', { value: storage });
Object.defineProperty(globalThis, 'window', {
  value: {
    localStorage: storage,
    location: { href: `${simulation}/`, pathname: '/' },
    /** Supplies the browser cookie jar missing from Bun's native HTTP fetch. */
    fetch: async (
      input: RequestInfo | URL,
      options?: RequestInit
    ): Promise<Response> => {
      const request = new Request(input, options);
      request.headers.set('Cookie', cookie);
      const response = await nativeFetch(request);
      const setCookie = response.headers.get('set-cookie');
      if (setCookie)
        cookie = `${setCookie.split(';')[0]}; refresh_token=synthetic`;

      return response;
    }
  }
});

mock.module('../src/utils/path', () => ({ default: `${simulation}/` }));
const api = new Reqi(`${simulation}/api`, { credentials: 'include' });
mock.module('../src/utils/api/server-api', () => ({ default: api }));
mock.module('../src/stores/tables', () => ({
  default: defineStore('session_recovery_tables', {
    actions: { clearConfigTables(): void {} }
  })
}));

const { useAuthStore } = await import('../src/stores/auth');
const { installAuthSessionInterceptor } = await import(
  '../src/utils/api/auth-session-interceptor'
);
setActivePinia(createPinia());
installAuthSessionInterceptor();
globalThis.fetch = window.fetch;
const auth = useAuthStore();

/** Starts one scenario without changing any working account or remote system. */
async function reset(mode: string): Promise<void> {
  await nativeFetch(`${simulation}/test/reset?mode=${mode}`, {
    method: 'POST'
  });
  cookie = 'access_token=expired; refresh_token=synthetic';
  auth.updateAuth(
    { auth: { id: 42, role: { id: 2 }, token: 'expired' } },
    false,
    true
  );
}

await reset('success');
const responses = await Promise.all([
  fetch(`${simulation}/api/projects`, { credentials: 'include' }),
  fetch(`${new URL(simulation).origin}/calendar-api/events`, {
    credentials: 'include'
  }),
  fetch(`${new URL(simulation).origin}/crm-api/options`, {
    credentials: 'include'
  }),
  fetch(`${simulation}/board-api/projects`, { credentials: 'include' }),
  fetch(`${simulation}/notification-service/api/notifications`, {
    headers: { Authorization: 'Bearer expired' }
  })
]);
assert(responses.every(response => response.ok));
assert.equal(auth.getAuth.id, 42);
assert.equal(
  (await (await nativeFetch(`${simulation}/test/state`)).json()).refreshes,
  1
);

await reset('success');
assert(
  (
    await fetch(`${simulation}/api/waybill`, {
      method: 'POST',
      body: '{"id":7}',
      credentials: 'include'
    })
  ).ok
);
assert.deepEqual(await (await nativeFetch(`${simulation}/test/state`)).json(), {
  refreshes: 1,
  writes: 1
});

await reset('unavailable');
await assert.rejects(fetch(`${simulation}/api/projects`));
assert.equal(auth.getAuth.id, 42);
assert.equal(
  (await (await nativeFetch(`${simulation}/test/state`)).json()).refreshes,
  3
);

for (const mode of ['recovering', 'lost-response']) {
  await reset(mode);
  assert(
    (
      await fetch(`${simulation}/api/waybill`, {
        method: 'POST',
        body: '{"id":7}',
        credentials: 'include'
      })
    ).ok
  );
  assert.equal(auth.getAuth.id, 42);
  assert.deepEqual(
    await (await nativeFetch(`${simulation}/test/state`)).json(),
    {
      refreshes: 2,
      writes: 1
    }
  );
}

await reset('expired');
await assert.rejects(fetch(`${simulation}/api/projects`));
assert.equal(auth.getAuth, null);

await reset('expired');
await assert.rejects(auth.refreshAuth());
assert.equal(auth.getAuth, null);

console.log(
  'HTTP session recovery: 5 products, one shared refresh, transient 503 and lost response recover, one committed write, persistent 503 preserves account, automatic and manual rejected refresh end session'
);
