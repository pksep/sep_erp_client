import type { TourStep } from '@/stores/onboarding';

/**
 * @title Профиль
 * @type Страница
 */
export const profileTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ProfilePage-Main"]' },
    content: {
      title: 'Профиль',
      description:
        'Страница профиля сотрудника с личными данными, контактами, файлами и статистикой выполненных работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock"]' },
    content: {
      title: 'Карточка сотрудника',
      description:
        'Блок с данными сотрудника: фото, ФИО, контактами, реквизитами, примечанием, файлами и настройками профиля.'
    },
    options: {
      popper: {
        strategy: 'fixed',
        placement: 'right-start',
        modifiers: [
          {
            name: 'eventListeners',
            options: { scroll: false, resize: false }
          },
          {
            name: 'offset',
            options: { offset: [140, -330] }
          }
        ]
      }
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-Avatar"]' },
    content: {
      title: 'Фото профиля',
      description:
        'Аватар сотрудника. В режиме редактирования можно загрузить новое изображение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-Name"]' },
    content: {
      title: 'ФИО',
      description: 'ФИО исполнителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-Online"]' },
    content: {
      title: 'Последний вход',
      description: 'Показывает, когда сотрудник последний раз был в системе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-HistoryButton"]'
    },
    content: {
      title: 'История изменений',
      description: 'Открывает журнал изменений по карточке сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-RemoteWork"]' },
    content: {
      title: 'Удаленное подключение',
      description:
        'Отображает разрешение для удаленного подключения сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-StableInfo"]' },
    content: {
      title: 'Основная информация',
      description:
        'Блок с должностью, табельным номером, логином, датами, паролем и подразделением.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-StableInfo-Role"]'
    },
    content: {
      title: 'Должность',
      description: 'Должность сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-StableInfo-Tabel"]'
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-StableInfo-Login"]'
    },
    content: {
      title: 'Логин',
      description: 'Логин сотрудника для входа в систему.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-StableInfo-DateWork"]'
    },
    content: {
      title: 'Дата приема на работу',
      description: 'Дата начала работы сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-StableInfo-Birthday"]'
    },
    content: {
      title: 'День рождения',
      description: 'Дата рождения сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-StableInfo-Password"]'
    },
    content: {
      title: 'Новый пароль',
      description:
        'Поле для смены пароля сотрудника. Отображается в режиме редактирования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-StableInfo-Subdivision"]'
    },
    content: {
      title: 'Подразделение',
      description: 'Подразделение, к которому относится сотрудник.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-Requisites"]' },
    content: {
      title: 'Реквизиты и контакты',
      description:
        'Контактная информация сотрудника: телефон, адреса, почта и Telegram.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-Requisites-Phone"]'
    },
    content: {
      title: 'Телефон',
      description: 'Основной телефон сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-Requisites-AddressProps"]'
    },
    content: {
      title: 'Адресные реквизиты',
      description: 'Дополнительные адресные реквизиты сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-Requisites-Address"]'
    },
    content: {
      title: 'Адрес',
      description: 'Адрес сотрудника или контактный адрес.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-Requisites-Email"]'
    },
    content: {
      title: 'Почта',
      description: 'Электронная почта сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-Requisites-Telegram"]'
    },
    content: {
      title: 'Telegram',
      description: 'Telegram или другой ник для связи с сотрудником.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-Note"]' },
    content: {
      title: 'Примечание',
      description: 'Поле для служебных заметок о сотруднике.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-Characteristic"]'
    },
    content: {
      title: 'Характеристики',
      description:
        'Дополнительное описание навыков, особенностей или другой информации о сотруднике.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-MediaFiles"]' },
    content: {
      title: 'Медиа файлы',
      description: 'Прикрепленные к профилю файлы и документы сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkCalendar"]'
    },
    content: {
      title: 'Период работ',
      description:
        'Выберите период, за который нужно показать выполненные сотрудником работы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-WorkTable"]' },
    content: {
      title: 'Объем выполненных работ',
      description:
        'Таблица показывает выполненные операции сотрудника за выбранный период.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkTable-Date"]'
    },
    content: {
      title: 'Дата',
      description: 'Плановая дата выполнения ПЗ или фактическая дата отметки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkTable-OrderNumber"]'
    },
    content: {
      title: '№ заказа',
      description: 'Номер заказа, к которому относится выполненная операция.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkTable-Entity"]'
    },
    content: {
      title: 'Изделие',
      description: 'Наименование изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkTable-Operation"]'
    },
    content: {
      title: 'Операция',
      description: 'Операции, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkTable-NormHours"]'
    },
    content: {
      title: 'Норма ч.',
      description:
        'Стандартная формула времени. Время и операция берутся из отметки, Кол-во = "Кол-во выполненных сущностей".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkTable-QuantityHours"]'
    },
    content: {
      title: 'Кол-во, ч.',
      description: 'Кол-во выполненных сущностей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-WorkTable-TotalHours"]'
    },
    content: {
      title: 'Итого, чч:мм',
      description:
        'Общее время отметки. Стандартная формула времени для прикрепленной операции, Кол-во = кол-во сделанных по текущей операции отметок.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProfilePage-UserBlock-CancelButton"]'
    },
    content: {
      title: 'Отменить',
      description: 'Отменяет несохраненные изменения в профиле.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProfilePage-UserBlock-SaveButton"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения профиля сотрудника.'
    }
  }
];
