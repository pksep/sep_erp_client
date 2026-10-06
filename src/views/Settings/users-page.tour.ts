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
      description: 'Основные элементы страницы «Сотрудники».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Filter-Rol-1"]' },
    content: {
      title: 'Роль:',
      description: 'Фильтрация данных по значению «Роль:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Button-Redaktirovat-2"]' },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersPage-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Column-StaffTableHeadersTabel-1"]'
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Column-StaffTableHeadersJobtitle-2"]'
    },
    content: {
      title: 'Должность',
      description: 'Должность для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Column-StaffTableHeadersFullname-3"]'
    },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество контакта.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="UserTableListNew-Filter-PoiskPoTabelnomuNomeruIliFio-1"]'
    },
    content: {
      title: 'Поиск по табельному номеру или ФИО',
      description:
        'Фильтрация данных по значению «Поиск по табельному номеру или ФИО».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersBlock-Button-ObnovitDannye-1"]' },
    content: {
      title: 'Обновить данные',
      description: 'Выполняет действие «Обновить данные».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersBlock-Field-VvediteFio-1"]' },
    content: {
      title: 'Введите ФИО',
      description: 'Поле «Введите ФИО».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersBlock-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersBlock-Field-VveditePrimechanie-2"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UsersBlock-Field-VvediteHarakteristiki-3"]'
    },
    content: {
      title: 'Введите характеристики',
      description: 'Поле «Введите характеристики».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersBlock-Button-Otmenit-3"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersBlock-Button-Sohranit-4"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AvatarBlock-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersWorkTable-Column-Data-1"]' },
    content: {
      title: 'Дата',
      description: 'Дата и время загрузки файла в систему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersWorkTable-Column-Zakaza-2"]' },
    content: {
      title: '№ заказа',
      description: '№ заказа для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersWorkTable-Column-Izdelie-3"]' },
    content: {
      title: 'Изделие',
      description: 'Изделие для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersWorkTable-Column-Operaciya-4"]' },
    content: {
      title: 'Операция',
      description: 'Операция для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersWorkTable-Column-NormaCh-5"]' },
    content: {
      title: 'Норма ч.',
      description: 'Норма ч. для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersWorkTable-Column-KolVoCh-6"]' },
    content: {
      title: 'Кол-во, ч.',
      description: 'Кол-во, ч. для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UsersWorkTable-Column-ItogoCh-7"]' },
    content: {
      title: 'Итого, ч.',
      description: 'Итого, ч. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StableContactInfo-Field-VvediteTn-1"]'
    },
    content: {
      title: 'Введите ТН',
      description: 'Поле «Введите ТН».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StableContactInfo-Field-VvediteLogin-2"]'
    },
    content: {
      title: 'Введите логин',
      description: 'Поле «Введите логин».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="StableContactInfo-Field-VvediteParol-3"]'
    },
    content: {
      title: 'Введите пароль',
      description: 'Поле «Введите пароль».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UserContactInfo-Button-Dobavit-1"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="RequisitsContactInfo-Field-VvediteNomer-1"]'
    },
    content: {
      title: 'Введите номер',
      description: 'Поле «Введите номер».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="RequisitsContactInfo-Field-VvediteAdres-2"]'
    },
    content: {
      title: 'Введите адрес',
      description: 'Поле «Введите адрес».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="RequisitsContactInfo-Field-VvediteAdres-3"]'
    },
    content: {
      title: 'Введите адрес',
      description: 'Поле «Введите адрес».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="RequisitsContactInfo-Field-VveditePochtu-4"]'
    },
    content: {
      title: 'Введите почту',
      description: 'Поле «Введите почту».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="RequisitsContactInfo-Field-VvediteNik-5"]'
    },
    content: {
      title: 'Введите ник',
      description: 'Поле «Введите ник».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="RequisitsContactInfo-Field-Pole6-6"]'
    },
    content: {
      title: 'Поле 6',
      description: 'Поле «Поле 6».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Faily-2"]' },
    content: {
      title: 'Файлы',
      description: 'Файлы, прикреплённые к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Stolbec3-3"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  }
];
