﻿import type { TourStep } from '@/stores/onboarding';

export const modalTypeTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalType-Main"]' },
    content: {
      title: 'Тип материала',
      description:
        'В этом модальном окне настраивается тип материала, формула расчета массы и характеристики заготовки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-NameField"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование типа материала.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="ModalType-Formula"]' },
    content: {
      title: 'Формула расчета массы заготовки',
      description:
        'Выпадающий список с формулами, предопределенными в системе. От выбранной формулы зависит, какие характеристики обязательны для заполнения и как производится расчет массы заготовки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-Characteristics"]' },
    content: {
      title: 'Характеристики типа',
      description:
        'В списке можно указать, какие характеристики являются обязательными для материала, а какие определяются при выборе заготовки для детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-ButtonCancel"]' },
    content: {
      title: 'Отметить',
      description: 'Закрыть модальное окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-ButtonSave"]' },
    content: {
      title: 'Сохранить',
      description:
        'Сохранить изменения и обновить характеристики типа во всех прикрепленных материалах.'
    }
  }
];
