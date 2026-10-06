import type { TourStep } from '@/stores/onboarding';

/**
 * @title Раздел CRM
 * @type Страница
 */
export const crmHostTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CrmWorkspace-Navigation"]' },
    content: {
      title: 'Разделы CRM',
      description: 'Переключение между Dashboard, сделками и обращениями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmDashboard-Date"]' },
    content: {
      title: 'Период',
      description:
        'Обе даты входят в период. Доход считается по дате завершения успешной сделки; созданные сделки — по дате создания.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmDashboard-Widgets"]' },
    content: {
      title: 'Графики',
      description:
        'Добавьте нужные показатели из списка. Виджеты можно перемещать, изменять в размере, удалять и добавлять снова. Раскладка сохраняется лично для вас в этом браузере.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Owner"]' },
    content: {
      title: 'Ответственный',
      description:
        'Показывает записи выбранного сотрудника. Фильтр работает вместе с поиском и остальными условиями.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Stage"]' },
    content: {
      title: 'Стадия',
      description: 'Оставляет сделки выбранной стадии. Крестик очищает фильтр.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Search"]' },
    content: {
      title: 'Поиск',
      description:
        'В сделках ищет по названию или имени контакта; в обращениях — по ФИО или организации. Результат обновляется после ввода.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmAmountFilter-Open"]' },
    content: {
      title: 'Диапазон суммы',
      description:
        'Введите сумму от и до. Границы включаются; можно заполнить только одну. Сброс очищает диапазон.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Table"]' },
    content: {
      title: 'Таблица',
      description:
        'Возвращает сделки к табличному виду с тем же поиском и фильтрами.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Kanban"]' },
    content: {
      title: 'Канбан',
      description: 'Показывает сделки в девяти фиксированных колонках стадий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Board"]' },
    content: {
      title: 'Стадии на доске',
      description:
        'Перенесите карточку мышью или выберите стадию в её списке. Сумма над колонкой учитывает все сделки по текущим условиям, включая ещё не загруженные страницы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Deal"]' },
    content: {
      title: 'Сделка',
      description: 'Название сделки. Нажмите на него, чтобы открыть карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Contact"]' },
    content: {
      title: 'Контакт',
      description: 'Связанный контакт из существующего справочника ERP.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Stage"]' },
    content: {
      title: 'Стадия сделки',
      description:
        'Текущая стадия; при наличии права изменения её можно выбрать прямо в строке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Amount"]' },
    content: {
      title: 'Сумма',
      description:
        'Сумма сделки. Кнопка в заголовке открывает фильтр диапазона.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Owner"]' },
    content: {
      title: 'Ответственный в строке',
      description: 'Сотрудник ERP, назначенный ответственным за эту запись.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Name"]' },
    content: {
      title: 'ФИО',
      description:
        'Фамилия, имя и отчество обращения объединены в одной колонке. Нажмите для открытия карточки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Organization"]' },
    content: {
      title: 'Организация',
      description: 'Организация, указанная в обращении.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Phone"]' },
    content: {
      title: 'Телефон',
      description: 'Телефон для связи, указанный в обращении.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Website"]' },
    content: {
      title: 'Веб-сайт',
      description: 'Адрес сайта из карточки обращения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Email"]' },
    content: {
      title: 'Email',
      description: 'Основной адрес электронной почты обращения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Add"]' },
    content: {
      title: 'Добавить запись',
      description:
        'Открывает форму новой сделки или обращения. Запись появляется в CRM после сохранения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-More"]' },
    content: {
      title: 'Показать ещё',
      description:
        'Загружает следующую страницу подходящих записей. Суммы канбана уже учитывают их.'
    }
  }
];
