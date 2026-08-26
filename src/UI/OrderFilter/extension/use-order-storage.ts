import { IStockOrderWithItems } from '@/stores/interfaces/sclad';
import { useStockOrderStore } from '@/stores/stock-order';
import { isAbortError, showMessage } from '@/utils';
import { handleScroll } from '@/utils/pagination';
import { isClientError } from '@pksep/reqi';
import { IzdType } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, ref, watch } from 'vue';

const useOrderStorage = (
  options: {
    scrollSelector?: string;
    modelsInclude?: IzdType[];
  } = {
    scrollSelector: '.scroll-wrapper__slot'
  }
) => {
  const useStorage = useStockOrderStore();

  const { getStockOrdersCount } = storeToRefs(useStorage);

  const getStockOrders = computed(
    () => useStorage.getStockOrders as IStockOrderWithItems[]
  );

  const searchString = ref<string>('');
  const page = ref<number>(1);
  const modelsInclude = ref<IzdType[]>(options.modelsInclude || []);

  const state = ref<{
    isScrolling: boolean;
    isPaginating: boolean;
    loader: boolean;
    isFetchError: boolean;
  }>({
    isScrolling: false,
    isPaginating: false,
    loader: false,
    isFetchError: false
  });

  const isLastFetchReplace = ref<boolean>(true);
  const lastFetchPage = ref<number>(1);

  watch(
    () => searchString.value,
    async newSearchString => {
      searchString.value = newSearchString;
      page.value = 1;
      // Поиск заменяет текущий список и сохраняет его при ошибке запроса.
      await fetchAllStockOrdersWithPagination(true);
    }
  );

  /**
   * Загружает страницу складских заказов и восстанавливает строки при ошибке.
   * @param isReplace Нужно ли заменить текущий список результатом запроса.
   */
  const fetchAllStockOrdersWithPagination = async (
    isReplace = false
  ): Promise<void | null> => {
    // Сохраняем режим последнего запроса для точечного повторения.
    isLastFetchReplace.value = isReplace;
    lastFetchPage.value = page.value;

    // Сохраняем строки и общее количество до возможной очистки списка.
    const snapshot = {
      orders: [...getStockOrders.value],
      count: getStockOrdersCount.value
    };

    // Сбрасываем ошибку только перед новым запросом складских заказов.
    state.value.isFetchError = false;
    state.value.loader = true;

    if (isReplace) {
      // Очищаем список только для запроса, который должен заменить данные.
      useStorage.clearStockOrders();
    }

    try {
      // Выполняем запрос с текущими параметрами поиска и страницы.
      const res = await useStorage.fetchAllStockOrdersPagination({
        archive: false,
        currentPage: page.value,
        searchString: searchString.value,
        modelsInclude: JSON.stringify(modelsInclude.value)
      });

      if (res === null) {
        // Пустой ответ считаем ошибкой и возвращаем предыдущие строки.
        useStorage.$patch(storeState => {
          // Возвращаем строки и количество к состоянию до запроса.
          storeState._stockOrders = snapshot.orders;
          storeState._stockOrdersCount = snapshot.count;
        });
        state.value.isFetchError = true;
        showMessage('', 'Сообщение об ошибке', 'e');
        return null;
      }
    } catch (error) {
      // Восстанавливаем строки после неудачного запроса.
      useStorage.$patch(storeState => {
        // Возвращаем строки и количество к состоянию до запроса.
        storeState._stockOrders = snapshot.orders;
        storeState._stockOrdersCount = snapshot.count;
      });

      // Отмененный запрос не отображаем как ошибку таблицы.
      if (isAbortError(error)) return null;

      state.value.isFetchError = true;

      if (isClientError(error)) {
        // Показываем серверное сообщение через общий helper.
        showMessage('', error.message, 'e');
        return null;
      }

      // Для неизвестной ошибки показываем общее сообщение.
      showMessage('', 'Сообщение об ошибке', 'e');
      return null;
    } finally {
      // Гарантированно скрываем loader после завершения запроса.
      state.value.loader = false;
    }
  };

  /**
   * Загружает следующую страницу складских заказов.
   */
  const paginationFetch = async (): Promise<void> => {
    // Увеличиваем страницу только на время запроса пагинации.
    page.value++;

    try {
      state.value.isPaginating = true;

      // При ошибке возвращаем номер последней успешно загруженной страницы.
      if ((await fetchAllStockOrdersWithPagination()) === null) page.value--;
    } finally {
      state.value.isPaginating = false;
    }
  };

  /**
   * Повторяет последний запрос складских заказов с текущими параметрами.
   */
  const retryLastFetch = async (): Promise<void> => {
    // Возвращаем страницу, на которой завершился ошибкой последний запрос.
    page.value = lastFetchPage.value;

    // Используем режим замены или добавления строк последнего запроса.
    await fetchAllStockOrdersWithPagination(isLastFetchReplace.value);
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getStockOrdersCount.value,
      itemsLength: getStockOrders.value.length,
      state: state,
      scrollElement: options.scrollSelector || '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    page.value = 1;
    searchString.value = '';
    useStorage.clearStockOrders();
  };

  return {
    state,
    page,
    searchString,
    getStockOrders,
    fetchAllStockOrdersWithPagination,
    callPagination,
    paginationFetch,
    retryLastFetch,
    resetFilter
  };
};

export default useOrderStorage;
