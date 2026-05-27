import { TourStep } from '@/stores/onboarding';

/**
 * @title Форма исключения
 * @type Modal
 */
export const modalExceptionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalException-Main"]' },
    content: {
      title: 'Форма исключения',
      description: 'Модальное окно для создания или редактирования исключения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalException-Field"]' },
    content: {
      title: 'Поле',
      description:
        'Здесь выбирается поле сущности, для которого применяется исключение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalException-FieldDropdown"]' },
    content: {
      title: 'Выбор поля',
      description:
        'Для изделий можно выбрать обозначение или артикул. Для деталей и сборок доступно только обозначение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalException-ValueField"]' },
    content: {
      title: 'Исключение',
      description:
        'В этом блоке вводится значение, которое нужно добавить в список исключений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalException-ValueInput"]' },
    content: {
      title: 'Значение исключения',
      description:
        'Введите обозначение или артикул. Перед сохранением лишние пробелы по краям будут удалены.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalException-CancelButton"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает форму без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalException-SaveButton"]' },
    content: {
      title: 'Сохранить',
      description:
        'Проверяет заполнение формы и сохраняет новое или отредактированное исключение.'
    }
  }
];
