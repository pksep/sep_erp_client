import type { TourStep } from '@/stores/onboarding';

/**
 * @title Производственное задание
 * @type Modal
 */
export const modalOneProductionTaskNewTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalOneProductionTaskNew-DueDate"]' },
    content: {
      title: 'Дата выполнения',
      description:
        'Выбранное время с 13:00 до 13:30 МСК переносится на 13:30: в этот интервал действует обеденный перерыв.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOneProductionTaskNew-Main"]' },
    content: {
      title: 'Производственное задание',
      description:
        'Основные элементы модального окна «Производственное задание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Field-Pole1-1"]'
    },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOneProductionTaskNew-Button-DobavitPozicii-4"]'
    },
    content: {
      title: 'Добавить позиции',
      description: 'Выполняет действие «Добавить позиции».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Element-3"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'превью детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Oboznachenie-5"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Naimenovanie-6"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ZakazaPokupatelya-7"]'
    },
    content: {
      title: '№ заказа покупателя',
      description:
        'Номер заказа покупателя. Формат: «№ ГГ-НННН /Р от ДД.ММ.ГГГГ», где ГГ — год, НННН — порядковый номер, Р — ревизия. Например: «№ 26-4397 /0 от 22.01.2026».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-DataPlanovoiOtgruzki-8"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Zakazano-9"]'
    },
    content: {
      title: 'Заказано',
      description: 'заказано на складе'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ZaplanirovanoPoPz-10"]'
    },
    content: {
      title: 'Запланировано по ПЗ',
      description: 'сумма всех заказов данной сущности в ПЗ'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-DostupnoKPlanirovaniyuPoPz-11"]'
    },
    content: {
      title: 'Доступно к планированию по ПЗ',
      description: 'Доступно к планированию по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Deficit-12"]'
    },
    content: {
      title: 'Дефицит',
      description: 'общий дефицит сущности'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-VremyaIzgotovleniya1ShtChMin-13"]'
    },
    content: {
      title: 'Время изготовления 1 шт ч/мин',
      description: 'сумма времен производства всех операций ТП текущей сущности'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ObscheeZakazannoeKolVo-14"]'
    },
    content: {
      title: 'Общее заказанное кол-во',
      description: 'Общее заказанное кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ZakazannoeKolVo-15"]'
    },
    content: {
      title: 'Заказанное кол-во',
      description: 'Заказанное кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-MozhnoDekompozirovatPz-16"]'
    },
    content: {
      title: 'Можно декомпозировать ПЗ',
      description: 'Можно декомпозировать ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-VremyaIzgotovleniyaSvoegoChMin-17"]'
    },
    content: {
      title: 'Время изготовления СВОЕго ч/мин',
      description:
        'сумма времен производства всех операций ТП текущей сущности и кол-ва в поле "свое"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CustomerOrderTable-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CustomerOrderTable-Column-VybrannyeZakazyPokupatelya-2"]'
    },
    content: {
      title: 'Выбранные заказы покупателя',
      description: 'Выбранные заказы покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CustomerOrderTable-Column-DataPlanovoiOtgruzki-3"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Executors-thPopover"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Executors-thTabel"]'
    },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thName"]' },
    content: {
      title: 'ФИО',
      description: 'Фамилия, Имя и Отчество контакта.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Executors-thCount"]'
    },
    content: {
      title: 'Кол-во позиций',
      description: 'Кол-во позиций для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Executors-thTime"]'
    },
    content: {
      title: 'Необходимое время на ПЗ ч/мин',
      description: 'Необходимое время на ПЗ ч/мин для текущей записи.'
    }
  }
];
