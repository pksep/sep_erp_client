import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование доски
 * @type Modal
 */
export const modalBoardEditTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalBoard-Edit"]' },
    content: {
      title: 'Редактирование доски',
      description:
        'В карточке доски можно изменить наименование, участников и период выполнения. У архивной доски поля доступны только для просмотра.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Edit"] [data-tour-id="ModalBoard-Name"]'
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
        '[data-tour-id="ModalBoard-Edit"] [data-tour-id="ModalBoard-Members"]'
    },
    content: {
      title: 'Участники',
      description: 'Состав участников доски формируется из участников проекта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Edit"] [data-tour-id="ModalBoard-Period"]'
    },
    content: {
      title: 'Период выполнения',
      description:
        'Дата начала и дата окончания работы по доске. Дату окончания можно оставить пустой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Edit"] [data-tour-id="ModalBoard-Cancel"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Edit"] [data-tour-id="ModalBoard-Save"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения доски и закрывает окно.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Edit"] [data-tour-id="ModalBoard-Archive"]'
    },
    content: {
      title: 'В Архив',
      description: 'Переносит доску в архив после подтверждения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalBoard-Edit"] [data-tour-id="ModalBoard-Restore"]'
    },
    content: {
      title: 'Вернуть из архива',
      description: 'Возвращает доску в список активных и открывает её.'
    }
  }
];
