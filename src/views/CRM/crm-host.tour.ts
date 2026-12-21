import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Раздел CRM
 * @type Страница
 */
export const crmHostTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="MenuLeft-Navigation"]' },
    content: {
      title: 'Разделы CRM',
      description:
        'Раздел CRM в левом меню содержит Панель, Сделки и Обращения.'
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
        'Добавляет показатели из списка. Виджеты можно перемещать, менять их размер, удалять и добавлять снова. Раскладка сохраняется для текущего пользователя в этом браузере.'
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
        'Фильтрует по включительному диапазону сумм. Можно задать только одну границу. Сброс очищает диапазон.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-View"]' },
    content: {
      title: 'Список и канбан',
      description:
        'Переключает сделки между таблицей и девятью фиксированными колонками стадий. Поиск и фильтры сохраняются.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Board"]' },
    content: {
      title: 'Стадии на доске',
      description:
        'Стадия сделки меняется при переносе карточки или в окне сделки. Вверху карточки показаны номер и аватар ответственного. Стоимость под заголовком колонки учитывает все сделки, подходящие под текущие условия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-ColumnColor"]' },
    content: {
      title: 'Цвет колонки',
      description:
        'Меню открывает палитру Проектов. Цвет общий для сотрудников, повторный выбор сбрасывает его. Названия и состав стадий фиксированы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Deal"]' },
    content: {
      title: 'Сделка',
      description: 'Название сделки. По нажатию открывается окно сделки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Contact"]' },
    content: {
      title: 'Контакт',
      description:
        'По нажатию на контакт открывается его карточка ERP. Права просмотра и редактирования задаются в базе контактов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Stage"]' },
    content: {
      title: 'Стадия сделки',
      description:
        'Текущая стадия показана плашкой. При наличии права изменения плашка открывает список стадий прямо в строке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Amount"]' },
    content: {
      title: 'Сумма',
      description:
        'Значок сортировки переключает убывание, возрастание и исходный порядок. Диапазон суммы задаётся в верхних фильтрах.'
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
        'Фамилия, имя и отчество обращения. По нажатию открывается окно обращения.'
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
    attachTo: { element: '[data-tour-id="CrmRecords-Export"]' },
    content: {
      title: 'Экспорт в Excel',
      description: `${tourActionDescriptions.exportWithColumns} В файл попадут все записи по текущим поиску, фильтрам и сортировке. Состояние выгрузки можно проверить в истории экспорта ERP.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecordEditor-Product"]' },
    content: {
      title: 'Изделия сделки',
      description:
        'Атрибут показывает связанные изделия из базы ERP. Нажатие на значение открывает выбор изделия. В существующей сделке изменения сохраняются автоматически, очистка доступна при праве открепления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-ColumnAdd"]' },
    content: {
      title: 'Добавить сделку в колонку',
      description:
        'Плюс открывает форму новой сделки со стадией выбранной колонки. Сделка создаётся после заполнения обязательных атрибутов и сохранения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Add"]' },
    content: {
      title: 'Добавить запись',
      description:
        'Открывает форму новой записи. Сделка или обращение появляется после нажатия «Создать» в нижней панели; последующие изменения сохраняются автоматически. Комментарии и история доступны в переключателе под описанием.'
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
