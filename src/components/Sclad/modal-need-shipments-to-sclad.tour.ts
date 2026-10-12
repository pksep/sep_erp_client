import type { TourStep } from '@/stores/onboarding';

/**
 * @title Потребность отгрузки на склад
 * @type Modal
 */
export const modalNeedShipmentsToScladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalNeedShipmentsToSclad-Main"]' },
    content: {
      title: 'Потребность отгрузки на склад',
      description:
        'Основные элементы модального окна «Потребность отгрузки на склад».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Tip-3"]'
    },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-Oboznachenie-4"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-Naimenovanie-5"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Unit"]'
    },
    content: {
      title: 'ЕИ',
      description:
        'Единица измерения родительского изделия, сборки или детали — штуки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-KolVo-6"]'
    },
    content: {
      title: 'Кол-во',
      description: 'оприходованное количество сущности по конкретному приходу'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-PotrebnostNa1Sht-7"]'
    },
    content: {
      title: 'Потребность на 1 шт',
      description: '"Потребность родителя"'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalNeedShipmentsToSclad-Column-ItogoPoZakazamSklada-8"]'
    },
    content: {
      title: 'Итого по заказам склада',
      description: '`"Потребность по ЗС родителя" * "Потребность родителя"`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Zp-9"]'
    },
    content: {
      title: 'ЗП',
      description: 'Потребность по заказам поставщика текущего родителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalNeedShipmentsToSclad-Column-Zs-10"]'
    },
    content: {
      title: 'ЗС',
      description: 'Потребность по заказам склада текущего родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersProductiontasknumber-1"]'
    },
    content: {
      title: '№ ПЗ',
      description: '№ ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybyproductiontask-2"]'
    },
    content: {
      title: 'Кол-во по ПЗ',
      description: 'Кол-во по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersFirstplanreadydate-3"]'
    },
    content: {
      title: 'Дата требуемой готовности по ПЗ',
      description: 'Дата требуемой готовности по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersPositionnumber-4"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-PzPoRoditelyu-5"]'
    },
    content: {
      title: 'ПЗ по родителю',
      description: 'ПЗ по родителю для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-ZakazySklada-6"]'
    },
    content: {
      title: 'Заказы склада',
      description: 'Заказы склада для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-TekuschayaSuschnost-7"]'
    },
    content: {
      title: 'Текущая сущность',
      description: 'Текущая сущность для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptnumber-8"]'
    },
    content: {
      title: '№ ПЗ по родителю',
      description: '№ ПЗ по родителю для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptquantity-9"]'
    },
    content: {
      title: 'Кол-во на заказ по ПЗ родителя',
      description: 'Кол-во на заказ по ПЗ родителя для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptneed-10"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description: 'Потребность по ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec11-11"]'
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
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersCustomerordernumber-12"]'
    },
    content: {
      title: '№ Заказа покупателя (ЗП)',
      description: '№ Заказа покупателя (ЗП) для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybycustomerorder-13"]'
    },
    content: {
      title: 'Кол-во на заказ по ЗП',
      description: 'Кол-во на заказ по ЗП для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersCustomerorderneed-14"]'
    },
    content: {
      title: 'Потребность по ЗП',
      description: 'Потребность по ЗП для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec15-15"]'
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
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersStockordernumber-16"]'
    },
    content: {
      title: '№ Заказа склада (ЗС)',
      description: '№ Заказа склада (ЗС) для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybystockorder-17"]'
    },
    content: {
      title: 'Кол-во на заказ по ЗС',
      description: 'Кол-во на заказ по ЗС для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersStockorderneed-18"]'
    },
    content: {
      title: 'Потребность',
      description: 'Потребность на родителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec19-19"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec20-20"]'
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
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersPlannedincoming-21"]'
    },
    content: {
      title: 'Планируемый приход',
      description: 'Планируемый приход для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersDeficitwithplannedincoming-22"]'
    },
    content: {
      title: 'Дефицит с план. приходом',
      description: 'Дефицит с план. приходом для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersDeficit-23"]'
    },
    content: {
      title: 'Дефицит',
      description: '`"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Number"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Date"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-RequiredTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description: 'Требуемое время готовности для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Colvo"]'
    },
    content: {
      title: 'Кол-во сущностей на заказ',
      description: 'Кол-во сущностей на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Capitalized"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description: 'Оприходовано по заказу для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-deficit"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec30-30"]'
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
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentnumber-31"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentdesignation-32"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentname-33"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentphoto-34"]'
    },
    content: {
      title: 'Фото',
      description: 'Фото для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersProductiontasknumber-35"]'
    },
    content: {
      title: '№ ПЗ',
      description: '№ ПЗ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersDatecreate-36"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersCounttask-37"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Кол-во на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-OstatokNaSklade-38"]'
    },
    content: {
      title: 'Остаток на складе',
      description: 'кол-во на складе'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-SkomplektovannoeKolichestvo-39"]'
    },
    content: {
      title: 'Скомплектованное количество',
      description: 'Скомплектованное количество для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersPz-40"]'
    },
    content: {
      title: 'Сделано в ПЗ',
      description:
        'Сколько единиц уже изготовлено по данному производственному заданию. Позволяет отслеживать прогресс выполнения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentproductiontaskneed-41"]'
    },
    content: {
      title: 'Потребность текущей сущности',
      description: 'Потребность текущей сущности для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentproductiontaskdeficit-42"]'
    },
    content: {
      title: 'Дефицит',
      description: '`"Кол-во" - "Минимальный остаток" + "Потребность по ЗО"`'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec43-43"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec44-44"]'
    },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Number"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Date"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Date"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description: 'Требуемое время готовности для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Colvo"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Кол-во на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Capitalized"]'
    },
    content: {
      title: 'Сделано в ПЗ',
      description:
        'Сколько единиц уже изготовлено по данному производственному заданию. Позволяет отслеживать прогресс выполнения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersNumber-50"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersDatecreate-51"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersCountdelivery-52"]'
    },
    content: {
      title: 'Кол-во материалов на заказ',
      description: 'Кол-во материалов на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersMeasurementunit-53"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersShippeddelivery-54"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description: 'Оприходовано по заказу для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersProvider-55"]'
    },
    content: {
      title: 'Поставщик',
      description: 'Поставщик по текущему заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Button-Zakryt-1"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрытие окна.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-2"]'
    },
    content: {
      title: 'Технологический процесс',
      description: 'Выполняет действие «Технологический процесс».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-3"]'
    },
    content: {
      title: 'Технологический процесс ( )',
      description: 'Выполняет действие «Технологический процесс ( )».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalDetal-Button-Deistvie4-4"]' },
    content: {
      title: 'Действие 4',
      description: 'Выполняет действие «Действие 4».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalDetal-Field-Otsutstvuet-1"]' },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalDetal-Button-Sebestoimost-5"]' },
    content: {
      title: 'Себестоимость',
      description: 'Выполняет действие «Себестоимость».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalDetal-Button-IstoriyaIzmenenii-6"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableZag-Column-Stolbec1-1"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableZag-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Faily-2"]' },
    content: {
      title: 'Файлы',
      description: 'Файлы, прикреплённые к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Stolbec3-3"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Accessory-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Accessory-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Foto-4"]'
    },
    content: {
      title: 'Фото',
      description: 'Фото для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-ZakazaSkladaZs-5"]'
    },
    content: {
      title: '№ Заказа склада (ЗС)',
      description: '№ Заказа склада (ЗС) для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-DataZakaza-6"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderParent-Column-TrebuemoeVremyaGotovnostiTekuscheiSuschnosti-7"]'
    },
    content: {
      title: 'Требуемое время готовности текущей сущности',
      description:
        'Требуемое время готовности текущей сущности для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-KolVoNaZakaz-8"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Кол-во на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderParent-Column-TekuschayaSuschnost-9"]'
    },
    content: {
      title: 'Текущая сущность',
      description: 'Текущая сущность для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderParent-Column-PotrebNostNaZakaz-10"]'
    },
    content: {
      title: 'Потребность на заказ',
      description: 'Потребность на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderParent-Column-OprihodoVanoPoZakazu-11"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description: 'Оприходовано по заказу для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-DeficitNaZakaz-12"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Foto-4"]'
    },
    content: {
      title: 'Фото',
      description: 'Фото для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-ZakazaPokupatelyaZp-5"]'
    },
    content: {
      title: '№ Заказа покупателя(ЗП)',
      description: '№ Заказа покупателя(ЗП) для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-DataZakaza-6"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата заказа для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-DataPlanovoiOtgruzki-7"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Ближайшая плановая дата отгрузки по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-TrebuemayaDataGotovnosti-8"]'
    },
    content: {
      title: 'Требуемая дата готовности',
      description: 'Требуемая дата готовности для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-TrebuemoeVremyaGotovnostiTekuscheiSuschnosti-9"]'
    },
    content: {
      title: 'Требуемое время готовности текущей сущности',
      description:
        'Требуемое время готовности текущей сущности для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-KolVoNaZakaz-10"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Кол-во на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-PotrebNostNaZakaz-11"]'
    },
    content: {
      title: 'Потребность на заказ',
      description: 'Потребность на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-DeficitNaZakaz-12"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Foto-4"]' },
    content: {
      title: 'Фото',
      description: 'Фото для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-ZakazaPokupatelyaZp-5"]'
    },
    content: {
      title: '№ Заказа покупателя (ЗП)',
      description: '№ Заказа покупателя (ЗП) для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-ZakazaSkladaZs-6"]'
    },
    content: {
      title: '№ Заказа склада (ЗС)',
      description: '№ Заказа склада (ЗС) для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Pz-7"]' },
    content: {
      title: '№ ПЗ',
      description: '№ ПЗ для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Zakazy-8"]' },
    content: {
      title: 'Заказы',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">Фильтр</a> по заказам склада и заказам покупателей из задач на отгрузку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableDemandOrder-Column-TrebuemoeVremyaGotovnostiTekuscheiSuschnosti-9"]'
    },
    content: {
      title: 'Требуемое время готовности текущей сущности',
      description:
        'Требуемое время готовности текущей сущности для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-KolVoNaZakaz-10"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Кол-во на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-PotrebNostNaZakaz-11"]'
    },
    content: {
      title: 'Потребность на заказ',
      description: 'Потребность на заказ для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-DeficitNaZakaz-12"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Разница между необходимым и доступным количеством. 0 — дефицита нет. Отрицательное значение (красным) — столько единиц не хватает для выполнения заказа.'
    }
  }
];
