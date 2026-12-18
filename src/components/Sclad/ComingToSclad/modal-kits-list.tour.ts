import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalKitsList-Main"]';

/**
 * @title Скомплектованные наборы
 * @type Modal
 */
export const modalKitsListTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Скомплектованные наборы',
      description:
        'В карточке выбирают наборы и их количество для прихода сборки на склад.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalKitsList-Table"]`
    },
    content: {
      title: 'Таблица наборов',
      description:
        'В таблице показаны наборы по заказам, собранное количество и сотрудники.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="KitsListTable-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Выбор наборов',
      description:
        'Флажки отмечают наборы для прихода. Флажок в заголовке управляет общим выбором.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="KitsListTable-Column-Element-2"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="KitsListTable-Column-Zakaza-3"]`
    },
    content: {
      title: '№ заказа',
      description: 'Номер заказа, для которого собран набор.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="KitsListTable-Column-Sobrano-4"]`
    },
    content: {
      title: 'Собрано',
      description: 'Количество, скомплектованное в наборе.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="KitsListTable-Column-Sotrudnik-5"]`
    },
    content: {
      title: 'Сотрудник',
      description: 'Сотрудник, указанный при комплектации набора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="KitsListTable-Column-KolVoNaOtgruzku-6"]`
    },
    content: {
      title: 'Кол-во на отгрузку',
      description:
        'Количество из отмеченного набора для прихода. Максимум зависит от собранного количества и общего остатка, доступного к приходу.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalKitsList-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без применения выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalKitsList-Button-Sohranit-2"]`
    },
    content: {
      title: 'Сохранить',
      description: 'Переносит выбранные наборы и количество в форму прихода.'
    }
  }
];
