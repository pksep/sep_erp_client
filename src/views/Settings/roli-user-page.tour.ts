import type { TourStep } from '@/stores/onboarding';

/**
 * @title Роли пользователей
 * @type Страница
 */
export const roliUserPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="RoliUserPage-Main"]' },
    content: {
      title: 'Роли пользователей',
      description: 'Основные элементы страницы «Роли пользователей».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RoliUserPage-Filter-Rol-1"]' },
    content: {
      title: 'Роль:',
      description: 'Фильтрация данных по значению «Роль:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="RoliUserPage-Button-Sohranit-1"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  }
];
