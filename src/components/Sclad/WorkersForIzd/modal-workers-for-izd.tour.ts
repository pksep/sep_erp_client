import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование заказа
 * @type Modal
 */
export const modalWorkersForIzdTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Main"]' },
    content: {
      title: 'Редактирование заказа',
      description:
        'В карточке собраны заказы склада по выбранной позиции. Здесь можно уточнить срок и количество в заданиях или перенести выбранные строки в архив.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Designation"]' },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение выбранной позиции. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование выбранной позиции. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Ordered"]' },
    content: {
      title: 'Всего заказано',
      description:
        'Сколько ещё осталось отгрузить на склад по действующим заказам для выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Shipped"]' },
    content: {
      title: 'Всего отгружено',
      description:
        'Количество, уже отгруженное на склад по действующим заказам для выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-OrdersTable"]' },
    content: {
      title: 'Заказы склада',
      description:
        'В каждой строке указан складской заказ по выбранной позиции, срок готовности и количество в задании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-OrdersTable"] [data-tour-id="WorkersForIzdTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Выбор заказов',
      description:
        'Флажки отмечают строки для переноса в архив. Флажок в заголовке отмечает все строки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-OrdersTable"] [data-tour-id="WorkersForIzdTable-Column-Element-2"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-OrdersTable"] [data-tour-id="WorkersForIzdTable-Column-Zakaza-3"]'
    },
    content: {
      title: '№ заказа',
      description: 'Номер заказа склада, в который входит выбранная позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-OrdersTable"] [data-tour-id="WorkersForIzdTable-Column-DataZakaza-4"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата оформления заказа склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-OrdersTable"] [data-tour-id="WorkersForIzdTable-Column-DataPlanovoiGotovnostiSklada-5"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Дата и время, к которым позиция должна быть готова для передачи на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-OrdersTable"] [data-tour-id="WorkersForIzdTable-Column-Zakazano-6"]'
    },
    content: {
      title: 'Заказано',
      description: 'Количество, которое ещё осталось выполнить по строке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-OrdersTable"] [data-tour-id="WorkersForIzdTable-Column-KolVoVZadanii-7"]'
    },
    content: {
      title: 'Кол-во в задании',
      description:
        'Количество позиции в задании. Новое значение применяется после сохранения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-Main"] [data-tour-id="TemplateRightModal-Cancel"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalWorkersForIzd-Main"] [data-tour-id="TemplateRightModal-Save"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет изменения количества и дат готовности в заказах склада.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalWorkersForIzd-Button-Arhiv-1"]' },
    content: {
      title: 'Архив',
      description: 'Предлагает подтвердить перенос выбранных строк в архив.'
    }
  }
];
