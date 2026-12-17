import type { TourStep } from '@/stores/onboarding';
import { DOCUMENTATION_URL } from '@/utils/constants/env';

/**
 * @title Тип материала
 * @type Modal
 */
export const modalTypeTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalType-Main"]' },
    content: {
      title: 'Тип материала',
      description:
        'В окне настраивается тип материала, формула расчета массы и характеристики заготовки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-NameField"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование типа материала.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="ModalType-Formula"]' },
    content: {
      title: 'Формула расчета массы заготовки',
      description: `Выпадающий список с <a class="link" href="${DOCUMENTATION_URL}/erp_docs/guide/formulas/0002-workpiece-formulas.html" target="_blank">формулами</a>, предопределенными в системе. От выбранной формулы зависит, какие характеристики обязательны для заполнения и как производится расчет массы заготовки.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-Characteristics"]' },
    content: {
      title: 'Характеристики типа',
      description:
        'В списке можно указать, какие характеристики являются обязательными для материала, а какие определяются при выборе заготовки для детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-Table-Checkbox"]' },
    content: {
      title: 'Выбрать',
      description:
        'При выборе активирует характеристику для указания ее значений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-Table-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование характеристики.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-Table-MeasurementUnit"]' },
    content: {
      title: 'Единица измерения',
      description: 'Единица измерения характеристики'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-Table-Value"]' },
    content: {
      title: 'Значение',
      description:
        '"Постоянное" - характеристика указывается при редактировании материала, "Переменное - характеристика определяется при выборе заготовки для детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-ButtonCancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрыть модальное окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalType-ButtonSave"]' },
    content: {
      title: 'Сохранить',
      description:
        'Сохранить изменения и обновить характеристики типа во всех прикрепленных материалах.'
    }
  }
];
