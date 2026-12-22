import {
  IRecourceSubtypeItem,
  TRecourceSubype
} from '@/components/Recources/interface/interface';

import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument
} from '@pksep/zod-shared';

import { reactive, toValue, watch } from 'vue';
import { useMaterialTable } from '@/extensions/use-material-table';
import { useInventaryTable } from '@/extensions/use-inventary-table';
import { useInstrumentTable } from '@/extensions/use-instrument-table';
import { useEquipmentTable } from '@/extensions/use-equipment-table';
import { toRefs, type ComputedRef } from 'vue';
import type { IMaterialCatalogCountFilters } from '@/api/interface/material.interface';

const useRecourcesSubtypeTable = (
  filters: {
    type: () => EnumEntityDeliveryItem;
    instance?: () => InstansMaterial | InstansTypeInstrument;
    selectedTypeId?: number;
    materialCounts?: ComputedRef<IMaterialCatalogCountFilters | undefined>;
  },
  options?: IExtenstionOptions
) => {
  const materialTable = useMaterialTable();

  const instrumentTable = useInstrumentTable();

  const equipmentTable = useEquipmentTable();

  const inventaryTable = useInventaryTable();

  const { allSubTypeMaterial, getSubtypeMaterialsCount } =
    toRefs(materialTable);
  const { allSubtypeInstrument, allSubtypeInstrumentCount } =
    toRefs(instrumentTable);
  const { allEquipmentSubtype, allEquipmentSubtypeCount } =
    toRefs(equipmentTable);
  const { getSubtypeInventary, getSubtypeInventaryCount } =
    toRefs(inventaryTable);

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
  let latestLoad = 0;

  watch(
    [
      () => state.searchString,
      () => state.selectedTypeId,
      () => filters.materialCounts?.value
    ],
    async () => {
      clearPagination();
      state.loader = true;
      await fetchRecourceSubtype();
    }
  );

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
    const request = ++latestLoad;
    // Сохраняем последние успешно загруженные строки для восстановления.
    const previousItems = state.items;
    // Сбрасываем ошибку перед основной или повторной загрузкой.
    state.isFetchError = false;

    const func = async (): Promise<void> => {
      let res = [];

      switch (toValue(filters.type)) {
        case EnumEntityDeliveryItem.material:
          await materialTable.fetchAllSubtypeMaterialPagination({
            page: state.page,
            instans: toValue(filters.instance),
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            ...filters.materialCounts?.value
          });

          res = allSubTypeMaterial.value;
          break;

        case EnumEntityDeliveryItem.equipment:
          await equipmentTable.fetchEquipmentSubtypePagination({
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

          await instrumentTable.fetchAllSubtypeInstrumentPagination({
            instans,
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId
          });

          res = allSubtypeInstrument.value;
          break;
        }

        case EnumEntityDeliveryItem.inventary:
          await inventaryTable.fetchInventarySubypePagination({
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId
          });

          res = getSubtypeInventary.value;
          break;

        default:
          break;
      }

      if (request === latestLoad) state.items = getTypeItems(res);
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
      if (request !== latestLoad) return;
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
      if (request === latestLoad) state.loader = false;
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
    name: type.name,
    ...('materialCounts' in type ? { materialCounts: type.materialCounts } : {})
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
