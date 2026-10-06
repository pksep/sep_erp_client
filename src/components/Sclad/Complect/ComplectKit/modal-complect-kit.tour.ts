import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплектование набора
 * @type Modal
 */
export const modalComplectKitTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Main"]' },
    content: {
      title: 'Комплектование набора',
      description: 'Основные элементы модального окна «Комплектование набора».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Column-Nabora-1"]' },
    content: {
      title: '№ набора',
      description: '№ набора для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-Column-KolVoVNabore-2"]'
    },
    content: {
      title: 'Кол-во в наборе',
      description: 'Кол-во в наборе для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-Column-PeredanoNaSborku-3"]'
    },
    content: {
      title: 'Передано на сборку',
      description: 'переданное на сборку кол-во'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-Column-Poluchatel-4"]'
    },
    content: {
      title: 'Получатель',
      description: 'Получатель для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Column-Vydelit-5"]' },
    content: {
      title: 'Выделить',
      description: 'Выделить для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Button-Vybrat-1"]' },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-Button-Deistvie2-2"]'
    },
    content: {
      title: 'Действие 2',
      description: 'Выполняет действие «Действие 2».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Button-Otmenit-3"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-Button-Provesti-4"]'
    },
    content: {
      title: 'Провести',
      description: 'Выполняет действие «Провести».'
    }
  }
];
