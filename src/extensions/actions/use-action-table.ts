import { handleScroll } from '@/utils/pagination';
import { reactive, ref } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import {
  ActionsByParamDtoZodType,
  ActionWithParsedTextType
} from '@pksep/zod-shared';
import useActions from '@/api/actions';
import { IRangeForDatePicker } from '@pksep/yui';

const useActionTable = () => {
  const { fetchActionsByObject } = useActions();
  const searchString = ref<string>('');
  const state = reactive<{
    isScrolling: boolean;
    isLoading: boolean;
    isPaginating: boolean;
    page: number;
    actions: ActionWithParsedTextType[];
    count: number;
    isErrorFetch: boolean;
  }>({
    isScrolling: false,
    isLoading: false,
    isPaginating: false,
    page: 0,
    actions: [],
    count: 0,
    isErrorFetch: false
  });

  const fetchActions = async (
    data: ActionsByParamDtoZodType,
    replaceActions = false
  ): Promise<boolean> => {
    // Скрываем предыдущую ошибку перед каждой новой попыткой загрузки.
    state.isErrorFetch = false;

    try {
      // Запрашиваем страницу истории с текущими параметрами фильтрации.
      const res = await fetchActionsByObject({
        typeObject: data.typeObject,
        offset: state.page,
        idObject: data.idObject,
        operationId: data.operationId,
        relativeActionType: data.relativeActionType,
        responsibleId: data.responsibleId,
        searchString: data.searchString || searchString.value,
        rangeDate: getTimeForRequest(data.rangeDate as IRangeForDatePicker)
      });

      // Первую страницу заменяем только после успешного ответа.
      state.actions = replaceActions
        ? [...res.rows]
        : [...state.actions, ...res.rows];
      state.count = res.count;
      return true;
    } catch {
      // Показываем ошибку таблицы, сохраняя ранее загруженную историю.
      state.isErrorFetch = true;
      return false;
    }
  };

  /**
   * Загружает первую страницу действий с полным skeleton.
   * @param data Параметры фильтрации истории действий.
   */
  const fetchActionsWithSkeleton = async (
    data: ActionsByParamDtoZodType
  ): Promise<void> => {
    // Полный skeleton нужен только для загрузки первой страницы.
    state.isLoading = true;

    try {
      // Выполняем текущий запрос истории изменений.
      await fetchActions(data, true);
    } finally {
      // Снимаем skeleton независимо от результата запроса.
      state.isLoading = false;
    }
  };

  /**
   * Загружает следующую страницу истории без управления skeleton.
   * @param data Параметры фильтрации истории действий.
   */
  const paginationFetch = async (
    data: ActionsByParamDtoZodType
  ): Promise<boolean> => {
    // Переходим к следующей странице перед запросом пагинации.
    state.page += 1;
    const isLoaded = await fetchActions(data);

    // Возвращаем страницу назад, если запрос завершился ошибкой.
    if (!isLoaded) state.page = Math.max(0, state.page - 1);

    return isLoaded;
  };

  /**
   * Загружает следующую страницу истории и показывает skeleton пагинации.
   * @param data Параметры фильтрации истории действий.
   */
  const paginationWithSkeleton = async (
    data: ActionsByParamDtoZodType
  ): Promise<void> => {
    // При полной загрузке нижний skeleton не нужен.
    state.isPaginating = !state.isLoading;

    try {
      // Добавляем следующую страницу к текущей истории.
      await paginationFetch(data);
    } finally {
      // Снимаем skeleton пагинации после завершения запроса.
      state.isPaginating = false;
    }
  };

  /**
   * Обрабатывает scroll таблицы истории и запускает догрузку.
   * @param event Событие прокрутки таблицы.
   * @param data Параметры фильтрации истории действий.
   */
  const callPagination = async (
    event: Event,
    data: ActionsByParamDtoZodType
  ): Promise<void> => {
    // handleScroll сам проверяет, достигнут ли низ таблицы.
    await handleScroll({
      event,
      fetchFunction: paginationWithSkeleton.bind(null, data),
      itemsCount: state.count,
      itemsLength: state.actions.length,
      state,
      scrollElement: '.table-action__table'
    });
  };

  const clearActions = (): void => {
    state.page = 0;
    state.actions = [];
    state.count = 0;
  };

  return {
    state,
    fetchActions,
    fetchActionsWithSkeleton,
    paginationFetch,
    clearActions,
    searchString,
    callPagination
  };
};

export default useActionTable;
