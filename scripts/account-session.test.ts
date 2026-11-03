import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';

describe('account session isolation', () => {
  it('runs real auth, permissions and board stores without shared transport mocks', (): void => {
    // Отдельный процесс исключает влияние transport mocks других Bun-тестов.
    const result = spawnSync(
      process.execPath,
      ['run', 'scripts/verify-account-session.ts'],
      {
        cwd: process.cwd(),
        encoding: 'utf8',
        timeout: 20000
      }
    );

    if (result.status !== 0) console.error(result.stdout, result.stderr);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(
      'Account session scenarios: 20 passed, 0 failed'
    );
  }, 30000);
});
