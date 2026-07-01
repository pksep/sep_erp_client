﻿import type { TourStep } from '@/stores/onboarding';

export const modalSubtypeTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalSubtype-Main"]' },
    content: {
      title: 'Подтип материала',
      description:
        'В этом модальном окне настраивается подтип материала и его постоянные характеристики.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalSubtype-TypeFilter"]' },
    content: {
      title: 'Привязка к типу',
      description:
        'Выпадающий список, в котором можно выбрать тип или несколько типов, к которым относится подтип материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalSubtype-NameField"]' },
    content: {
      title: 'Наименование подтипа',
      description: 'Название подтипа материала.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalSubtype-Characteristics"]' },
    content: {
      title: 'Характеристики',
      description:
        'Список постоянных характеристик материала. Постоянные характеристики, такие как плотность, могут использоваться при расчете массы заготовки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalSubtype-ButtonCancel"]' },
    content: {
      title: 'Отметить',
      description: 'Закрыть модальное окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalSubtype-ButtonSave"]' },
    content: {
      title: 'Сохранить',
      description:
        'Сохранить изменения и обновить характеристики подтипа во всех прикрепленных материалах.'
    }
  }
];
