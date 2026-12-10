import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalAddEditInstrument-Main"]';

/**
 * @title Добавление/редактирование инструмента
 * @type Modal
 */
export const modalAddEditInstrumentTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Типы и подтипы инструмента и оснастки',
      description:
        'В этом окне можно создать или отредактировать тип или подтип в справочнике инструмента и оснастки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditInstrument-ParentType"]`
    },
    content: {
      title: 'Тип',
      description: 'Показывает, к какому типу относится подтип.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditInstrument-Field-VvediteNaimenovanie-1"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Введите наименование из трёх или более символов. Для типов и подтипов уникальность наименования проверяется отдельно.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditInstrument-Category"]`
    },
    content: {
      title: 'Категория',
      description:
        'Укажите категорию типа. Доступны «Инструмент», «Оснастка» и «Мерительный инструмент».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditInstrument-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditInstrument-Button-Sohranit-2"]`
    },
    content: {
      title: 'Сохранить',
      description:
        'Добавляет новый тип или подтип в справочник либо сохраняет изменения выбранной записи.'
    }
  }
];
