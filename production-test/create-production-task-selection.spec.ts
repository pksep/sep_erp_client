import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import {
  EntityTypes,
  ProductionTaskDeficitFilterEnum,
  ProductionTaskPlanSortField,
  StockOrderType
} from '@pksep/zod-shared';
import CreateProductionTaskSection from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTaskSection.vue';
import { useMainCreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/extenstions/use-main-create-production-task';
import { useCreateProductionTaskFunctions } from '@/views/Production/ProductionTask/CreateProductionTask/extenstions/use-create-production-task-functions';
import type { IFilterObjectProdTask } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import type { IProductionTaskItem } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/production-task-extenstions';
import type { IPaginationReturnData } from '@pksep/zod-shared';
import { CreateProductionTaskMode } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';

const api = vi.hoisted(() => ({
  fetchPlanForProductionTask:
    vi.fn<
      (
        filters: IFilterObjectProdTask
      ) => Promise<
        IPaginationReturnData<IProductionTaskItem> & { complect: number[] }
      >
    >(),
  fetchAddingProductionTaskPosition: vi.fn()
}));

vi.mock('@/api/production-task', () => ({ default: () => api }));
vi.mock('@/api/tech-process', () => ({
  default: () => ({ fetchGetTechProcess: vi.fn() })
}));
vi.mock('@/extensions/filters/use-filter', () => ({
  default: () => ({ setQueries: vi.fn() })
}));
vi.mock('@/utils/helpers/show-message', () => ({ showMessage: vi.fn() }));

const plateId = 262164;
const rockerId = 262522;

/** Создаёт независимые строки с выбранными позициями на первой и третьей страницах. */
const makeRows = (): IProductionTaskItem[] => {
  // Данные повторяют расположение позиций из сценария, не обращаясь к dev.
  return Array.from({ length: 200 }, (_, index) => ({
    id: index === 18 ? plateId : index === 120 ? rockerId : index + 1,
    myQuantity: 10,
    maxAvailable: 10,
    type_izd: EntityTypes.detal,
    entity: { id: index + 1, name: `Позиция ${index + 1}` }
  }));
};

/** Создаёт исходный фильтр штатного серверного плана. */
const makeFilter = (): IFilterObjectProdTask => {
  return {
    workingType: StockOrderType.metall,
    page: 0,
    byParents: { productIds: [], cbedIds: [], detalIds: [] },
    byOrder: { customer: OrderTypeEnum.buyer, orderId: [] },
    onlyDeficit: false,
    typeOperationIds: [],
    excludeIds: [],
    range: { start: null, end: null }
  };
};

/** Выполняет настоящее действие таблицы после ручного изменения галочки. */
const selectPosition = (
  page: ReturnType<typeof useMainCreateProductionTask>,
  id: number,
  isSelected = true
): void => {
  const item = page.state.items.find(row => row.id === id);
  expect(item).toBeDefined();
  item!.isSelected = isSelected;
  page.unmountPosition(page.state.items);
};

/** Загружает 150 строк и отмечает позиции с первой и третьей страниц. */
const prepareSelection = async (
  type: StockOrderType
): Promise<ReturnType<typeof useMainCreateProductionTask>> => {
  const page = useMainCreateProductionTask({
    props: { productionOperationType: type },
    emits: vi.fn()
  });

  await page.unmountRefreshFilter({ ...makeFilter(), workingType: type });
  selectPosition(page, plateId);
  await page.unmountRefreshFilter(page.state.filterObject, 1);
  expect(page.state.isErrorFetch).toBe(false);
  expect(page.state.items).toHaveLength(100);
  await page.unmountRefreshFilter(page.state.filterObject, 2);
  expect(page.state.isErrorFetch).toBe(false);
  expect(page.state.items).toHaveLength(150);
  selectPosition(page, rockerId);

  return page;
};

/** Проверяет полный выбор, переданный на второй шаг без повторяющихся позиций. */
const expectBothAdded = (
  page: ReturnType<typeof useMainCreateProductionTask>
): void => {
  page.handleAddPositions();
  expect(page.state.selectedPositionPO.map(item => item.id).sort()).toEqual(
    [plateId, rockerId].sort()
  );
};

beforeEach((): void => {
  vi.clearAllMocks();
  const rows = makeRows();
  api.fetchPlanForProductionTask.mockImplementation(
    async (filters: IFilterObjectProdTask) => ({
      rows: structuredClone(
        rows.slice(filters.page * 50, (filters.page + 1) * 50)
      ),
      count: rows.length,
      complect: []
    })
  );
});

describe.each([StockOrderType.metall, StockOrderType.ass])(
  'Сохранение выбора позиций ПЗ: %s',
  type => {
    it('сохраняет позицию за пределами первой страницы после фильтра и подгрузки', async (): Promise<void> => {
      const page = await prepareSelection(type);
      await page.unmountRefreshFilter({
        ...page.state.filterObject,
        typeOperationIds: [45]
      });
      await page.unmountRefreshFilter(page.state.filterObject, 1);
      await page.unmountRefreshFilter(page.state.filterObject, 2);

      expect(
        page.state.items.find(item => item.id === rockerId)?.isSelected
      ).toBe(true);
      expectBothAdded(page);
    });

    it.each([
      'search',
      'order',
      'parent',
      'production-task',
      'date',
      'deficit'
    ])(
      'добавляет обе позиции, полностью скрытые фильтром %s',
      async (filter): Promise<void> => {
        const page = await prepareSelection(type);
        api.fetchPlanForProductionTask.mockResolvedValueOnce({
          rows: [],
          count: 0,
          complect: []
        });
        const filters = { ...page.state.filterObject };

        if (filter === 'search') {
          await page.handleSearch('Другая позиция');
        } else {
          if (filter === 'order') {
            filters.byOrder = {
              customer: OrderTypeEnum.buyer,
              orderId: [4952]
            };
          }
          if (filter === 'parent') {
            filters.byParents = {
              productIds: [2],
              cbedIds: [],
              detalIds: []
            };
          }
          if (filter === 'production-task') {
            filters.childrenByProductionTaskIds = [919];
          }
          if (filter === 'date') {
            filters.range = { start: null, end: '2026-10-22T23:59:59Z' };
          }
          if (filter === 'deficit') {
            page.state.deficitFilter =
              ProductionTaskDeficitFilterEnum.shipmentDeficit;
          }

          await page.unmountRefreshFilter(filters);
        }

        expect(page.state.items).toEqual([]);
        expectBothAdded(page);
      }
    );

    it('восстанавливает галочки после очистки поиска и повторной подгрузки', async (): Promise<void> => {
      const page = await prepareSelection(type);
      api.fetchPlanForProductionTask.mockResolvedValueOnce({
        rows: [],
        count: 0,
        complect: []
      });
      await page.handleSearch('Скрыть обе позиции');
      await page.handleSearch('');
      await page.unmountRefreshFilter(page.state.filterObject, 1);
      await page.unmountRefreshFilter(page.state.filterObject, 2);

      expect(
        page.state.items.filter(item => item.isSelected).map(item => item.id)
      ).toEqual([plateId, rockerId]);
      expectBothAdded(page);
    });

    it('после сортировки добавляет выбранную позицию вне новой первой страницы', async (): Promise<void> => {
      const page = await prepareSelection(type);
      api.fetchPlanForProductionTask.mockResolvedValueOnce({
        rows: makeRows().filter(item => item.id === rockerId),
        count: 200,
        complect: []
      });
      await page.unmountRefreshFilter({
        ...page.state.filterObject,
        sort: [
          {
            sortField: ProductionTaskPlanSortField.calculatedCreateTime,
            sortDesc: true
          }
        ]
      });

      expectBothAdded(page);
    });

    it('явно снимает видимую галочку, сохраняя скрытый выбор', async (): Promise<void> => {
      const page = await prepareSelection(type);
      await page.unmountRefreshFilter(page.state.filterObject);
      selectPosition(page, plateId, false);
      page.handleAddPositions();

      expect(page.state.selectedPositionPO.map(item => item.id)).toEqual([
        rockerId
      ]);
    });

    it('массовое снятие видимых отметок не затрагивает скрытую позицию', async (): Promise<void> => {
      const page = await prepareSelection(type);
      await page.unmountRefreshFilter(page.state.filterObject);

      // Таблица передаёт все отображаемые строки после снятия общей галочки.
      for (const item of page.state.items) item.isSelected = false;

      page.unmountPosition(page.state.items);
      page.handleAddPositions();
      expect(page.state.selectedPositionPO.map(item => item.id)).toEqual([
        rockerId
      ]);
    });

    it('не возвращает снятую галочку при последующих обновлениях', async (): Promise<void> => {
      const page = await prepareSelection(type);
      selectPosition(page, rockerId, false);
      await page.unmountRefreshFilter(page.state.filterObject);
      await page.unmountRefreshFilter(page.state.filterObject, 1);
      await page.unmountRefreshFilter(page.state.filterObject, 2);

      expect(
        page.state.items.find(item => item.id === rockerId)?.isSelected
      ).toBe(false);
      page.handleAddPositions();
      expect(page.state.selectedPositionPO.map(item => item.id)).toEqual([
        plateId
      ]);
    });

    it('сохраняет выбор при прокрутке и ошибке обновления', async (): Promise<void> => {
      const page = await prepareSelection(type);
      await page.unmountRefreshFilter(page.state.filterObject, 3);
      api.fetchPlanForProductionTask.mockRejectedValueOnce(
        new Error('Соединение прервано')
      );
      await page.unmountRefreshFilter(page.state.filterObject);

      expect(page.state.isErrorFetch).toBe(true);
      expectBothAdded(page);
    });

    it('после добавления очищает галочки и не добавляет позиции повторно', async (): Promise<void> => {
      const page = await prepareSelection(type);
      expectBothAdded(page);
      await page.unmountRefreshFilter(page.state.filterObject);

      expect(page.state.items.some(item => item.isSelected)).toBe(false);
      expectBothAdded(page);
    });

    it('сохраняет ручное количество при поиске и пересчитывает его при смене заказа', async (): Promise<void> => {
      const page = await prepareSelection(type);
      page.state.items.find(item => item.id === plateId)!.myQuantity = 3;
      await page.handleSearch('Плита');
      expect(
        page.state.items.find(item => item.id === plateId)?.myQuantity
      ).toBe(3);

      await page.unmountRefreshFilter({
        ...page.state.filterObject,
        byOrder: { customer: OrderTypeEnum.buyer, orderId: [4952] }
      });
      expect(
        page.state.items.find(item => item.id === plateId)?.myQuantity
      ).toBe(10);
      expectBothAdded(page);
      expect(
        page.state.selectedPositionPO.find(item => item.id === plateId)
          ?.myQuantity
      ).toBe(10);
    });

    it('переносит все десять позиций при выборе после установки фильтра и прокрутке', async (): Promise<void> => {
      const page = useMainCreateProductionTask({
        props: { productionOperationType: type },
        emits: vi.fn()
      });
      const filters = { ...makeFilter(), typeOperationIds: [45] };
      const selectedIds: number[] = [];

      for (let pageNumber = 0; pageNumber < 4; pageNumber++) {
        await page.unmountRefreshFilter(filters, pageNumber);
        const newRows = page.state.items.slice(
          pageNumber * 50,
          pageNumber * 50 + (pageNumber === 3 ? 1 : 3)
        );

        for (const item of newRows) {
          selectPosition(page, item.id);
          selectedIds.push(item.id);
        }
      }

      page.handleAddPositions();
      expect(page.state.items).toHaveLength(200);
      expect(page.state.selectedPositionPO.map(item => item.id)).toEqual(
        selectedIds
      );
      expect(selectedIds).toHaveLength(10);
    });
  }
);

it('оставляет «Добавить» доступной при пустой таблице со скрытым выбором', async (): Promise<void> => {
  const page = await prepareSelection(StockOrderType.metall);
  api.fetchPlanForProductionTask.mockResolvedValueOnce({
    rows: [],
    count: 0,
    complect: []
  });
  await page.handleSearch('Скрыть обе позиции');
  const wrapper = mount(CreateProductionTaskSection, {
    props: { modelValue: page.state },
    global: {
      stubs: {
        HeadFilter: true,
        CommonTable: true,
        YSwitch: true,
        YButton: {
          props: ['disabled'],
          template: '<button :disabled="disabled"><slot /></button>'
        }
      }
    }
  });

  expect(wrapper.get('button').attributes('disabled')).toBeUndefined();
  await wrapper.get('button').trigger('click');
  expect(wrapper.emitted('unmount-positions')).toHaveLength(1);
  expect(page.state.selectedPositionPO.map(item => item.id)).toEqual([
    plateId,
    rockerId
  ]);
  expect(wrapper.get('button').attributes('disabled')).toBeDefined();
  wrapper.unmount();
});

it('общий обработчик добавления использует тот же выбор, что и обёртка мастера', async (): Promise<void> => {
  const page = await prepareSelection(StockOrderType.metall);
  await page.unmountRefreshFilter(page.state.filterObject);
  const handlers = useCreateProductionTaskFunctions({
    state: page.state,
    props: {},
    emits: vi.fn()
  });
  handlers.handleAddPositions();

  expect(page.state.selectedPositionPO.map(item => item.id)).toEqual([
    plateId,
    rockerId
  ]);
});

it('сохраняет прямое добавление единственной позиции при разделении ПЗ', (): void => {
  const page = useMainCreateProductionTask({
    props: {
      mode: CreateProductionTaskMode.decomposition,
      productionOperationType: StockOrderType.metall
    },
    emits: vi.fn()
  });
  page.state.items = [makeRows()[18]];
  page.state.items[0].isSelected = true;
  page.handleAddPositions();

  expect(page.state.selectedPositionPO.map(item => item.id)).toEqual([plateId]);
  expect(page.state.items[0].isSelected).toBe(false);
  expect(page.state.selectedAvailablePositions).toEqual([]);
});
