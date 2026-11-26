import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parse } from '@vue/compiler-sfc';

describe('column settings layout', () => {
  it('keeps the board menu controls without exposing a status selector', (): void => {
    const source = readFileSync(
      new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
      'utf8'
    );
    const { descriptor, errors } = parse(source);

    expect(errors).toEqual([]);
    const template = descriptor.template!.content;

    expect(template).toContain('ProjectPage-ColumnPopover');
    expect(template).toContain('ProjectPage-ColumnDelete');
    expect(template).not.toContain('ProjectPage-ColumnMovePermission');
    expect(template).not.toContain('Статус колонки');
    expect(template).not.toContain('column-popover__status');
  });
});
describe('column status store', () => {
  it('preserves column state through saving, clearing, failures and socket updates', (): void => {
    // Транспорт подменяется только в дочернем процессе, не затрагивая остальные тесты.
    const result = spawnSync(
      process.execPath,
      ['run', 'scripts/verify-column-status.ts'],
      {
        cwd: process.cwd(),
        encoding: 'utf8',
        timeout: 20000
      }
    );

    if (result.status !== 0) console.error(result.stdout, result.stderr);

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Column status store scenarios passed');
  }, 30000);
});
