import type { TourStep } from '@/stores/onboarding';

/**
 * @title Роли чата
 * @type Страница
 */
export const userFeatureAccessPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="UserFeatureAccessPage-Main"]' },
    content: {
      title: 'Роли чата',
      description: 'Персональные разрешения сотрудников для разделов чата.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UserFeatureAccessPage-Column-Tabel"]'
    },
    content: {
      title: 'Табельный номер',
      description:
        'Табельный номер сотрудника, которому назначаются разрешения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UserFeatureAccessPage-Column-Employee"]'
    },
    content: {
      title: 'Сотрудник',
      description: 'Фамилия, имя и отчество сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UserFeatureAccessPage-Column-Permission"]'
    },
    content: {
      title: 'Разрешение',
      description:
        'Выберите AI-ассистента, работу с клиентами или оба разрешения. Чтобы снять одно разрешение, выберите его повторно в списке. Крестик очищает весь выбор.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserFeatureAccessPage-Search"]' },
    content: {
      title: 'Поиск сотрудников',
      description:
        'Введите ФИО или табельный номер и нажмите Enter. Очистка поиска возвращает всех сотрудников.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserFeatureAccessPage-Save"]' },
    content: {
      title: 'Сохранить',
      description:
        'Применяет изменения разрешений выбранных сотрудников. До сохранения права в системе не меняются. Требуется право редактирования этого раздела.'
    }
  }
];
