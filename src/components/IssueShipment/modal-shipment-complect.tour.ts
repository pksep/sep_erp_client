import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплектация отгрузки
 * @type Modal
 */
export const modalShipmentComplectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShipmentComplect-Main"]' },
    content: {
      title: 'Комплектация отгрузки',
      description: 'Основные элементы модального окна «Комплектация отгрузки».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentComplect-Button-PolnayaSpecifikaciya-1"]'
    },
    content: {
      title: 'Полная спецификация',
      description: 'Выполняет действие «Полная спецификация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentComplect-Button-Pechat-2"]'
    },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableSpecification-Column-Ei-4"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableSpecification-Column-KolVo-5"]' },
    content: {
      title: 'Кол-во',
      description: 'Заказанное кол-во по ЗП и по ЗС'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCbed-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCbed-Button-TehnologicheskiiProcess-2"]'
    },
    content: {
      title: 'Технологический процесс ( )',
      description: 'Выполняет действие «Технологический процесс ( )».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCbed-Button-TehnologicheskiiProcess-3"]'
    },
    content: {
      title: 'Технологический процесс',
      description: 'Выполняет действие «Технологический процесс».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCbed-Button-Deistvie4-4"]' },
    content: {
      title: 'Действие 4',
      description: 'Выполняет действие «Действие 4».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCbed-Field-Otsutstvuet-1"]' },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCbed-Button-Sebestoimost-5"]' },
    content: {
      title: 'Себестоимость',
      description: 'Выполняет действие «Себестоимость».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalCbed-Button-IstoriyaIzmenenii-6"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCbed-Button-Komplektaciya-7"]' },
    content: {
      title: 'Комплектация',
      description: 'Выполняет действие «Комплектация».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalCbed-Button-Zakryt-8"]' },
    content: {
      title: 'Закрыть',
      description: 'Закрытие окна.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Column-Element-2"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-NaimenovanieOperacii-3"]'
    },
    content: {
      title: 'Наименование операции',
      description: 'Наименование операции для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-PodgotovitelnoeVremyaNM-4"]'
    },
    content: {
      title: 'Подготовительное время, н.м.',
      description: 'Подготовительное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-VspomogatelnoeVremyaNM-5"]'
    },
    content: {
      title: 'Вспомогательное время, н.м.',
      description: 'Вспомогательное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-OsnovnoeVremyaNM-6"]'
    },
    content: {
      title: 'Основное время, н.м.',
      description: 'Основное время, н.м. для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-TrebuemoeOborudovanie-7"]'
    },
    content: {
      title: 'Требуемое оборудование',
      description: 'Требуемое оборудование для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-TrebuemyiInstrument-8"]'
    },
    content: {
      title: 'Требуемый инструмент',
      description: 'Требуемый инструмент для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Column-Osnastka-9"]'
    },
    content: {
      title: 'Оснастка',
      description: 'Оснастка для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalTechProcess-Column-MeritelnyiInstrument-10"]'
    },
    content: {
      title: 'Мерительный инструмент',
      description: 'Мерительный инструмент для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-DobavitOperaciyu-1"]'
    },
    content: {
      title: 'Добавить операцию',
      description: 'Выполняет действие «Добавить операцию».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-Redaktirovat-2"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Arhiv-3"]' },
    content: {
      title: 'Архив',
      description: 'Перемещение завершенных заданий в архив.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-IstoriyaIzmenenii-4"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Otmenit-5"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalTechProcess-Button-Sohranit-6"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTechProcess-Button-Pechat-7"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Specification-Button-PolnayaSpecifikaciya-1"]'
    },
    content: {
      title: 'Полная спецификация',
      description: 'Выполняет действие «Полная спецификация».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Specification-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description: 'Добавление новой записи.'
    }
  }
];
