import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { compileStyle, parse } from '@vue/compiler-sfc';
import postcss from 'postcss';

describe('column settings layout', () => {
  it('sizes only the column-status popup by its content instead of the empty trigger', (): void => {
    const source = readFileSync(
      new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
      'utf8'
    );
    const { descriptor } = parse(source);
    const result = compileStyle({
      filename: 'ProjectPage.vue',
      id: 'data-v-status-test',
      scoped: true,
      source: descriptor.styles.find(style => style.scoped)!.content
    });
    expect(result.errors).toEqual([]);

    const stylesheet = postcss.parse(result.code);
    const declarations: Record<string, string> = {};
    let selector = '';
    stylesheet.walkRules(rule => {
      if (!rule.selector.includes('.column-popover__status[')) return;
      if (!rule.selector.includes('.filter-yui-kit__select-wrapper')) return;

      selector = rule.selector;
      rule.walkDecls(declaration => {
        declarations[declaration.prop] = declaration.value;
      });
    });

    // Настоящий scoped CSS должен достигать внутреннего списка стандартного компонента.
    expect(selector).toBe(
      '.column-popover__status[data-v-status-test] .filter-yui-kit__select-wrapper'
    );
    expect(declarations).toEqual({
      'box-sizing': 'border-box',
      width: 'max-content',
      'min-width': '100%'
    });
    expect(declarations).not.toHaveProperty('background');
    expect(declarations).not.toHaveProperty('color');
  });

  it('places the status selector after colors and before archive controls', (): void => {
    const source = readFileSync(
      new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
      'utf8'
    );
    const { descriptor, errors } = parse(source);

    expect(errors).toEqual([]);

    // Проверяем порядок в самом меню, а не положение одноимённых CSS-правил.
    const template = descriptor.template!.content;
    const menuStart = template.indexOf(
      'data-testid="ProjectPage-ColumnPopover"'
    );
    const menuEnd = template.indexOf(
      'data-testid="ProjectPage-ColumnDelete"',
      menuStart
    );
    const menu = template.slice(menuStart, menuEnd);
    const sharedSource = readFileSync(
      new URL(
        '../packages/erp-widgets/src/KanbanColumnSettings.vue',
        import.meta.url
      ),
      'utf8'
    );
    const sharedMenu = parse(sharedSource).descriptor.template!.content;
    const colors = sharedMenu.indexOf('class="column-popover__colors"');
    const actionsSlot = sharedMenu.indexOf('<slot />');
    const status = menu.indexOf('class="column-popover__status"');
    const divider = menu.indexOf('class="column-popover__divider"');

    expect(menuStart).toBeGreaterThan(-1);
    expect(menuEnd).toBeGreaterThan(menuStart);
    expect(colors).toBeGreaterThan(-1);
    expect(actionsSlot).toBeGreaterThan(colors);
    expect(status).toBeGreaterThan(-1);
    expect(divider).toBeGreaterThan(status);
    expect(menu).toContain(
      'v-permission-disabled="PROJECTS_PERMISSIONS.update"'
    );
    expect(menu).toContain(':options="columnStatusOptions"');
  });

  it('shows the selected status or an explicit unset label without a permanent heading', (): void => {
    const source = readFileSync(
      new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
      'utf8'
    );
    const { descriptor, errors } = parse(source);

    expect(errors).toEqual([]);

    // Проверяем публичные параметры штатного компонента только в фильтре колонки.
    const filter = descriptor.template!.content.match(
      /<YFilterTag\s[^>]*class="column-popover__status"[\s\S]*?\/>/
    )?.[0];

    expect(filter).toBeDefined();
    expect(filter).toContain('title=""');
    expect(filter).toContain('default-value="Не установлено"');
    expect(filter).toContain('aria-label="Статус колонки"');
    expect(filter).not.toContain('Не выбран');
    expect(filter).toContain(
      ':selected-values="col.status ? [col.status] : []"'
    );
    expect(filter).toContain('show-clear-button');
    expect(filter).toContain(
      '@change="values => setColumnStatus(col.id, values)"'
    );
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
