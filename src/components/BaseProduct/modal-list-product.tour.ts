import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalListProduct-Main"]';
const filtersSelector = `${modalSelector} [data-tour-id="ModalListProduct-Filter-Filtr1-1"]`;

/**
 * @title Список изделий
 * @type Modal
 */
export const modalListProductTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Выбрать изделие',
      description:
        'В окне выбирается одно изделие из базы. «Добавить» подтверждает выбор.'
    }
  },
  {
    attachTo: {
      element: `${filtersSelector} [data-tour-id="Filter-Attention"]`
    },
    content: {
      title: 'Фильтровать по отметке',
      description:
        'Фильтрует по флажку «Выделить в поиске». В списке остаются только отмеченные изделия.'
    }
  },
  {
    attachTo: { element: `${filtersSelector} [data-tour-id="Filter-Date"]` },
    content: {
      title: 'Сортировать по дате создания',
      description: 'При включении сначала показывает недавно созданные изделия.'
    }
  },
  {
    attachTo: { element: `${filtersSelector} [data-tour-id="Filter-Own"]` },
    content: {
      title: 'Показать мои',
      description:
        'Фильтрует по изделиям, за которые отвечает текущий пользователь. В этом окне фильтр недоступен.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-TableTitle"]`
    },
    content: {
      title: 'Таблица изделий',
      description: 'Здесь показаны изделия, найденные по поиску и фильтрам.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Выбор изделия',
      description: 'Строка или её флажок отмечают одно изделие.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-Column-Oboznachenie-2"]`
    },
    content: {
      title: 'Обозначение изделия',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-Column-Artikul-3"]`
    },
    content: {
      title: 'Артикул изделия',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-Column-Naimenovanie-4"]`
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-Filter-PoiskPoOboznacheniyuArtikuluINaimenovaniyu-2"]`
    },
    content: {
      title: 'Поиск изделий',
      description: 'Поиск по обозначению, артикулу и наименованию изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без подтверждения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalListProduct-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить',
      description: 'Подтверждает выбор изделия и закрывает окно.'
    }
  }
];
