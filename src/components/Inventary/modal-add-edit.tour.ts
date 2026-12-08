import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalAddEditInventary-Main"]';

/**
 * @title Добавление/редактирование техники и инвентаря
 * @type Modal
 */
export const modalAddEditTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Типы и подтипы техники и инвентаря',
      description:
        'В этом окне можно создать или отредактировать тип или подтип в справочнике непроизводственной техники и инвентаря.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditInventary-ParentType"]`
    },
    content: {
      title: 'Тип',
      description: 'Показывает, к какому типу относится подтип.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEdit-Field-VvediteNaimenovanie-1"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Введите наименование из трёх или более символов. Для типов и подтипов уникальность наименования проверяется отдельно.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEdit-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEdit-Button-Sohranit-2"]`
    },
    content: {
      title: 'Сохранить',
      description:
        'Добавляет новый тип или подтип в справочник либо сохраняет изменения выбранной записи.'
    }
  }
];
