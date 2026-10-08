import type { TourStep } from '@/stores/onboarding';

/**
 * @title Должности сотрудников
 * @type Страница
 */
export const dolznUserTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="DolznUser-Main"]' },
    content: {
      title: 'Должности сотрудников',
      description: 'Основные элементы страницы «Должности сотрудников».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Redaktirovat-2"]' },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDolzn-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDolzn-Column-NazvanieDolzhnosti-2"]'
    },
    content: {
      title: 'Название должности',
      description: 'Наименование должности сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Field-NaprimerSlesar-1"]' },
    content: {
      title: 'Например: Слесарь',
      description: 'Поле «Например: Слесарь».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalRoles-Field-VvediteOpisanie-2"]'
    },
    content: {
      title: 'Введите описание',
      description: 'Поле «Введите описание».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRoles-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
