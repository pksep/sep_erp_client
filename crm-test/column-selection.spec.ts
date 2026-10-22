import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import {
  readColumnSelection,
  writeColumnSelection
} from '@/utils/table/column-selection-storage';

const downloads = vi.hoisted(() => ({ start: vi.fn() }));

vi.mock('@/stores/excel-downloads', () => ({
  useExcelDownloadsStore: (): typeof downloads => downloads
}));

enableAutoUnmount(afterEach);

const definitions = {
  number: { header: 'Номер' },
  name: { header: 'Название' },
  amount: { header: 'Сумма' }
};

/** Открывает настоящий общий компонент без запуска системной печати или очереди. */
async function panel(
  key: string
): Promise<ReturnType<typeof mount<typeof TableExcelExportControl>>> {
  const wrapper = mount(TableExcelExportControl, {
    props: {
      selectionKey: key,
      columnDefinitions: definitions,
      submitSelection: vi.fn(() => true)
    }
  });
  await wrapper.get('.table-excel-export-control__button').trigger('click');
  await flushPromises();

  return wrapper;
}

/** Возвращает последнее событие выбора, наблюдаемое таблицей страницы. */
function selection(
  wrapper: ReturnType<typeof mount<typeof TableExcelExportControl>>
): string[] {
  const event = wrapper.emitted('selectionChange')?.at(-1)?.[0];

  return event instanceof Set ? [...event] : [];
}

beforeEach((): void => {
  window.localStorage.clear();
  vi.clearAllMocks();
});

afterEach((): void => {
  vi.restoreAllMocks();
});

describe('Запоминание выбора столбцов', () => {
  it('сохраняет галочку сразу, переживает отмену и повторный монтаж без печати', async (): Promise<void> => {
    const wrapper = await panel('online:metall:print');
    await wrapper
      .get('[data-testid="TableExcelExport-TbodyRow1"]')
      .trigger('click');
    expect(
      JSON.parse(
        window.localStorage.getItem(
          'table-column-selection:online:metall:print'
        )!
      )
    ).toEqual(['name']);
    await wrapper
      .get('[data-testid="TableExcelExport-Buttons-Cancel"]')
      .trigger('click');
    expect(selection(wrapper)).toEqual([]);
    await wrapper.get('.table-excel-export-control__button').trigger('click');
    expect(selection(wrapper)).toEqual(['name']);
    expect(wrapper.props('submitSelection')).not.toHaveBeenCalled();
    wrapper.unmount();
    const restored = await panel('online:metall:print');
    expect(selection(restored)).toEqual(['name']);
    expect(downloads.start).not.toHaveBeenCalled();
  });

  it('разделяет страницы, виды таблиц и печать с Excel при переключении без перезагрузки', async (): Promise<void> => {
    const wrapper = await panel('online:metall:print');
    await wrapper
      .get('[data-testid="TableExcelExport-TbodyRow0"]')
      .trigger('click');
    await wrapper.setProps({ selectionKey: 'online:assembly:print' });
    expect(selection(wrapper)).toEqual([]);
    await wrapper
      .get('[data-testid="TableExcelExport-TbodyRow2"]')
      .trigger('click');
    await wrapper.setProps({ selectionKey: 'online:metall:print' });
    expect(selection(wrapper)).toEqual(['number']);
    const other = await panel('online:metall:excel');
    expect(selection(other)).toEqual([]);
    const otherPage = await panel('warehouse:metall:print');
    expect(selection(otherPage)).toEqual([]);
  });

  it('сохраняет явно пустой выбор и не запускает действие без столбцов', async (): Promise<void> => {
    const wrapper = await panel('empty');
    await wrapper
      .get('[data-testid="TableExcelExport-TbodyRow0"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="TableExcelExport-TbodyRow0"]')
      .trigger('click');
    wrapper.unmount();
    const restored = await panel('empty');
    expect(selection(restored)).toEqual([]);
    expect(
      restored
        .get('[data-testid="TableExcelExport-ExportButton"]')
        .attributes('disabled')
    ).toBeDefined();
    expect(window.localStorage.getItem('table-column-selection:empty')).toBe(
      '[]'
    );
  });

  it('не теряет выбор при поиске столбцов и восстанавливает самостоятельные панели', async (): Promise<void> => {
    const props = {
      selectionKey: 'legacy',
      columns: [
        { field: 1, label: 'Номер' },
        { field: 2, label: 'Название' }
      ],
      interactiveHeaders: false
    };
    const wrapper = mount(ExportTable, { props });
    await wrapper.get('[data-testid="ExportTable-TbodyRow1"]').trigger('click');
    await wrapper.get('input[type="text"]').setValue('Номер');
    expect(window.localStorage.getItem('table-column-selection:legacy')).toBe(
      '[2]'
    );
    await wrapper
      .get('[data-testid="ExportTable-Buttons-Cancel"]')
      .trigger('click');
    wrapper.unmount();
    const restored = mount(ExportTable, { props });
    expect(restored.emitted('unmount-select')?.at(-1)?.[0]).toEqual(
      new Set([2])
    );
  });

  it('ожидает доступные столбцы и не стирает настройки при загрузке или скрытии полей', async (): Promise<void> => {
    writeColumnSelection(
      'table-column-selection:delayed',
      new Set(['name', 'removed']),
      ['name', 'removed']
    );
    const wrapper = await panel('delayed');
    expect(selection(wrapper)).toEqual(['name']);
    await wrapper.setProps({ columnDefinitions: {} });
    expect(selection(wrapper)).toEqual([]);
    await wrapper.setProps({ columnDefinitions: definitions });
    expect(selection(wrapper)).toEqual(['name']);
    expect(window.localStorage.getItem('table-column-selection:delayed')).toBe(
      '["name","removed"]'
    );
  });

  it('не ломает выбор при повреждённом или запрещённом хранилище', async (): Promise<void> => {
    window.localStorage.setItem('table-column-selection:broken', '{broken');
    const wrapper = await panel('broken');
    expect(selection(wrapper)).toEqual([]);
    vi.spyOn(window.localStorage, 'setItem').mockImplementation((): never => {
      throw new Error('Storage denied');
    });
    await wrapper
      .get('[data-testid="TableExcelExport-TbodyRow1"]')
      .trigger('click');
    expect(selection(wrapper)).toEqual(['name']);
    await nextTick();
    expect(wrapper.props('submitSelection')).not.toHaveBeenCalled();
  });

  it('использует порядок таблицы и сохраняет числовые ключи без смешивания со строками', (): void => {
    writeColumnSelection('ordered', new Set([2, 1, 99]), [1, 2]);
    expect(readColumnSelection('ordered', [1, 2])).toEqual(new Set([1, 2]));
    expect(readColumnSelection('ordered', ['1', '2'])).toBeNull();
  });
});
