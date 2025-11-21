import useMaterials from '@/api/materials';
import { ITagOption } from '@/components/interface';
import { IDeficitMaterialItem } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { useEdizmStore } from '@/stores/edizm';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { $tt } from '@/utils/translate';
import {
  dateToFormat,
  enumDeficit,
  EnumEntityDeliveryItem,
  IResponseRowsPagination,
  IUnitsMeasurement,
  ModelEdizm,
  ModelMaterial,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { onMounted, reactive, watch } from 'vue';

const useDeficitMaterialTable = (options?: IExtenstionOptions) => {
  const { fetchDeficitMaterial } = useMaterials();
  const storeMeasurements = useEdizmStore();

  const { allEdizm } = storeToRefs(storeMeasurements);

  const state = reactive<{
    items: IDeficitMaterialItem[];
    itemsTotalCount: number;
    page: number;
    searchValue: string;
    statusWorkings: ITagOption<statusWorkingsDeficit>[];
    selectedStatusWorking: statusWorkingsDeficit;
    enumDeficit: ITagOption<enumDeficit>[];
    selectedEnumDeficit: enumDeficit;
    isCanFetch: boolean;
    selectedEntityType: EnumEntityDeliveryItem;
    selectedTypeOrder: OrderTypeEnum;
    selectedOrderIds: number[];
  }>({
    items: [],
    itemsTotalCount: 0,
    page: 0,
    isCanFetch: true,
    searchValue: '',
    selectedStatusWorking: statusWorkingsDeficit.all,
    selectedEnumDeficit: enumDeficit.all,
    selectedEntityType: EnumEntityDeliveryItem.material,
    selectedOrderIds: [],
    selectedTypeOrder: OrderTypeEnum.buyer,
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
    ],
    enumDeficit: [
      {
        label: 'Общие',
        value: enumDeficit.common,
        type: 'blue'
      },
      {
        label: 'Заказы покупателя',
        value: enumDeficit.customerOrders,
        type: 'green'
      }
    ]
  });

  watch(
    [
      () => state.searchValue,
      () => state.selectedStatusWorking,
      () => state.selectedEnumDeficit
    ],
    async () => {
      if (state.isCanFetch) {
        clearPagination();
        await fetchMaterials();
      }
    }
  );

  const fetchMaterials = async (): Promise<
    IResponseRowsPagination<ModelMaterial>
  > => {
    const fetch = async (): Promise<IResponseRowsPagination<ModelMaterial>> => {
      const result = await fetchDeficitMaterial({
        statusWorking: state.selectedStatusWorking,
        statusDeficit: state.selectedEnumDeficit,
        shipmentIds: [],
        materialIds: [],
        typeMaterialIds: [],
        subTypeMaterialIds: [],
        searchString: state.searchValue,
        page: state.page
      });

      state.items = state.items.concat(
        result.rows.map(getTableMaterialDeficitItem)
      );
      state.itemsTotalCount = result.count;

      return result;
    };

    let res: IResponseRowsPagination<ModelMaterial>;

    if (options?.decorators?.fetch) {
      res = await options.decorators.fetch(fetch)();
    } else {
      res = await fetch();
    }

    return res;
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchMaterials();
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

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: 0,
      itemsLength: 10,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getTableMaterialDeficitItem = (
    material: ModelMaterial & { myQuantity?: number }
  ): IDeficitMaterialItem => {
    const unit = getBaseUnit(material);

    const measurement: ModelEdizm = unit
      ? allEdizm.value.find(ed => ed.id === unit.unitTypeId)
      : null;

    const measurementLabel = measurement
      ? $tt('unitDefignation', measurement.short_name)
      : 'шт';

    return {
      deficit: material.deficit,
      id: material.id,
      name: material.name,
      attention: material.attention,
      dateShipment: material?.shipments?.date_shipments
        ? dateToFormat(material?.shipments?.date_shipments)
        : '-',
      dateUrgency: material?.shipments?.date_urgency
        ? dateToFormat(material?.shipments?.date_urgency)
        : '-',
      demand: material.deficit_by_sclad,
      myQunatity: material.myQuantity,
      minRemaining: material.min_remaining,
      description: material.description,
      recommendedRemaining: material.min_remaining * 3,
      ordered: 0,
      measurement: measurementLabel,
      deficitWithProduction: 0,
      realReamining: 0,
      remaining: 0,
      status: 'тест',
      statusType: 'green',
      takingAccountEntity: 0
    };
  };

  const getBaseUnit = (material: ModelMaterial): IUnitsMeasurement | null => {
    const baseUnit = material.units_measurement.find(unit => unit.isBase);

    return baseUnit || null;
  };

  const unmountSearch = (value: string): void => {
    state.searchValue = value;
  };

  const unmountChangeEntityType = (value: EnumEntityDeliveryItem): void => {
    state.selectedEntityType = value;
  };

  const unmountChangeStatusWorking = (value: statusWorkingsDeficit[]): void => {
    state.selectedStatusWorking = value[0];
  };

  const unmountChangeEnumDeficit = (value: enumDeficit[]): void => {
    state.selectedEnumDeficit = value[0];
  };

  /* Получение id выбранных заказов в фильтре заказа
   */
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.selectedTypeOrder) {
      case OrderTypeEnum.buyer:
        state.selectedOrderIds = ids;
        break;

      case OrderTypeEnum.sclad:
        state.selectedOrderIds = ids;
        break;
    }
  };

  /* Смена типа в фильтре заказов
   */
  const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
    state.selectedTypeOrder = type;
  };

  const loadMeasurements = async () => {
    if (allEdizm.value.length === 0) {
      await storeMeasurements.getAllEdizm();
    }
  };

  onMounted(async () => {
    await loadMeasurements();

    console.log(allEdizm.value);
  });

  return {
    fetchMaterials,
    paginationFetch,
    clearPagination,
    unmountSearch,
    callPagination,
    state,
    unmountChangeEntityType,
    unmountChangeStatusWorking,
    unmountChangeEnumDeficit,
    unmountSelectOrderFilter,
    unmountChangeTypeOrderFilter
  };
};

export default useDeficitMaterialTable;
