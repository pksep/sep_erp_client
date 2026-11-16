import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { effectScope, reactive, watch } from 'vue';
import { normalizeColumnStatus } from '../src/views/TaskBoard/utils/column-status';
import type { IProjectsSectionPreferences } from '../src/views/TaskBoard/interface/projects-section';

const memory = new Map<string, string>();
const auth = reactive({ getAuth: { id: 1 }, _sessionRevision: 0 });
let scope = effectScope();
let blocked = false;

class Details {
  open = true;
}

/** Выполняет исходный composable без сети и без рабочего browser storage. */
function preferences(): IProjectsSectionPreferences {
  const source = readFileSync(
    'src/views/TaskBoard/composables/useProjectsSectionPreferences.ts',
    'utf8'
  )
    .replace(/^import[\s\S]*?;\r?\n/gm, '')
    .replace('export function', 'function');

  return scope.run(() =>
    runInNewContext(
      ts.transpileModule(`${source}\nuseProjectsSectionPreferences();`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        reactive,
        watch,
        normalizeColumnStatus,
        useAuthStore: (): typeof auth => auth,
        HTMLDetailsElement: Details,
        localStorage: {
          getItem: (key: string): string | null => {
            if (blocked) throw new Error('Storage blocked');
            return memory.get(key) ?? null;
          },
          setItem: (key: string, value: string): void => {
            if (blocked) throw new Error('Storage blocked');
            memory.set(key, value);
          }
        }
      }
    )
  )!;
}

/** Native toggle содержит target с уже изменённым состоянием details. */
function toggle(open: boolean): Event {
  const event = new Event('toggle');
  const target = new Details();
  target.open = open;
  Object.defineProperty(event, 'target', { value: target });

  return event;
}

beforeEach(() => {
  memory.clear();
  blocked = false;
  auth.getAuth.id = 1;
  auth._sessionRevision += 1;
  scope = effectScope();
});

afterEach(() => scope.stop());

describe('projects section preferences', () => {
  it('restores multiple statuses for each task block and remembers clearing to all', (): void => {
    const first = preferences();
    first.rememberStatuses('created', ['queued', 'in_progress']);
    first.rememberStatuses('assigned', ['completed']);

    const restored = preferences();
    expect(restored.statuses('created')).toEqual(['queued', 'in_progress']);
    expect(restored.statuses('assigned')).toEqual(['completed']);
    restored.rememberStatuses('created', []);
    expect(preferences().statuses('created')).toEqual([]);
    expect(preferences().statuses('assigned')).toEqual(['completed']);
  });

  it('keeps each account status selection separate during account switches', (): void => {
    const state = preferences();
    state.rememberStatuses('created', ['in_progress']);
    auth.getAuth.id = 2;
    auth._sessionRevision += 1;
    expect(state.statuses('created')).toEqual([]);
    state.rememberStatuses('created', ['archived']);
    auth.getAuth.id = 1;
    auth._sessionRevision += 1;
    expect(state.statuses('created')).toEqual(['in_progress']);
    expect(state.statuses('assigned')).toEqual([]);
  });

  it('normalizes legacy statuses and ignores corrupt or inaccessible storage', (): void => {
    memory.set(
      'task-board-projects-statuses:1:created',
      '["in_review","completed","bad",7,"queued"]'
    );
    memory.set('task-board-projects-statuses:1:assigned', '{broken');
    const state = preferences();
    expect(state.statuses('created')).toEqual(['completed', 'queued']);
    expect(state.statuses('assigned')).toEqual([]);
    blocked = true;
    expect(() =>
      state.rememberStatuses('assigned', ['in_progress'])
    ).not.toThrow();
    expect(state.statuses('assigned')).toEqual(['in_progress']);
    expect(preferences().statuses('created')).toEqual([]);
  });

  it('restores the unified projects list and both task blocks independently after remount', (): void => {
    const first = preferences();
    const second = preferences();
    first.remember('AllProjects', toggle(false));
    second.remember('created', toggle(false));
    second.remember('assigned', toggle(true));

    const restored = preferences();
    expect(restored.isOpen('AllProjects')).toBe(false);
    expect(restored.isOpen('created')).toBe(false);
    expect(restored.isOpen('assigned')).toBe(true);
    restored.remember('created', toggle(true));
    expect(preferences().isOpen('created')).toBe(true);
    expect(preferences().isOpen('AllProjects')).toBe(false);
  });

  it('does not leak the previous account choice and restores it on return', (): void => {
    const state = preferences();
    state.remember('created', toggle(false));
    auth.getAuth.id = 2;
    auth._sessionRevision += 1;
    expect(state.isOpen('created')).toBe(true);
    state.remember('assigned', toggle(false));
    auth.getAuth.id = 1;
    auth._sessionRevision += 1;
    expect(state.isOpen('created')).toBe(false);
    expect(state.isOpen('assigned')).toBe(true);
  });

  it('ignores malformed storage and remains functional when storage is denied', (): void => {
    memory.set('task-board-projects-section:1:created', '{broken');
    expect(preferences().isOpen('created')).toBe(true);
    blocked = true;
    const state = preferences();
    expect(() => state.remember('created', toggle(false))).not.toThrow();
    expect(state.isOpen('created')).toBe(false);
  });
});
