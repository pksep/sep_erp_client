import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import {
  compileScript,
  compileStyle,
  compileTemplate,
  parse
} from '@vue/compiler-sfc';
import { JSDOM } from 'jsdom';
import ts from 'typescript';
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue';
import {
  getTaskDurationMinutes,
  MAX_TASK_DURATION_MINUTES,
  splitTaskDuration
} from '../src/views/TaskBoard/utils/task-duration';

const source = readFileSync(
  'src/views/TaskBoard/TaskDurationPicker.vue',
  'utf8'
);
const descriptor = parse(source, {
  filename: 'src/views/TaskBoard/TaskDurationPicker.vue'
}).descriptor;

/** Выполняет настоящие обработчики и watcher компонента с отдельным DOM и без глобальных моков. */
async function runPicker(
  program: string,
  initial: number | null = null
): Promise<unknown> {
  const dom = new JSDOM(
    '<body><span><button>0</button></span><form><input></form></body>'
  );
  const props = reactive({
    modelValue: initial,
    disabled: false,
    dataTestid: 'Duration'
  });
  const events: (number | null)[] = [];
  const cleanup: (() => void)[] = [];
  const scope = effectScope();
  const script = descriptor.scriptSetup!.content.replace(
    /import[\s\S]*?from\s+['"][^'"]+['"];?/g,
    ''
  );

  try {
    const execution: Promise<unknown> = scope.run(() =>
      runInNewContext(
        ts.transpileModule(
          `${script}
      wrapper.value = document.querySelector('span');
      panel.value = document.querySelector('form');
      (async () => { ${program} })();`,
          { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
        ).outputText,
        {
          props,
          defineProps: (): typeof props => props,
          withDefaults: (value: unknown): unknown => value,
          defineEmits:
            (): ((event: string, value: number | null) => void) =>
            (_event, value): void => {
              events.push(value);
            },
          computed,
          nextTick,
          ref,
          watch,
          onBeforeUnmount: (callback: () => void): void => {
            cleanup.push(callback);
          },
          getTaskDurationMinutes,
          splitTaskDuration,
          MAX_TASK_DURATION_MINUTES,
          closeTaskFieldPopovers: (): void => {
            dom.window.document.dispatchEvent(
              new dom.window.MouseEvent('click', { bubbles: true })
            );
          },
          document: dom.window.document,
          events
        }
      )
    )!;

    return await execution;
  } finally {
    cleanup.forEach(callback => callback());
    scope.stop();
    dom.window.close();
  }
}

describe('task duration selection', () => {
  it.each([null, 0, 1, 59, 60, 93, 1440, 1530, MAX_TASK_DURATION_MINUTES])(
    'round-trips minutes without time zones or a 24-hour limit: %j',
    (value): void => {
      const parts = splitTaskDuration(value);
      expect(getTaskDurationMinutes(parts.hours, parts.minutes)).toBe(
        value ?? 0
      );
    }
  );

  it.each([
    ['', 0],
    [0, ''],
    [-1, 0],
    [1.5, 0],
    [0, -1],
    [0, 60],
    [0, 1.5],
    ['bad', 0],
    [Infinity, 0],
    [35791394, 8]
  ])('rejects invalid parts %j and %j', (hours, minutes): void => {
    expect(getTaskDurationMinutes(hours, minutes)).toBeNull();
  });

  it('opens zero for an absent norm and saves 25 hours 30 minutes as one 1530-minute change', async (): Promise<void> => {
    expect(
      await runPicker(
        `await open(); const initial = [hours.value, minutes.value]; hours.value = 25; minutes.value = 30; save(); return { initial, events, opened: isOpen.value };`
      )
    ).toEqual({ initial: [0, 0], events: [1530], opened: false });
  });

  it('loads existing minutes and discards cancelled and outside-click edits', async (): Promise<void> => {
    expect(
      await runPicker(
        `await open(); const loaded = [hours.value, minutes.value]; hours.value = 25; closeAndFocus(); await open(); const restored = hours.value; minutes.value = 42; document.body.click(); return { loaded, restored, events, opened: isOpen.value };`,
        93
      )
    ).toEqual({ loaded: [1, 33], restored: 1, events: [], opened: false });
  });

  it('clears an optional norm with zero and prevents invalid submissions', async (): Promise<void> => {
    expect(
      await runPicker(
        `await open(); hours.value = 0; minutes.value = 60; save(); const invalidOpened = isOpen.value; minutes.value = 0; save(); return { invalidOpened, events };`,
        93
      )
    ).toEqual({ invalidOpened: true, events: [null] });
  });

  it('closes the portal and rejects saving when access is revoked', async (): Promise<void> => {
    expect(
      await runPicker(
        `await open(); hours.value = 25; props.disabled = true; await nextTick(); save(); await open(); return { events, opened: isOpen.value };`,
        93
      )
    ).toEqual({ events: [], opened: false });
  });

  it('discards a stale selection after a remote update', async (): Promise<void> => {
    expect(
      await runPicker(
        `await open(); hours.value = 25; props.modelValue = 120; await nextTick(); const closed = !isOpen.value; await open(); return { closed, hours: hours.value, minutes: minutes.value, events };`,
        93
      )
    ).toEqual({ closed: true, hours: 2, minutes: 0, events: [] });
  });

  it('uses standard controls and preserves the task attribute permission and save path', (): void => {
    expect(
      compileTemplate({
        source: descriptor.template!.content,
        filename: 'TaskDurationPicker.vue',
        id: 'duration'
      }).errors
    ).toEqual([]);
    expect(() =>
      compileScript(descriptor, {
        id: 'duration',
        fs: {
          fileExists: existsSync,
          readFile: path => readFileSync(path, 'utf8')
        }
      })
    ).not.toThrow();
    expect(
      compileStyle({
        source: descriptor.styles[0].content,
        filename: 'TaskDurationPicker.vue',
        id: 'duration',
        scoped: true
      }).errors
    ).toEqual([]);
    const modal = readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8');
    expect(modal).toContain('v-model="state.form.timeNormMinutes"');
    expect(modal).toContain('!fieldPermissions.canEditAttributes');
    expect(descriptor.template!.content).toContain('<YPopover');
    expect(descriptor.template!.content.match(/<YInputNumber/g)).toHaveLength(
      2
    );
    expect(descriptor.template!.content).toContain(
      '@keydown.esc.stop.prevent="closeAndFocus"'
    );
  });
});
