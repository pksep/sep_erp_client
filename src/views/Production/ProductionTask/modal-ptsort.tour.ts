import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalPTSort-Main"]';
const availablePositionsSelector =
  '[data-tour-id="CreateProductionTask-Step-1"]';
const selectedPositionsSelector =
  '[data-tour-id="CreateProductionTask-Step-2"]';
const quantitySelector = '[data-tour-id="CommonTable-Column-SvoeKolVo-22"]';

/**
 * @title Сортировка ПЗ
 * @type Modal
 */
export const modalPTSortTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Сортировка ПЗ',
      description:
        'Подготовьте выбранные позиции для добавления или разделения ПЗ.'
    }
  }
];

/** Переиспользует подсказки текущего шага мастера в открытой модалке. */
export const getModalPTSortTour = (
  wizardSteps: TourStep[],
  isDecomposition: boolean
): TourStep[] => {
  const quantityContent = {
    title: 'СВОЕ кол-во',
    description: isDecomposition
      ? 'Укажите количество для переноса в новое ПЗ. Максимум указан в столбце «Доступно к планированию по ПЗ».'
      : 'Укажите количество для добавления в ПЗ. Максимум указан в столбце «Доступно к планированию по ПЗ».'
  };

  const modalDescriptions: Record<string, TourStep['content']> = {
    [`${availablePositionsSelector} [data-tour-id="CommonTable-Column-Stolbec2-2"]`]:
      {
        title: 'Выбор позиций',
        description: 'Отметьте позиции, которые нужно добавить в ПЗ.'
      },
    [`${availablePositionsSelector} [data-tour-id="CreateProductionTask-AddPositions"]`]:
      {
        title: 'Добавить',
        description: 'Переносит отмеченные строки на шаг «Выбранные позиции».'
      },
    [`${selectedPositionsSelector} [data-tour-id="CommonTable-Column-Stolbec2-2"]`]:
      {
        title: 'Удаление позиции',
        description:
          'Нажмите на значок корзины, чтобы убрать строку из выбранных позиций.'
      },
    [`${availablePositionsSelector} ${quantitySelector}`]: quantityContent,
    [`${selectedPositionsSelector} ${quantitySelector}`]: quantityContent
  };

  const modalSteps: TourStep[] = [...modalPTSortTour];

  for (const step of wizardSteps) {
    const { element } = step.attachTo;

    // У модалки собственный вводный шаг. Остальные цели уже привязаны к текущему шагу.
    if (element === '[data-tour-id="CreateProductionTask-Main"]') continue;

    modalSteps.push({
      ...step,
      attachTo: { ...step.attachTo, element: `${modalSelector} ${element}` },
      content: modalDescriptions[element] ?? step.content
    });
  }

  return modalSteps;
};
