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
        'Перенесите карточку мышью или измените стадию в окне сделки. Вверху карточки показаны номер и аватар ответственного. Стоимость под заголовком колонки учитывает все сделки по текущим условиям, включая ещё не загруженные страницы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-ColumnColor"]' },
    content: {
      title: 'Цвет колонки',
      description:
        'Откройте меню и выберите цвет из палитры Проектов. Цвет общий для сотрудников; повторный выбор сбрасывает его. Названия и состав стадий фиксированы.'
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
      description:
        'Нажмите на контакт, чтобы открыть его обычную карточку ERP. Права просмотра и редактирования берутся из базы контактов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-Column-Stage"]' },
    content: {
      title: 'Стадия сделки',
      description:
        'Текущая стадия показана плашкой. При наличии права изменения откройте список и выберите другую стадию прямо в строке.'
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
    attachTo: { element: '[data-tour-id="CrmRecords-Export"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспорт доступен в виде списком. Выберите столбцы в боковой панели справа. Таблица освобождает место для панели. Файл содержит всю доступную выборку по текущему поиску, фильтрам и сортировке; состояние и скачивание доступны в общей истории экспорта ERP.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecordEditor-Product"]' },
    content: {
      title: 'Изделия сделки',
      description:
        'Атрибут показывает связанные изделия из базы ERP. Нажмите на значение для выбора изделия. В существующей сделке изменения сохраняются автоматически; очистка доступна при праве открепления.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CrmRecords-ColumnAdd"]' },
    content: {
      title: 'Добавить сделку в колонку',
      description:
        'Плюс открывает форму новой сделки со стадией выбранной колонки. Заполните обязательные атрибуты и сохраните сделку. До сохранения запись не создаётся.'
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
