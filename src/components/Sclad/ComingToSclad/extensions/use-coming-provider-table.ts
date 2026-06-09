import {
  IComingProviderItemWithSelect,
  IProviderItem,
  TProviderDirectionType
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';

import { IExtenstionOptions } from '@/utils/extensions/interface';
import { ModelCompany, InstansMaterial } from '@pksep/zod-shared';
import { ref } from 'vue';

import { computed, nextTick, reactive, watch } from 'vue';

/**
 * Функция для обработки поведения таблиц прихода от поставщиков
 * @param options
 * @returns
 */
const useComingProviderTable = (options?: IExtenstionOptions) => {
  const sourceItems = ref<IProviderItem[]>([]);

  const switchTypeDirectionItems = computed(() => state.arrTypeDirection);

  const switchTypeEntityItems = computed(() => state.arrTypeEntity);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    typeEntity: RecourcesEntityEnum;
    typeDirection: TProviderDirectionType;
    selectedProvider: ModelCompany | null;
    choosedProviderComing: IProviderItem[];
    arrTypeDirection: {
      label: string;
      value: TProviderDirectionType;
    }[];
    arrTypeEntity: {
      label: string;
      value: RecourcesEntityEnum;
    }[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    typeEntity: RecourcesEntityEnum.material,
    typeDirection: 'all',
    selectedProvider: null,
    choosedProviderComing: [],
    arrTypeDirection: [
      {
        label: 'Все',
        value: 'all'
      },
      {
        label: 'Материалы для деталей',
        value: 'forDetal'
      },
      {
        label: 'Покупные детали',
        value: 'buying'
      },
      {
        label: 'Расходные материалы',
        value: 'consumables'
      }
    ],
    arrTypeEntity: [
      {
        label: 'Материалы',
        value: RecourcesEntityEnum.material
      },
      {
        label: 'Инструмент',
        value: RecourcesEntityEnum.instrument
      },
      {
        label: 'Оборудование',
        value: RecourcesEntityEnum.equipment
      },
      {
        label: 'Техника и инвентарь',
        value: RecourcesEntityEnum.inventary
      }
    ]
  });

  watch(
    [
      () => state.searchString,
      () => state.typeDirection,
      () => state.typeEntity
    ],
    async () => {
      await nextTick();
      clearPagination();
    }
  );

  const fetchProviderItemsComing = async (): Promise<IProviderItem[]> => {
    const func = async (): Promise<IProviderItem[]> => {
      return sourceItems.value;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchProviderItemsComing();
  };

  /**
   * Обрабатывает подгрузку данны с помощью пагинации
   * TODO расскоментить при реализации бэка
   * @param event
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const callPagination = (event: Event): void => {
    // handleScroll({
    //   event,
    //   fetchFunction: paginationFetch,
    //   filesCount: ___.value,
    //   allFilesLength: ___.value.length,
    //   state: state,
    //   scrollElement: '.coming-table .scroll-wrapper__slot',
    //   doc: document
    // });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      // TODO Добавить очистку при реализации бэка
      // .clearAssemble();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getProviderItemsComing = (
    items: IProviderItem[]
  ): IComingProviderItemWithSelect[] => {
    const result: IComingProviderItemWithSelect[] = items.map(item => ({
      ...item,
      isSelected: false
    }));

    return result;
  };

  /**
   * Обрабатывает изменение типа предназначения используемой сущности из компонента  YSwitch
   * @param choosed
   */
  const unmountSwitchTypeDirection = (item: {
    label: string;
    value: TProviderDirectionType;
  }): void => {
    state.typeDirection = item.value;
  };

  /**
   * Обрабатывает изменение типа использумой сущности из компонента  YSwitch
   * @param choosed
   */
  const unmountSwitchTypeEntity = (item: {
    label: string;
    value: RecourcesEntityEnum;
  }): void => {
    state.typeEntity = item.value;
  };

  /**
   * Сбрасывает фильтры таблицы поставщика к значениям по умолчанию.
   * Выбранный поставщик при этом сохраняется.
   */
  const resetTableFilters = (): void => {
    state.typeEntity = RecourcesEntityEnum.material;
    state.typeDirection = 'all';
    state.searchString = '';
    state.choosedProviderComing = [];
  };

  /**
   * Сбрасывает фильтры и выбранного поставщика
   */
  const resetFilters = (): void => {
    resetTableFilters();
    state.selectedProvider = null;
  };

  /**
   * Обновляет исходный список строк для таблицы поставщика.
   * @param items
   */
  const setItems = (items: IProviderItem[]): void => {
    sourceItems.value = items;
  };

  const filteredItems = computed(() => {
    let items = [...sourceItems.value];

    if (state.typeEntity) {
      items = items.filter(item => item.type === state.typeEntity);
    }

    if (state.searchString) {
      const search = state.searchString.toLowerCase();

      items = items.filter(item => {
        const isMatchedByName = item.name.toLowerCase().includes(search);
        const isMatchedByAlias = (item.aliases || []).some(alias =>
          alias.toLowerCase().includes(search)
        );

        return isMatchedByName || isMatchedByAlias;
      });
    }

    if (state.typeDirection !== 'all') {
      const dirMap: Record<string, number> = {
        forDetal: InstansMaterial.parts,
        buying: InstansMaterial.purchased,
        consumables: InstansMaterial.consumable
      };

      const targetInstanceType = dirMap[state.typeDirection];

      if (targetInstanceType !== undefined) {
        items = items.filter(
          item => (item as any).instance_type == targetInstanceType
        );
      }
    }

    return items;
  });

  return {
    state,
    setItems,
    filteredItems,
    fetchProviderItemsComing,
    callPagination,
    paginationFetch,
    clearPagination,
    getProviderItemsComing,
    unmountSwitchTypeDirection,
    unmountSwitchTypeEntity,
    switchTypeDirectionItems,
    switchTypeEntityItems,
    resetTableFilters,
    resetFilters
  };
};

export default useComingProviderTable;
