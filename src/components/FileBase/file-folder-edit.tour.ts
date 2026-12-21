import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование папки
 * @type Modal
 */
export const fileFolderEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="FileFolderEdit-Main"]' },
    content: {
      title: 'Редактирование',
      description:
        'В карточке можно изменить название папки и доступ сотрудников. Для вложенной папки доступ наследуется от родительской.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderEdit-Name"]' },
    content: {
      title: 'Название',
      description: 'Имя папки в списке и в пути к её содержимому.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderEdit-Access"]' },
    content: {
      title: 'Доступ к папке',
      description:
        'Список сотрудников, которым видна корневая папка. Если список пуст, она доступна только создателю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderEdit-Retry"]' },
    content: {
      title: 'Повторить загрузку',
      description: 'Повторно загружает список сотрудников для выбора доступа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderEdit-Save"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет новое название папки и изменения доступа.'
    }
  }
];
