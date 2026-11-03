import {
  IComing,
  IKitAssemble
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';

import { useUsersStore } from '@/stores/users';
import cacheedDecorator from '@/utils/cache/cached-decorator';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  EnumAssembleCominFilter,
  ModelAssembleComing,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import type { ComingSortRule } from '@pksep/zod-shared';
import type {
  IComingAssembleTable,
  IComingTableState
} from '../interfaces/coming-table';

import { reactive, toValue, watch } from 'vue';
import useAssembleApi from '@/api/assemble';
import { useTableRows } from '@/extensions/use-table-rows';
import { sortProductionItems } from '@pksep/zod-shared';

/** Изолирует приход сборок, его серверную сортировку и доступность. */
const useComingAssembleTable = (
  options: IExtenstionOptions & { isCanWach: () => boolean }
): IComingAssembleTable => {
  const assembleApi = useAssembleApi();
  const userStore = useUsersStore();
  const {
    rows: getAssembles,
    count: getAssemblesCount,
    clear: clearAssembles
  } = useTableRows<ModelAssembleComing>();

  let comingRequestRevision = 0;

  const state = reactive<IComingTableState<EnumAssembleCominFilter>>({
    isScrolling: false,
    isRefreshing: false,
    hasAvailableComing: false,
    requiredDateSortDesc: false,
    page: 0,
    searchString: '',
    parentType: null,
    parentId: null,
    filters: EnumAssembleCominFilter.all
  });

  watch(
    [
      () => state.searchString,
      () => state.filters,
      () => state.requiredDateSortDesc
    ],
    async (
      [, filter, sortDesc],
      [, previousFilter, previousSortDesc]
    ): Promise<void> => {
      if (toValue(options.isCanWach)) {
        // Переключение фильтра или сортировки сохраняет подсветку до ответа.
        clearPagination(
          filter !== previousFilter || sortDesc !== previousSortDesc
        );
        state.isRefreshing = true;

        try {
          await fetchAssembleComing();
        } finally {
          state.isRefreshing = false;
        }
      }
    }
  );

  /** Обновляет строки и метаданные только для актуальной выборки. */
  const fetchAssembleComing = async (): Promise<void> => {
    /** Применяет страницу без изменения серверного порядка по требуемой дате. */
    const func = async (): Promise<void> => {
      const page = state.page;

      // Первая страница заменяет выборку и отменяет её прежние запросы.
      if (page === 0) comingRequestRevision++;

      const revision = comingRequestRevision;
      const sort: ComingSortRule[] =
        typeof state.requiredDateSortDesc === 'boolean'
          ? [
              {
                sortField: ProductionPlanSortField.calculatedCreateTime,
                sortDesc: state.requiredDateSortDesc
              }
            ]
          : [];
      const result = await assembleApi.fetchAssembleComing({
        page,
        searchString: state.searchString,
        filters: state.filters,
        sort,
        parentData: {
          parentId: state.parentType ? state.parentId : null,
          parentType: state.parentType
        }
      });
      if (!result || revision !== comingRequestRevision) return;

      const rows =
        page === 0 ? result.rows : getAssembles.value.concat(result.rows);

      // Прежняя сортировка по отгрузкам действует только при ручном отключении даты.
      getAssembles.value = sort.length
        ? rows
        : sortProductionItems<ModelAssembleComing>({
            itemToSort: rows,
            shipmentPath: [['shipment']],
            entityPath: []
          });
      getAssemblesCount.value = result.rows.length ? result.count : 0;
      state.hasAvailableComing = result.hasAvailableComing ?? false;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  /** Догружает следующую страницу с текущим направлением сортировки. */
  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchAssembleComing();
  };

  /** Запускает пагинацию текущего экземпляра таблицы. */
  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getAssemblesCount.value,
      itemsLength: getAssembles.value.length,
      state: state,
      scrollElement: '.coming-table .scroll-wrapper__slot',
      doc: document
    });
  };

  /** Сбрасывает выборку; подсветку можно сохранить до смены фильтра. */
  const clearPagination = (preserveAvailability = false): void => {
    /** Запрещает запоздавшим ответам возвращать старые строки. */
    const func = (): void => {
      comingRequestRevision++;
      state.page = 0;
      if (!preserveAvailability) state.hasAvailableComing = false;

      clearAssembles();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  /** Дополняет ответ данными выбора, сохраняя серверные даты и просрочку. */
  const getAssembleComing = (comming: ModelAssembleComing[]): IComing[] => {
    const result: IComing[] = comming.map(assemble => {
      const isSelected: boolean = false;
      const countParish = assemble.maxCreateKol;
      const discontinued =
        assemble?.product?.discontinued ||
        assemble?.cbed?.discontinued ||
        false;
      const attention =
        assemble?.product?.attention || assemble?.cbed?.attention || false;

      return {
        ...assemble,
        isSelected,
        countParish,
        discontinued,
        attention
      };
    });

    return result;
  };

  /** Возвращает начальные фильтры и сортировку по требуемой дате по возрастанию. */
  const resetFilter = (): void => {
    state.searchString = '';
    state.filters = EnumAssembleCominFilter.all;
    state.requiredDateSortDesc = false;
  };

  /**
   * Получает набор сборки и высчитвает для каждого допустимое значени, при передачи максимального количества.
   *
   * @param id
   * @param maxCreateQuantity
   * @returns
   */
  const getKitsByAssembleId = async (
    id: number,
    maxCreateQuantity?: number
  ): Promise<IKitAssemble[] | null> => {
    const result: IKitAssemble[] = [];
    // Получаем наборы по id сборки
    const originKits = await assembleApi.fetchAssembleKitByAssId(id);

    if (!originKits) return null;

    // отсекаем архивированные наборы
    const sorted = originKits.filter(kit => !kit.ban);

    // используем декоратор для кэширования данных по функции
    const cachedGetAllUsers = cacheedDecorator(userStore.getAllUsers);
    // получаем пользователей
    const users = await cachedGetAllUsers({
      light: true,
      checkedCache: true
    });

    if (!users) return null;

    let totalQuantity = 0;

    for (const originKit of sorted) {
      // для каждого элемента создаем расширенный
      const kit: IKitAssemble = {
        ...originKit,
        countToReceived: 0,
        user: 'Неизвестен'
      };

      // присваиваем логин пользователя для сборки
      for (const user of users) {
        if (user.id === kit?.responsible_id) kit.user = user.login;
      }

      if (maxCreateQuantity !== undefined) {
        // устанавливаем максимальное количество для прихода
        kit.countToReceived = kit.kolvo_collected;
        // прибавляем к сумме всех наборов
        totalQuantity += Number(kit.kolvo_collected);

        // если превысили максимальное допустимое количество, то высчитываем максимальное возможное
        if (totalQuantity >= maxCreateQuantity) {
          kit.countToReceived = Math.max(
            maxCreateQuantity - (totalQuantity - Number(kit.kolvo_collected)),
            0
          );
        }
      }

      result.push(kit);
    }

    return result;
  };

  return {
    state,
    fetchAssembleComing,
    callPagination,
    paginationFetch,
    clearPagination,
    getAssembleComing,
    getAssembles,
    getAssemblesCount,
    resetFilter,
    getKitsByAssembleId
  };
};

export default useComingAssembleTable;
