import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование отгрузки/комплектации
 * @type Modal
 */
export const modalShComlitUpdateTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShComlitUpdate-Main"]' },
    content: {
      title: 'Информация об отгрузке',
      description:
        'В карточке отгрузки показаны фактическая дата, перевозчик, отгруженные позиции и документы.'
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
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-ShipmentNumber"]'
    },
    content: {
      title: '№ отгрузки',
      description: 'Номер, под которым зарегистрирована отгрузка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlitUpdate-ActualDate"]' },
    content: {
      title: 'Дата фактической отгрузки',
      description:
        'Фактическая дата отгрузки покупателю. Изменение даты доступно при наличии права на редактирование отгрузки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-Vybrat-1"]'
    },
    content: {
      title: 'Выбрать транспортную компанию',
      description:
        'Открывает список компаний, чтобы указать перевозчика для этой отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlitUpdate-Goods"]' },
    content: {
      title: 'Информация об отгруженном товаре',
      description:
        'В таблице показаны позиции отгрузки, отгруженное количество и остаток к отгрузке по каждой позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-ZakazaPodzakaza-1"]'
    },
    content: {
      title: '№ Заказа / подзаказа',
      description:
        'Номер заказа или подзаказа, к которому относится отгруженная позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-ArtikulZakazaPodzakaza-2"]'
    },
    content: {
      title: 'Артикул заказа / подзаказа',
      description: 'Артикул изделия в заказе или подзаказе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-NaimenovanieZakazaPodzakaza-3"]'
    },
    content: {
      title: 'Основание заказа / подзаказа',
      description: tourActionDescriptions.shipmentTaskBasis
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-NaimenovanieIzdeliya-4"]'
    },
    content: {
      title: 'Наименование изделия',
      description:
        'Наименование изделия. По нажатию открывается краткая информация.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-OtgruzhenoPoEtoiOtgruzke-5"]'
    },
    content: {
      title: 'Отгружено по этой отгрузке',
      description: 'Количество изделий по позиции в этой отгрузке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-OtgruzhenoVsego-6"]'
    },
    content: {
      title: 'Отгружено всего',
      description:
        'Суммарное количество изделий, отгруженное по позиции за все отгрузки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-OstavsheesyaKolVo-7"]'
    },
    content: {
      title: 'Оставшееся кол-во',
      description:
        'Количество изделий, которое ещё предстоит отгрузить по позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-DataFakticheskoiOtgruzki-8"]'
    },
    content: {
      title: 'Дата фактической отгрузки',
      description: 'Фактическая дата этой отгрузки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-FioSborschika-9"]'
    },
    content: {
      title: 'ФИО сборщика',
      description:
        'Сборщик по отгруженной позиции. Здесь можно выбрать сотрудника или сбросить назначение.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlitUpdate-Goods"] [data-tour-id="ShippedGoodsTable-Column-FioKontrol-10"]'
    },
    content: {
      title: 'ФИО контроль',
      description:
        'Сотрудник, который проверил изделие. Здесь можно выбрать сотрудника или сбросить назначение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlitUpdate-MediaFiles"]' },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Field-VveditePrimechanie-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание отгрузки или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-Otmenit-2"]'
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения правок.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-Sohranit-3"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Сохраняет изменения в дате, перевозчике, назначениях сотрудников, файлах и примечании.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlitUpdate-Button-OtmenitOtgruzku-4"]'
    },
    content: {
      title: 'Отменить отгрузку',
      description:
        'Отменяет оформленную отгрузку и возвращает отгруженное количество в заказ.'
    }
  }
];
