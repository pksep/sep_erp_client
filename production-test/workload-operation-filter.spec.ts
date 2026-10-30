import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount,
  VueWrapper
} from '@vue/test-utils';
import { nextTick } from 'vue';
import { EnumSubdivision, StockOrderType } from '@pksep/zod-shared';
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
  api.fetchWorkloadByEntity.mockResolvedValue([]);
  api.getAllTypeOperations.mockResolvedValue([
    { id: 7, name: 'Токарная' },
    { id: 8, name: 'Сборка' }
  ]);
});

describe('Фильтр типа операции в загрузке', () => {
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

  it('совмещает тип операции с подразделением и сохраняет фильтры при повторе после ошибки', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    wrapper.getComponent({ name: 'YSwitch' }).vm.$emit('change', {
      value: 'По исполнителю'
    });
    await flushPromises();

    const operationFilter = wrapper
      .getComponent(FilterTypeOperation)
      .getComponent({ name: 'YBaseFilter' });
    const subdivisionFilter = wrapper
      .getComponent(FilterSubdivision)
      .getComponent({ name: 'YBaseFilter' });

    await selectFilter(operationFilter, '8');
    api.fetchWorkloadByEntity.mockRejectedValueOnce(new Error('Сбой сети'));
    await selectFilter(subdivisionFilter, EnumSubdivision.Assemble);

    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    expect(table.props('isFetchError')).toBe(true);
    table.vm.$emit('unmount-refresh');
    await flushPromises();

    expect(api.fetchWorkloadByEntity).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entityType: StockOrderType.ass,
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
  });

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
    expect(wrapper.findComponent(FilterSubdivision).exists()).toBe(false);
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
