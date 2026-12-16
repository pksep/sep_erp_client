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
      description: 'Управление справочником должностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDolzn-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDolzn-Column-NazvanieDolzhnosti-2"]'
    },
    content: {
      title: 'Название должности',
      description:
        'Наименование должности сотрудника. Нажатие на строку выбирает должность для редактирования или архивации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description:
        'Открывает форму создания должности с полями названия и описания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Redaktirovat-2"]' },
    content: {
      title: 'Редактировать',
      description:
        'Открывает форму редактирования названия и описания выбранной должности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранную должность в архив после подтверждения. Системная роль «Администратор» защищена от архивирования.'
    }
  }
];
