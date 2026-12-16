import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Сотрудники
 * @type Страница
 */
export const usersPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="UsersPage-Main"]' },
    content: {
      title: 'Сотрудники',
      description:
        'Просмотр и ведение списка сотрудников. Нажмите на строку, чтобы открыть карточку сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Filter-Rol-1"]' },
    content: {
      title: 'Роль',
      description:
        'Фильтрует по выбранной роли. В списке остаются сотрудники с этой ролью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Column-StaffTableHeadersTabel-1"]'
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Column-StaffTableHeadersJobtitle-2"]'
    },
    content: {
      title: 'Должность',
      description: 'Должность сотрудника.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Column-StaffTableHeadersFullname-3"]'
    },
    content: {
      title: 'ФИО',
      description: 'Фамилия, имя и отчество сотрудника.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Filter-PoiskPoTabelnomuNomeruIliFio-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по табельному номеру или ФИО сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description: 'Открывает форму создания сотрудника справа от списка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Button-Redaktirovat-2"]' },
    content: {
      title: 'Редактировать',
      description:
        'Выберите сотрудника в таблице и нажмите «Редактировать», чтобы изменить его данные.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранного сотрудника в архив после подтверждения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock"] [data-tour-id="UsersBlock-Button-ObnovitDannye-1"]'
    },
    content: {
      title: 'Обновить данные',
      description:
        'Повторно загружает карточку выбранного сотрудника после ошибки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-Avatar"]' },
    content: {
      title: 'Фото профиля',
      description:
        'Фото сотрудника. При создании или редактировании карточки можно загрузить изображение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-Name"]' },
    content: {
      title: 'ФИО',
      description: 'Фамилия, имя и отчество в карточке сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-Online"]' },
    content: {
      title: 'Был в сети',
      description: 'Дата последней активности сотрудника в системе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-ExistingCard"] [data-tour-id="UsersPage-UserBlock-HistoryButton"]'
    },
    content: {
      title: 'История изменений',
      description: 'Открывает журнал изменений карточки выбранного сотрудника.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-RemoteWork"]' },
    content: {
      title: 'Удалённое подключение',
      description: 'Показывает, разрешено ли сотруднику удалённое подключение.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-StableInfo-Role"]'
    },
    content: {
      title: 'Должность',
      description:
        'Должность сотрудника. В форме выбирается из доступного списка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-StableInfo-Tabel"]'
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-StableInfo-Login"]'
    },
    content: {
      title: 'Логин',
      description: 'Имя пользователя для входа в ERP.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-StableInfo-DateWork"]'
    },
    content: {
      title: 'Дата приёма на работу',
      description: 'Дата начала работы сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-StableInfo-Birthday"]'
    },
    content: {
      title: 'День рождения',
      description: 'Дата рождения сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-StableInfo-Password"]'
    },
    content: {
      title: 'Пароль',
      description:
        'Задайте пароль при создании сотрудника. При редактировании здесь можно задать новый пароль.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-StableInfo-Subdivision"]'
    },
    content: {
      title: 'Подразделение',
      description: 'Подразделение, к которому относится сотрудник.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Requisites-Phone"]'
    },
    content: {
      title: 'Телефон',
      description: 'Номер телефона сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Requisites-AddressProps"]'
    },
    content: {
      title: 'Адрес по прописке',
      description: 'Адрес регистрации сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Requisites-Address"]'
    },
    content: {
      title: 'Постоянный адрес проживания',
      description: 'Адрес, по которому проживает сотрудник.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Requisites-Email"]'
    },
    content: {
      title: 'Эл. почта',
      description: 'Адрес электронной почты сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Requisites-Telegram"]'
    },
    content: {
      title: 'Телеграм',
      description: 'Имя пользователя в Telegram.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Requisites-Additional"]'
    },
    content: {
      title: 'Дополнительные контакты',
      description: 'Дополнительные контактные сведения, добавленные в карточку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Requisites-AddButton"]'
    },
    content: {
      title: 'Добавить',
      description: 'Добавляет строку для дополнительных контактных сведений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-Note"]' },
    content: {
      title: 'Примечание',
      description: 'Примечание к карточке сотрудника.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-Characteristic"]'
    },
    content: {
      title: 'Характеристики',
      description: 'Сведения о сотруднике в поле «Характеристики».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock-MediaFiles"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock-MediaFiles"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description: 'Названия файлов, прикреплённых к карточке сотрудника.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock-MediaFiles"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Флажки для выбора файлов перед печатью или удалением из карточки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock-MediaFiles"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printSelectedFiles
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock-MediaFiles"] [data-tour-id="TableDocument-Button-Udalit-2"]'
    },
    content: {
      title: 'В архив',
      description: 'Открепляет выбранные файлы от карточки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock-MediaFiles"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузить файл',
      description:
        'Перетащите файл в область загрузки или выберите его на устройстве.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UsersPage-UserBlock-MediaFiles"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для выбора вложений в карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-WorkCalendar"]' },
    content: {
      title: 'Период выполненных работ',
      description:
        'Фильтрует по дате выполнения, указанной в отметке, за выбранный период.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-WorkTable-Date"]'
    },
    content: {
      title: 'Дата',
      description: 'Дата выполнения работы из отметки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-WorkTable-OrderNumber"]'
    },
    content: {
      title: '№ заказа',
      description:
        'Номер заказа на металлообработку, к которому относится отметка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-WorkTable-Entity"]'
    },
    content: {
      title: 'Изделие',
      description: 'Наименование изделия, сборочной единицы или детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-WorkTable-Operation"]'
    },
    content: {
      title: 'Операция',
      description: 'Наименование выполненной операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-WorkTable-NormHours"]'
    },
    content: {
      title: 'Норма ч.',
      description: 'Норма времени по выполненной операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-WorkTable-QuantityHours"]'
    },
    content: {
      title: 'Кол-во, ч.',
      description: 'Количество выполненных единиц по отметке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersPage-UserBlock-WorkTable-TotalHours"]'
    },
    content: {
      title: 'Итого, чч:мм',
      description: 'Итоговое значение по строке отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-CancelButton"]' },
    content: {
      title: 'Отменить',
      description:
        'Закрывает форму создания или возвращает карточку в режим просмотра.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-UserBlock-SaveButton"]' },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет данные нового сотрудника или изменения в выбранной карточке.'
    }
  }
];
