import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalListCompany-Main"]';

/**
 * @title Список компаний
 * @type Modal
 */
export const modalListCompanyTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Компании',
      description: 'В карточке выбирают компании из базы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Filter-PoTipu-1"] [data-tour-id="FilterType-Control"]`
    },
    content: {
      title: 'По типу',
      description: 'Фильтрует по типам компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Filter-PoOsobennostyam-2"] [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description: 'Фильтрует по отмеченным компаниям при пустой строке поиска.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Filter-PoOsobennostyam-2"] [data-tour-id="Filter-Date"]`
    },
    content: {
      title: 'Сортировать по дате создания',
      description: 'Сортирует список компаний по дате создания карточек.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Filter-PoOsobennostyam-2"] [data-tour-id="Filter-Own"]`
    },
    content: {
      title: 'Показать мои',
      description:
        'Фильтр по компаниям текущего пользователя в этой карточке недоступен.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Available"]`
    },
    content: {
      title: 'Список компаний',
      description: 'В таблице показаны компании, доступные для выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Выбор компаний',
      description: 'Флажок в заголовке отмечает все строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Column-Naimenovanie-2"]`
    },
    content: {
      title: 'Наименование',
      description: 'Название компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Column-TipKompanii-3"]`
    },
    content: {
      title: 'Тип компании',
      description: 'Типы, указанные в карточке компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Filter-PoiskPoNaimenovaniyu-3"]`
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по наименованию и ИНН компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="SelectCompanyTable-Button-Dobavit-1"]`
    },
    content: {
      title: 'Добавить в выбранное',
      description:
        'Переносит отмеченные компании в список выбранных под таблицей.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListCompany-Selected"]`
    },
    content: {
      title: 'Выбранные компании',
      description:
        'Здесь можно проверить названия компаний перед подтверждением выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListCompany-Column-Naimenovanie-1"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование компании, подготовленной к добавлению.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListCompany-Remove"]`
    },
    content: {
      title: 'Убрать из выбранного',
      description: 'Убирает компанию из списка выбранных.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListCompany-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListCompany-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить',
      description: 'Подтверждает выбор и возвращает компании в исходную форму.'
    }
  }
];
