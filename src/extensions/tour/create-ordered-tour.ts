import type { TourStep } from '@/stores/onboarding';

type TourColumnSelectorMap<T extends string | number> = Partial<
  Record<T, string | string[]>
>;

interface ICreateOrderedTourOptions<T extends string | number> {
  columnSelectors: TourColumnSelectorMap<T>;
  footerSelectors?: string[];
  orderedColumns: T[];
  stepFilter?: (step: TourStep) => boolean;
  tour: TourStep[];
}

/**
 * Возвращает CSS-селектор целевого элемента шага тура.
 * @param step - Шаг тура.
 * @returns CSS-селектор элемента.
 */
const getTourStepSelector = (step: TourStep): string => {
  // Все туры проекта используют attachTo.element как источник target.
  return step.attachTo.element;
};

/**
 * Приводит селектор или список селекторов к массиву.
 * @param selectors - Один селектор или список селекторов.
 * @returns Нормализованный список селекторов.
 */
const normalizeSelectors = (selectors?: string | string[]): string[] => {
  // Пустое значение означает отсутствие связанных шагов.
  if (!selectors) return [];

  // Один селектор оборачиваем в массив для единой обработки.
  return Array.isArray(selectors) ? selectors : [selectors];
};

/**
 * Создает Map шагов тура по CSS-селектору.
 * @param tour - Исходные шаги тура.
 * @returns Map, где ключом является attachTo.element.
 */
const createTourStepBySelector = (tour: TourStep[]): Map<string, TourStep> => {
  // Map позволяет быстро находить шаг по data-tour-id.
  return new Map(tour.map(step => [getTourStepSelector(step), step]));
};

/**
 * Создает Set всех селекторов, которые относятся к динамическим колонкам.
 * @param columnSelectors - Карта колонок и их селекторов.
 * @returns Set селекторов колонок.
 */
const createColumnSelectorSet = <T extends string | number>(
  columnSelectors: TourColumnSelectorMap<T>
): Set<string> => {
  // Собираем все селекторы, включая группы заголовков и вложенные колонки.
  return new Set(Object.values(columnSelectors).flatMap(normalizeSelectors));
};

/**
 * Возвращает шаги колонок в текущем пользовательском порядке.
 * @param orderedColumns - Видимые колонки в актуальном порядке.
 * @param columnSelectors - Карта колонок и их селекторов.
 * @param stepBySelector - Map шагов по селектору.
 * @returns Упорядоченные шаги колонок.
 */
const createOrderedColumnSteps = <T extends string | number>(
  orderedColumns: T[],
  columnSelectors: TourColumnSelectorMap<T>,
  stepBySelector: Map<string, TourStep>
): TourStep[] =>
  orderedColumns.flatMap(column => {
    // Для одной колонки может быть несколько шагов, например группа и подколонка.
    const selectors = normalizeSelectors(columnSelectors[column]);

    // Берем только те шаги, которые реально описаны в tour-файле.
    return selectors.flatMap(selector => {
      const step = stepBySelector.get(selector);

      // Отсутствующий шаг пропускаем, чтобы новые колонки не ломали тур.
      return step ? [step] : [];
    });
  });

/**
 * Собирает тур, где шаги колонок идут в текущем порядке таблицы.
 * @param options - Параметры сборки тура.
 * @returns Тур с динамически упорядоченными колонками.
 */
export const createOrderedTour = <T extends string | number>({
  columnSelectors,
  footerSelectors = [],
  orderedColumns,
  stepFilter,
  tour
}: ICreateOrderedTourOptions<T>): TourStep[] => {
  // Сначала применяем контекстные фильтры, например тип производства.
  const filteredTour = stepFilter ? tour.filter(stepFilter) : tour;

  // Карта нужна для восстановления шагов колонок в порядке visibleColumns.
  const stepBySelector = createTourStepBySelector(filteredTour);

  // Эти селекторы будут удалены из статической части и добавлены заново.
  const columnSelectorSet = createColumnSelectorSet(columnSelectors);

  // Нижние действия должны оставаться после колонок.
  const footerSelectorSet = new Set(footerSelectors);

  // Статическая часть содержит фильтры, поиск и фиксированные колонки.
  const baseSteps = filteredTour.filter(step => {
    const selector = getTourStepSelector(step);

    // Динамические колонки добавляются ниже по orderedColumns.
    if (columnSelectorSet.has(selector)) return false;

    // Footer добавляется в самый конец.
    return !footerSelectorSet.has(selector);
  });

  // Колонки собираются только из видимых колонок и в их текущем порядке.
  const columnSteps = createOrderedColumnSteps(
    orderedColumns,
    columnSelectors,
    stepBySelector
  );

  // Footer возвращается в исходном порядке из tour-файла.
  const footerSteps = filteredTour.filter(step =>
    footerSelectorSet.has(getTourStepSelector(step))
  );

  return [...baseSteps, ...columnSteps, ...footerSteps];
};
