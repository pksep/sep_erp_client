import { reactive } from 'vue';
import {
  copyObject,
  ProductionTaskDeficitFilterEnum,
  StockOrderType
} from '@pksep/zod-shared';
import {
  ICreateProductionTaskState,
  ICreateProductionTaskStateOptions
} from '../interfaces/production-task-extenstions';
import {
  CreateProductionTaskMode,
  CreateProductionTaskQueryValue
} from '../interfaces/interface';

/**
 * Возвращает первое строковое значение query-параметра.
 * @param value Значение query из props страницы создания ПЗ.
 * @returns Строка query или undefined для пустого значения.
 */
const getQueryString = (
  value: CreateProductionTaskQueryValue | undefined
): string | undefined => {
  // Массив query приходит при повторяющемся параметре в URL.
  if (Array.isArray(value)) {
    // Для одиночного фильтра используем первое строковое значение.
    return value.find((item): item is string => typeof item === 'string');
  }

  // Vue Router может передать null для параметра без значения.
  if (typeof value !== 'string') return undefined;

  // Пустая строка не считается активным фильтром.
  return value || undefined;
};

/**
 * Проверяет, что строка является значением фильтра дефицитов ПЗ.
 * @param value Строка из query-параметра.
 * @returns true, если значение входит в ProductionTaskDeficitFilterEnum.
 */
const isProductionTaskDeficitFilter = (
  value: string | undefined
): value is ProductionTaskDeficitFilterEnum => {
  // Пустое значение должно перейти в дефолтный фильтр.
  if (!value) return false;

  // Проверяем значение через enum, чтобы не пропустить неизвестный query.
  return Object.values(ProductionTaskDeficitFilterEnum).includes(
    value as ProductionTaskDeficitFilterEnum
  );
};

/**
 * Возвращает начальный фильтр дефицитов с учетом типа производственной работы.
 * @param value Значение фильтра из query.
 * @param productionOperationType Тип производственной работы страницы.
 * @returns Валидный фильтр дефицитов для текущей страницы.
 */
const getInitialDeficitFilter = (
  value: CreateProductionTaskQueryValue | undefined,
  productionOperationType: StockOrderType
): ProductionTaskDeficitFilterEnum => {
  // Нормализуем query к строке перед проверкой enum.
  const queryValue = getQueryString(value);

  // Некорректный query сохраняет прежний дефолт страницы.
  if (!isProductionTaskDeficitFilter(queryValue)) {
    return ProductionTaskDeficitFilterEnum.all;
  }

  // Дефицит по ПЗ Сборки доступен только для металлообработки.
  if (
    queryValue === ProductionTaskDeficitFilterEnum.assembleDeficit &&
    productionOperationType !== StockOrderType.metall
  ) {
    return ProductionTaskDeficitFilterEnum.all;
  }

  // Валидное значение query становится стартовым состоянием switch.
  return queryValue;
};

export const useCreateProductionTaskState = (
  options: ICreateProductionTaskStateOptions
): {
  state: ICreateProductionTaskState;
} => {
  // Режим разделения получает позиции от родительского ПЗ и не загружает план.
  const isDecomposition =
    options.props.mode === CreateProductionTaskMode.decomposition;

  const productionOperationType = (options.props.productionOperationType ||
    options.productionOperationType) as StockOrderType;

  const state = reactive<ICreateProductionTaskState>({
    loader: false,
    isLoading: !isDecomposition,
    isPaginating: false,
    isErrorFetch: false,
    items: isDecomposition
      ? copyObject(options.props.decompositionPositions || [])
      : [],
    allCount: 0,
    userPositions: [],
    uniqueOperationsMo: [],
    uniqueOperationsAss: [],
    selectedAvailablePositions: [],
    selectedPositionPO: [],
    productionOperationType,
    historySearch: null,
    description: '',
    filterObject: null,
    onlyDeficit: false,
    currentPage: 0,
    dueDate: new Date(),
    inModal:
      Boolean(options.props.productionTaskId) ||
      options.props.mode === CreateProductionTaskMode.decomposition,
    searchStr: '',
    readinesstoComplectationIds: [],
    countReadinessToComplectation: 0,
    isFectching: false,
    deficitFilter: getInitialDeficitFilter(
      options.props.deficitFilter,
      productionOperationType
    )
  });

  return {
    state
  };
};
