import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import {
  ModelShipmentListItem,
  AssembleIzdEnum,
  CreateOnlineBoardExcelExportSchema,
  CreateOnlineBoardProductionExcelExportSchema,
  ExcelExportReportType,
  OrderTypeEnum,
  ShipmentsListPaginationDto,
  ShipmentsListPaginationResponseDto,
  StockOrderType
} from '@pksep/zod-shared';
import OrderFilterSettings from '@/UI/OrderFilter/OrderFilterSettings.vue';
import BoardFilters from '@/components/OnlineBoard/BoardFilters.vue';
import type { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';
import { OnlineBoardEnum } from '@/utils/enums';
import {
  buildOnlineBoardQueries,
  parseOnlineBoardFilters
} from '@/views/OnlineBoard/query';

const api = vi.hoisted(() => ({
  shipmentPage: vi.fn(),
  stockPage: vi.fn(),
  selectedShipments: vi.fn(),
  selectedStock: vi.fn(),
  showMessage: vi.fn(),
  shipmentRows: [] as ModelShipmentListItem[],
  mainFetchError: false
}));

vi.mock('@/UI/OrderFilter/extension/use-order-shipments', async () => {
  const { ref } = await import('vue');

  return {
    default: (): object => ({
      searchString: ref(''),
      getShipments: ref(api.shipmentRows),
      state: ref({
        loader: false,
        isPaginating: false,
        isFetchError: api.mainFetchError
      }),
      resetFilter: vi.fn(),
      fetchShipmentPagination: api.shipmentPage,
      callPagination: vi.fn(),
      retryLastFetch: api.shipmentPage
    })
  };
});

vi.mock('@/UI/OrderFilter/extension/use-order-storage', async () => {
  const { ref } = await import('vue');

  return {
    default: (): object => ({
      searchString: ref(''),
      getStockOrders: ref([]),
      state: ref({ loader: false, isPaginating: false, isFetchError: false }),
      resetFilter: vi.fn(),
      fetchAllStockOrdersWithPagination: api.stockPage,
      callPagination: vi.fn(),
      retryLastFetch: api.stockPage
    })
  };
});

vi.mock('@/api/shipments', () => ({
  default: (): object => ({
    fetchAllShipmentsListPagination: api.selectedShipments
  })
}));

vi.mock('@/api/stock-order', () => ({
  default: (): object => ({ fetchAllStockOrdersPagination: api.selectedStock })
}));

vi.mock('@/utils', () => ({
  showMessage: api.showMessage,
  isAbortError: (error: unknown): boolean =>
    error instanceof Error && error.name === 'AbortError'
}));

vi.mock('vue-router', () => ({
  useRoute: (): object => ({ query: {} })
}));

vi.mock('@/stores/users', () => ({
  useUsersStore: (): object => ({
    getUsers: [],
    getAllUsers: vi.fn().mockResolvedValue([])
  })
}));

vi.mock('@/api/users', () => ({
  default: (): object => ({ fetchGetUserById: vi.fn() })
}));

vi.mock('@/stores/operation', () => ({
  useOperationStore: (): object => ({
    getAllTypeOperationsStatic: vi.fn().mockResolvedValue([])
  })
}));

vi.mock('@/stores/production-task', () => ({
  useProductionTaskStore: (): object => ({})
}));

vi.mock('@/components/OnlineBoard/ProductionFilter.vue', () => ({
  default: { template: '<div />' }
}));

vi.mock('@/UI/ParentFilter.vue', () => ({
  default: { template: '<div />' }
}));

// Проверяем реальные настройки и события фильтра, заменяя оформление таблицы.
const TableStub = {
  props: ['items', 'selectedIds', 'isFetchError', 'isLoading'],
  emits: ['unmount-select', 'unmount-refresh'],
  template: `<div>
    <div v-if="isFetchError" data-testid="fetch-error" />
    <template v-else>
      <div v-for="item in items" :key="item.id" :data-order-id="item.id">
        {{ item.name }}
      </div>
    </template>
  </div>`
};

const stubs = {
  OrderFilterTable: TableStub,
  ModalWorker: true,
  ModalShipments: true,
  Chip: true,
  SettingsChip: true,
  YTooltip: { template: '<div><slot /></div>' },
  YBaseFilter: true,
  YCalendar: true,
  YIcon: true
};

enableAutoUnmount(afterEach);

/** Создаёт активный заказ в формате существующего API. */
const shipment = (id: number): ModelShipmentListItem => ({
  id,
  number_order: `ЗО-${id}`,
  date_shipments: '2026-11-11',
  warehouse_readiness_date: '2026-11-10'
});

/** Запускает штатную отложенную загрузку панели при её появлении. */
const showSettings = (wrapper: ReturnType<typeof mount>): void => {
  // Настоящий jsdom не вычисляет видимость, поэтому доставляем событие observer.
  const observer = vi.mocked(IntersectionObserver);
  const callback = observer.mock.calls.at(-1)?.[0];

  callback?.(
    [
      {
        isIntersecting: true,
        target: wrapper.element
      } as IntersectionObserverEntry
    ],
    observer.mock.results.at(-1)?.value
  );
};

/** Монтирует панель с выбранными ID из сохранённой ссылки. */
const mountSettings = (
  selectedIds: number[],
  modelValue = OrderTypeEnum.buyer
): ReturnType<typeof mount> => {
  const wrapper = mount(OrderFilterSettings, {
    props: {
      selectedIds,
      modelValue,
      accessTypeEntity: [OrderTypeEnum.buyer, OrderTypeEnum.sclad],
      subtypeEntity: []
    },
    global: { stubs }
  });

  showSettings(wrapper);

  return wrapper;
};

beforeEach((): void => {
  // Каждый сценарий начинает с успешно загруженной основной страницы заказов.
  api.shipmentRows = [shipment(1)];
  api.mainFetchError = false;
  api.shipmentPage
    .mockReset()
    .mockResolvedValue({ rows: api.shipmentRows, count: 1 });
  api.stockPage.mockReset().mockResolvedValue(undefined);
  api.selectedShipments.mockReset().mockResolvedValue({ rows: [], count: 0 });
  api.selectedStock.mockReset().mockResolvedValue({ rows: [], count: 0 });
  api.showMessage.mockReset();
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn((callback: IntersectionObserverCallback): object => ({
      callback,
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn()
    }))
  );
});

describe('Восстановление выбранных заказов', () => {
  it('сбрасывает отгруженный заказ и оставляет доступные строки без ошибки', async (): Promise<void> => {
    const wrapper = mountSettings([900]);
    await flushPromises();

    expect(wrapper.emitted('unmount-select')).toEqual([[[]]]);
    expect(wrapper.getComponent(TableStub).props('selectedIds')).toEqual([]);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(false);
    expect(wrapper.find('[data-order-id="1"]').exists()).toBe(true);
    expect(api.showMessage).not.toHaveBeenCalled();
  });

  it('удаляет только недоступные ID, сохраняя порядок активных заказов', async (): Promise<void> => {
    api.selectedShipments.mockResolvedValue({ rows: [shipment(2)], count: 1 });
    const wrapper = mountSettings([2, 900, 1]);
    await flushPromises();

    expect(api.selectedShipments).toHaveBeenCalledWith(
      expect.objectContaining({ shipmentIds: [2, 900], searchString: '' }),
      true
    );
    expect(wrapper.emitted('unmount-select')).toEqual([[[2, 1]]]);
    expect(wrapper.find('[data-order-id="2"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(false);
  });

  it('восстанавливает активный заказ вне страницы без сброса фильтра', async (): Promise<void> => {
    api.selectedShipments.mockResolvedValue({ rows: [shipment(2)], count: 1 });
    const wrapper = mountSettings([2]);
    await flushPromises();

    expect(wrapper.emitted('unmount-select')).toBeUndefined();
    expect(wrapper.find('[data-order-id="2"]').exists()).toBe(true);
    expect(wrapper.getComponent(TableStub).props('selectedIds')).toEqual([2]);
  });

  it('не сбрасывает выбор из-за ограничения ответа в 40 строк', async (): Promise<void> => {
    const ids = Array.from({ length: 81 }, (_, index) => index + 2);
    api.selectedShipments.mockImplementation(
      async (
        dto: ShipmentsListPaginationDto
      ): Promise<ShipmentsListPaginationResponseDto> => {
        // Воспроизводим серверный лимит и одну уже завершённую отгрузку.
        const activeIds = dto.shipmentIds.filter(id => id !== 82);

        return {
          rows: activeIds.slice(0, 40).map(shipment),
          count: activeIds.length
        };
      }
    );
    const wrapper = mountSettings(ids);
    await flushPromises();

    expect(api.selectedShipments).toHaveBeenCalledTimes(3);
    expect(wrapper.emitted('unmount-select')).toEqual([[ids.slice(0, 80)]]);
    expect(wrapper.find('[data-order-id="81"]').exists()).toBe(true);
    expect(ids).toHaveLength(81);
  });

  it('сохраняет выбор при сетевой ошибке и сбрасывает его после успешного повтора', async (): Promise<void> => {
    api.selectedShipments.mockRejectedValueOnce(new Error('Network failure'));
    const wrapper = mountSettings([900]);
    await flushPromises();

    expect(wrapper.emitted('unmount-select')).toBeUndefined();
    expect(wrapper.getComponent(TableStub).props('selectedIds')).toEqual([900]);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(true);

    wrapper.getComponent(TableStub).vm.$emit('unmount-refresh');
    await flushPromises();

    expect(api.selectedShipments).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('unmount-select')).toEqual([[[]]]);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(false);
  });

  it('не сбрасывает заказы, если ответ отсутствует', async (): Promise<void> => {
    api.selectedShipments.mockResolvedValue(null);
    const wrapper = mountSettings([900]);
    await flushPromises();

    expect(wrapper.emitted('unmount-select')).toBeUndefined();
    expect(wrapper.getComponent(TableStub).props('selectedIds')).toEqual([900]);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(true);
  });

  it('не применяет частичный сброс, если следующий пакет завершился ошибкой', async (): Promise<void> => {
    api.selectedShipments
      .mockResolvedValueOnce({ rows: [], count: 0 })
      .mockRejectedValueOnce(new Error('Network failure'));
    const ids = Array.from({ length: 41 }, (_, index) => index + 2);
    const wrapper = mountSettings(ids);
    await flushPromises();

    expect(wrapper.emitted('unmount-select')).toBeUndefined();
    expect(wrapper.getComponent(TableStub).props('selectedIds')).toEqual(ids);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(true);
  });

  it('игнорирует успешный ответ прежнего выбора', async (): Promise<void> => {
    const response =
      Promise.withResolvers<ShipmentsListPaginationResponseDto>();
    api.selectedShipments.mockReturnValue(response.promise);
    const wrapper = mountSettings([900]);
    await flushPromises();
    await wrapper.setProps({ selectedIds: [1] });

    response.resolve({ rows: [], count: 0 });
    await flushPromises();

    expect(wrapper.emitted('unmount-select')).toBeUndefined();
    expect(wrapper.getComponent(TableStub).props('selectedIds')).toEqual([1]);
  });

  it('сохраняет ошибку основной загрузки после сброса завершённой отгрузки', async (): Promise<void> => {
    api.mainFetchError = true;
    const wrapper = mountSettings([900]);
    await flushPromises();

    expect(wrapper.emitted('unmount-select')).toEqual([[[]]]);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(true);
  });

  it('сохраняет прежнюю обработку пустого ответа для складских заказов', async (): Promise<void> => {
    const wrapper = mountSettings([900], OrderTypeEnum.sclad);
    await flushPromises();

    expect(api.selectedShipments).not.toHaveBeenCalled();
    expect(wrapper.emitted('unmount-select')).toBeUndefined();
    expect(wrapper.getComponent(TableStub).props('selectedIds')).toEqual([900]);
    expect(wrapper.find('[data-testid="fetch-error"]').exists()).toBe(true);
  });

  it('передаёт сброс обработчику табло и удаляет ID из ссылки, сохраняя другие фильтры', async (): Promise<void> => {
    const initialFilters = parseOnlineBoardFilters({
      ordersIds: ['900'],
      orderFilterType: OrderTypeEnum.buyer,
      employeIds: ['17'],
      typeOperationIds: ['5']
    });
    const wrapper = mount(BoardFilters, {
      props: {
        initialFilters,
        workingType: StockOrderType.ass,
        type: OnlineBoardEnum.onlineBoard,
        tooltipTextDate: 'Требуемое время готовности'
      },
      global: { stubs, mocks: { $t: (key: string): string => key } }
    });
    await flushPromises();

    const settings = wrapper.getComponent(OrderFilterSettings);
    expect(settings.props('selectedIds')).toEqual([]);
    expect(wrapper.emitted('unmount').length).toBeGreaterThan(1);
    const filters = wrapper.emitted<[IFilterObject]>('unmount').at(-1)[0];
    expect(filters).toMatchObject({
      byOrder: { customer: OrderTypeEnum.buyer, orderId: null },
      employeIds: [17],
      typeOperationIds: [5]
    });
    expect(
      buildOnlineBoardQueries({
        filters,
        searchString: '',
        orderType: StockOrderType.ass
      })
    ).toMatchObject({
      ordersIds: undefined,
      employeIds: ['17'],
      typeOperationIds: ['5']
    });
  });
});

describe('Тип позиции в онлайн-табло', (): void => {
  it.each([OnlineBoardEnum.onlineBoard, OnlineBoardEnum.onlineBoardProduction])(
    'выбирает изделие и возвращает все типы на %s',
    async (type): Promise<void> => {
      const wrapper = mount(BoardFilters, {
        props: {
          type,
          workingType: StockOrderType.ass,
          tooltipTextDate: '',
          initialFilters: parseOnlineBoardFilters({})
        },
        global: { stubs: { ...stubs, OrderFilter: true } }
      });
      await flushPromises();
      const field = wrapper.get('[data-testid="BoardFilters-AssemblyType"]');
      expect(field.text()).toContain('Все');
      await field
        .get('[data-testid="BoardFilters-AssemblyType-Wrapper"]')
        .trigger('click');
      await field
        .get('[data-testid="BoardFilters-AssemblyType-Select-Badges1"]')
        .trigger('click');
      await flushPromises();
      expect(field.text()).toContain('Изделие');
      let filters = wrapper.emitted<[IFilterObject]>('unmount').at(-1)[0];
      expect(filters.assemblyType).toBe(AssembleIzdEnum.product);
      expect(
        buildOnlineBoardQueries({
          filters,
          searchString: '',
          orderType: StockOrderType.ass
        }).assemblyType
      ).toBe('product');

      // «Все» снимает ограничение, сохраняя остальные значения фильтров.
      if (!field.find('.filter-yui-kit__select-wrapper').exists()) {
        await field
          .get('[data-testid="BoardFilters-AssemblyType-Wrapper"]')
          .trigger('click');
      }
      await field
        .get('[data-testid="BoardFilters-AssemblyType-Select-Badges"]')
        .trigger('click');
      await flushPromises();
      filters = wrapper.emitted<[IFilterObject]>('unmount').at(-1)[0];
      expect(filters.assemblyType).toBe(AssembleIzdEnum.all);
      expect(
        buildOnlineBoardQueries({
          filters,
          searchString: '',
          orderType: StockOrderType.ass
        }).assemblyType
      ).toBeUndefined();
    }
  );

  it('восстанавливает сборки из ссылки и скрывает фильтр в металлообработке', async (): Promise<void> => {
    const wrapper = mount(BoardFilters, {
      props: {
        type: OnlineBoardEnum.onlineBoardProduction,
        workingType: StockOrderType.ass,
        tooltipTextDate: '',
        initialFilters: parseOnlineBoardFilters({ assemblyType: 'cbed' })
      },
      global: { stubs: { ...stubs, OrderFilter: true } }
    });
    await flushPromises();
    expect(
      wrapper.get('[data-testid="BoardFilters-AssemblyType"]').text()
    ).toContain('Сборка');
    const filters = wrapper.emitted<[IFilterObject]>('unmount').at(-1)[0];
    expect(filters.assemblyType).toBe(AssembleIzdEnum.cbed);
    await wrapper.setProps({ workingType: StockOrderType.metall });
    expect(
      wrapper.find('[data-testid="BoardFilters-AssemblyType"]').exists()
    ).toBe(false);
    expect(
      buildOnlineBoardQueries({
        filters,
        searchString: '',
        orderType: StockOrderType.metall
      }).assemblyType
    ).toBeUndefined();
    await wrapper.setProps({ workingType: StockOrderType.ass });
    expect(
      wrapper.get('[data-testid="BoardFilters-AssemblyType"]').text()
    ).toContain('Сборка');
    expect(
      parseOnlineBoardFilters({ assemblyType: 'unexpected' }).assemblyType
    ).toBe(AssembleIzdEnum.all);
  });

  it.each([
    [CreateOnlineBoardExcelExportSchema, ExcelExportReportType.onlineBoard],
    [
      CreateOnlineBoardProductionExcelExportSchema,
      ExcelExportReportType.onlineBoardProduction
    ]
  ] as const)(
    'сохраняет тип в проверенном запросе Excel %s',
    (schema, reportType): void => {
      const request = {
        reportType,
        columns: ['name'],
        filters: {
          workingType: StockOrderType.ass,
          assemblyType: AssembleIzdEnum.product
        }
      };
      expect(schema.parse(request).filters).toMatchObject(request.filters);
      expect(
        schema.safeParse({
          ...request,
          filters: { ...request.filters, assemblyType: 'detal' }
        }).success
      ).toBe(false);
    }
  );
});
