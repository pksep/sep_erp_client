import type { TourStep } from '@/stores/onboarding';
import type { ICreateOrderedTourOptions } from './interface/interface';

/**
 * Собирает тур так, чтобы шаги колонок шли в текущем порядке таблицы.
 * @param options - Настройки сборки тура.
 * @returns Тур с актуальным порядком колонок.
 */
export const createOrderedTour = <T extends string | number>({
  columnSelectors,
  footerSelectors = [],
  orderedColumns,
  orderedSelectors = [],
  stepFilter,
  tour
}: ICreateOrderedTourOptions<T>): TourStep[] => {
  // Сначала убираем шаги, которые не подходят текущему контексту.
  const filteredTour = stepFilter ? tour.filter(stepFilter) : tour;

  // Быстрый доступ к шагам по их data-tour-id селектору.
  const stepBySelector = new Map(
    filteredTour.map(step => [step.attachTo.element, step])
  );

  // Селекторы колонок нужны, чтобы исключить их из статической части.
  const columnSelectorList = Object.values(columnSelectors)
    .flat()
    .filter((selector): selector is string => Boolean(selector));

  // Footer переносим в конец независимо от исходной позиции.
  const footerSelectorSet = new Set(footerSelectors);

  // Дополнительные управляемые селекторы исключаем из базовой части тура.
  const orderedSelectorSet = new Set(orderedSelectors);

  // Базовая часть тура: фильтры, поиск, фиксированные колонки.
  const baseSteps = filteredTour.filter(step => {
    // Текущий селектор шага сравнивается со списками управляемых шагов.
    const selector = step.attachTo.element;

    // Колонки и footer добавляются ниже в нужном порядке.
    return (
      !columnSelectorList.includes(selector) &&
      !footerSelectorSet.has(selector) &&
      !orderedSelectorSet.has(selector)
    );
  });

  // Если передан готовый список селекторов, он задает полный порядок таблицы.
  const tableSelectors =
    orderedSelectors.length > 0
      ? orderedSelectors
      : orderedColumns.flatMap(column => [columnSelectors[column]].flat());

  // Колонки восстанавливаются строго по visibleColumns/sortArr страницы.
  const columnSteps = tableSelectors
    .flatMap(selector => (selector ? [stepBySelector.get(selector)] : []))
    .filter((step): step is TourStep => Boolean(step));

  // Нижние кнопки возвращаются в порядке исходного tour-файла.
  const footerSteps = filteredTour.filter(step =>
    footerSelectorSet.has(step.attachTo.element)
  );

  return [...baseSteps, ...columnSteps, ...footerSteps];
};
