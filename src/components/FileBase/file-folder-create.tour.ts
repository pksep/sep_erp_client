import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создать новую папку
 * @type Modal
 */
export const fileFolderCreateTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="FileFolderCreate-Main"]' },
    content: {
      title: 'Создать новую папку',
      description:
        'В карточке задаётся название новой папки. Из общего списка папка создаётся в корне, из открытой папки — внутри неё. Вложенная папка наследует доступ от родительской.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderCreate-Name"]' },
    content: {
      title: 'Название',
      description: 'Имя, под которым папка будет показана в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderCreate-Access"]' },
    content: {
      title: 'Доступ к папке',
      description:
        'Сотрудники, которым будет видна корневая папка. Если список пуст, папка доступна только создателю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderCreate-Retry"]' },
    content: {
      title: 'Повторить загрузку',
      description: 'Повторно загружает список сотрудников для выбора доступа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileFolderCreate-Save"]' },
    content: {
      title: 'Создать',
      description: 'Создаёт папку с указанным названием и доступом.'
    }
  }
];
