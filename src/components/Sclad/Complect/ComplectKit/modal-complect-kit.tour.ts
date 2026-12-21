import type { TourStep } from '@/stores/onboarding';

/**
 * @title Передача на сборку
 * @type Modal
 */
export const modalComplectKitTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Main"]' },
    content: {
      title: 'Передача на сборку',
      description:
        'В карточке выбирают наборы для передачи на сборку и указывают получателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-EntityName"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-EntityDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Required"]' },
    content: {
      title: 'Необходимо',
      description: 'Количество скомплектованных наборов по выбранной сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Transferred"]' },
    content: {
      title: 'Передано',
      description:
        'Количество наборов, переданных на сборку по выбранной сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplectKit-Remaining"]' },
    content: {
      title: 'Осталось',
      description:
        'Количество наборов, которое осталось передать на сборку: «Необходимо» минус «Передано».'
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
      title: 'Количество в наборе',
      description: 'Количество в наборе для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-Column-PeredanoNaSborku-3"]'
    },
    content: {
      title: 'Передано на сборку',
      description: 'Переданное на сборку количество.'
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
      description: 'Выбрать сотрудника для передачи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplectKit-Button-Deistvie2-2"]'
    },
    content: {
      title: 'Сбросить получателя',
      description: 'Снимает выбор получателя для этого набора.'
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
