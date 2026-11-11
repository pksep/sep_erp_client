import { afterEach, expect, test, vi } from 'vitest';
import { isDevelopmentServiceEnabled } from '@/utils/development-services';

afterEach((): void => vi.unstubAllEnvs());

test('normal production ignores local service switches', (): void => {
  vi.stubEnv('DEV', false);
  vi.stubEnv('MODE', 'production');
  vi.stubEnv('VITE_DEV_EXTERNAL_SERVICES_ENABLED', 'false');
  expect(isDevelopmentServiceEnabled('false')).toBe(true);
});

test('the isolated scheduler build honours disabled external services', (): void => {
  vi.stubEnv('DEV', false);
  vi.stubEnv('MODE', 'scheduler');
  vi.stubEnv('VITE_DEV_EXTERNAL_SERVICES_ENABLED', 'false');
  expect(isDevelopmentServiceEnabled('true')).toBe(false);
});

test('scheduler supports per-service settings and preserves default enabled behaviour', (): void => {
  vi.stubEnv('DEV', false);
  vi.stubEnv('MODE', 'scheduler');
  vi.stubEnv('VITE_DEV_EXTERNAL_SERVICES_ENABLED', 'true');
  expect(isDevelopmentServiceEnabled('false')).toBe(false);
  expect(isDevelopmentServiceEnabled('true')).toBe(true);
  expect(isDevelopmentServiceEnabled(undefined)).toBe(true);
});
