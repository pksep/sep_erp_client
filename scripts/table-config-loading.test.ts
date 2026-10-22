import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';

describe('table config loading', () => {
  it('checks concurrent reads and session resets with isolated mocks', (): void => {
    // Отдельный процесс не подменяет stores и API в остальных Bun-тестах.
    const result = spawnSync(
      process.execPath,
      ['run', 'scripts/verify-table-config-loading.ts'],
      { cwd: process.cwd(), encoding: 'utf8', timeout: 20000 }
    );

    if (result.status !== 0) console.error(result.stdout, result.stderr);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(
      'Table config scenarios: 10 passed, 0 failed'
    );
  }, 30000);
});
