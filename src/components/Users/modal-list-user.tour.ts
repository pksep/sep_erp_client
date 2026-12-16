import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalListUser-Main"]';

/**
 * @title Список пользователей
 * @type Modal
 */
export const modalListUserTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Сотрудники',
      description:
        'В таблице показаны сотрудники с табельными номерами, должностями и ФИО. Найдите нужного сотрудника, выберите его и подтвердите выбор внизу окна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="UserTableList-Filter-PoiskPoInicialamITabelyu-1"]`
    },
    content: {
      title: 'Поиск по инициалам и табелю',
      description: 'Поиск по ФИО и табельному номеру сотрудника.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="UserTableList-SelectUser"]`
    },
    content: {
      title: 'Выбор сотрудника',
      description: 'Нажмите на строку или её флажок, чтобы выбрать сотрудника.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="UserTableList-SelectAll"]`
    },
    content: {
      title: 'Выбрать всех',
      description:
        'Отмечает все строки в таблице при выборе нескольких сотрудников.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="UserTableList-Column-TabelnyiNomer-2"]`
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер сотрудника.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="UserTableList-Column-Dolzhnost-3"]`
    },
    content: {
      title: 'Должность',
      description: 'Должность сотрудника.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="UserTableList-Column-Fio-4"]`
    },
    content: {
      title: 'ФИО',
      description: 'Фамилия, имя и отчество сотрудника.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="UserTableList-Button-Dobavit-1"]`
    },
    content: {
      title: 'Добавить в выбранное',
      description: 'Переносит отмеченных сотрудников в список выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListUser-Selected"]`
    },
    content: {
      title: 'Выбранные сотрудники',
      description: 'Проверьте сотрудников перед подтверждением выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListUser-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListUser-Column-TabelnyiNomer-2"]`
    },
    content: {
      title: 'Табельный номер выбранного сотрудника',
      description: 'Табельный номер сотрудника, включённого в список выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListUser-SelectedLogin"]`
    },
    content: {
      title: 'Логин выбранного сотрудника',
      description: 'В этой колонке указан логин сотрудника.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListUser-Remove"]`
    },
    content: {
      title: 'Убрать из выбранного',
      description: 'Убирает сотрудника из списка выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListUser-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListUser-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить',
      description:
        'Подтверждает выбор и возвращает сотрудников в исходную форму.'
    }
  }
];
