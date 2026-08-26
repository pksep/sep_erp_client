import { useShipmentStore } from '@/stores/shipments';
import { IUseOrderShipments } from '@/UI/OrderFilter/interface';
import { isAbortError, showMessage } from '@/utils';
import { handleScroll } from '@/utils/pagination';
import { isClientError } from '@pksep/reqi';
import {
  IzdType,
  ModelShipmentListItem,
  ShipmentsListPaginationResponseDto
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, watch } from 'vue';
import { ref } from 'vue';

const useOrderShipments = (
  options: IUseOrderShipments = {
    isLight: true,
    scrollSelector: '.scroll-wrapper__slot'
  }
) => {
  const useShipment = useShipmentStore();
  const { getShipmentsCount } = storeToRefs(useShipment);

  const getShipments = computed(
    () => useShipment.getShipments as ModelShipmentListItem[]
  );

  const searchString = ref<string>('');
  const page = ref<number>(1);
  const attributes = ref<string[]>(['buyerName', 'productName']);
  const modelsInclude = ref<IzdType[]>(options.modelsInclude || []);

  const state = ref<{
    isScrolling: boolean;
    loader: boolean;
    isPaginating: boolean;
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
      await fetchShipmentPagination(true);
    }
  );

  /**
   * Загружает страницу отгрузок и восстанавливает предыдущие строки при ошибке.
   * @param isReplace Нужно ли заменить текущий список результатом запроса.
   */
  const fetchShipmentPagination = async (
    isReplace = false
  ): Promise<ShipmentsListPaginationResponseDto | null> => {
    // Сохраняем режим последнего запроса для точечного повторения.
    isLastFetchReplace.value = isReplace;
    lastFetchPage.value = page.value;

    // Сохраняем строки и общее количество до возможной очистки списка.
    const snapshot = {
      shipments: [...getShipments.value],
      count: getShipmentsCount.value
    };

    // Сбрасываем ошибку только перед новым запросом отгрузок.
    state.value.isFetchError = false;
    state.value.loader = true;

    if (isReplace) {
      // Очищаем список только для запроса, который должен заменить данные.
      useShipment.clearShipments();
    }

    try {
      // Выполняем запрос с текущими параметрами поиска и страницы.
      const res = await useShipment.fetchAllShipmentsListPagination(
        {
          searchString: searchString.value,
          page: page.value,
          attributes: attributes.value,
          modelsInclude: JSON.stringify(modelsInclude.value)
        },
        options.isLight
      );

      if (!res) {
        // Пустой ответ считаем ошибкой и возвращаем предыдущие строки.
        useShipment.$patch(storeState => {
          // Возвращаем строки и количество к состоянию до запроса.
          storeState._shipments = snapshot.shipments;
          storeState._shipmentsCount = snapshot.count;
        });
        state.value.isFetchError = true;
        showMessage('', 'Сообщение об ошибке', 'e');
        return null;
      }

      return res;
    } catch (error) {
      // Восстанавливаем строки после неудачного запроса.
      useShipment.$patch(storeState => {
        // Возвращаем строки и количество к состоянию до запроса.
        storeState._shipments = snapshot.shipments;
        storeState._shipmentsCount = snapshot.count;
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
   * Загружает следующую страницу отгрузок.
   */
  const paginationFetch = async (): Promise<void> => {
    // Увеличиваем страницу только на время запроса пагинации.
    page.value++;

    try {
      state.value.isPaginating = true;

      // При ошибке возвращаем номер последней успешно загруженной страницы.
      if (!(await fetchShipmentPagination())) page.value--;
    } finally {
      state.value.isPaginating = false;
    }
  };

  /**
   * Повторяет последний запрос отгрузок с текущими параметрами.
   */
  const retryLastFetch = async (): Promise<void> => {
    // Возвращаем страницу, на которой завершился ошибкой последний запрос.
    page.value = lastFetchPage.value;

    // Используем режим замены или добавления строк последнего запроса.
    await fetchShipmentPagination(isLastFetchReplace.value);
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getShipmentsCount.value,
      itemsLength: getShipments.value.length,
      state: state,
      scrollElement: options.scrollSelector || '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    page.value = 1;
    attributes.value = ['buyerName', 'productName', 'companyName'];
    modelsInclude.value = options.modelsInclude || [];
    searchString.value = '';
    useShipment.clearShipments();
  };

  return {
    searchString,
    page,
    attributes,
    modelsInclude,
    getShipments,
    getShipmentsCount,
    fetchShipmentPagination,
    callPagination,
    paginationFetch,
    retryLastFetch,
    resetFilter,
    state
  };
};

export default useOrderShipments;
