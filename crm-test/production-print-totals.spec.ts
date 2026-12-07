import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { compile, defineComponent } from 'vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import {
  getVisibleExcelColumnDefinitions,
  ProductionTaskUserExcelExportColumnDefinitions,
  ProductionTaskEquipmentExcelExportColumnDefinitions,
  ProductionTaskAssemblyOperationExcelExportColumnDefinitions,
  ProductionTaskMetalOperationExcelExportColumnDefinitions,
  tablesEnumConfig
} from '@pksep/zod-shared';

const { print } = vi.hoisted(() => ({ print: vi.fn() }));

vi.mock('@/utils/print/print-element-in-page', () => ({
  printElementInPage: print
}));

enableAutoUnmount(afterEach);

describe('Опубликованный контракт выбора столбцов Excel', (): void => {
  it.each([
    ProductionTaskUserExcelExportColumnDefinitions,
    ProductionTaskEquipmentExcelExportColumnDefinitions,
    ProductionTaskAssemblyOperationExcelExportColumnDefinitions,
    ProductionTaskMetalOperationExcelExportColumnDefinitions
  ])('сохраняет три видимые просрочки ПЗ', definitions => {
    const fields = [
      tablesEnumConfig.workStartReadinessDelay,
      tablesEnumConfig.calculatedStartTimeDelay,
      tablesEnumConfig.productionDelay
    ];

    // Используем установленный пакет из npm и те же ключи, что colgroup таблиц.
    expect(
      Object.keys(getVisibleExcelColumnDefinitions(definitions, fields))
    ).toEqual(fields);
  });
});

describe('Итоги производственных таблиц в печатной копии', (): void => {
  it.each([
    'ProductionTask/ExecutiveEquipment',
    'ProductionTask/ExecutiveContent',
    'ProductionTask/ExecutiveTableNew',
    'OnlineBoard/OperationTable',
    'OnlineBoard/OperationTableProduction',
    'OnlineBoard/OperationTableProductionMO'
  ])(
    'сохраняет итог и выбранные столбцы для %s',
    async (path): Promise<void> => {
      print.mockClear();
      const source = readFileSync(
        resolve('src/components', `${path}.vue`),
        'utf8'
      );
      const marker = source.indexOf('data-print-summary');
      const start = source.lastIndexOf('<YTableRow', marker);
      const end =
        source.indexOf('</YTableRow>', marker) + '</YTableRow>'.length;
      const summary = source.slice(start, end);
      const component = defineComponent({
        components: {
          YTableRow: { template: '<tr><slot /></tr>' },
          YTableTd: { template: '<td><slot /></td>' }
        },
        render: compile(`<table>
        <colgroup><col class="no-print" /><col class="no-print" /><col data-column-select-key="name" /><col data-column-select-key="totalTime" /><col data-column-select-key="totalRemainingTime" /></colgroup>
        <thead><tr><th class="no-print"></th><th class="no-print"></th><th data-column-select-key="name">Наименование</th><th data-column-select-key="totalTime">Время</th><th data-column-select-key="totalRemainingTime">Остаток</th></tr></thead>
        <tbody><tr><td class="no-print">Перемещение</td><td class="no-print">Меню</td><td data-column-select-key="name">Деталь</td><td data-column-select-key="totalTime">00:25</td><td data-column-select-key="totalRemainingTime">00:15</td></tr>${summary}</tbody>
      </table>`),
        /** Отрисовывает настоящую строку итога с объединённой подписью и двумя значениями. */
        setup(): object {
          return {
            items: [{}],
            positions: [{}],
            props: { items: [{}] },
            hasAdditionalRows: false,
            additionalRows: [],
            resultRowCells: [
              { key: 'summary', colspan: 3, value: 'Итого:', classes: [] },
              { key: 'totalTime', colspan: 1, value: '00:25', classes: [] },
              {
                key: 'totalRemainingTime',
                colspan: 1,
                value: '00:15',
                classes: []
              }
            ]
          };
        }
      });
      const wrapper = mount(component, { attachTo: document.body });
      const original = wrapper.html();

      // Все доступные поля: служебные столбцы исчезают, подпись и оба итога остаются.
      await printTableSafely({
        printable: wrapper.element,
        type: 'html',
        columnSelection: new Set(['name', 'totalTime', 'totalRemainingTime'])
      });
      const all: HTMLElement = print.mock.calls[0][0].printable;
      const allSummary = all.querySelector<HTMLTableRowElement>(
        '[data-print-summary]'
      );
      expect(allSummary?.textContent).toContain('Итого:');
      expect(
        Array.from(allSummary?.cells ?? []).map(cell => cell.colSpan)
      ).toEqual([1, 1, 1]);
      expect(allSummary?.textContent).toContain('00:25');
      expect(allSummary?.textContent).toContain('00:15');
      expect(all.querySelector('.no-print')).toBeNull();

      // Частичный выбор: исключаем итог времени вместе с его колонкой, остаток сохраняется.
      await printTableSafely({
        printable: wrapper.element,
        type: 'html',
        columnSelection: new Set(['name', 'totalRemainingTime'])
      });
      const selected: HTMLElement = print.mock.calls[1][0].printable;
      const selectedSummary = selected.querySelector<HTMLTableRowElement>(
        '[data-print-summary]'
      );
      expect(selectedSummary?.textContent).toContain('Итого:');
      expect(selectedSummary?.textContent).not.toContain('00:25');
      expect(selectedSummary?.textContent).toContain('00:15');
      expect(
        Array.from(selectedSummary?.cells ?? []).map(cell => cell.colSpan)
      ).toEqual([1, 1]);
      expect(wrapper.html()).toBe(original);
    }
  );
});
