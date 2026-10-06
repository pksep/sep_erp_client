import type { TourStep } from '@/stores/onboarding';

/**
 * @title База файлов
 * @type Modal
 */
export const modalBaseFilesTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Main"]' },
    content: {
      title: 'База файлов',
      description: 'Основные элементы модального окна «База файлов».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Column-Tip-2"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Column-Vybrannoe-3"]' },
    content: {
      title: 'Выбранное',
      description: 'Выбранное для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Column-Stolbec4-4"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Button-Deistvie1-1"]' },
    content: {
      title: 'Действие 1',
      description: 'Выполняет действие «Действие 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalBaseFiles-Button-Dobavit-3"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="FileWindow-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
