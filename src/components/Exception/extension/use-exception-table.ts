import useException from '@/api/exception';
import { IExceptionItem } from '@/components/Exception/interface';
import { ModeInteractionEnum } from '@/utils/enums';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { IzdType } from '@pksep/zod-shared';
import type { ModelExclusion } from '@pksep/zod-shared';
import { reactive } from 'vue';

/**
 * Создает состояние и методы таблицы исключений.
 * @param {IzdType} entityType тип сущности, для которой загружаются исключения
 * @param {IExtenstionOptions} options опциональные декораторы загрузки
 * @returns объект состояния и методов таблицы исключений
 */
const useExceptionTable = (
  entityType: IzdType,
  options?: IExtenstionOptions
) => {
  // Получаем API-метод пагинации исключений.
  const { fetchExceptionPagination } = useException();

  // Храним данные таблицы и состояние загрузки.
  const state = reactive<{
    items: IExceptionItem[];
    itemsTotalCount: number;
    page: number;
    isLoading: boolean;
    isPagination: boolean;
  }>({
    items: [],
    page: 0,
    isLoading: false,
    isPagination: false,
    itemsTotalCount: 0
  });

  /**
   * Преобразует модель исключения API в элемент таблицы.
   * @param {ModelExclusion} item модель исключения от сервера
   * @returns {IExceptionItem} элемент таблицы исключений
   */
  const getExceptionItem = (item: ModelExclusion): IExceptionItem => {
    // Возвращаем только поля, которые нужны таблице.
    return {
      entityType: item.entityType,
      exceptiontype: item.exclusionType,
      id: item.id,
      value: item.exclusion
    };
  };

  /**
   * Преобразует список моделей исключений API в элементы таблицы.
   * @param {ModelExclusion[]} res список исключений от сервера
   * @returns {IExceptionItem[]} список элементов таблицы
   */
  const getExceptionItems = (res: ModelExclusion[]): IExceptionItem[] => {
    // Преобразуем каждую модель единым mapper-ом.
    return res.map(getExceptionItem);
  };

  /**
   * Добавляет созданное исключение или обновляет отредактированное.
   * @param {ModelExclusion} item сохраненная модель исключения
   * @param {ModeInteractionEnum} mode режим сохранения модального окна
   * @returns {void}
   */
  const upsertExceptionItem = (
    item: ModelExclusion,
    mode: ModeInteractionEnum
  ): void => {
    // Преобразуем модель сервера в формат элемента таблицы.
    const exceptionItem = getExceptionItem(item);

    // Ищем сохраненный элемент в уже загруженном списке.
    const currentIndex = state.items.findIndex(
      currentItem => currentItem.id === exceptionItem.id
    );

    // Заменяем существующий элемент без изменения общего количества.
    if (currentIndex !== -1) {
      state.items[currentIndex] = exceptionItem;

      return;
    }

    // При редактировании не добавляем отсутствующий элемент в текущую страницу.
    if (mode === ModeInteractionEnum.edit) return;

    // Добавляем новое исключение в конец уже загруженного списка.
    state.items.push(exceptionItem);

    // Увеличиваем общее количество только для реально нового элемента.
    state.itemsTotalCount += 1;
  };

  /**
   * Удаляет исключение из текущего списка таблицы.
   * @param {number} id id удаленного исключения
   * @returns {void}
   */
  const removeExceptionItem = (id: number): void => {
    // Ищем удаляемый элемент среди уже загруженных строк.
    const currentIndex = state.items.findIndex(item => item.id === id);

    // Не меняем список и счетчик, если элемент не найден в текущей странице.
    if (currentIndex === -1) return;

    // Удаляем строку из локального списка без перезагрузки таблицы.
    state.items.splice(currentIndex, 1);

    // Уменьшаем общий счетчик, не позволяя уйти ниже нуля.
    state.itemsTotalCount = Math.max(state.itemsTotalCount - 1, 0);
  };

  /**
   * Загружает текущую страницу исключений.
   * @returns {Promise<void>} Promise завершения загрузки страницы
   */
  const fetchExceptions = async (): Promise<void> => {
    /**
     * Выполняет базовую загрузку страницы исключений.
     * @returns {Promise<void>} Promise завершения API-запроса
     */
    const func = async (): Promise<void> => {
      // Получаем страницу исключений для текущего типа сущности.
      const res = await fetchExceptionPagination({
        entityType: entityType,
        page: state.page
      });

      // Добавляем полученную страницу к уже загруженным данным.
      state.items = state.items.concat(getExceptionItems(res.rows));

      // Синхронизируем общее количество с сервером.
      state.itemsTotalCount = res.count;
    };

    // Применяем внешний декоратор загрузки, если он передан.
    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  /**
   * Загружает следующую страницу исключений.
   * @returns {Promise<void>} Promise завершения пагинации
   */
  const paginationFetch = async (): Promise<void> => {
    try {
      // Включаем флаг пагинации для блокировки повторного запроса.
      state.isPagination = true;

      // Переключаемся на следующую страницу.
      state.page = state.page + 1;

      // Загружаем новую страницу.
      await fetchExceptions();
    } catch {
      // Возвращаем номер страницы назад при ошибке.
      state.page--;
    } finally {
      // Выключаем флаг пагинации после завершения запроса.
      state.isPagination = false;
    }
  };

  /**
   * Обрабатывает scroll таблицы и вызывает пагинацию при достижении конца.
   * @param {Event} event событие scroll
   * @returns {void}
   */
  const callPagination = (event: Event): void => {
    // Не запускаем новую пагинацию, пока предыдущая не завершилась.
    if (state.isPagination) return;

    // Делегируем расчет достижения конца таблицы общей утилите.
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /**
   * Очищает состояние таблицы исключений.
   * @returns {void}
   */
  const clearData = (): void => {
    // Удаляем загруженные элементы.
    state.items = [];

    // Сбрасываем общее количество.
    state.itemsTotalCount = 0;

    // Возвращаем пагинацию на первую страницу.
    state.page = 0;
  };

  return {
    state,
    callPagination,
    clearData,
    paginationFetch,
    fetchExceptions,
    getExceptionItem,
    upsertExceptionItem,
    removeExceptionItem,
    getExceptionItems
  };
};

export default useExceptionTable;
