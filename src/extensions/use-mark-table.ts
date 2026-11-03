import { TMarkResultFetch } from '@/extensions/interface/interface';
import useMarksApi from '@/api/marks';
import type { ModelMarks } from '@pksep/zod-shared';
import type { IMarkTable, IMarkTableState } from './interface/mark-table';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import { handleScroll } from '@/utils/pagination';
import { computed, reactive, ref } from 'vue';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';

/** Хранит строки и пагинацию только текущей таблицы выполненных работ. */
const useMarkTable = (): IMarkTable => {
  const marksApi = useMarksApi();
  const getMarks = ref<ModelMarks[]>([]);
  const getMarksCount = ref(0);
  const state = reactive<IMarkTableState>({
    isScrolling: false,
    isLoading: false,
    isPaginating: false,
    isFetchError: false
  });
  const page = ref<number>(0);
  const searchString = ref<string | undefined>();

  const sortedMarkByDate = computed(() =>
    getMarks.value.slice().sort((a, b) => {
      return (
        getDateFromNormal(b.date_build).getTime() -
        getDateFromNormal(a.date_build).getTime()
      );
    })
  );

  /**
   * Загружает текущую страницу выполненных работ по сохраненным параметрам.
   * @param data Параметры фильтрации результатов работ.
   */
  const updateData = async (data: TMarkResultFetch): Promise<boolean> => {
    // Скрываем предыдущую ошибку перед новой попыткой загрузки.
    state.isFetchError = false;

    // Выполняем запрос без предварительной очистки отображаемых строк.
    const result = await marksApi.fetchResultWorkMarks({
      page: page.value,
      searchString: searchString.value,
      ...data
    });

    if (!result) {
      // Показываем штатное уведомление при пустом ответе API.
      showMessage('', 'Не удалось загрузить выполненные работы', 'e');

      // Сохраняем текущие строки и включаем возможность повторного запроса.
      state.isFetchError = true;
      return false;
    }

    // Первая страница заменяет строки, последующие сохраняют порядок накопления.
    if (page.value === 0) {
      getMarks.value = result.rows;
      getMarksCount.value = result.count;
    } else {
      getMarks.value = getMarks.value.concat(result.rows);
      getMarksCount.value = result.rows.length ? result.count : 0;
    }

    // Сообщаем вызывающему коду об успешном обновлении данных.
    return true;
  };

  /**
   * Обрабатывает ошибку загрузки выполненных работ.
   * @param error Ошибка запроса результатов работ.
   */
  const setFetchError = (error: unknown): void => {
    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (isAbortError(error)) return;

    // Показываем уведомление и оставляем доступной повторную загрузку.
    showMessage('', 'Не удалось загрузить выполненные работы', 'e');
    state.isFetchError = true;
  };

  /**
   * Загружает первую страницу работ с полным skeleton.
   * @param data Параметры фильтрации результатов работ.
   */
  const updateDataWithSkeleton = async (
    data: TMarkResultFetch
  ): Promise<void> => {
    // Полный skeleton показываем только при загрузке первой страницы.
    state.isLoading = true;

    try {
      // Выполняем текущую загрузку результатов работ.
      await updateData(data);
    } catch (error) {
      // Сохраняем текущие строки при ошибке первой страницы.
      setFetchError(error);
    } finally {
      // Снимаем skeleton независимо от результата запроса.
      state.isLoading = false;
    }
  };

  /**
   * Загружает следующую страницу работ без управления skeleton.
   * @param data Параметры фильтрации результатов работ.
   */
  const paginationFetch = async (data: TMarkResultFetch): Promise<void> => {
    page.value += 1;
    await updateData(data);
  };

  /**
   * Загружает следующую страницу работ и показывает skeleton пагинации.
   * @param data Параметры фильтрации результатов работ.
   */
  const paginationWithSkeleton = async (
    data: TMarkResultFetch
  ): Promise<void> => {
    // При полной загрузке нижний skeleton не нужен.
    state.isPaginating = !state.isLoading;

    try {
      // Добавляем следующую страницу к текущему списку работ.
      await paginationFetch(data);
    } catch (error) {
      // Ошибка пагинации должна повторять ту же страницу.
      setFetchError(error);
    } finally {
      // Снимаем skeleton пагинации после завершения запроса.
      state.isPaginating = false;
    }
  };

  /**
   * Обрабатывает scroll таблицы работ и запускает догрузку.
   * @param event Событие прокрутки таблицы.
   * @param data Параметры фильтрации результатов работ.
   */
  const callPagination = async (
    event: Event,
    data: TMarkResultFetch
  ): Promise<void> => {
    // handleScroll сам проверяет, достигнут ли низ таблицы.
    await handleScroll({
      event,
      fetchFunction: paginationWithSkeleton.bind(null, data),
      itemsCount: getMarksCount.value,
      itemsLength: getMarks.value.length,
      state: state,
      scrollElement: '.users-work-table'
    });
  };

  /** Сбрасывает строки и пагинацию перед новым запросом. */
  const clearMarkResults = (): void => {
    // Сброс затрагивает только текущую таблицу.
    getMarks.value = [];
    getMarksCount.value = 0;
    page.value = 0;
  };

  /**
   * Повторяет ошибочный запрос с текущей страницей и фильтрами периода.
   * @param data Параметры фильтрации результатов работ.
   */
  const unmountRefresh = async (data: TMarkResultFetch): Promise<void> => {
    // Для первой страницы используем полный skeleton.
    if (page.value === 0) {
      await updateDataWithSkeleton(data);
      return;
    }

    // Для повторной загрузки пагинации показываем нижний skeleton.
    state.isPaginating = true;

    try {
      // Повторяем текущую страницу без увеличения номера.
      await updateData(data);
    } catch (error) {
      // Повторная ошибка оставляет доступной кнопку обновления.
      setFetchError(error);
    } finally {
      // Снимаем skeleton после завершения повторного запроса.
      state.isPaginating = false;
    }
  };

  return {
    getMarks,
    getMarksCount,
    sortedMarkByDate,
    state,
    page,
    searchString,
    updateData,
    updateDataWithSkeleton,
    paginationFetch,
    paginationWithSkeleton,
    callPagination,
    clearMarkResults,
    unmountRefresh
  };
};

export default useMarkTable;
