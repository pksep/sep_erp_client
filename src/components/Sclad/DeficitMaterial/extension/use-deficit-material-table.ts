import useMaterials from '@/api/materials';
import useShipments from '@/api/shipments';
import { ITagOption } from '@/components/interface';
import {
  TRecourceEntity,
  TRecourceSubype,
  TRecourceType
} from '@/components/Recources/interface/interface';
import {
  IDeficitMaterialTableOptions,
  IDeficitMaterialItem,
  IDeficitMaterialUnitItem
} from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import useFilters from '@/extensions/filters/use-filter';
import { ISwtichItem } from '@/extensions/interface/interface';
import useSignal from '@/extensions/use-signal';
import { useEdizmStore } from '@/stores/edizm';
import { useShipmentStore } from '@/stores/shipments';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { handleScroll } from '@/utils/pagination';
import { $tt } from '@/utils/translate';
import { isClientError } from '@pksep/reqi';
import {
  enumDeficit,
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument,
  IResponseRowsPagination,
  IUnitsMeasurement,
  lessPlusNum,
  MaterialDeficitSortField,
  ModelEdizm,
  ModelMaterial,
  ModelShipments,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import {
  getWarehouseReadinessDateFilter,
  getWarehouseReadinessDateFilterQuery,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';

const useDeficitMaterialTable = (options?: IDeficitMaterialTableOptions) => {
  const { fetchDeficitMaterial } = useMaterials();
  const storeMeasurements = useEdizmStore();
  const { setQueries } = useFilters();
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();
  const { createUpdateDataSignal, signal } = useSignal();

  const { allEdizm } = storeToRefs(storeMeasurements);

  const instrumentSwitch: ISwtichItem<InstansTypeInstrument>[] = [
    {
      label: 'Все',
      value: InstansTypeInstrument.all
    },
    {
      label: 'Инструмент',
      value: InstansTypeInstrument.tools
    },
    {
      label: 'Оснастка',
      value: InstansTypeInstrument.accessories
    },
    {
      label: 'Материальный инструмент',
      value: InstansTypeInstrument.measuringTools
    }
  ];

  const materialsSwitch: ISwtichItem<InstansMaterial>[] = [
    {
      label: 'Все',
      value: InstansMaterial.all
    },
    {
      label: 'Материалы для деталей',
      value: InstansMaterial.parts
    },
    {
      label: 'Покупные детали',
      value: InstansMaterial.purchased
    },
    {
      label: 'Расходные материалы',
      value: InstansMaterial.consumable
    }
  ];

  const optionsSwitches: ISwtichItem<EnumEntityDeliveryItem>[] = [
    {
      label: 'Материалы',
      value: EnumEntityDeliveryItem.material
    },
    {
      label: 'Инструмент',
      value: EnumEntityDeliveryItem.instrument
    },
    {
      label: 'Оборудование',
      value: EnumEntityDeliveryItem.equipment
    },
    {
      label: 'Техника и инвентарь',
      value: EnumEntityDeliveryItem.inventary
    }
  ];

  const state = reactive<{
    originItems: TRecourceEntity[];
    items: IDeficitMaterialItem[];
    itemsTotalCount: number;
    page: number;
    searchValue: string;
    statusWorkings: ITagOption<statusWorkingsDeficit>[];
    selectedStatusWorking: statusWorkingsDeficit;
    isCanFetch: boolean;
    shipmentsIds: number[];
    stockIds: number[];
    selectedEntityType: EnumEntityDeliveryItem;
    selectedEntitySubType: InstansMaterial | InstansTypeInstrument | undefined;
    selectedTypeOrder: OrderTypeEnum;
    entityTypeId: number | undefined;
    entitySubtypeId: number | undefined;
    loader: boolean;
    isErrorFetch: boolean;
    isPaginating: boolean;
    sortedThColumns: ITableSortThItem<MaterialDeficitSortField>[];
    warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum;
  }>({
    originItems: [],
    items: [],
    itemsTotalCount: 0,
    page: 0,
    isCanFetch: true,
    searchValue: options?.filters?.searchValue || '',
    shipmentsIds:
      options?.filters?.selectedTypeOrder === OrderTypeEnum.buyer
        ? options?.filters?.selectedOrderIds || []
        : [],
    stockIds:
      options?.filters?.selectedTypeOrder === OrderTypeEnum.sclad
        ? options?.filters?.selectedOrderIds || []
        : [],
    selectedStatusWorking:
      options?.filters?.selectedStatusWorking || statusWorkingsDeficit.all,
    selectedEntityType:
      options?.filters?.selectedEntityType || EnumEntityDeliveryItem.material,
    selectedEntitySubType:
      options?.filters?.selectedEntitySubType || InstansMaterial.all,
    selectedTypeOrder: OrderTypeEnum.buyer,
    entitySubtypeId: options?.filters?.entitySubtypeId || undefined,
    entityTypeId: options?.filters?.entityTypeId || undefined,
    isPaginating: false,
    isErrorFetch: false,
    loader: false,
    warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(
      options?.filters?.warehouseReadinessDateFilter
    ),
    sortedThColumns: [
      {
        sortDesc: undefined,
        sortField: MaterialDeficitSortField.plannedDeliveryDate
      }
    ],
    statusWorkings: [
      {
        label: 'Заказано',
        value: statusWorkingsDeficit.order,
        type: 'green'
      },
      {
        label: 'Не заказано',
        value: statusWorkingsDeficit.notOrder,
        type: 'red'
      }
    ]
  });

  // Используется для первой инициализации ids в фильтре по заказам, при сохраненных id в query
  const staticOrderIds = options?.filters?.selectedOrderIds || [];

  const typeEntityLabel = computed(() => {
    return optionsSwitches.find(item => item.value === state.selectedEntityType)
      ?.label;
  });

  const subtypeEntityLabel = computed(() => {
    switch (state.selectedEntityType) {
      case EnumEntityDeliveryItem.material: {
        const label = materialsSwitch.find(
          item => item.value === state.selectedEntitySubType
        )?.label;

        return label;
      }

      case EnumEntityDeliveryItem.instrument:
        return instrumentSwitch.find(
          item => item.value === state.selectedEntitySubType
        )?.label;

      default:
        return '';
    }
  });

  watch(
    [
      () => state.searchValue,
      () => state.selectedStatusWorking,
      () => state.shipmentsIds,
      () => state.stockIds,
      () => state.entityTypeId,
      () => state.entitySubtypeId,
      () => state.sortedThColumns,
      () => state.warehouseReadinessDateFilter
    ],
    async () => {
      setPath();

      resetAndFetch();
    }
  );

  watch(
    [() => state.selectedEntityType, () => state.selectedEntitySubType],
    () => {
      setPath();

      if (state.entitySubtypeId || state.entityTypeId) {
        state.entitySubtypeId = undefined;
        state.entityTypeId = undefined;
        resetAndFetch();
      }
    }
  );

  watch(
    () => state.selectedTypeOrder,
    () => {
      // Если не были выбраны фильтро до, то ставим флаг на то, чтобы не грузить новый набор дефицитов
      if (!state.shipmentsIds.length && !state.stockIds.length) {
        state.isCanFetch = false;
        nextTick(() => {
          state.isCanFetch = true;
        });
      }

      state.shipmentsIds = [];
      state.stockIds = [];
    }
  );

  const resetAndFetch = async (): Promise<void> => {
    if (!state.isCanFetch) return;

    clearPagination();
    state.loader = true;
    await fetchMaterials();
  };

  const fetchMaterials = async (): Promise<
    IResponseRowsPagination<ModelMaterial>
  > => {
    // Храним signal текущего API-запроса для корректной обработки отмены.
    let currentSignal: AbortSignal | null = null;

    try {
      // Сбрасываем прошлую ошибку перед новым запросом дефицита материалов.
      state.isErrorFetch = false;

      let materialIds = [];
      let shipmentIds = null;

      if (state.selectedTypeOrder === OrderTypeEnum.buyer) {
        const shipmentsList = shipmentStore.getShipments;

        // Если данные не подгружены, но фильтры переданы, то подгружаем значения для фильтров отдельно
        // Для ситуаций с сохраненными фильтрами
        if (!shipmentsList.length && state.shipmentsIds.length) {
          const promises = [];

          state.shipmentsIds.forEach(id => {
            promises.push(
              (async () => {
                const shipments = await fetchAllShipmentsById(id);

                if (shipments) {
                  shipmentsList.push(shipments);
                }
              })()
            );
          });

          await Promise.all(promises);
        }

        materialIds = shipmentsList
          .filter(
            shipment =>
              state.shipmentsIds.includes(shipment.id) && shipment.materials
          )
          .flatMap(shipment => shipment.materials)
          .map(material => material.id);

        shipmentIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !materialIds.length) {
          clearPagination();
          return null;
        }
      }

      const fetch = async (): Promise<
        IResponseRowsPagination<ModelMaterial>
      > => {
        const typeMaterialIds = state.entityTypeId ? [state.entityTypeId] : [];
        const subTypeMaterialIds = state.entitySubtypeId
          ? [state.entitySubtypeId]
          : [];

        // Создаем signal текущего запроса и сохраняем его для последующей отмены.
        currentSignal = createUpdateDataSignal();
        signal.value = currentSignal;

        const result = await fetchDeficitMaterial(
          {
            statusWorking: state.selectedStatusWorking,
            statusDeficit: enumDeficit.all,
            shipmentIds,
            materialIds,
            typeMaterialIds,
            subTypeMaterialIds,
            searchString: state.searchValue,
            page: state.page,
            sort: state.sortedThColumns
              .filter(column => column.sortDesc !== undefined)
              .map(column => ({
                sortField:
                  column.sortField ||
                  MaterialDeficitSortField.plannedDeliveryDate,
                sortDesc: column.sortDesc
              })),
            warehouseReadinessDateFilter: state.warehouseReadinessDateFilter
          },
          currentSignal
        );

        // Не применяем результат отмененного запроса.
        if (currentSignal.aborted) return;

        await loadMeasurements();

        if (currentSignal.aborted) return;

        state.originItems = state.originItems.concat(
          JSON.parse(JSON.stringify(result.rows))
        );

        state.items = state.items.concat(
          result.rows.map(getTableMaterialDeficitItem)
        );
        state.itemsTotalCount = result.count;

        state.loader = false;

        return result;
      };

      let res: IResponseRowsPagination<ModelMaterial>;

      if (options?.decorators?.fetch) {
        res = await options.decorators.fetch(fetch)();
      } else {
        res = await fetch();
      }

      return res;
    } catch (error) {
      // Отмененный предыдущим запросом вызов не считается ошибкой загрузки.
      if (currentSignal?.aborted) return null;

      // Переключаем таблицу в состояние ошибки с возможностью обновления.
      state.isErrorFetch = true;

      if (isClientError(error)) {
        showMessage('', error.message, 'e');
      }

      // Снимаем skeleton и сохраняем текущие строки таблицы.
      state.loader = false;
      return null;
    }
  };

  const paginationFetch = async (): Promise<void> => {
    try {
      state.page++;
      state.isPaginating = true;
      await fetchMaterials();
    } catch {
      state.page--;
    } finally {
      state.isPaginating = false;
    }
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  /**
   * Сбрасывает фильтры дефицита материалов и загружает исходную выборку.
   */
  const resetFilters = async (): Promise<void> => {
    // Временно отключаем watcher, чтобы массовый сброс выполнил один запрос.
    state.isCanFetch = false;
    // Очищаем строки таблицы и пагинацию.
    clearPagination();
    // Очищаем строку поиска.
    state.searchValue = '';
    // Возвращаем фильтр статуса к варианту «Все».
    state.selectedStatusWorking = statusWorkingsDeficit.all;
    // Очищаем выбранные заказы покупателей.
    state.shipmentsIds = [];
    // Очищаем выбранные заказы склада.
    state.stockIds = [];
    // Возвращаем основной тип ресурса к материалам.
    state.selectedEntityType = EnumEntityDeliveryItem.material;
    // Возвращаем подтип материала к варианту «Все».
    state.selectedEntitySubType = InstansMaterial.all;
    // Очищаем выбранный классификатор типа.
    state.entityTypeId = undefined;
    // Очищаем выбранный классификатор подтипа.
    state.entitySubtypeId = undefined;
    // Отключаем фильтр несоответствия требуемой дате.
    state.warehouseReadinessDateFilter = WarehouseReadinessDateFilterEnum.all;
    // Возвращаем сортировку таблицы к исходному состоянию.
    state.sortedThColumns = [
      {
        sortDesc: undefined,
        sortField: MaterialDeficitSortField.plannedDeliveryDate
      }
    ];

    // Даём watcher синхронизировать URL при отключённой автоматической загрузке.
    await nextTick();
    // Показываем загрузку исходной выборки.
    state.loader = true;

    try {
      // Выполняем единственный запрос с очищенными фильтрами.
      await fetchMaterials();
    } finally {
      // Возвращаем автоматическую загрузку для следующих изменений фильтров.
      state.isCanFetch = true;
    }
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getTableMaterialDeficitItem = (
    material: ModelMaterial & {
      myQuantity?: number;
      shipment?: ModelShipments;
      plannedDeliveryDate?: string | null;
    }
  ): IDeficitMaterialItem => {
    const units: IDeficitMaterialUnitItem[] = [];
    const unit = getBaseUnit(material);

    if (unit.unitTypeId !== 1) {
      const psc = material.units_measurement.find(
        unit => unit.unitTypeId === 1
      );

      if (psc) {
        units.push(getUnitItem(material, psc));
      }
    }
    units.push(getUnitItem(material, unit));

    return {
      id: material.id,
      name: material.name,
      aliases_snapshot: Array.isArray(material.aliases_snapshot)
        ? material.aliases_snapshot
        : [],
      attention: material.attention,
      plannedDeliveryDate: getLocalDate(material.plannedDeliveryDate, '-'),
      dateShipment: getLocalDate(material?.shipment?.date_shipments, '-'),
      inKit: material.in_kit,
      description: material.description,
      primaryUnitId: unit.unitTypeId,
      unitItems: units,
      originUnits: material.units_measurement,
      isOrderedByStockOrder: material.isOrderedByStockOrder
    };
  };

  const getBaseUnit = (material: ModelMaterial): IUnitsMeasurement | null => {
    const baseUnit = material.units_measurement.find(unit => unit.isBase);

    return baseUnit || null;
  };

  const getUnitItem = (
    material: ModelMaterial & {
      myQuantity?: number;
      shipment?: ModelShipments;
    },
    unit: IUnitsMeasurement
  ): IDeficitMaterialUnitItem => {
    const deficit = material.deficit * unit.convertRate;
    const quantity = material.quantity * unit.convertRate;
    const deliveryOrdered = material.delivery_ordered * unit.convertRate;
    const deficitBySclad = material.deficit_by_sclad * unit.convertRate;
    const minRemaining = material.min_remaining * unit.convertRate;
    const myQuantity = material.myQuantity * unit.convertRate;
    const realRemaining = deliveryOrdered + quantity - deficitBySclad;

    const measurement: ModelEdizm = unit
      ? allEdizm.value.find(ed => ed.id === unit.unitTypeId)
      : null;
    const measurementLabel = measurement
      ? $tt('unitDefignation', measurement.short_name)
      : 'шт';

    let statusType: 'green' | 'red' = 'red';
    let status = 'Не заказано';

    if (
      material.delivery_ordered +
        material.quantity -
        material.deficit_by_sclad >=
      material.min_remaining
    ) {
      statusType = 'green';
      status = 'Заказано';
    }

    return {
      deficit: deficit,
      deficitWithProduction: lessPlusNum(deliveryOrdered + deficit),
      demand: deficitBySclad,
      measurementId: unit.unitTypeId,
      measurement: measurementLabel,
      minRemaining,
      myQuantity,
      ordered: deliveryOrdered,
      realReamining: realRemaining,
      recommendedRemaining: minRemaining * 3,
      remaining: quantity,
      status,
      statusType,
      takingAccountEntity: 0
    };
  };

  const unmountSearch = (value: string): void => {
    state.searchValue = value;
  };

  const unmountChangeEntityType = (value: EnumEntityDeliveryItem): void => {
    state.selectedEntityType = value;

    if (
      value !== EnumEntityDeliveryItem.material &&
      value !== EnumEntityDeliveryItem.instrument
    ) {
      state.selectedEntitySubType = undefined;
    }
  };

  const unmountChangeEntitySubType = (
    value: InstansMaterial | InstansTypeInstrument
  ): void => {
    state.selectedEntitySubType = value;
  };

  const unmountChangeStatusWorking = (value: statusWorkingsDeficit[]): void => {
    state.selectedStatusWorking = value[0];
  };

  /**
   * Обрабатывает изменение сортировки таблицы.
   * @param items правила сортировки, выбранные в заголовке таблицы
   */
  const unmountChangeSortTh = async (
    items: ITableSortThItem<MaterialDeficitSortField>[]
  ): Promise<void> => {
    // Сохраняем выбранные правила, чтобы следующий запрос ушел с актуальной сортировкой.
    state.sortedThColumns = items;
  };

  /* Получение id выбранных заказов в фильтре заказа
   */
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.selectedTypeOrder) {
      case OrderTypeEnum.buyer:
        state.shipmentsIds = ids;
        break;

      case OrderTypeEnum.sclad:
        state.stockIds = ids;
        break;
    }
  };

  /* Смена типа в фильтре заказов
   */
  const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
    state.selectedTypeOrder = type;
  };

  /**
   * Обрабатывает выбор типа сущности
   * @param type
   */
  const unmountSelectEntityType = (type: TRecourceType | null): void => {
    state.entityTypeId = type?.id;
  };

  /**
   * Обрабатывает выбор подтипа сущности
   * @param subtype
   */
  const unmountSelectEntitySubtype = (
    subtype: TRecourceSubype | null
  ): void => {
    state.entitySubtypeId = subtype?.id;
  };

  /**
   * Подгружает все единицы измерения
   */
  const loadMeasurements = async () => {
    if (allEdizm.value.length === 0) {
      await storeMeasurements.getAllEdizm();
    }
  };

  const setPath = (): void => {
    const ordersIds =
      state.selectedTypeOrder === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    nextTick(() => {
      setQueries({
        q: state.searchValue || undefined,
        sTypeEntity:
          state.selectedEntityType === EnumEntityDeliveryItem.material
            ? undefined
            : state.selectedEntityType,
        sSubtypeEntity:
          state.selectedEntitySubType === InstansMaterial.all
            ? undefined
            : state.selectedEntitySubType?.toString(),
        statusWorking:
          state.selectedStatusWorking === statusWorkingsDeficit.all
            ? undefined
            : state.selectedStatusWorking,
        ordersIds: ordersIds.length ? ordersIds.map(String) : undefined,
        orderType: ordersIds.length ? state.selectedTypeOrder : undefined,
        entityTypeId: state.entityTypeId
          ? state.entityTypeId.toString()
          : undefined,
        entitySubtypeId: state.entitySubtypeId
          ? state.entitySubtypeId.toString()
          : undefined,
        warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(
          state.warehouseReadinessDateFilter
        )
      });
    });
  };

  onMounted(async () => {
    await loadMeasurements();
  });

  return {
    fetchMaterials,
    paginationFetch,
    clearPagination,
    resetFilters,
    unmountSearch,
    callPagination,
    state,
    staticOrderIds,
    getTableMaterialDeficitItem,
    unmountChangeEntityType,
    unmountChangeEntitySubType,
    unmountChangeStatusWorking,
    unmountChangeSortTh,
    unmountSelectOrderFilter,
    unmountChangeTypeOrderFilter,
    unmountSelectEntityType,
    unmountSelectEntitySubtype,
    subtypeEntityLabel,
    typeEntityLabel
  };
};

export default useDeficitMaterialTable;
