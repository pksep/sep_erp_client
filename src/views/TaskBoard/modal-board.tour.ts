import type { TourStep } from '@/stores/onboarding';

/**
 * @title Создание доски
 * @type Modal
 */
export const modalBoardTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBoard-Main"]' },
    content: {
      title: 'Создание доски',
      description:
        'В этой форме задаются наименование, участники и период выполнения для новой доски проекта.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Main"] [data-tour-id="ModalBoard-Name"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Обязательное название, под которым доска отображается в списке досок проекта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Main"] [data-tour-id="ModalBoard-Members"]'
    },
    content: {
      title: 'Участники',
      description:
        'Состав участников доски можно изменить. По умолчанию выбраны все участники проекта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Main"] [data-tour-id="ModalBoard-Period"]'
    },
    content: {
      title: 'Период выполнения',
      description:
        'Дата начала и дата окончания работы по доске. По умолчанию указана текущая дата начала, дату окончания можно оставить пустой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Main"] [data-tour-id="ModalBoard-Cancel"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает форму без создания доски.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Main"] [data-tour-id="ModalBoard-Create"]'
    },
    content: {
      title: 'Создать',
      description:
        'Создаёт доску в текущем проекте и открывает её. Если уже выбрана доска, её колонки копируются в новую.'
    }
  }
];
