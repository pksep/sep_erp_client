import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';

describe('personal projects activity', () => {
  it('runs actual stores, history renderer, counters and task-opening handlers in isolation', (): void => {
    const result = spawnSync(
      process.execPath,
      ['run', 'scripts/verify-task-activity.ts'],
      {
        cwd: process.cwd(),
        encoding: 'utf8',
        timeout: 30000
      }
    );
    if (result.status !== 0) console.error(result.stdout, result.stderr);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Task activity scenarios verified');
  }, 40000);
});
