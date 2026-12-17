import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalListBuyer-Main"]';

/**
 * @title Список покупателей
 * @type Modal
 */
export const modalListBuyerTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Список покупателей',
      description: 'В окне выбирают компанию из базы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListBuyer-Filter-PoTipu-1"]`
    },
    content: {
      title: 'По типу',
      description: 'Фильтрует по типам компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListBuyer-Filter-PoOsobennostyam-2"] [data-tour-id="BaseCompany-Filter-Features-Date"]`
    },
    content: {
      title: 'Сортировать по дате создания',
      description: 'Сортирует список покупателей по дате создания карточек.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListBuyer-Filter-PoOsobennostyam-2"] [data-tour-id="BaseCompany-Filter-Features-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description:
        'Фильтрует по флажку «Выделить в поиске». При пустой строке поиска в списке остаются только отмеченные покупатели.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Выбор компании',
      description:
        'Строка или её флажок отмечают одну позицию. Выбор другой строки заменяет предыдущий.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Column-Naimenovanie-2"]`
    },
    content: {
      title: 'Наименование',
      description: 'Название компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Column-TipKompanii-3"]`
    },
    content: {
      title: 'Тип компании',
      description: 'Показывает, какие типы указаны в окне компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="BuyersTable-Filter-PoiskPoNaimenovaniyu-1"]`
    },
    content: {
      title: 'Поиск по наименованию',
      description: 'Поиск по наименованию и ИНН покупателя.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListBuyer-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListBuyer-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить',
      description:
        'Подтверждает выбранную компанию и возвращает её в исходную форму.'
    }
  }
];
