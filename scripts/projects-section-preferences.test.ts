import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { effectScope, reactive, watch } from 'vue';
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
  it('restores all four independent blocks after remount without making favourites collapsible', (): void => {
    const first = preferences();
    const second = preferences();
    first.remember('AllProjects', toggle(false));
    second.remember('created', toggle(false));
    second.remember('assigned', toggle(true));
    first.remember('MyProjects', toggle(false));

    const restored = preferences();
    expect(restored.isOpen('AllProjects')).toBe(false);
    expect(restored.isOpen('MyProjects')).toBe(false);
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
