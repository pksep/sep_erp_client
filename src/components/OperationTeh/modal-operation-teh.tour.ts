import type { TourStep } from '@/stores/onboarding';

/**
 * @title Тип операции техпроцесса
 * @type Modal
 */
export const modalOperationTehTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalOperationTeh-Main"]' },
    content: {
      title: 'Тип операции техпроцесса',
      description:
        'Основные элементы модального окна «Тип операции техпроцесса».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationTeh-Field-VvediteNaimenovanie-1"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationTeh-Filter-TipRascheta-1"]'
    },
    content: {
      title: 'Тип расчета:',
      description: 'Фильтрация данных по значению «Тип расчета:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationTeh-Subdivisions"]'
    },
    content: {
      title: 'Выбор подразделения',
      description:
        'Выберите одно или несколько подразделений для типа операции: «Сборка», «Металлообработка» или «Склад».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationTeh-Filter-Otvetstvennye-2"]'
    },
    content: {
      title: 'Ответственные:',
      description: 'Фильтрация данных по значению «Ответственные:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationTeh-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationTeh-Button-Otmenit-2"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOperationTeh-Button-Sohranit-3"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
