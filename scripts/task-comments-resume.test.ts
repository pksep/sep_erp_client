import { expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';

it('restores parent comments after closing a child without losing the draft or mixing late responses', (): void => {
  const result = spawnSync(
    process.execPath,
    ['run', 'scripts/verify-task-comments-resume.ts'],
    { cwd: process.cwd(), encoding: 'utf8', timeout: 30000 }
  );

  if (result.status !== 0) console.error(result.stdout, result.stderr);
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(0);
  expect(result.stdout).toContain('Task comments resume: 4 passed, 0 failed');
}, 40000);
