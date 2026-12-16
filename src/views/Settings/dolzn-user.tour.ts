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
        'Наименование должности сотрудника. Нажмите на строку, чтобы выбрать должность для редактирования или архивации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description:
        'Открывает форму добавления должности. Введите название, при необходимости добавьте описание и нажмите «Сохранить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="DolznUser-Button-Redaktirovat-2"]' },
    content: {
      title: 'Редактировать',
      description:
        'Выберите должность в таблице и откройте форму редактирования. Измените название или описание и нажмите «Сохранить».'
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
