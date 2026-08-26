import {
  IRecourceTypeItem,
  TRecourceType
} from '@/components/Recources/interface/interface';
import useSwitch from '@/extensions/use-switch';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useMaterialStore } from '@/stores/material';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, toValue, watch } from 'vue';

const useRecourcesTypeTable = (
  filters: {
    type: () => EnumEntityDeliveryItem;
    instance?: () => InstansMaterial | InstansTypeInstrument;
  },
  options?: IExtenstionOptions
) => {
  const materialStore = useMaterialStore();
  const instumentStore = useInstrumentStore();
  const equipmentStore = useEquipmentStore();
  const inventaryStore = useInventaryStore();

  const { allTypeMaterials, getMaterialTypesCount } =
    storeToRefs(materialStore);
  const { allTypeInstrument, allTypeInstrumentCount } =
    storeToRefs(instumentStore);
  const { allEquipmentType, allEquipmentTypeCount } =
    storeToRefs(equipmentStore);
  const { getTypeInventary, getInventaryCount } = storeToRefs(inventaryStore);

  const { types: switchMaterialTypes, handleSwitch: handleSwitchMaterial } =
    useSwitch([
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
    ]);

  const { types: switchInstrumentTypes, handleSwitch: handleSwitchInstrument } =
    useSwitch([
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
    ]);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    items: IRecourceTypeItem[];
    loader: boolean;
    isPaginating: boolean;
    isFetchError: boolean;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    items: [],
    isPaginating: false,
    isFetchError: false,
    loader: false
  });

  watch(
    [
      () => state.searchString,
      () => toValue(filters.type),
      () => toValue(filters.instance)
    ],
    async () => {
      clearPagination();
      state.loader = true;
      await fetchRecourceType();
    }
  );

  /** Загружает строки таблицы типов ресурсов. */
  const fetchRecourceType = async (): Promise<void> => {
    // Сохраняем последние успешно загруженные строки для восстановления.
    const previousItems = state.items;
    // Сбрасываем ошибку перед основной или повторной загрузкой.
    state.isFetchError = false;

    const func = async (): Promise<void> => {
      let res = [];

      switch (toValue(filters.type)) {
        case EnumEntityDeliveryItem.material:
          await materialStore.fetchAllTypeMaterialPagination({
            instans: toValue(filters.instance),
            page: state.page,
            searchString: state.searchString
          });

          res = allTypeMaterials.value;
          break;

        case EnumEntityDeliveryItem.equipment:
          await equipmentStore.fetchEquipmentTypePagination({
            page: state.page,
            searchString: state.searchString
          });

          res = allEquipmentType.value;
          break;

        case EnumEntityDeliveryItem.instrument: {
          const instans: InstansTypeInstrument = toValue(
            filters.instance
          ) as InstansTypeInstrument;

          await instumentStore.fetchAllTypeInstrumentPagination({
            instans,
            page: state.page,
            searchString: state.searchString
          });

          res = allTypeInstrument.value;
          break;
        }

        case EnumEntityDeliveryItem.inventary:
          await inventaryStore.fetchInventaryTypePagination({
            page: state.page,
            searchString: state.searchString
          });

          res = getTypeInventary.value;
          break;

        default:
          break;
      }

      state.items = getTypeItems(res);
    };

    try {
      // Если передан декоратор, выполняем загрузку через него.
      if (options?.decorators?.fetch) {
        await options.decorators.fetch(func)();
        return;
      }

      // Без декоратора выполняем загрузчик напрямую.
      await func();
    } catch (error) {
      // Восстанавливаем строки после неудачной загрузки.
      state.items = previousItems;

      // Отменённый запрос не отображаем как ошибку таблицы.
      if (isAbortError(error)) return;

      // Устанавливаем ошибку только таблицы типов.
      state.isFetchError = true;

      if (isClientError(error)) {
        // Показываем сообщение только для клиентской ошибки.
        showMessage('', error.message, 'e');
        return;
      }

      // Неизвестную ошибку передаём глобальному обработчику.
      throw error;
    } finally {
      // Завершаем начальную загрузку при любом результате.
      state.loader = false;
    }
  };

  const paginationFetch = async (): Promise<void> => {
    state.page += 1;
    try {
      state.isPaginating = true;
      await fetchRecourceType();
    } finally {
      state.isPaginating = false;
    }
  };

  /**
   * Очищает данные
   * @returns
   */
  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
    };

    // если есть декоратор, то оборачиваем основную функцию в него
    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  /**
   * Обрабатывает скрола таблицы
   * @param event
   */
  const callPagination = (event: Event): void => {
    let [itemsCount, itemsLength] = [0, 0];

    switch (toValue(filters.type)) {
      case EnumEntityDeliveryItem.material:
        itemsCount = getMaterialTypesCount.value;
        itemsLength = allTypeMaterials.value.length;
        break;

      case EnumEntityDeliveryItem.instrument:
        itemsCount = allTypeInstrumentCount.value;
        itemsLength = allTypeInstrument.value.length;
        break;

      case EnumEntityDeliveryItem.equipment:
        itemsCount = allEquipmentTypeCount.value;
        itemsLength = allEquipmentType.value.length;
        break;

      case EnumEntityDeliveryItem.inventary:
        itemsCount = getInventaryCount.value;
        itemsLength = getTypeInventary.value.length;
        break;

      default:
        break;
    }

    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount,
      itemsLength,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  /**
   * Форматирует переданные типы
   * @param types
   * @returns
   */
  const getTypeItems = (types: TRecourceType[]): IRecourceTypeItem[] =>
    types.map(type => getTypeItem(type));

  /**
   * Форматирует один тип
   * @param type
   * @returns
   */
  const getTypeItem = (type: TRecourceType): IRecourceTypeItem => ({
    id: type.id,
    name: type.name
  });

  return {
    state,
    fetchRecourceType,
    paginationFetch,
    clearPagination,
    callPagination,
    switchMaterialTypes,
    switchInstrumentTypes,
    handleSwitchMaterial,
    handleSwitchInstrument,
    unmountSearch
  };
};

export default useRecourcesTypeTable;
