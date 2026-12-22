import { TRecourceEntity } from '@/components/Recources/interface/interface';
import useSwitch from '@/extensions/use-switch';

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
import { toRefs } from 'vue';

const useRecourcesEntityTable = (
  filters: {
    type: () => EnumEntityDeliveryItem;
    instance?: () => InstansMaterial | InstansTypeInstrument;
    showDeficitOnly?: () => boolean;
    excludedMaterialIds?: () => number[] | undefined;
  },
  options?: IExtenstionOptions,
  isLoadEntity: boolean = true
) => {
  const materialTable = useMaterialTable();

  const instrumentTable = useInstrumentTable();

  const equipmentTable = useEquipmentTable();

  const inventaryTable = useInventaryTable();

  const { getAllMaterials, getMaterialCount } = toRefs(materialTable);
  const { allInstruments, allInstrumentCount } = toRefs(instrumentTable);
  const { allEquipment, allEquipmentCount } = toRefs(equipmentTable);
  const { getInventary, getInventaryCount } = toRefs(inventaryTable);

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
    isPaginating: boolean;
    loader: boolean;
    page: number;
    searchString: string;
    items: TRecourceEntity[];
    selectedTypeId: number | null;
    selectedSubtypeId: number | null;
    selectedId: number | null;
    isFetchError: boolean;
  }>({
    isScrolling: false,
    isPaginating: false,
    loader: false,
    page: 0,
    searchString: '',
    items: [],
    isFetchError: false,
    selectedTypeId: null,
    selectedSubtypeId: null,
    selectedId: null
  });
  let latestLoad = 0;

  watch(
    [
      () => state.searchString,
      () => state.selectedTypeId,
      () => state.selectedSubtypeId,
      () =>
        filters.type() === EnumEntityDeliveryItem.material &&
        filters.showDeficitOnly?.(),
      () =>
        filters.type() === EnumEntityDeliveryItem.material &&
        filters.excludedMaterialIds?.()
    ],
    async () => {
      clearPagination();
      state.loader = true;
      await fetchRecourceEntity();
    }
  );

  watch([() => toValue(filters.type)], async () => {
    state.selectedSubtypeId = null;
    state.selectedTypeId = null;
    clearPagination();
    state.loader = true;
    await fetchRecourceEntity();
  });

  watch([() => toValue(filters.instance)], async () => {
    state.selectedTypeId = null;
    state.selectedSubtypeId = null;
    clearPagination();
    state.loader = true;
    await fetchRecourceEntity();
  });

  /** Загружает строки таблицы сущностей ресурсов. */
  const fetchRecourceEntity = async (): Promise<void> => {
    if (!isLoadEntity) return;

    const request = ++latestLoad;
    // Сохраняем последние успешно загруженные строки для восстановления.
    const previousItems = state.items;
    // Сбрасываем ошибку перед основной или повторной загрузкой.
    state.isFetchError = false;

    const func = async (): Promise<void> => {
      let res = [];

      switch (toValue(filters.type)) {
        case EnumEntityDeliveryItem.material:
          await materialTable.fetchGetAllMaterialsPagination({
            instans: toValue(filters.instance),
            page: state.page,
            searchString: state.searchString,
            filterByDeficit: filters.showDeficitOnly?.(),
            excludedMaterialIds: filters.excludedMaterialIds?.(),
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = getAllMaterials.value;
          break;

        case EnumEntityDeliveryItem.equipment:
          await equipmentTable.fetchEquipmentPagination({
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = allEquipment.value;
          break;

        case EnumEntityDeliveryItem.instrument: {
          const instans: InstansTypeInstrument = toValue(
            filters.instance
          ) as InstansTypeInstrument;

          await instrumentTable.fetchAllInstrumentPagination({
            instans,
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = allInstruments.value;
          break;
        }

        case EnumEntityDeliveryItem.inventary:
          await inventaryTable.fetchInventaryPagination({
            page: state.page,
            searchString: state.searchString,
            typeId: state.selectedTypeId,
            subTypeId: state.selectedSubtypeId
          });

          res = getInventary.value;
          break;

        default:
          break;
      }

      if (request === latestLoad) state.items = res;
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

      // Устанавливаем ошибку только таблицы сущностей.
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
      await fetchRecourceEntity();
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
        itemsCount = getMaterialCount.value;
        itemsLength = getAllMaterials.value.length;
        break;

      case EnumEntityDeliveryItem.instrument:
        itemsCount = allInstrumentCount.value;
        itemsLength = allInstruments.value.length;
        break;

      case EnumEntityDeliveryItem.equipment:
        itemsCount = allEquipmentCount.value;
        itemsLength = allEquipment.value.length;
        break;

      case EnumEntityDeliveryItem.inventary:
        itemsCount = getInventaryCount.value;
        itemsLength = getInventary.value.length;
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

  return {
    state,
    fetchRecourceEntity,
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

export default useRecourcesEntityTable;
