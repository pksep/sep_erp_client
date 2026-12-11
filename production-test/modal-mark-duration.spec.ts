import { readFileSync } from 'node:fs';
import { compile } from '@vue/compiler-dom';
import { mount } from '@vue/test-utils';
import * as Vue from 'vue';
import { describe, expect, it } from 'vitest';
import { getDurationFromMinutes } from '@/utils/time';
import ru from '@/langs/ru';

const source = readFileSync('src/components/Sclad/ModalMark.vue', 'utf8');

/** Компилирует таблицу времени из шаблона формы. */
function compileTimeTable(testId: string): Vue.RenderFunction {
  const start = source.lastIndexOf(
    '<div',
    source.indexOf(`data-testid="${testId}"`)
  );
  const end = source.indexOf('</div>', source.indexOf('</YTable>', start));

  // Заменяем компоненты YUI на HTML, чтобы проверить значения ячеек.
  const template = source
    .slice(start, end + '</div>'.length)
    .replace(/<template #[^>]+>/g, '<div>')
    .replace(/<\/template>/g, '</div>')
    .replace(/<(\/?)Y\w+/g, '<$1div')
    .replace(/<col(?:\s[^>]*)?\s*\/>/g, '');

  return new Function(
    'Vue',
    compile(template, { prefixIdentifiers: true }).code
  )(Vue);
}

describe('mark duration tables and assembly export label', () => {
  it('formats both rows after calculating their unrounded totals', () => {
    const wrapper = mount({
      data: () => ({
        state: {
          operationExecutionTime: { preTime: 1, helperTime: 0, mainTime: 0.5 },
          oldMainTime: 0.5,
          actualKol: 3
        },
        getDurationFromMinutes
      }),
      render: compileTimeTable('ModalMark-Time1Operation')
    });

    expect(
      wrapper.get('[data-testid="ModalMark-Time1Operation-Title"]').text()
    ).toBe('Расчетное время (чч:мм)');
    const cells = wrapper.findAll(
      '[data-testid="ModalMark-Time1TableBody-TableRow"] > div, [data-testid="ModalMark-Time2TableBody-TableRow"] > div'
    );
    expect(cells.map(cell => cell.text())).toEqual([
      'На 1 шт',
      '00:01',
      '00:00',
      '00:01',
      '00:02',
      'На партию',
      '00:01',
      '00:00',
      '00:02',
      '00:03'
    ]);
  });

  it.each([
    {
      state: {
        operationExecutionTime: { preTime: 1, helperTime: 0, mainTime: 0.1 },
        executionTime: 1.1,
        actualKol: 1
      },
      perItem: ['00:01', '00:00', '00:00', '00:01'],
      perBatch: ['00:01', '00:00', '00:00', '00:01']
    },
    {
      state: {
        operationExecutionTime: { preTime: 1, helperTime: 0.4, mainTime: 0.1 },
        executionTime: 2.5,
        actualKol: 3
      },
      perItem: ['00:01', '00:00', '00:00', '00:02'],
      perBatch: ['00:01', '00:01', '00:00', '00:03']
    }
  ])(
    'formats actual times for $state.actualKol item(s)',
    ({ state, perItem, perBatch }) => {
      const wrapper = mount({
        data: () => ({ state, getDurationFromMinutes }),
        render: compileTimeTable('ModalMark-Time3Operation')
      });

      expect(
        wrapper.get('[data-testid="ModalMark-Time3Operation"] > span').text()
      ).toBe('Фактическое время (чч:мм)');

      const cells = wrapper.findAll(
        '[data-testid="ModalMark-Time3TableBody-TableRow"] > div, [data-testid="ModalMark-Time4TableBody-TableRow"] > div'
      );

      expect(cells.map(cell => cell.text())).toEqual([
        'На 1 шт',
        ...perItem,
        'На партию',
        ...perBatch
      ]);
    }
  );

  it('provides the assembly export column translation', () => {
    expect(ru.assembleTable.workStartReadinessDelay).toBe(
      'Просрочка готовности начала работ, чч:мм'
    );
  });
});
