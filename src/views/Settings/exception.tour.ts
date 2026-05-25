import { TourStep } from '@/stores/onboarding';

/**
 * @title Исключения
 * @type Страница
 */
export const exceptionTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BasePage-Title"]' },
    content: {
      title: 'Исключения',
      description:
        'Страница настройки исключений для обозначений и артикулов сущностей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-DetalBody"]' },
    content: {
      title: 'Детали',
      description:
        'Список исключений, которые применяются при проверке обозначений деталей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-CbedBody"]' },
    content: {
      title: 'Сборки',
      description:
        'Список исключений, которые применяются при проверке обозначений сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-ProductBody"]' },
    content: {
      title: 'Изделия',
      description:
        'Список исключений, которые применяются при проверке обозначений и артикулов изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Detal-NumberColumn"]' },
    content: {
      title: '№',
      description: 'Порядковый номер исключения в текущем списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Detal-FieldColumn"]' },
    content: {
      title: 'Поле',
      description:
        'Поле сущности, для которого задано исключение. Для деталей используется обозначение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Detal-ExceptionColumn"]' },
    content: {
      title: 'Исключение',
      description:
        'Значение, которое будет пропущено логикой проверки уникальности или формата.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Detal-CreateButton"]' },
    content: {
      title: 'Создать',
      description: 'Открывает форму добавления нового исключения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Detal-EditButton"]' },
    content: {
      title: 'Редактировать',
      description: 'Открывает форму изменения выбранного исключения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Detal-DeleteButton"]' },
    content: {
      title: 'Удалить',
      description:
        'Удаляет выбранное исключение после подтверждения действия пользователем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Cbed-NumberColumn"]' },
    content: {
      title: '№',
      description: 'Порядковый номер исключения для сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Cbed-FieldColumn"]' },
    content: {
      title: 'Поле',
      description:
        'Поле сборки, для которого задано исключение. Для сборок используется обозначение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Cbed-ExceptionColumn"]' },
    content: {
      title: 'Исключение',
      description: 'Значение обозначения сборки, добавленное в исключения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Cbed-CreateButton"]' },
    content: {
      title: 'Создать',
      description: 'Добавляет новое исключение для сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Cbed-EditButton"]' },
    content: {
      title: 'Редактировать',
      description: 'Изменяет выбранное исключение для сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Cbed-DeleteButton"]' },
    content: {
      title: 'Удалить',
      description: 'Удаляет выбранное исключение для сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Product-NumberColumn"]' },
    content: {
      title: '№',
      description: 'Порядковый номер исключения для изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Product-FieldColumn"]' },
    content: {
      title: 'Поле',
      description:
        'Поле изделия, для которого задано исключение: обозначение или артикул.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Product-ExceptionColumn"]' },
    content: {
      title: 'Исключение',
      description:
        'Значение обозначения или артикула изделия, добавленное в исключения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Product-CreateButton"]' },
    content: {
      title: 'Создать',
      description: 'Добавляет новое исключение для изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Product-EditButton"]' },
    content: {
      title: 'Редактировать',
      description: 'Изменяет выбранное исключение для изделий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Exception-Product-DeleteButton"]' },
    content: {
      title: 'Удалить',
      description: 'Удаляет выбранное исключение для изделий.'
    }
  }
];
