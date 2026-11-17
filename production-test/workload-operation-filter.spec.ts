import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount,
  VueWrapper
} from '@vue/test-utils';
import { nextTick } from 'vue';
import { EnumSubdivision, StockOrderType } from '@pksep/zod-shared';
import type {
  IWorkloadByEntityResponse,
  WorkloadByEntityDtoZodType
} from '@pksep/zod-shared';
import type { IRangeForDatePicker } from '@pksep/yui';
import WorkloadBody from '@/components/ProductionTask/Workload/WorkloadBody.vue';
import type { IWorkloadItem } from '@/components/ProductionTask/Workload/interface';
import FilterSubdivision from '@/UI/Filters/FilterSubdivision.vue';
import FilterTypeOperation from '@/UI/Filters/FilterTypeOperation.vue';

const api = vi.hoisted(() => ({
  fetchWorkloadByEntity: vi.fn(),
  getAllTypeOperations: vi.fn(),
  showMessage: vi.fn()
}));

vi.mock('@/api/production-task', () => ({
  default: () => ({ fetchWorkloadByEntity: api.fetchWorkloadByEntity })
}));

vi.mock('@/api/operation', () => ({
  default: () => ({ getAllTypeOperations: api.getAllTypeOperations })
}));

vi.mock('@/utils/helpers/show-message', () => ({
  showMessage: api.showMessage
}));

enableAutoUnmount(afterEach);

/** Монтирует настоящий сценарий фильтров без отрисовки тяжёлой таблицы. */
const mountWorkload = (): VueWrapper => {
  // События базового фильтра сохраняют контракт YUI с обновлением модели.
  return shallowMount(WorkloadBody, {
    global: {
      stubs: {
        FilterTypeOperation: false,
        FilterSubdivision: false,
        YBaseFilter: {
          name: 'YBaseFilter',
          props: ['modelValue', 'options', 'disabled'],
          emits: ['update:modelValue', 'change', 'unmount-open'],
          template: '<div />'
        }
      }
    }
  });
};

/** Выбирает или очищает фильтр в том же порядке событий, что и YBaseFilter. */
const selectFilter = async (
  filter: VueWrapper,
  value: string
): Promise<void> => {
  // Базовый компонент отправляет change после обновления v-model.
  filter.vm.$emit('update:modelValue', value);
  await nextTick();
  filter.vm.$emit('change', value);
  await flushPromises();
};

beforeEach((): void => {
  vi.resetAllMocks();
  localStorage.clear();
  api.fetchWorkloadByEntity.mockResolvedValue([]);
  api.getAllTypeOperations.mockResolvedValue([
    { id: 7, name: 'Токарная' },
    { id: 8, name: 'Сборка' }
  ]);
});

afterEach((): void => {
  vi.restoreAllMocks();
});

describe('Фильтр типа операции в загрузке', () => {
  it('сохраняет табель исполнителя из ответа для подстановки в задачу проектов', async (): Promise<void> => {
    api.fetchWorkloadByEntity.mockResolvedValue([
      {
        responsibleInfo: { id: 41, login: 'Иванов', tabel: '0007' },
        operationWorkload: []
      }
    ]);
    const wrapper = mountWorkload();
    await flushPromises();
    wrapper.getComponent({ name: 'YSwitch' }).vm.$emit('change', {
      value: 'По исполнителю'
    });
    await flushPromises();

    expect(
      wrapper.getComponent({ name: 'WorkloadTable' }).props('items')[0].executer
    ).toEqual({
      id: 41,
      label: 'Иванов',
      tabel: '0007'
    });
  });

  it('загружает справочник, передаёт числовой id и снимает ограничение при очистке', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();

    const filter = wrapper
      .getComponent(FilterTypeOperation)
      .getComponent({ name: 'YBaseFilter' });

    expect(api.getAllTypeOperations).toHaveBeenCalledWith(true);
    expect(filter.props('options')).toEqual([
      { key: '7', value: 'Токарная' },
      { key: '8', value: 'Сборка' }
    ]);
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith({
      entityType: StockOrderType.metall,
      subdivision: null,
      typeOperationId: null,
      range: { start: expect.any(String), end: expect.any(String) }
    });

    await selectFilter(filter, '7');
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({ typeOperationId: 7 })
    );

    await selectFilter(filter, '');
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({ typeOperationId: null })
    );
  });

  it.each([
    ['По исполнителю', StockOrderType.ass],
    ['По оборудованию', StockOrderType.metall]
  ] as const)(
    'совмещает подразделение с типом операции, очисткой и повтором после ошибки в режиме %s',
    async (label, entityType): Promise<void> => {
      const wrapper = mountWorkload();
      expect(wrapper.getComponent(FilterSubdivision).props('disabled')).toBe(
        true
      );
      await flushPromises();
      wrapper.getComponent({ name: 'YSwitch' }).vm.$emit('change', {
        value: label
      });
      await flushPromises();

      const operationFilter = wrapper
        .getComponent(FilterTypeOperation)
        .getComponent({ name: 'YBaseFilter' });
      const subdivisionFilter = wrapper
        .getComponent(FilterSubdivision)
        .getComponent({ name: 'YBaseFilter' });

      expect(subdivisionFilter.props('disabled')).toBe(false);
      await selectFilter(operationFilter, '8');
      api.fetchWorkloadByEntity.mockRejectedValueOnce(new Error('Сбой сети'));
      await selectFilter(subdivisionFilter, EnumSubdivision.Assemble);

      const table = wrapper.getComponent({ name: 'WorkloadTable' });
      expect(table.props('isFetchError')).toBe(true);
      table.vm.$emit('unmount-refresh');
      await flushPromises();

      expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
        expect.objectContaining({
          entityType,
          subdivision: EnumSubdivision.Assemble,
          typeOperationId: 8
        })
      );
      expect(table.props('isFetchError')).toBe(false);

      await selectFilter(subdivisionFilter, '');
      expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
        expect.objectContaining({ subdivision: null, typeOperationId: 8 })
      );
      await selectFilter(subdivisionFilter, EnumSubdivision.Assemble);
      await selectFilter(operationFilter, '');
      expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
        expect.objectContaining({
          subdivision: EnumSubdivision.Assemble,
          typeOperationId: null
        })
      );
    }
  );

  it('сбрасывает фильтры при смене режима и сохраняет поисковый запрос', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    const operationFilter = wrapper
      .getComponent(FilterTypeOperation)
      .getComponent({ name: 'YBaseFilter' });

    table.vm.$emit('unmount-search', 'станок');
    await selectFilter(operationFilter, '7');
    const switchControl = wrapper.getComponent({ name: 'YSwitch' });
    switchControl.vm.$emit('change', { value: 'По исполнителю' });
    await flushPromises();

    expect(operationFilter.props('modelValue')).toBe('');
    expect(table.props('searchValue')).toBe('станок');

    await selectFilter(operationFilter, '8');
    await selectFilter(
      wrapper
        .getComponent(FilterSubdivision)
        .getComponent({ name: 'YBaseFilter' }),
      EnumSubdivision.Assemble
    );
    api.fetchWorkloadByEntity.mockClear();
    switchControl.vm.$emit('change', { value: 'По оборудованию' });
    await flushPromises();

    expect(api.fetchWorkloadByEntity).toHaveBeenCalledTimes(1);
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entityType: StockOrderType.metall,
        subdivision: null,
        typeOperationId: null
      })
    );
    expect(
      wrapper.getComponent(FilterSubdivision).props('modelValue')
    ).toBeNull();
    expect(wrapper.getComponent(FilterSubdivision).props('disabled')).toBe(
      false
    );
    expect(table.props('searchValue')).toBe('станок');
  });

  it('сохраняет сортировку ресурсов и полную сумму часов по их операциям', async (): Promise<void> => {
    api.fetchWorkloadByEntity.mockResolvedValue([
      {
        responsibleInfo: { id: 1, name: 'Якорный станок' },
        operationWorkload: [
          {
            typeOperationId: 7,
            operationName: 'Токарная',
            debt: false,
            positionsByDate: [
              {
                workDate: '2026-10-30',
                positions: {
                  startWorkloadMinutes: 480,
                  normHours: 60,
                  deltaTime: 10,
                  datesToCheck: []
                }
              }
            ]
          },
          {
            typeOperationId: 8,
            operationName: 'Сверление',
            debt: true,
            positionsByDate: [
              {
                workDate: '2026-10-30',
                positions: {
                  startWorkloadMinutes: 0,
                  normHours: 30,
                  deltaTime: -20,
                  datesToCheck: []
                }
              }
            ]
          }
        ]
      },
      {
        responsibleInfo: { id: 2, name: 'Автомат' },
        operationWorkload: []
      }
    ]);
    const wrapper = mountWorkload();
    await flushPromises();

    await selectFilter(
      wrapper
        .getComponent(FilterTypeOperation)
        .getComponent({ name: 'YBaseFilter' }),
      '7'
    );

    const items: IWorkloadItem[] = wrapper
      .getComponent({ name: 'WorkloadTable' })
      .props('items');
    expect(items.map(item => item.executer.label)).toEqual([
      'Автомат',
      'Якорный станок'
    ]);
    expect(items[1].operations).toHaveLength(2);
    expect(items[1].days).toEqual([
      {
        workDate: '2026-10-30',
        startWorkloadMinutes: 480,
        normHours: 90,
        deltaTime: -10,
        datesToCheck: []
      }
    ]);
  });

  it('позволяет повторно загрузить справочник после ошибки', async (): Promise<void> => {
    api.getAllTypeOperations.mockRejectedValueOnce(new Error('Сбой сети'));
    const wrapper = mountWorkload();
    await flushPromises();

    const filter = wrapper
      .getComponent(FilterTypeOperation)
      .getComponent({ name: 'YBaseFilter' });
    expect(filter.props('disabled')).toBe(false);
    expect(api.showMessage).toHaveBeenCalledWith(
      '',
      'Не удалось загрузить типы операций',
      'e'
    );

    filter.vm.$emit('unmount-open', true);
    await flushPromises();

    expect(api.getAllTypeOperations).toHaveBeenCalledTimes(2);
    expect(filter.props('options')).toHaveLength(2);
  });
});

/** Возвращает значения на границах запрошенного диапазона, как сервер загрузки. */
const getPageResponse = (
  dto: WorkloadByEntityDtoZodType
): IWorkloadByEntityResponse[] => {
  // Задолженность следующих страниц намеренно отличается от исходной.
  return [
    {
      responsibleInfo: { id: 1, name: 'Станок' },
      deltaByDate: [],
      operationWorkload: [
        {
          typeOperationId: 7,
          operationName: 'Токарная',
          debt: dto.range.start.slice(0, 10) !== '2026-10-30',
          positionsByDate: [dto.range.start, dto.range.end].map(date => ({
            workDate: date.slice(0, 10),
            positions: {
              normHours: 60,
              startWorkloadMinutes: 480,
              deltaTime: 0,
              datesToCheck: []
            }
          }))
        }
      ]
    }
  ];
};

describe('Пагинация дней загрузки', () => {
  beforeEach((): void => {
    // Проверяем переход месяца при работающих настоящих промисах и таймерах.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 9, 30, 12));
    api.fetchWorkloadByEntity.mockImplementation(
      async (
        dto: WorkloadByEntityDtoZodType
      ): Promise<IWorkloadByEntityResponse[]> => getPageResponse(dto)
    );
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  it('запрашивает первые 14 дней и добавляет непересекающиеся партии с сохранением часов и задолженности', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });

    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: {
          start: '2026-10-30 00:00:00',
          end: '2026-11-12 23:59:59'
        }
      })
    );
    expect(table.props('dates')).toHaveLength(14);
    const firstItems: IWorkloadItem[] = table.props('items');

    table.vm.$emit('unmount-paginate');
    await flushPromises();

    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: {
          start: '2026-11-13 00:00:00',
          end: '2026-11-26 23:59:59'
        }
      })
    );
    const items: IWorkloadItem[] = table.props('items');
    expect(table.props('dates')).toHaveLength(28);
    expect(items[0].days.slice(0, 2)).toEqual(firstItems[0].days);
    expect(items[0].days).toHaveLength(4);
    expect(items[0].operations[0].isDebt).toBe(false);

    table.vm.$emit('unmount-paginate');
    await flushPromises();
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: {
          start: '2026-11-27 00:00:00',
          end: '2026-12-10 23:59:59'
        }
      })
    );
    expect(table.props('dates')).toHaveLength(42);
  });

  it.each([
    ['По исполнителю', StockOrderType.ass],
    ['По оборудованию', StockOrderType.metall]
  ] as const)(
    'не дублирует запросы observer и сохраняет фильтры и строки при подгрузке в режиме %s',
    async (label, entityType): Promise<void> => {
      const wrapper = mountWorkload();
      await flushPromises();
      wrapper.getComponent({ name: 'YSwitch' }).vm.$emit('change', {
        value: label
      });
      await flushPromises();
      await selectFilter(
        wrapper
          .getComponent(FilterSubdivision)
          .getComponent({ name: 'YBaseFilter' }),
        EnumSubdivision.Assemble
      );
      await selectFilter(
        wrapper
          .getComponent(FilterTypeOperation)
          .getComponent({ name: 'YBaseFilter' }),
        '7'
      );

      let resolvePage: (value: IWorkloadByEntityResponse[]) => void;
      api.fetchWorkloadByEntity.mockImplementationOnce(
        () =>
          new Promise<IWorkloadByEntityResponse[]>(resolve => {
            resolvePage = resolve;
          })
      );
      api.fetchWorkloadByEntity.mockClear();
      const table = wrapper.getComponent({ name: 'WorkloadTable' });
      const previousItems = table.props('items');
      table.vm.$emit('unmount-search', 'станок');
      table.vm.$emit('unmount-paginate');
      table.vm.$emit('unmount-paginate');
      await nextTick();

      expect(api.fetchWorkloadByEntity).toHaveBeenCalledTimes(1);
      expect(table.props('isLoading')).toBe(false);
      expect(table.props('isPaginating')).toBe(true);
      expect(table.props('pendingDates')).toHaveLength(14);
      expect(table.props('items')).toEqual(previousItems);
      expect(table.props('searchValue')).toBe('станок');
      const dto: WorkloadByEntityDtoZodType =
        api.fetchWorkloadByEntity.mock.calls[0][0];
      expect(dto).toMatchObject({
        entityType,
        subdivision: EnumSubdivision.Assemble,
        typeOperationId: 7
      });

      resolvePage(getPageResponse(dto));
      await flushPromises();
      expect(table.props('isPaginating')).toBe(false);
      expect(table.props('pendingDates')).toEqual([]);
    }
  );

  it('повторяет неудавшуюся страницу без пропуска дат и без ошибки всей таблицы', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    const previousItems = table.props('items');
    api.fetchWorkloadByEntity.mockRejectedValueOnce(new Error('Сбой сети'));
    table.vm.$emit('unmount-paginate');
    await flushPromises();

    const failedRequest = api.fetchWorkloadByEntity.mock.lastCall[0];
    expect(table.props('isFetchError')).toBe(false);
    expect(table.props('isPaginationError')).toBe(true);
    expect(table.props('items')).toEqual(previousItems);
    expect(table.props('dates')).toHaveLength(14);
    expect(table.props('pendingDates')).toEqual([]);

    table.vm.$emit('unmount-paginate');
    await flushPromises();
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(failedRequest);
    expect(table.props('isPaginationError')).toBe(false);
    expect(table.props('dates')).toHaveLength(28);
  });

  it('сбрасывает диапазон при смене фильтра и игнорирует ответ старой страницы', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    let resolvePage: (value: IWorkloadByEntityResponse[]) => void;
    api.fetchWorkloadByEntity.mockImplementationOnce(
      () =>
        new Promise<IWorkloadByEntityResponse[]>(resolve => {
          resolvePage = resolve;
        })
    );
    table.vm.$emit('unmount-paginate');
    const oldRequest = api.fetchWorkloadByEntity.mock.lastCall[0];
    await selectFilter(
      wrapper
        .getComponent(FilterTypeOperation)
        .getComponent({ name: 'YBaseFilter' }),
      '7'
    );

    resolvePage(getPageResponse(oldRequest));
    await flushPromises();
    expect(table.props('dates')).toHaveLength(14);
    expect(table.props('isPaginating')).toBe(false);
    expect(table.props('pendingDates')).toEqual([]);
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        typeOperationId: 7,
        range: {
          start: '2026-10-30 00:00:00',
          end: '2026-11-12 23:59:59'
        }
      })
    );
  });

  it('не запрашивает следующие дни для пустой выборки', async (): Promise<void> => {
    api.fetchWorkloadByEntity.mockResolvedValue([]);
    const wrapper = mountWorkload();
    await flushPromises();
    wrapper
      .getComponent({ name: 'WorkloadTable' })
      .vm.$emit('unmount-paginate');
    await flushPromises();

    expect(api.fetchWorkloadByEntity).toHaveBeenCalledTimes(1);
  });

  it('ограничивает первую партию коротким периодом, включая оба граничных дня', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const calendar = wrapper.getComponent({ name: 'YCalendar' });
    expect(calendar.props('range')).toEqual({ start: null, end: null });
    calendar.vm.$emit('change', {
      start: new Date(2026, 10, 1),
      end: new Date(2026, 10, 3)
    });
    await flushPromises();

    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: {
          start: '2026-11-01 00:00:00',
          end: '2026-11-03 23:59:59'
        }
      })
    );
    expect(table.props('dates')).toEqual([
      '2026-11-01',
      '2026-11-02',
      '2026-11-03'
    ]);
    expect(table.props('hasMoreDates')).toBe(false);
    api.fetchWorkloadByEntity.mockClear();
    table.vm.$emit('unmount-paginate');
    await flushPromises();
    expect(api.fetchWorkloadByEntity).not.toHaveBeenCalled();
  });

  it('обрезает последнюю партию по концу периода и сохраняет возможность повтора после ошибки', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    wrapper.getComponent({ name: 'YCalendar' }).vm.$emit('change', {
      start: new Date(2026, 9, 31),
      end: new Date(2026, 10, 15)
    });
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    expect(table.props('hasMoreDates')).toBe(true);
    expect(table.props('dates')).toHaveLength(14);
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: {
          start: '2026-10-31 00:00:00',
          end: '2026-11-13 23:59:59'
        }
      })
    );

    api.fetchWorkloadByEntity.mockRejectedValueOnce(new Error('Сбой сети'));
    table.vm.$emit('unmount-paginate');
    await flushPromises();
    expect(table.props('hasMoreDates')).toBe(true);
    expect(table.props('isPaginationError')).toBe(true);

    table.vm.$emit('unmount-paginate');
    await flushPromises();
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: {
          start: '2026-11-14 00:00:00',
          end: '2026-11-15 23:59:59'
        }
      })
    );
    expect(table.props('dates')).toHaveLength(16);
    expect(table.props('hasMoreDates')).toBe(false);
    expect(table.props('isPaginationError')).toBe(false);
    api.fetchWorkloadByEntity.mockClear();
    table.vm.$emit('unmount-paginate');
    await flushPromises();
    expect(api.fetchWorkloadByEntity).not.toHaveBeenCalled();
  });

  it('сохраняет календарные дни и восстанавливает их до первого запроса при повторном открытии', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    wrapper.getComponent({ name: 'YCalendar' }).vm.$emit('change', {
      start: new Date(2026, 10, 1, 15),
      end: new Date(2026, 10, 2, 23, 59)
    });
    await flushPromises();
    expect(
      JSON.parse(localStorage.getItem('production-workload-range'))
    ).toEqual({
      start: '2026-11-01',
      end: '2026-11-02'
    });
    wrapper.unmount();
    api.fetchWorkloadByEntity.mockClear();

    const reopened = mountWorkload();
    await flushPromises();
    expect(reopened.getComponent({ name: 'YCalendar' }).props('range')).toEqual(
      {
        start: new Date(2026, 10, 1),
        end: new Date(2026, 10, 2)
      }
    );
    expect(api.fetchWorkloadByEntity).toHaveBeenCalledTimes(1);
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: {
          start: '2026-11-01 00:00:00',
          end: '2026-11-02 23:59:59'
        }
      })
    );
  });

  it.each([null, { start: null, end: null }])(
    'удаляет сохранённый период при очистке %j и возвращает загрузку от сегодняшнего дня',
    async (emptyRange: IRangeForDatePicker | null): Promise<void> => {
      localStorage.setItem(
        'production-workload-range',
        JSON.stringify({ start: '2026-11-01', end: '2026-11-02' })
      );
      const wrapper = mountWorkload();
      await flushPromises();
      wrapper
        .getComponent({ name: 'YCalendar' })
        .vm.$emit('change', emptyRange);
      await flushPromises();

      expect(localStorage.getItem('production-workload-range')).toBeNull();
      expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
        expect.objectContaining({
          range: {
            start: '2026-10-30 00:00:00',
            end: '2026-11-12 23:59:59'
          }
        })
      );
      expect(
        wrapper.getComponent({ name: 'WorkloadTable' }).props('hasMoreDates')
      ).toBe(true);
      wrapper.unmount();

      const reopened = mountWorkload();
      await flushPromises();
      expect(
        reopened.getComponent({ name: 'YCalendar' }).props('range')
      ).toEqual({
        start: null,
        end: null
      });
    }
  );

  it('сохраняет период при смене режима, остальных фильтров и повторном запросе', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const range = { start: new Date(2026, 10, 1), end: new Date(2026, 10, 2) };
    wrapper.getComponent({ name: 'YCalendar' }).vm.$emit('change', range);
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    table.vm.$emit('unmount-search', 'станок');
    wrapper.getComponent({ name: 'YSwitch' }).vm.$emit('change', {
      value: 'По исполнителю'
    });
    await flushPromises();
    await selectFilter(
      wrapper
        .getComponent(FilterSubdivision)
        .getComponent({ name: 'YBaseFilter' }),
      EnumSubdivision.Assemble
    );
    await selectFilter(
      wrapper
        .getComponent(FilterTypeOperation)
        .getComponent({ name: 'YBaseFilter' }),
      '7'
    );
    table.vm.$emit('unmount-refresh');
    await flushPromises();

    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith({
      entityType: StockOrderType.ass,
      subdivision: EnumSubdivision.Assemble,
      typeOperationId: 7,
      range: { start: '2026-11-01 00:00:00', end: '2026-11-02 23:59:59' }
    });
    expect(wrapper.getComponent({ name: 'YCalendar' }).props('range')).toEqual(
      range
    );
    expect(table.props('searchValue')).toBe('станок');
  });

  it.each([
    'invalid json',
    'null',
    '[]',
    '{"start":42,"end":null}',
    '{"start":"2026-02-31","end":null}',
    '{"start":"2026-11-02","end":"2026-11-01"}'
  ])(
    'игнорирует повреждённую запись периода %s',
    async (stored): Promise<void> => {
      localStorage.setItem('production-workload-range', stored);
      const wrapper = mountWorkload();
      await flushPromises();

      expect(
        wrapper.getComponent({ name: 'YCalendar' }).props('range')
      ).toEqual({
        start: null,
        end: null
      });
      expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
        expect.objectContaining({
          range: { start: '2026-10-30 00:00:00', end: '2026-11-12 23:59:59' }
        })
      );
    }
  );

  it('применяет период при недоступном localStorage', async (): Promise<void> => {
    vi.spyOn(localStorage, 'getItem').mockImplementation((): never => {
      throw new Error('Хранилище недоступно');
    });
    vi.spyOn(localStorage, 'setItem').mockImplementation((): never => {
      throw new Error('Хранилище недоступно');
    });
    const wrapper = mountWorkload();
    await flushPromises();
    wrapper.getComponent({ name: 'YCalendar' }).vm.$emit('change', {
      start: new Date(2026, 10, 1),
      end: new Date(2026, 10, 2)
    });
    await flushPromises();

    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: { start: '2026-11-01 00:00:00', end: '2026-11-02 23:59:59' }
      })
    );
    expect(
      wrapper.getComponent({ name: 'WorkloadTable' }).props('isFetchError')
    ).toBe(false);
  });

  it.each([
    {
      start: '2026-11-01',
      end: null,
      first: '2026-11-01',
      last: '2026-11-14',
      hasMore: true
    },
    {
      start: null,
      end: '2026-11-02',
      first: '2026-10-30',
      last: '2026-11-02',
      hasMore: false
    },
    {
      start: '2026-11-01',
      end: '2026-11-01',
      first: '2026-11-01',
      last: '2026-11-01',
      hasMore: false
    },
    {
      start: '2026-10-30',
      end: '2026-10-30',
      first: '2026-10-30',
      last: '2026-10-30',
      hasMore: false
    }
  ])(
    'восстанавливает границы $start — $end включительно',
    async ({ start, end, first, last, hasMore }): Promise<void> => {
      localStorage.setItem(
        'production-workload-range',
        JSON.stringify({ start, end })
      );
      const wrapper = mountWorkload();
      await flushPromises();
      const table = wrapper.getComponent({ name: 'WorkloadTable' });

      expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
        expect.objectContaining({
          range: { start: `${first} 00:00:00`, end: `${last} 23:59:59` }
        })
      );
      expect(table.props('hasMoreDates')).toBe(hasMore);
      expect(table.props('dates')[0]).toBe(first);
      expect(table.props('dates').at(-1)).toBe(last);
      expect(
        wrapper.getComponent({ name: 'YCalendar' }).props('range')
      ).toEqual({
        start: start ? new Date(`${start}T00:00:00`) : null,
        end: end ? new Date(`${end}T00:00:00`) : null
      });
      expect(
        JSON.parse(localStorage.getItem('production-workload-range'))
      ).toEqual({ start, end });
    }
  );

  it.each([
    { start: null, end: '2026-10-01' },
    { start: '2026-10-01', end: null },
    { start: '2026-10-01', end: '2026-10-29' }
  ])(
    'очищает прошедшие границы $start — $end и загружает данные от сегодня',
    async (range): Promise<void> => {
      localStorage.setItem('production-workload-range', JSON.stringify(range));
      const wrapper = mountWorkload();
      await flushPromises();
      const table = wrapper.getComponent({ name: 'WorkloadTable' });

      expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
        expect.objectContaining({
          range: { start: '2026-10-30 00:00:00', end: '2026-11-12 23:59:59' }
        })
      );
      expect(
        wrapper.getComponent({ name: 'YCalendar' }).props('range')
      ).toEqual({
        start: null,
        end: null
      });
      expect(localStorage.getItem('production-workload-range')).toBeNull();
      expect(table.props('isLoading')).toBe(false);
      expect(table.props('hasMoreDates')).toBe(true);
    }
  );

  it('очищает прошедшее начало сохранённого периода и сохраняет конечную дату', async (): Promise<void> => {
    localStorage.setItem(
      'production-workload-range',
      JSON.stringify({ start: '2026-10-01', end: '2026-11-02' })
    );
    const wrapper = mountWorkload();
    await flushPromises();
    const calendar = wrapper.getComponent({ name: 'YCalendar' });

    expect(calendar.props('minDate')).toEqual(new Date(2026, 9, 30));
    expect(calendar.props('range')).toEqual({
      start: null,
      end: new Date(2026, 10, 2)
    });
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: { start: '2026-10-30 00:00:00', end: '2026-11-02 23:59:59' }
      })
    );
    expect(
      JSON.parse(localStorage.getItem('production-workload-range'))
    ).toEqual({ start: null, end: '2026-11-02' });
  });

  it('очищает прошедший конец, сохраняя актуальное начало периода', async (): Promise<void> => {
    localStorage.setItem(
      'production-workload-range',
      JSON.stringify({ start: '2026-11-01', end: '2026-10-29' })
    );
    const wrapper = mountWorkload();
    await flushPromises();

    expect(wrapper.getComponent({ name: 'YCalendar' }).props('range')).toEqual({
      start: new Date(2026, 10, 1),
      end: null
    });
    expect(
      JSON.parse(localStorage.getItem('production-workload-range'))
    ).toEqual({ start: '2026-11-01', end: null });
    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        range: { start: '2026-11-01 00:00:00', end: '2026-11-14 23:59:59' }
      })
    );
  });

  it('игнорирует старую страницу после смены периода и использует новую конечную дату', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    let resolvePage: (value: IWorkloadByEntityResponse[]) => void;
    api.fetchWorkloadByEntity.mockImplementationOnce(
      () =>
        new Promise<IWorkloadByEntityResponse[]>(resolve => {
          resolvePage = resolve;
        })
    );
    table.vm.$emit('unmount-paginate');
    const oldRequest = api.fetchWorkloadByEntity.mock.lastCall[0];
    wrapper.getComponent({ name: 'YCalendar' }).vm.$emit('change', {
      start: new Date(2026, 10, 1),
      end: new Date(2026, 10, 2)
    });
    await flushPromises();
    resolvePage(getPageResponse(oldRequest));
    await flushPromises();

    expect(table.props('dates')).toEqual(['2026-11-01', '2026-11-02']);
    expect(table.props('hasMoreDates')).toBe(false);
    expect(table.props('isPaginating')).toBe(false);
    expect(table.props('pendingDates')).toEqual([]);
  });
});
