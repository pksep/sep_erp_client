import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, toRaw } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { useProductTable } from '@/extensions/use-product-table';
import { useCbedTable } from '@/extensions/use-cbed-table';
import { useDetalTable } from '@/extensions/use-detal-table';
import { useDeliveryTable } from '@/extensions/use-delivery-table';
import { useCompanyTable } from '@/extensions/use-company-table';
import { useContactTable } from '@/extensions/use-contact-table';
import { useEquipmentTable } from '@/extensions/use-equipment-table';
import { useInstrumentTable } from '@/extensions/use-instrument-table';
import { useInventaryTable } from '@/extensions/use-inventary-table';
import { useMaterialTable } from '@/extensions/use-material-table';
import { useEquipmentStore } from '@/stores/equipment';
import { useMaterialStore } from '@/stores/material';
import { useCompanyStore } from '@/stores/company';
import {
  useRemainsTable,
  useRevisionHistoryTable
} from '@/extensions/use-warehouse-table';
import { useMetalworkingTable } from '@/extensions/use-metalworking-table';
import { useStockOrderTable } from '@/extensions/use-stock-order-table';
import useOrderComplitTable from '@/components/Sclad/OrderCompit/extensions/use-order-complit-table';
import useUsersTable from '@/components/Users/extensions/use-users-table';
import useTableUserByProductionTask from '@/components/Production/extensions/use-table-user-by-production-task';
import useTableTaskByUser from '@/components/Production/extensions/use-table-task-by-user';
import useTableTaskByEquipment from '@/components/Production/extensions/use-table-task-by-equipment';
import type { ModelShComplit } from '@pksep/zod-shared';
import type { ICatalogTableHarness } from './interface/independent-table-state';

vi.mock('@/utils/api/server-api', async () => {
  const { Reqi } = await import('@pksep/reqi');

  return { default: new Reqi('http://erp.test/api') };
});
vi.mock('@/utils', () => ({ showMessage: vi.fn() }));
vi.mock('@/extensions/filters/use-filter', () => ({
  default: () => ({ setQueries: vi.fn() })
}));

const requests: Request[] = [];
const responses: Response[] = [];

/** Приводит только тестовый DTO, не преобразуя реальные ответы API. */
function createCatalog(
  kind: 'product' | 'cbed' | 'detal'
): ICatalogTableHarness {
  if (kind === 'product') {
    const table = useProductTable();

    return {
      /** Отправляет фильтры через настоящий клиент API. */
      load: (page, search, guard): Promise<unknown> =>
        table.fetchAllProductPagination(
          { page, searchString: search } as Parameters<
            typeof table.fetchAllProductPagination
          >[0],
          false,
          guard
        ),
      /** Планирует запрос текущего экземпляра. */
      schedule: (search): void =>
        table.getAllProductPagination({
          page: 0,
          searchString: search
        } as Parameters<typeof table.getAllProductPagination>[0]),
      /** Возвращает отображаемые строки. */
      ids: (): number[] => table.allProduct.map(row => row.id),
      /** Возвращает общий размер выборки. */
      count: (): number => table.allProductsCount,
      clear: table.clearProduct
    };
  }

  if (kind === 'cbed') {
    const table = useCbedTable();

    return {
      /** Отправляет фильтры через настоящий клиент API. */
      load: (page, search, guard): Promise<unknown> =>
        table.fetchAllCbedPagination(
          { page, searchString: search } as Parameters<
            typeof table.fetchAllCbedPagination
          >[0],
          false,
          guard
        ),
      /** Планирует запрос текущего экземпляра. */
      schedule: (search): void =>
        table.getAllCbedPagination({
          page: 0,
          searchString: search
        } as Parameters<typeof table.getAllCbedPagination>[0]),
      /** Возвращает отображаемые строки. */
      ids: (): number[] => table.allCbed.map(row => row.id),
      /** Возвращает общий размер выборки. */
      count: (): number => table.totalCbedCount,
      clear: table.clearAllCbed
    };
  }

  const table = useDetalTable();

  return {
    /** Отправляет фильтры через настоящий клиент API. */
    load: (page, search, guard): Promise<unknown> =>
      table.fetchAllDetalPagination(
        { page, searchString: search } as Parameters<
          typeof table.fetchAllDetalPagination
        >[0],
        false,
        guard
      ),
    /** Планирует запрос текущего экземпляра. */
    schedule: (search): void =>
      table.getAllDetalPagination({
        page: 0,
        searchString: search
      } as Parameters<typeof table.getAllDetalPagination>[0]),
    /** Возвращает отображаемые строки. */
    ids: (): number[] => table.allDetal.map(row => row.id),
    /** Возвращает общий размер выборки. */
    count: (): number => table.allDetalCount,
    clear: table.clearDetal
  };
}

beforeEach((): void => {
  requests.length = 0;
  responses.length = 0;

  // Проверяем composable вместе с реальными URL и сериализацией API.
  vi.spyOn(globalThis, 'fetch').mockImplementation(async input => {
    requests.push(input instanceof Request ? input : new Request(input));
    const response = responses.shift();
    if (!response) throw new Error('Неожиданный запрос API');

    return response;
  });
});

afterEach((): void => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe.each(['product', 'cbed', 'detal'] as const)(
  'независимый каталог %s',
  kind => {
    it('изолирует поиск и страницы, сохраняет строки при ошибке и отклоняет устаревший ответ', async (): Promise<void> => {
      const first = createCatalog(kind);
      const second = createCatalog(kind);
      responses.push(
        Response.json({ rows: [{ id: 1 }], count: 4 }),
        Response.json({ rows: [{ id: 2 }], count: 1 }),
        Response.json({ rows: [{ id: 3 }], count: 4 }),
        Response.json({ message: 'Ошибка' }, { status: 503 }),
        Response.json({ rows: [{ id: 9 }], count: 1 }),
        Response.json({ rows: [], count: 4 }),
        Response.json({ rows: [{ id: 5 }], count: 1 })
      );
      await first.load(0, 'Первый');
      await second.load(0, 'Второй');
      await first.load(1, 'Первый');
      expect(first.ids()).toEqual([1, 3]);
      expect(second.ids()).toEqual([2]);
      expect((await requests[1].json()).searchString).toBe('Второй');
      await expect(first.load(2, 'Первый')).rejects.toThrow();
      await first.load(0, 'Старый поиск', () => false);
      expect(first.ids()).toEqual([1, 3]);
      await first.load(2, 'Первый');
      expect(first.count()).toBe(4);
      await first.load(0, 'Новый поиск');
      expect(first.ids()).toEqual([5]);
      second.clear();
      expect(first.ids()).toEqual([5]);
      expect(second.count()).toBe(0);
    });

    it('имеет отдельный debounce и отменяет ожидающий запрос при закрытии таблицы', async (): Promise<void> => {
      vi.useFakeTimers();
      const firstScope = effectScope();
      const secondScope = effectScope();
      const first = firstScope.run(() => createCatalog(kind))!;
      const second = secondScope.run(() => createCatalog(kind))!;
      responses.push(
        Response.json({ rows: [{ id: 1 }], count: 1 }),
        Response.json({ rows: [{ id: 2 }], count: 1 })
      );
      first.schedule('Первый');
      second.schedule('Второй');
      await vi.advanceTimersByTimeAsync(300);
      expect(requests).toHaveLength(2);
      expect(first.ids()).toEqual([1]);
      expect(second.ids()).toEqual([2]);
      first.schedule('Закрытая таблица');
      firstScope.stop();
      await vi.advanceTimersByTimeAsync(300);
      expect(requests).toHaveLength(2);
      secondScope.stop();
    });
  }
);

it('сохраняет нумерацию поставок с 1, накопление и прежний счётчик при очистке', async (): Promise<void> => {
  const first = useDeliveryTable();
  const second = useDeliveryTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ rows: [{ id: 2 }], count: 4 }),
    Response.json({ message: 'Ошибка' }, { status: 503 }),
    Response.json({ rows: [], count: 4 })
  );
  const query = { page: 0 } as Parameters<
    typeof first.fetchGetDeliveriesPagination
  >[0];
  await first.fetchGetDeliveriesPagination(query);
  expect((await requests[0].json()).page).toBe(1);
  await first.fetchGetDeliveriesPagination({ ...query });
  await expect(
    first.fetchGetDeliveriesPagination({ page: 2 } as typeof query)
  ).rejects.toThrow();
  expect(first.getAllDeliveries.value.map(row => row.id)).toEqual([1, 2]);
  expect(second.getAllDeliveries.value).toEqual([]);
  first.clearDelivery();
  expect(first.getAllDeliveriesCount.value).toBe(4);
  await first.fetchGetDeliveriesPagination({ page: 2 } as typeof query);
  expect(first.getAllDeliveriesCount.value).toBe(0);
});

it('разделяет складские заказы поставщиков и в пути', async (): Promise<void> => {
  const suppliers = useStockOrderTable();
  const transit = useStockOrderTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ rows: [{ id: 2 }], count: 2 }),
    Response.json({ rows: [{ id: 3 }], count: 4 })
  );
  await suppliers.fetchAllStockOrdersWithPagination({ page: 0 } as Parameters<
    typeof suppliers.fetchAllStockOrdersWithPagination
  >[0]);
  await transit.fetchAllStockOrdersToWayPagination({ page: 0 } as Parameters<
    typeof transit.fetchAllStockOrdersToWayPagination
  >[0]);
  await suppliers.fetchAllStockOrdersWithPagination({ page: 1 } as Parameters<
    typeof suppliers.fetchAllStockOrdersWithPagination
  >[0]);
  expect(suppliers.rows.value.map(row => row.id)).toEqual([1, 3]);
  expect(transit.rows.value.map(row => row.id)).toEqual([2]);
  suppliers.clear();
  expect(transit.count.value).toBe(2);
});

it('не перезаписывает общий справочник компаний из окна выбора', async (): Promise<void> => {
  const shared = useCompanyStore();
  const initial = structuredClone(toRaw(shared.$state));
  const first = useCompanyTable();
  const second = useCompanyTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 2 }),
    Response.json({ rows: [{ id: 2 }], count: 2 }),
    Response.json({ message: 'Ошибка' }, { status: 503 })
  );
  await first.fetchAllCompaniesPagination({
    page: 0,
    searchString: ' Первый '
  });
  await second.fetchAllCompaniesPagination({ page: 0, searchString: 'Второй' });
  expect((await requests[0].json()).searchString).toBe('Первый');
  expect(await first.fetchAllCompaniesPagination({ page: 1 })).toBeNull();
  expect(first.allCompanies.map(row => row.id)).toEqual([1]);
  first.clearCompanyPagination();
  expect(second.allCompanies.map(row => row.id)).toEqual([2]);
  expect(shared.$state).toEqual(initial);
});

it('изолирует окна контактов и сохраняет строки при HTTP-ошибке', async (): Promise<void> => {
  const first = useContactTable();
  const second = useContactTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 2 }),
    Response.json({ rows: [{ id: 2 }], count: 2 }),
    Response.json({ message: 'Ошибка' }, { status: 503 })
  );
  await first.fetchAllContactsPagination({ page: 0 });
  await first.fetchAllContactsPagination({ page: 1 });
  expect(await first.fetchAllContactsPagination({ page: 2 })).toBe(false);
  expect(first.allContacts.map(row => row.id)).toEqual([1, 2]);
  expect(second.allContacts).toEqual([]);
});

it('держит типы и подтипы оборудования отдельно от общих CRUD-справочников', async (): Promise<void> => {
  const store = useEquipmentStore();
  store.setAllEquipmentTypePagination({ rows: [{ id: 99 }], count: 1 });
  const first = useEquipmentTable();
  const second = useEquipmentTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 10 }),
    Response.json({ rows: [{ id: 2 }], count: 4 }),
    Response.json({ rows: [], count: 10 })
  );
  await first.fetchEquipmentTypePagination({ page: 0 });
  await first.fetchEquipmentSubtypePagination({ page: 0 });
  await first.fetchEquipmentTypePagination({ page: 1 });
  expect(first.allEquipmentTypeCount).toBe(1);
  expect(first.allEquipmentSubtype.map(row => row.id)).toEqual([2]);
  expect(second.allEquipmentType).toEqual([]);
  expect(store.allEquipmentType.map(row => row.id)).toEqual([99]);
  first.clearCascheEquipment();
  expect(store.allEquipmentType.map(row => row.id)).toEqual([99]);
});

it('нормализует фильтры инструмента и изолирует его строки', async (): Promise<void> => {
  const first = useInstrumentTable();
  const second = useInstrumentTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ rows: [], count: 4 })
  );
  await first.fetchAllInstrumentPagination({ page: 0, instans: 0 });
  const body = await requests[0].json();
  expect(body.instance_type).toBe(0);
  expect(body).not.toHaveProperty('instans');
  await first.fetchAllInstrumentPagination({ page: 1, instans: 0 });
  expect(first.allInstrumentCount).toBe(1);
  expect(second.allInstruments).toEqual([]);
});

it('изолирует инвентарь и не теряет строки после ошибки следующей страницы', async (): Promise<void> => {
  const first = useInventaryTable();
  const second = useInventaryTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ message: 'Ошибка' }, { status: 503 })
  );
  await first.fetchInventaryPagination({ page: 0 });
  await expect(first.fetchInventaryPagination({ page: 1 })).rejects.toThrow();
  expect(first.getInventary.map(row => row.id)).toEqual([1]);
  expect(second.getInventary).toEqual([]);
});

it('изолирует материалы и сохраняет перевод typeId/subTypeId для API', async (): Promise<void> => {
  const store = useMaterialStore();
  const first = useMaterialTable();
  const second = useMaterialTable();
  const initialTypes = [...store.allTypeMaterials];
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ rows: [{ id: 2 }], count: 0 })
  );
  await first.fetchGetAllMaterialsPagination({
    page: 0,
    typeId: 3,
    subTypeId: 4
  });
  expect(await requests[0].json()).toMatchObject({
    typeMaterialId: 3,
    subtypeMaterialId: 4
  });
  await first.fetchAllSubtypeMaterialPagination({ page: 0 });
  expect(first.getSubtypeMaterialsCount).toBe(1);
  expect(first.getAllMaterials.map(row => row.id)).toEqual([1]);
  expect(second.getAllMaterials).toEqual([]);
  expect(store.allTypeMaterials).toEqual(initialTypes);
});

it('разделяет остатки и историю ревизии, сохраняя правила пустой страницы', async (): Promise<void> => {
  const remains = useRemainsTable();
  const history = useRevisionHistoryTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ rows: [{ id: 2 }], count: 3 }),
    Response.json({ rows: [], count: 4 })
  );
  await remains.fetchRemainsPagination({ page: 0 } as Parameters<
    typeof remains.fetchRemainsPagination
  >[0]);
  await history.fetchHistoryRevision({ page: 0 } as Parameters<
    typeof history.fetchHistoryRevision
  >[0]);
  await remains.fetchRemainsPagination({ page: 1 } as Parameters<
    typeof remains.fetchRemainsPagination
  >[0]);
  expect(remains.count.value).toBe(0);
  remains.clear();
  expect(history.rows.value.map(row => row.id)).toEqual([2]);
  expect(history.count.value).toBe(3);
});

it('удаляет строку только текущего плана металлообработки и только после успеха', async (): Promise<void> => {
  const first = useMetalworkingTable();
  const second = useMetalworkingTable();
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ rows: [{ id: 1 }], count: 4 }),
    Response.json({ message: 'Ошибка' }, { status: 503 }),
    Response.json(true)
  );
  const query = { page: 0 } as Parameters<
    typeof first.fetchMetaloworkingPagination
  >[0];
  await first.fetchMetaloworkingPagination(query);
  await second.fetchMetaloworkingPagination(query);
  await expect(first.fetchMetalloworkingDelete(1)).rejects.toThrow();
  expect(first.getMetaloworkings.value).toHaveLength(1);
  await first.fetchMetalloworkingDelete(1);
  expect(first.getMetaloworkings.value).toEqual([]);
  expect(first.getMetaloworkingsCount.value).toBe(4);
  expect(second.getMetaloworkings.value).toHaveLength(1);
});

it('обновляет и отменяет отгрузку в локальной таблице, сохраняя соседнюю', async (): Promise<void> => {
  const first = useOrderComplitTable({});
  const second = useOrderComplitTable({});
  responses.push(
    Response.json({
      rows: [{ id: 1, description: 'До', number_complit: '1' }],
      count: 1
    }),
    Response.json({
      rows: [{ id: 1, description: 'До', number_complit: '1' }],
      count: 1
    })
  );
  await first.fetchShComplitPagination();
  await second.fetchShComplitPagination();
  first.updateShipment({
    id: 1,
    description: 'После',
    number_complit: '2'
  } as ModelShComplit);
  await nextTick();
  expect(first.state.items[0].description).toBe('После');
  expect(second.state.items[0].description).toBe('До');
  first.removeShipment(1);
  await nextTick();
  expect(first.state.items).toEqual([]);
  expect(second.state.items).toHaveLength(1);
});

it('изолирует таблицы сотрудников и сохраняет дедупликацию страниц по id', async (): Promise<void> => {
  let first!: ReturnType<typeof useUsersTable>;
  let second!: ReturnType<typeof useUsersTable>;
  const wrapper = mount({
    /** Создаёт таблицы в настоящем scope компонента. */
    setup(): () => null {
      first = useUsersTable();
      second = useUsersTable();

      return () => null;
    }
  });
  responses.push(
    Response.json({ rows: [{ id: 1 }], count: 3 }),
    Response.json({ rows: [{ id: 1 }, { id: 2 }], count: 3 })
  );
  await first.fetchUsersWithPagination();
  await first.paginationFetch();
  expect(first.users.value.map(row => row.id)).toEqual([1, 2]);
  expect(second.users.value).toEqual([]);
  expect((await requests[1].json()).page).toBe(2);
  wrapper.unmount();
});

it('хранит сводку исполнителей по ПЗ локально при одновременном открытии таблиц', async (): Promise<void> => {
  let first!: ReturnType<typeof useTableUserByProductionTask>;
  let second!: ReturnType<typeof useTableUserByProductionTask>;
  const employment = {
    quantityEntities: 1,
    quantityPositions: 1,
    executionTime: 60,
    storageQuantityEntities: 0,
    storageQuantityPositions: 0,
    storageExecutionTime: 0
  };
  responses.push(
    Response.json([
      {
        userId: 1,
        login: 'Первый',
        tabel: '1',
        employment,
        currentEmployment: []
      }
    ]),
    Response.json([
      {
        userId: 2,
        login: 'Второй',
        tabel: '2',
        employment,
        currentEmployment: []
      }
    ])
  );
  const wrapper = mount({
    /** Обе сводки загружаются из mounted-хуков одного экрана. */
    setup(): () => null {
      first = useTableUserByProductionTask();
      second = useTableUserByProductionTask();

      return () => null;
    }
  });
  await flushPromises();
  expect(first.state.items.map(row => row.id)).toEqual([1]);
  expect(second.state.items.map(row => row.id)).toEqual([2]);
  first.clearPagination();
  expect(second.state.items.map(row => row.id)).toEqual([2]);
  wrapper.unmount();
});

it('разделяет задания сотрудника и оборудования, сохраняя декораторы запросов', async (): Promise<void> => {
  let first!: ReturnType<typeof useTableTaskByUser>;
  let second!: ReturnType<typeof useTableTaskByEquipment>;
  const wrapper = mount({
    /** Создаёт таблицы ПЗ с тем же контрактом декоратора, что используют экраны. */
    setup(): () => null {
      first = useTableTaskByUser({ decorators: { fetch: func => func } });
      second = useTableTaskByEquipment();

      return () => null;
    }
  });
  const common = {
    createdAt: '2026-10-27',
    due_data: '2026-10-28',
    commonTimeExecution: 1,
    working_type: 'ass',
    description: ''
  };
  responses.push(
    Response.json({ rows: [{ id: 1, ...common }], count: 2 }),
    Response.json({ rows: [{ id: 2, ...common }], count: 2 }),
    Response.json({ rows: [{ id: 3, ...common }], count: 2 })
  );
  await first.fetchTasks();
  await second.fetchTasks();
  first.state.page = 1;
  await first.fetchTasks();
  expect(first.state.items.map(row => row.id)).toEqual([1, 3]);
  expect(second.state.items.map(row => row.id)).toEqual([2]);
  wrapper.unmount();
});
