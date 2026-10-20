import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { compileStyle, compileTemplate, parse } from '@vue/compiler-sfc';
import postcss from 'postcss';
import {
  COLUMN_MOVE_PERMISSION_OPTIONS,
  normalizeColumnMovePermission
} from '../src/views/TaskBoard/utils/column-permissions';

describe('outgoing column permission controls', () => {
  it('leaves a 12px gap below permission before the archive divider', (): void => {
    const path = '../src/views/TaskBoard/ProjectPage.vue';
    const { descriptor } = parse(
      readFileSync(new URL(path, import.meta.url), 'utf8')
    );
    const compiled = compileStyle({
      filename: path,
      id: 'column-spacing',
      source: descriptor.styles[0].content,
      scoped: true
    });
    expect(compiled.errors).toEqual([]);
    let margin = '';
    postcss.parse(compiled.code).walkRules(rule => {
      if (!rule.selector.startsWith('.column-popover__divider[')) return;
      rule.walkDecls('margin', declaration => {
        margin = declaration.value;
      });
    });
    expect(margin).toBe('12px 0 10px');
  });

  it('offers exactly two standard choices and defaults old columns to any actions', (): void => {
    expect(COLUMN_MOVE_PERMISSION_OPTIONS.map(option => option.value)).toEqual([
      'Любые действия',
      'Могут двигать только контроллеры'
    ]);
    expect(normalizeColumnMovePermission(undefined)).toBe('any_actions');
    expect(normalizeColumnMovePermission(null)).toBe('any_actions');
    expect(normalizeColumnMovePermission('creators_only')).toBe(
      'creators_only'
    );
  });

  it('places a standard single-value filter after status and before archive controls', (): void => {
    const source = readFileSync(
      new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
      'utf8'
    );
    const { descriptor } = parse(source);
    expect(
      compileTemplate({
        filename: 'ProjectPage.vue',
        id: 'column-permissions',
        source: descriptor.template!.content
      }).errors
    ).toEqual([]);
    const menu = descriptor.template!.content.slice(
      descriptor.template!.content.indexOf(
        'data-testid="ProjectPage-ColumnPopover"'
      )
    );
    const permissionIndex = menu.indexOf('>Разрешение</div>');
    expect(permissionIndex).toBeGreaterThan(
      menu.indexOf('>Статус колонки</div>')
    );
    expect(permissionIndex).toBeLessThan(
      menu.indexOf('ProjectPage-ColumnDelete')
    );
    const filter = menu.slice(
      permissionIndex,
      menu.indexOf('<hr', permissionIndex)
    );
    expect(filter).toContain('<YBaseFilter');
    expect(filter).toContain('default-option="Любые действия"');
    expect(filter).toContain(
      ':model-value="normalizeColumnMovePermission(col.movePermission)"'
    );
    expect(filter).not.toContain('is-posible-to-clear');
    expect(filter).not.toContain('multiply');
  });
});
