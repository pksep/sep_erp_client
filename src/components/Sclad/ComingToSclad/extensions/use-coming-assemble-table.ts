import {
  IComing,
  IKitAssemble
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import cacheedDecorator from '@/utils/cache/cached-decorator';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  EnumAssembleCominFilter,
  ModelAssembleComing,
  ParentTypeEnum
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, toValue, watch } from 'vue';

const useComingAssembleTable = (
  options: IExtenstionOptions & { isCanWach: () => boolean }
) => {
  const assembleStore = useAssembleStore();
  const userStore = useUsersStore();
  const { getAssembles, getAssemblesCount } = storeToRefs(assembleStore);

  const state = reactive<{
    isScrolling: boolean;
    isRefreshing: boolean;
    hasAvailableComing: boolean;
    page: number;
    searchString: string;
    parentType: ParentTypeEnum | null;
    filters: EnumAssembleCominFilter;
    parentId: number | null;
  }>({
    isScrolling: false,
    isRefreshing: false,
    hasAvailableComing: false,
    page: 0,
    searchString: '',
    parentType: null,
    parentId: null,
    filters: EnumAssembleCominFilter.all
  });

  watch(
    [() => state.searchString, () => state.filters],
    async ([, filter], [, previousFilter]): Promise<void> => {
      if (toValue(options.isCanWach)) {
        // При переключении фильтра сохраняем подсветку до ответа сервера.
        clearPagination(filter !== previousFilter);
        // Поиск и фильтры обновляют только таблицу, без общего loader модалки.
        state.isRefreshing = true;

        try {
          await fetchAssembleComing();
        } finally {
          state.isRefreshing = false;
        }
      }
    }
  );

  /** Обновляет страницу и признак доступности, рассчитанный сервером до пагинации. */
  const fetchAssembleComing = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      const response = await assembleStore.fetchAssembleComing({
        page: state.page,
        searchString: state.searchString,
        filters: state.filters,
        parentData: {
          parentId: state.parentType ? state.parentId : null,
          parentType: state.parentType
        }
      });

      // Старый сервер или пустой ответ не должны оставлять устаревшую подсветку.
      state.hasAvailableComing = response?.hasAvailableComing ?? false;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchAssembleComing();
  };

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

  /**
   * Сбрасывает строки при новой выборке или закрытии окна.
   * @param preserveAvailability Сохраняет подсветку Chip до ответа сервера.
   */
  const clearPagination = (preserveAvailability = false): void => {
    const func = (): void => {
      state.page = 0;
      if (!preserveAvailability) state.hasAvailableComing = false;
      assembleStore.clearAssemble();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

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

  const resetFilter = (): void => {
    state.searchString = '';
    state.filters = EnumAssembleCominFilter.all;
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
    const originKits = await assembleStore.fetchAssembleKitByAssId(id);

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
