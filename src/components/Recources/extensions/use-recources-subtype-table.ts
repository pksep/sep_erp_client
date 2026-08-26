import {
  IRecourceSubtypeItem,
  TRecourceSubype
} from '@/components/Recources/interface/interface';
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

const useRecourcesSubtypeTable = (
  filters: {
    type: () => EnumEntityDeliveryItem;
    instance?: () => InstansMaterial | InstansTypeInstrument;
    selectedTypeId?: number;
  },
  options?: IExtenstionOptions
) => {
  const materialStore = useMaterialStore();
  const instumentStore = useInstrumentStore();
  const equipmentStore = useEquipmentStore();
  const inventaryStore = useInventaryStore();

  const { allSubTypeMaterial, getSubtypeMaterialsCount } =
    storeToRefs(materialStore);
  const { allSubtypeInstrument, allSubtypeInstrumentCount } =
    storeToRefs(instumentStore);
  const { allEquipmentSubtype, allEquipmentSubtypeCount } =
    storeToRefs(equipmentStore);
  const { getSubtypeInventary, getSubtypeInventaryCount } =
    storeToRefs(inventaryStore);

  const state = reactive<{
    isScrolling: boolean;
    isPaginating: boolean;
    loader: boolean;
    page: number;
    searchString: string;
    items: IRecourceSubtypeItem[];
    selectedTypeId: number | null;
    isFetchError: boolean;
  }>({
    isScrolling: false,
    isPaginating: false,
    loader: false,
    page: 0,
    searchString: '',
    items: [],
    isFetchError: false,
    selectedTypeId: filters.selectedTypeId || null
  });

  watch([() => state.searchString, () => state.selectedTypeId], async () => {
    clearPagination();
    state.loader = true;
    await fetchRecourceSubtype();
  });

  watch([() => toValue(filters.type)], async () => {
    state.selectedTypeId = null;

    clearPagination();
    state.loader = true;
    await fetchRecourceSubtype();
  });

  watch(
    () => toValue(filters.instance),
    async () => {
      state.selectedTypeId = null;
      clearPagination();
      state.loader = true;
      await fetchRecourceSubtype();
    }
  );

  /** Загружает строки таблицы подтипов ресурсов. */
  const fetchRecourceSubtype = async (): Promise<void> => {
    // Сохраняем последние успешно загруженные строки для восстановления.
    const previousItems = state.items;
    // Сбрасываем ошибку перед основной или повторной загрузкой.
    state.isFetchError = false;

    const func = async (): Promise<void> => {
      let res = [];

      switch (toValue(filters.type)) {
        case EnumEntityDeliveryItem.material:
          await materialStore.fetchAllSubtypeMaterialPagination({
            page: state.page,
            instans: toValue(filters.instance),
            searchString: state.searchString,
            typeId: state.selectedTypeId
          });

          res = allSubTypeMaterial.value;
          break;

        case EnumEntityDeliveryItem.equipment:
          await equipmentStore.fetchEquipmentSubtypePagination({
            page: state.page,
            searchString: state.searchString,
            isFilteredByAttention: false,
            isFilteredByDate: false,
            isFilteredByOwn: false,
            typeId: state.selectedTypeId
          });

          res = allEquipmentSubtype.value;
          break;

        case EnumEntityDeliveryItem.instrument: {
          const instans: InstansTypeInstrument = toValue(
            filters.instance
          ) as InstansTypeInstrument;

          await instumentStore.fetchAllSubtypeInstrumentPagination({
            instans,
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId
          });

          res = allSubtypeInstrument.value;
          break;
        }

        case EnumEntityDeliveryItem.inventary:
          await inventaryStore.fetchInventarySubypePagination({
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId
          });

          res = getSubtypeInventary.value;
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

      // Устанавливаем ошибку только таблицы подтипов.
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
      await fetchRecourceSubtype();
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
        itemsCount = getSubtypeMaterialsCount.value;
        itemsLength = allSubTypeMaterial.value.length;
        break;

      case EnumEntityDeliveryItem.instrument:
        itemsCount = allSubtypeInstrumentCount.value;
        itemsLength = allSubtypeInstrument.value.length;
        break;

      case EnumEntityDeliveryItem.equipment:
        itemsCount = allEquipmentSubtypeCount.value;
        itemsLength = allEquipmentSubtype.value.length;
        break;

      case EnumEntityDeliveryItem.inventary:
        itemsCount = getSubtypeInventaryCount.value;
        itemsLength = getSubtypeInventary.value.length;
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
  const getTypeItems = (types: TRecourceSubype[]): IRecourceSubtypeItem[] =>
    types.map(type => getTypeItem(type));

  /**
   * Форматирует один тип
   * @param type
   * @returns
   */
  const getTypeItem = (type: TRecourceSubype): IRecourceSubtypeItem => ({
    id: type.id,
    name: type.name
  });

  return {
    state,
    fetchRecourceSubtype,
    paginationFetch,
    clearPagination,
    callPagination,
    unmountSearch
  };
};

export default useRecourcesSubtypeTable;
