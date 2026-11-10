import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отгрузка/комплектация
 * @type Modal
 */
export const modalShComlitTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Main"]' },
    content: {
      title: 'Отгрузка/комплектация',
      description: 'Основные элементы модального окна «Отгрузка/комплектация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Filter-Ispolnyayuschii-1"]'
    },
    content: {
      title: 'Исполняющий:',
      description: 'Фильтрация данных по значению «Исполняющий:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Filter-Otvetstvennyi-2"]'
    },
    content: {
      title: 'Ответственный:',
      description: 'Фильтрация данных по значению «Ответственный:».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Vybrat-1"]' },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-NaimenovanieIzdeliya-2"]'
    },
    content: {
      title: 'Наименование изделия',
      description: 'Наименование изделия для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-Column-PotrebnostPoZakazamPokupatelya-3"]'
    },
    content: {
      title: 'Потребность по заказам покупателя',
      description: 'Потребность по заказам покупателя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-OtgruzhennoeKolVo-4"]'
    },
    content: {
      title: 'Отгруженное кол-во',
      description: 'Отгруженное кол-во для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-KolVoKOtgruzke-5"]'
    },
    content: {
      title: 'Кол-во к отгрузке',
      description: 'Кол-во к отгрузке для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-SvobodnoeKolVo-6"]'
    },
    content: {
      title: 'Свободное кол-во',
      description:
        'Количество на складе за вычетом готового к отгрузке количества, закреплённого за другими заказами этого изделия. Количество текущего заказа остаётся доступным. Ввод к отгрузке дополнительно ограничен потребностью по заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-ReadyToShipQuantity"]'
    },
    content: {
      title: 'Кол-во готовое к отгрузке',
      description:
        'Количество готовых изделий, закреплённых за текущим заказом. Если количество не назначено, отображается 0.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Osnovanie-7"]' },
    content: {
      title: 'Основание',
      description: 'Документ, являющийся основанием для создания задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Pokupatel-8"]' },
    content: {
      title: 'Покупатель',
      description: 'Отбор задач по выбранному покупателю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-PotrebnostKOtgruzke-9"]'
    },
    content: {
      title: 'Потребность к отгрузке',
      description: 'Потребность к отгрузке для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Artikul-10"]' },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-DataPlanovoiOtgruzki-11"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-FioSborschika-12"]'
    },
    content: {
      title: 'ФИО сборщика',
      description: 'ФИО сборщика для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-FioKontrol-13"]'
    },
    content: {
      title: 'ФИО контроль',
      description: 'ФИО контроль для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Vybrat-2"]' },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Deistvie3-3"]' },
    content: {
      title: 'Действие 3',
      description: 'Выполняет действие «Действие 3».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Vybrat-4"]' },
    content: {
      title: 'Выбрать',
      description: 'Выбор записи для дальнейшего действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Deistvie5-5"]' },
    content: {
      title: 'Действие 5',
      description: 'Выполняет действие «Действие 5».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Введите примечание',
      description: 'Поле «Введите примечание».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Otmenit-6"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Otgruzit-7"]' },
    content: {
      title: 'Отгрузить',
      description: 'Выполняет действие «Отгрузить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Otgruzit-8"]' },
    content: {
      title: 'Отгрузить',
      description: 'Выполняет действие «Отгрузить».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Button-Pechat-9"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProduct-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProduct-Button-TehnologicheskiiProcess-2"]'
    },
    content: {
      title: 'Технологический процесс ( )',
      description: 'Выполняет действие «Технологический процесс ( )».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProduct-Button-TehnologicheskiiProcess-3"]'
    },
    content: {
      title: 'Технологический процесс',
      description: 'Выполняет действие «Технологический процесс».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProduct-Button-Deistvie4-4"]' },
    content: {
      title: 'Действие 4',
      description: 'Выполняет действие «Действие 4».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProduct-Field-Otsutstvuet-1"]' },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProduct-Button-Sebestoimost-5"]'
    },
    content: {
      title: 'Себестоимость',
      description: 'Выполняет действие «Себестоимость».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProduct-Button-IstoriyaIzmenenii-6"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProduct-Button-Komplektaciya-7"]'
    },
    content: {
      title: 'Комплектация',
      description: 'Выполняет действие «Комплектация».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalProduct-Button-Zakryt-8"]' },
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
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Выполняет действие «Добавить из базы».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalInstrumentInformation-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalInstrumentInformation-Field-Otsutstvuet-1"]'
    },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalInstrumentInformation-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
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
  }
];
