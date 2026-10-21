import { describe, expect, it } from 'bun:test';
import { createRequire } from 'node:module';
import {
  getLocalDevelopmentAuth,
  isLocalDevelopmentAutoLogin
} from '../src/utils/api/local-development-auth';
import type { LocalDevelopmentFetch } from '../src/utils/api/interface/local-development-auth.interface';

const require = createRequire(import.meta.url);
const {
  assertLocalDatabase,
  assertLocalEnvironment,
  isAllowedOriginAndHost
} = require('./local-dev/session-helper.cjs');

describe('Local development auto login boundary', () => {
  it.each(['localhost', '127.0.0.1', '[::1]'])(
    'requires an explicit local flag on %s',
    hostname => {
      expect(
        isLocalDevelopmentAutoLogin('true', { protocol: 'http:', hostname })
      ).toBe(true);
      expect(
        isLocalDevelopmentAutoLogin(undefined, { protocol: 'http:', hostname })
      ).toBe(false);
      expect(
        isLocalDevelopmentAutoLogin('false', { protocol: 'http:', hostname })
      ).toBe(false);
    }
  );

  it.each([
    'dev.pksep.ru',
    'pksep.ru',
    'localhost.attacker.example',
    '127.0.0.1.attacker.example',
    '192.168.1.5'
  ])('rejects %s even with the flag enabled', hostname => {
    expect(
      isLocalDevelopmentAutoLogin('true', { protocol: 'http:', hostname })
    ).toBe(false);
  });

  it('does not activate for a non-local origin', async () => {
    let calls = 0;
    await getLocalDevelopmentAuth(
      'true',
      { protocol: 'https:', hostname: 'pksep.ru' },
      async (): Promise<Response> => {
        calls += 1;
        return new Response('{}');
      }
    );
    expect(calls).toBe(0);
  });

  it('accepts only the exact isolated database', () => {
    expect(() =>
      assertLocalDatabase(
        'postgres://postgres@postgres:5432/sep_erp_local_20260819'
      )
    ).not.toThrow();
    expect(() =>
      assertLocalDatabase(
        'postgres://postgres@production/sep_erp_local_20260819'
      )
    ).toThrow();
    expect(() =>
      assertLocalDatabase('postgres://postgres@postgres/sep_erp')
    ).toThrow();
  });

  it('rejects production, missing opt-in and an unrelated database', () => {
    const local = {
      LOCAL_DEVELOPMENT_AUTO_LOGIN: 'true',
      NODE_ENV: 'development',
      DATABASE_URL: 'postgres://postgres@postgres/sep_erp_local_20260819'
    };
    expect(() => assertLocalEnvironment(local)).not.toThrow();
    expect(() =>
      assertLocalEnvironment({ ...local, NODE_ENV: 'production' })
    ).toThrow();
    expect(() =>
      assertLocalEnvironment({
        ...local,
        LOCAL_DEVELOPMENT_AUTO_LOGIN: undefined
      })
    ).toThrow();
    expect(() =>
      assertLocalEnvironment({
        ...local,
        DATABASE_URL: 'postgres://postgres@postgres/production'
      })
    ).toThrow();
  });

  it('rejects cross-origin, missing-origin and mismatched-host requests', () => {
    expect(
      isAllowedOriginAndHost('http://127.0.0.1:8080', '127.0.0.1:8080')
    ).toBe(true);
    expect(
      isAllowedOriginAndHost('http://localhost:8080', 'localhost:8080')
    ).toBe(true);
    expect(
      isAllowedOriginAndHost('https://attacker.example', '127.0.0.1:8080')
    ).toBe(false);
    expect(isAllowedOriginAndHost(undefined, '127.0.0.1:8080')).toBe(false);
    expect(isAllowedOriginAndHost('http://127.0.0.1:8080', 'erp.example')).toBe(
      false
    );
    expect(
      isAllowedOriginAndHost(
        'http://localhost.attacker.example:8080',
        'localhost.attacker.example:8080'
      )
    ).toBe(false);
  });

  it('uses the same-origin helper and returns a validated real user profile', async () => {
    const session = {
      id: 1,
      tabel: '001',
      login: 'Local test user',
      role: { id: 1, name: 'Administrator' },
      token: 'test-token'
    };
    const requests: Parameters<LocalDevelopmentFetch>[] = [];
    const result = await getLocalDevelopmentAuth(
      'true',
      { protocol: 'http:', hostname: '127.0.0.1' },
      async (...args: Parameters<LocalDevelopmentFetch>): Promise<Response> => {
        requests.push(args);
        return new Response(JSON.stringify(session));
      }
    );
    expect(result).toEqual(session);
    expect(requests).toHaveLength(1);
    expect(requests[0][0]).toBe('/local-development/session');
    expect(requests[0][1].credentials).toBe('same-origin');
  });

  it('rejects malformed profiles and server failures', async () => {
    const location = { protocol: 'http:', hostname: '127.0.0.1' };
    await expect(
      getLocalDevelopmentAuth(
        'true',
        location,
        async (): Promise<Response> => new Response('{}')
      )
    ).rejects.toThrow();
    await expect(
      getLocalDevelopmentAuth(
        'true',
        location,
        async (): Promise<Response> => new Response('{}', { status: 503 })
      )
    ).rejects.toThrow();
  });
});
