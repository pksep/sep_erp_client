import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import {
  compileScript,
  compileStyle,
  compileTemplate,
  parse,
  registerTS
} from '@vue/compiler-sfc';
import postcss from 'postcss';
import ts from 'typescript';
import * as Vue from 'vue';
import type {
  ITaskOverlayTestBounds,
  ITaskOverlayTestControls,
  ITaskOverlayTestLayout
} from './interface/task-modal-overlays';

const modalSource = readFileSync(
  new URL('../src/views/TaskBoard/ModalTask.vue', import.meta.url),
  'utf8'
);
const filterSource = readFileSync(
  new URL('../src/views/TaskBoard/BoardUserFilter.vue', import.meta.url),
  'utf8'
);

/** Компилирует настоящий setup; наружу раскрываются только ссылки для синтетической геометрии. */
function filterComponent(): Vue.Component {
  const filename = `${process.cwd()}/src/views/TaskBoard/BoardUserFilter.vue`;
  // Отдельный исходник сохраняет правильные смещения AST и не меняет кеш parse.
  const testSource = filterSource.replace(
    '</script>',
    `
defineExpose({ wrapperRef, optionsRef, optionsTarget, usesFixedOptions, overlayStyle,
  state, filteredUsers, handleOpenChange, toggleTaskCardFilter, toggleUser,
  handleTaskCardClick, showSummary });
</script>`
  );
  const { descriptor, errors } = parse(testSource, { filename });
  expect(errors).toEqual([]);
  registerTS(() => ts);
  const script = compileScript(descriptor, {
    id: 'task-overlay-test',
    fs: {
      fileExists: existsSync,
      readFile: (path: string): string => readFileSync(path, 'utf8')
    }
  });
  const compiled = ts.transpileModule(script.content, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  });
  const module = { exports: {} as { default?: Vue.Component } };
  runInNewContext(compiled.outputText, {
    module,
    exports: module.exports,
    window: globalThis.window,
    document: globalThis.document,
    getComputedStyle: globalThis.getComputedStyle,
    setTimeout,
    clearTimeout,
    require: (name: string): unknown => {
      if (name === 'vue') return Vue;
      if (name === '@pksep/yui')
        return { CheckboxSizeEnum: { small: 'small' } };
      if (name === './BoardUserAvatar.vue') return { default: {} };

      throw new Error(`Unexpected overlay dependency: ${name}`);
    }
  });
  expect(module.exports.default).toBeDefined();

  return { ...module.exports.default, render: (): null => null };
}

/** Возвращает прямоугольник тестового слоя без DOM, браузера или рабочей базы. */
function bounds(rect: ITaskOverlayTestBounds): DOMRect {
  return {
    ...rect,
    x: rect.left,
    y: rect.top,
    right: rect.left + rect.width,
    bottom: rect.top + rect.height,
    toJSON: (): ITaskOverlayTestBounds => rect
  };
}

/** Монтирует настоящий фильтр с Vue lifecycle и контролируемыми координатами окна. */
async function withFilter(
  layout: ITaskOverlayTestLayout,
  check: (
    controls: ITaskOverlayTestControls,
    updates: string[][],
    viewport: EventTarget,
    dialog: object
  ) => Promise<void>
): Promise<void> {
  const globalNames = ['window', 'document', 'getComputedStyle'] as const;
  const previous = globalNames.map(name =>
    Object.getOwnPropertyDescriptor(globalThis, name)
  );
  const viewport = Object.assign(new EventTarget(), {
    innerWidth: layout.width ?? 1280,
    innerHeight: layout.height ?? 720
  });
  const documentEvents = new EventTarget();
  const cssWidth = layout.dialog
    ? Math.min(334, viewport.innerWidth - 20)
    : 334;
  const cssHeight = Math.min(390, viewport.innerHeight - 20);
  const scale = layout.scale ?? 1;
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: viewport
  });
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: documentEvents
  });
  Object.defineProperty(globalThis, 'getComputedStyle', {
    configurable: true,
    value: (): { width: string; height: string } => ({
      width: `${cssWidth}px`,
      height: `${cssHeight}px`
    })
  });
  const renderer = Vue.createRenderer<object, object>({
    patchProp: (): void => {},
    insert: (): void => {},
    remove: (): void => {},
    createElement: (): object => ({}),
    createText: (): object => ({}),
    createComment: (): object => ({}),
    setText: (): void => {},
    setElementText: (): void => {},
    parentNode: (): null => null,
    nextSibling: (): null => null
  });
  const updates: string[][] = [];
  const app = renderer.createApp(filterComponent(), {
    modelValue: ['1'],
    fixedOptions: layout.fixed ?? true,
    variant: layout.card ? 'task-card' : 'default',
    readOnly: layout.readOnly ?? false,
    options: [
      {
        key: '1',
        value: 'Первый',
        fullName: 'Первый Иван',
        serviceNumber: '001'
      },
      {
        key: '2',
        value: 'Второй',
        fullName: 'Второй Пётр',
        serviceNumber: '002'
      }
    ],
    'onUpdate:modelValue': (value: string[]): void => {
      updates.push(value);
      // Штатный родитель возвращает новое значение v-model обратно в фильтр.
      app._instance!.props.modelValue = value;
    }
  });

  try {
    app.mount({});
    const controls = Vue.proxyRefs(
      app._instance!.exposed!
    ) as ITaskOverlayTestControls;
    const dialog = {};
    const anchor = {
      getBoundingClientRect: (): DOMRect =>
        bounds(layout.anchor ?? { left: 750, top: 180, width: 100, height: 34 })
    };
    controls.wrapperRef = {
      closest: (): object | null => (layout.dialog ? dialog : null),
      querySelector: (): object => anchor
    };
    controls.optionsRef = {
      getBoundingClientRect: (): DOMRect =>
        bounds({
          left: (layout.originX ?? 0) + controls.state.overlayLeft * scale,
          top: (layout.originY ?? 0) + controls.state.overlayTop * scale,
          width: cssWidth * scale,
          height: cssHeight * scale
        })
    };
    await Vue.nextTick();
    await check(controls, updates, viewport, dialog);
    app.unmount();
    const position = { ...controls.overlayStyle };
    viewport.dispatchEvent(new Event('resize'));
    expect(controls.overlayStyle).toEqual(position);
  } finally {
    app.unmount();
    globalNames.forEach((name, index) => {
      const descriptor = previous[index];
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
}

/** Читает декларации из скомпилированного CSS, учитывая Teleport за пределы scoped-ветки. */
function declarations(
  source: string,
  selector: string
): Record<string, string> {
  const { descriptor } = parse(source);
  const values: Record<string, string> = {};
  for (const style of descriptor.styles) {
    const compiled = compileStyle({
      filename: 'TaskOverlay.vue',
      id: 'data-v-overlay-test',
      scoped: style.scoped,
      source: style.content
    });
    expect(compiled.errors).toEqual([]);
    postcss.parse(compiled.code).walkRules(rule => {
      if (rule.selector.replace(/\s+/g, '') !== selector.replace(/\s+/g, ''))
        return;

      rule.walkDecls(declaration => {
        values[declaration.prop] = declaration.value;
      });
    });
  }

  return values;
}

describe('task modal overlay layers', () => {
  it('reserves the subtask number inset independently of the drag handle', (): void => {
    const row = declarations(
      modalSource,
      '.task-modal__subtask-row[data-v-overlay-test]'
    );
    const handle = declarations(
      modalSource,
      '.task-modal__subtask-handle[data-v-overlay-test]'
    );

    expect(row['padding-inline-start']).toBe('32px');
    expect(handle.position).toBe('absolute');
  });

  it('keeps the task scroll containers stable when field menus or editor menus open', (): void => {
    const layoutSource = readFileSync(
      'src/views/TaskBoard/TaskDetailLayout.vue',
      'utf8'
    );
    expect(
      declarations(layoutSource, '.task-modal__left[data-v-overlay-test]')[
        'overflow-y'
      ]
    ).toBe('auto');

    for (const style of parse(modalSource).descriptor.styles) {
      const compiled = compileStyle({
        filename: 'ModalTask.vue',
        id: 'data-v-overlay-test',
        scoped: style.scoped,
        source: style.content
      });
      expect(compiled.errors).toEqual([]);
      postcss.parse(compiled.code).walkRules(rule => {
        if (
          !/:has\([^)]*(priority-select__dropdown|tags-select__dropdown|popover-show|content-editor-slash-menu)/.test(
            rule.selector
          )
        )
          return;

        rule.walkDecls(declaration => {
          expect(declaration.prop.startsWith('overflow')).toBe(false);
        });
      });
    }
  });

  it('raises teleported tooltips above dates/footer but below the upload overlay', (): void => {
    const tooltip = declarations(
      modalSource,
      '.task-modal > .tooltip-yui-kit__hint'
    );
    const dates = declarations(
      modalSource,
      '.task-modal__due-date[data-v-overlay-test] .date-picker-yui-kit__wrapper'
    );
    const footer = declarations(
      modalSource,
      '.task-modal[data-v-overlay-test] .modal-right__bottom'
    );
    const upload = declarations(
      modalSource,
      '.task-modal__comments-section:has(.drag-overlay),\n.task-modal__right:has(.drag-overlay)'
    );

    expect(Number(tooltip['z-index'])).toBeGreaterThan(
      Number(dates['z-index'])
    );
    expect(Number(tooltip['z-index'])).toBeGreaterThan(
      Number(footer['z-index'])
    );
    expect(Number(tooltip['z-index'])).toBeLessThan(Number(upload['z-index']));
    expect(Object.keys(tooltip)).toEqual(['z-index']);
  });

  it('moves all user selectors outside scrolling columns without changing their models', (): void => {
    const { descriptor } = parse(modalSource);
    const compiled = compileTemplate({
      filename: 'ModalTask.vue',
      id: 'task-overlay-test',
      source: descriptor.template!.content
    });
    expect(compiled.errors).toEqual([]);
    const filters =
      descriptor.template!.content.match(/<BoardUserFilter\b[\s\S]*?\/>/g) ??
      [];
    expect(filters).toHaveLength(4);
    for (const filter of filters) expect(filter).toContain('fixed-options');
    expect(filters[0]).toContain(':model-value="state.form.controllerIds"');
    expect(filters[1]).toContain('v-model="state.form.responsibleIds"');
    expect(filters[2]).toContain('v-model="state.form.assigneeIds"');
    expect(filters[3]).toContain(
      'value => setCustomAttributeValue(definition.id, value)'
    );
    expect(
      declarations(
        modalSource,
        '.task-modal > .board-user-filter__options--fixed'
      )
    ).toEqual({ 'box-sizing': 'border-box' });
    expect(
      declarations(
        filterSource,
        '.board-user-filter__options--fixed[data-v-overlay-test]'
      )
    ).toEqual({ position: 'fixed', 'z-index': '9999', inset: 'auto' });
    // Прокрутка длинного списка сохраняется только внутри popup.
    expect(
      declarations(
        filterSource,
        '.board-user-filter__options[data-v-overlay-test]'
      )['overflow-y']
    ).toBe('auto');
    const filterTemplate = parse(filterSource).descriptor.template!.content;
    expect(filterTemplate).toContain(
      '<Teleport :disabled="!usesFixedOptions" :to="optionsTarget">'
    );
    expect(
      compileTemplate({
        filename: 'BoardUserFilter.vue',
        id: 'task-overlay-test',
        source: filterTemplate
      }).errors
    ).toEqual([]);
  });

  it('places a wide modal list in its own dialog and aligns it to the right of the field', async (): Promise<void> => {
    await withFilter(
      { dialog: true },
      async (controls, _updates, _viewport, dialog) => {
        expect(controls.optionsTarget).toBe(dialog);
        controls.handleOpenChange(true);
        await Vue.nextTick();
        expect(controls.usesFixedOptions).toBe(true);
        expect(controls.overlayStyle).toEqual({ left: '516px', top: '219px' });
        controls.handleOpenChange(false);
      }
    );
  });

  it('opens above a low field and follows window resize without leaving the viewport', async (): Promise<void> => {
    await withFilter(
      { dialog: true, anchor: { left: 1200, top: 580, width: 70, height: 34 } },
      async (controls, _updates, viewport) => {
        controls.handleOpenChange(true);
        await Vue.nextTick();
        expect(controls.overlayStyle).toEqual({ left: '936px', top: '185px' });
        Object.assign(viewport, { innerWidth: 900 });
        viewport.dispatchEvent(new Event('resize'));
        expect(controls.overlayStyle.left).toBe('556px');
        controls.handleOpenChange(false);
        Object.assign(viewport, { innerWidth: 700 });
        viewport.dispatchEvent(new Event('resize'));
        expect(controls.overlayStyle.left).toBe('556px');
      }
    );
  });

  it('keeps the complete popup inside a narrow viewport without growing the task column', async (): Promise<void> => {
    await withFilter(
      {
        dialog: true,
        width: 320,
        height: 520,
        anchor: { left: 270, top: 150, width: 40, height: 34 }
      },
      async controls => {
        controls.handleOpenChange(true);
        await Vue.nextTick();
        expect(controls.overlayStyle).toEqual({ left: '10px', top: '10px' });
        expect(
          declarations(
            filterSource,
            '.board-user-filter__options[data-v-overlay-test]'
          ).width
        ).toBe('min(334px, calc(100dvw - 20px))');
      }
    );
  });

  it('compensates for dialog offset and scaled coordinates', async (): Promise<void> => {
    await withFilter(
      { dialog: true, originX: 400, originY: 20, scale: 0.8 },
      async controls => {
        controls.handleOpenChange(true);
        await Vue.nextTick();
        expect(Number.parseFloat(controls.overlayStyle.left)).toBeCloseTo(
          228.5
        );
        expect(Number.parseFloat(controls.overlayStyle.top)).toBeCloseTo(
          248.75
        );
      }
    );
  });

  it('preserves the body target and left alignment for ordinary board filters', async (): Promise<void> => {
    await withFilter({}, async controls => {
      controls.handleOpenChange(true);
      await Vue.nextTick();
      expect(controls.optionsTarget).toBe('body');
      expect(controls.overlayStyle).toEqual({ left: '750px', top: '219px' });
    });
  });

  it('does not enable fixed positioning for consumers which did not request it', async (): Promise<void> => {
    await withFilter({ fixed: false, dialog: true }, async controls => {
      controls.handleOpenChange(true);
      await Vue.nextTick();
      expect(controls.usesFixedOptions).toBe(false);
      expect(controls.overlayStyle).toEqual({ left: '0px', top: '0px' });
    });
  });

  it('keeps multi-selection, search, clearing the query and reopening', async (): Promise<void> => {
    await withFilter({ dialog: true }, async (controls, updates) => {
      controls.handleOpenChange(true);
      controls.toggleUser('2');
      await Vue.nextTick();
      expect(updates[0]).toEqual(['1', '2']);
      controls.toggleUser('1');
      await Vue.nextTick();
      expect(updates[1]).toEqual(['2']);
      controls.state.search = '002';
      expect(controls.filteredUsers.map(user => user.key)).toEqual(['2']);
      controls.handleOpenChange(false);
      await Vue.nextTick();
      expect(controls.state.search).toBe('');
      controls.handleOpenChange(true);
      await Vue.nextTick();
      expect(controls.state.isOpened).toBe(true);
      expect(controls.filteredUsers).toHaveLength(2);
    });
  });

  it('keeps the task-card popup fixed in body with its existing right alignment', async (): Promise<void> => {
    await withFilter({ card: true, fixed: false }, async controls => {
      controls.toggleTaskCardFilter();
      await Vue.nextTick();
      expect(controls.usesFixedOptions).toBe(true);
      expect(controls.optionsTarget).toBe('body');
      expect(controls.overlayStyle).toEqual({ left: '516px', top: '219px' });
      controls.toggleTaskCardFilter();
    });
  });

  it('shows the same selected-user summary in read-only rows without changing assignments or swallowing row clicks', async (): Promise<void> => {
    await withFilter(
      { card: true, readOnly: true },
      async (controls, updates) => {
        controls.showSummary();
        await Vue.nextTick();
        expect(controls.state.isSummaryOpened).toBe(true);

        const click = new Event('click', { bubbles: true });
        controls.handleTaskCardClick(click);
        controls.toggleTaskCardFilter();
        controls.toggleUser('2');
        await Vue.nextTick();
        expect(click.cancelBubble).toBe(false);
        expect(controls.state.isOpened).toBe(false);
        expect(updates).toEqual([]);
      }
    );
  });

  it('keeps editable avatar clicks inside the user editor instead of opening the task', async (): Promise<void> => {
    await withFilter({ card: true }, async (controls, updates) => {
      const click = new Event('click', { bubbles: true });
      controls.handleTaskCardClick(click);
      await Vue.nextTick();
      expect(click.cancelBubble).toBe(true);
      expect(controls.state.isOpened).toBe(true);
      controls.toggleUser('2');
      expect(updates).toEqual([['1', '2']]);
    });
  });
});
