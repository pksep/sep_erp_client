import type { TourStep } from '@/stores/onboarding';

/**
 * @title Раскомплектование набора
 * @type Modal
 */
export const modalUncomplectKitTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalUncomplectKit-Main"]' },
    content: {
      title: 'Раскомплектование набора',
      description:
        'В карточке выбирают наборы и указывают количество для раскомплектовки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUncomplectKit-EntityName"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalUncomplectKit-EntityDesignation"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalUncomplectKit-Column-Nabora-1"]'
    },
    content: {
      title: '№ набора',
      description: '№ набора для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalUncomplectKit-Column-KolVoVNabore-2"]'
    },
    content: {
      title: 'Количество в наборе',
      description: 'Количество в наборе для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalUncomplectKit-Column-PeredanoNaSborku-3"]'
    },
    content: {
      title: 'Передано на сборку',
      description: 'Переданное на сборку количество.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalUncomplectKit-Column-KRaskomplektovke-4"]'
    },
    content: {
      title: 'К раскомплектовке',
      description:
        'Количество единиц, которое будет убрано из набора. Доступна частичная и полная раскомплектовка.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalUncomplectKit-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalUncomplectKit-Button-Raskomplektovat-2"]'
    },
    content: {
      title: 'Раскомплектовать',
      description:
        'Уменьшает количество в каждом наборе на число из столбца «К раскомплектовке». Освобождённые комплектующие снова доступны для комплектации. Если в наборе осталось 0 единиц, он переносится в архив.'
    }
  }
];
