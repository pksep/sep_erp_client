import { ITagOption } from '@/components/interface';
import { IDeficitMaterialTableItem } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  enumDeficit,
  EnumEntityDeliveryItem,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';

const useDeficitMaterialTable = (options?: IExtenstionOptions) => {
  const state = reactive<{
    items: IDeficitMaterialTableItem[];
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

  const fetchMaterials = async (): Promise<void> => {
    const fetch = async (): Promise<void> => {
      setTimeout(() => {
        console.log('fetch');
      }, 1000);
    };

    let res;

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
