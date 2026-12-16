import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalAddEditEquipment-Main"]';

/**
 * @title Добавление/редактирование оборудования
 * @type Modal
 */
export const modalAddEditEquipmentTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Типы и подтипы оборудования',
      description:
        'В этом окне можно создать или отредактировать тип или подтип в справочнике оборудования.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditEquipment-ParentType"]`
    },
    content: {
      title: 'Тип',
      description: 'Показывает, к какому типу относится подтип.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditEquipment-Field-VvediteNaimenovanie-1"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование должно содержать не менее трёх символов. Для типов и подтипов уникальность проверяется отдельно.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditEquipment-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddEditEquipment-Button-Sohranit-2"]`
    },
    content: {
      title: 'Сохранить',
      description:
        'Добавляет новый тип или подтип в справочник либо сохраняет изменения выбранной записи.'
    }
  }
];
