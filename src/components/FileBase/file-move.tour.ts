import type { TourStep } from '@/stores/onboarding';

/**
 * @title Переместить файл
 * @type Modal
 */
export const fileMoveTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="FileMove-Main"]' },
    content: {
      title: 'Переместить',
      description:
        'В карточке выбирается папка назначения для файла. При перемещении связи файла с другими объектами сохраняются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileMove-Search"]' },
    content: {
      title: 'Поиск',
      description: 'Поиск по наименованию папки среди доступных папок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileMove-Retry"]' },
    content: {
      title: 'Повторить',
      description: 'Повторно загружает список папок назначения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileMove-Folders"]' },
    content: {
      title: 'Папка назначения',
      description:
        'Доступные папки, включая вложенные. Если файл уже находится в папке, она выбрана при открытии. Название родительской папки помогает различить одноимённые папки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileMove-Submit"]' },
    content: {
      title: 'Далее',
      description:
        'Перемещает файл в выбранную папку. Кнопка доступна после выбора папки, отличной от текущей.'
    }
  }
];
