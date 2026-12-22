import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalListContact-Main"]';

/**
 * @title Список контактов
 * @type Modal
 */
export const modalListContactTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Контакты',
      description:
        'В карточке выбирают контакты из базы для добавления к записи.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Filter-PoTipu-1"] [data-tour-id="FilterType-Control"]`
    },
    content: {
      title: 'По типу',
      description: 'Фильтрует по типам компаний, связанных с контактами.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Filter-PoOsobennostyam-2"] [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description: 'Фильтрует по отмеченным контактам при пустой строке поиска.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Filter-PoOsobennostyam-2"] [data-tour-id="Filter-Date"]`
    },
    content: {
      title: 'Сортировать по дате создания',
      description: 'Сортирует контакты по дате создания карточек.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Filter-PoOsobennostyam-2"] [data-tour-id="Filter-Own"]`
    },
    content: {
      title: 'Показать мои',
      description:
        'Фильтр по контактам текущего пользователя в этой карточке недоступен.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Available"]`
    },
    content: {
      title: 'Список контактов',
      description: 'В таблице показаны контакты, доступные для выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Выбор контактов',
      description: 'Флажок в заголовке отмечает все строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Column-Naimenovanie-2"]`
    },
    content: {
      title: 'Наименование',
      description: 'Фамилия, имя и отчество контакта.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Column-TipKompanii-3"]`
    },
    content: {
      title: 'Тип компании',
      description: 'Типы компаний, с которыми связан контакт.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Filter-PoiskPoNaimenovaniyu-3"]`
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по ФИО и должности контакта.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectContactTable-Button-Dobavit-1"]`
    },
    content: {
      title: 'Добавить в выбранное',
      description:
        'Переносит отмеченные контакты в список выбранных под таблицей.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListContact-Selected"]`
    },
    content: {
      title: 'Выбранные контакты',
      description:
        'Здесь можно проверить ФИО контактов перед подтверждением выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListContact-Column-Naimenovanie-1"]`
    },
    content: {
      title: 'Наименование',
      description: 'ФИО контакта, подготовленного к добавлению.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListContact-Remove"]`
    },
    content: {
      title: 'Убрать из выбранного',
      description: 'Убирает контакт из списка выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListContact-Button-Otmenit-2"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListContact-Button-Dobavit-3"]`
    },
    content: {
      title: 'Добавить',
      description: 'Подтверждает выбор и возвращает контакты в исходную форму.'
    }
  }
];
