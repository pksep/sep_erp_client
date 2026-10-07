import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { compileStyle, compileTemplate, parse } from '@vue/compiler-sfc';
import postcss from 'postcss';

const source = readFileSync(
  new URL('../src/views/TaskBoard/ModalTaskTime.vue', import.meta.url),
  'utf8'
);
const { descriptor, errors } = parse(source);
const actions = descriptor.template!.content
  .split('<div class="task-time-modal__buttons">')[1]
  .split('</div>')[0];
const buttons = actions.match(/<YButton\b[\s\S]*?<\/YButton>/g) ?? [];

describe('task time modal standard buttons', () => {
  it('uses the standard small button size and form variants', (): void => {
    expect(errors).toEqual([]);
    expect(buttons).toHaveLength(2);

    const compiled = compileTemplate({
      filename: 'ModalTaskTime.vue',
      id: 'data-v-time-buttons',
      source: descriptor.template!.content
    });
    expect(compiled.errors).toEqual([]);

    // Маленький штатный размер и отступы задаёт библиотека, не локальный CSS.
    expect(buttons[0]).toContain('size="small"');
    expect(buttons[0]).toContain('type="outline"');
    expect(buttons[0]).toContain('Отменить');
    expect(buttons[1]).toContain('size="small"');
    expect(buttons[1]).toContain('type="primary"');
    expect(buttons[1]).toContain('Добавить');
    expect(actions).not.toContain('ghost');
    expect(source).not.toContain('SizesEnum');
  });

  it('keeps standard spacing without overriding the button geometry', (): void => {
    const compiled = compileStyle({
      filename: 'ModalTaskTime.vue',
      id: 'data-v-time-buttons',
      scoped: true,
      source: descriptor.styles[0].content
    });
    expect(compiled.errors).toEqual([]);

    const declarations: Record<string, string> = {};
    const stylesheet = postcss.parse(compiled.code);
    stylesheet.walkRules(rule => {
      // Локально оформляется только группа, не внутренности YButton.
      expect(rule.selector).not.toMatch(/button-yui-kit|:deep|\bbutton\b/);
      if (rule.selector !== '.task-time-modal__buttons[data-v-time-buttons]') {
        return;
      }

      rule.walkDecls(declaration => {
        declarations[declaration.prop] = declaration.value;
      });
    });

    expect(declarations).toEqual({
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'flex-end',
      gap: '12px'
    });
  });

  it('preserves cancel, save, permission and submission guards', (): void => {
    expect(buttons[0]).toContain('@click="handleClose"');
    expect(buttons[1]).toContain('@click="handleSave"');
    expect(buttons[1]).toContain(
      'v-permission-disabled="PROJECTS_PERMISSIONS.create"'
    );
    expect(buttons[1]).toContain(':aria-busy="props.isSaving"');
    expect(buttons[1]).toContain(
      ':disabled="props.isSaving || !durationMinutes"'
    );
  });
});
