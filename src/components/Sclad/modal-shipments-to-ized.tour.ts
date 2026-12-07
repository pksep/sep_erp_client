import type { TourStep } from '@/stores/onboarding';
import type { Options, StateRects } from '@popperjs/core';

/** Размещает подсказку внутри нижней части окна или раскрытого раздела. */
const getInsideSectionOffset = ({ popper }: StateRects): [number, number] => {
  // Учитываем высоту подсказки, чтобы её нижний край оставался внутри раздела.
  return [0, -popper.height - 24];
};

const sectionStepPopperOptions: Partial<Options> = {
  strategy: 'fixed',
  placement: 'bottom',
  modifiers: [
    { name: 'flip', enabled: false },
    { name: 'offset', options: { offset: getInsideSectionOffset } },
    {
      name: 'preventOverflow',
      options: { altAxis: true, padding: 16, tether: false }
    }
  ]
};

/**
 * @title Список заказов
 * @type Modal
 */
export const modalShipmentsToIzedTour: TourStep[] = [
  // Окно и сведения о выбранной позиции.
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-RightMenu-Modal"]'
    },
    content: {
      title: 'Список заказов',
      description:
        'Заказы, потребности и производственные задания по выбранной детали, сборочной единице, изделию или материалу.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Type-Name"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции, для которой открыт список заказов. Нажмите значок копирования, чтобы скопировать наименование.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-Designation"]'
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение позиции, для которой открыт список заказов. Нажмите значок копирования, чтобы скопировать обозначение.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Info-Demand"]' },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Потребность в позиции по заказам склада родителей, запущенных в производство. Нажмите на количество, чтобы открыть детализацию потребности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-QuantityInStock"]'
    },
    content: {
      title: 'Количество на складе',
      description:
        'Текущее количество выбранной позиции на складе, включая количество в наборах.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-QuantityInKit"]'
    },
    content: {
      title: 'В наборах',
      description:
        'Количество выбранной позиции, закреплённое в наборах для комплектации. Нажмите на значение, чтобы посмотреть наборы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Info-FreeQuantity"]'
    },
    content: {
      title: 'Свободное количество',
      description:
        'Количество на складе за вычетом количества в наборах. Показывает остаток, свободный для дальнейшей комплектации.'
    }
  },

  // Сводная таблица: сначала объединённая шапка, затем её столбцы.
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-OrdersSummary-Title"]'
    },
    content: {
      title: 'Сводная таблица',
      description:
        'Связь производственных заданий с заказами и потребностью в выбранной позиции. Для изделий показаны заказы покупателей, для деталей и сборочных единиц — ПЗ родителей. Для материалов этот раздел недоступен. Серый фон означает, что дефицит равен 0. Объединённая ячейка становится серой, если дефицит равен 0 в каждой из её строк.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersProductiontasknumber-1"]'
    },
    content: {
      title: '№ ПЗ',
      description:
        'Производственное задание на выбранную позицию. Нажмите на номер, чтобы открыть ПЗ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybyproductiontask-2"]'
    },
    content: {
      title: 'Кол-во по ПЗ',
      description: 'Количество выбранной позиции в производственном задании.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersFirstplanreadydate-3"]'
    },
    content: {
      title: 'Дата требуемой готовности по ПЗ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция в количестве по ПЗ должна быть полностью готова.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersPositionnumber-4"]'
    },
    content: {
      title: '№',
      description: 'Номер позиции в сводной таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-PzPoRoditelyu-5"]'
    },
    content: {
      title: 'Источник потребности',
      description:
        'Для изделия эта группа содержит заказ покупателя, для детали или сборочной единицы — ПЗ родителя, который имеет потребность в выбранной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptnumber-8"]'
    },
    content: {
      title: '№ ПЗ по родителю',
      description:
        'Производственное задание родителя, для которого нужна выбранная сущность. Нажмите на номер, чтобы открыть ПЗ. Строки родителей выбранного комплектующего выделены рамкой.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptquantity-9"]'
    },
    content: {
      title: 'Кол-во на заказ по ПЗ родителя',
      description:
        'Количество родительских изделий или сборочных единиц, заказанное по ПЗ родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptneed-10"]'
    },
    content: {
      title: 'Потребность по ПЗ',
      description:
        'Количество выбранной позиции, необходимое для изготовления родительских изделий или сборочных единиц по ПЗ. Рассчитывается по количеству родителя и его спецификации с учётом уже скомплектованных наборов, ещё не переданных в производство.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec11-11"]'
    },
    content: {
      title: 'Требуемое время готовности текущей сущности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция должна быть полностью готова для ПЗ родителя.<br /><br />Нажмите на дату, чтобы открыть «ПЗ по родителям».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersCustomerordernumber-12"]'
    },
    content: {
      title: '№ Заказа покупателя (ЗП)',
      description:
        'Заказ покупателя, для которого требуется выбранное изделие. Нажмите на номер, чтобы открыть заказ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybycustomerorder-13"]'
    },
    content: {
      title: 'Кол-во на заказ по ЗП',
      description: 'Количество изделия, заказанное покупателем.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersCustomerorderneed-14"]'
    },
    content: {
      title: 'Потребность по ЗП',
      description:
        'Количество выбранного изделия, необходимое для выполнения заказа покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec15-15"]'
    },
    content: {
      title: 'Требуемое время готовности текущей сущности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранное изделие должно быть полностью готово по потребности заказа покупателя.<br /><br />Нажмите на дату, чтобы открыть заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-ZakazySklada-6"]'
    },
    content: {
      title: 'Заказы склада',
      description:
        'Заказы склада, обеспечивающие потребность в выбранной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersStockordernumber-16"]'
    },
    content: {
      title: '№ Заказа склада (ЗС)',
      description:
        'Номер связанного заказа склада. Нажмите на номер, чтобы открыть заказ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybystockorder-17"]'
    },
    content: {
      title: 'Кол-во на заказ по ЗС',
      description: 'Количество выбранной позиции, заказанное на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersStockorderneed-18"]'
    },
    content: {
      title: 'Потребность',
      description:
        'Количество по заказу склада, отнесённое к потребности данной группы строк.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec19-19"]'
    },
    content: {
      title: 'Требуемое время готовности по ЗС',
      description:
        'Дата и время требуемой готовности выбранной позиции по заказу склада.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-TekuschayaSuschnost-7"]'
    },
    content: {
      title: 'Текущая сущность',
      description: 'Срок готовности и обеспеченность выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec20-20"]'
    },
    content: {
      title: 'Дата требуемой готовности текущей сущности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция должна быть полностью готова по потребности заказа покупателя или ПЗ родителя.<br /><br />Нажмите на дату, чтобы открыть «ПЗ по родителям» или заказ покупателя для изделия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersPlannedincoming-21"]'
    },
    content: {
      title: 'Планируемый приход',
      description:
        'Остаток ожидаемого прихода выбранной позиции после покрытия потребностей текущей и предыдущих строк.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersDeficitwithplannedincoming-22"]'
    },
    content: {
      title: 'Дефицит с план. приходом',
      description:
        'Недостающее количество выбранной позиции с учётом ожидаемого прихода и потребностей предыдущих строк.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersDeficit-23"]'
    },
    content: {
      title: 'Дефицит',
      description:
        'Недостающее количество выбранной позиции для текущей группы строк без учёта ожидаемого прихода.'
    }
  },

  // Потребность и связанные документы.
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Demand-Title"]' },
    content: {
      title: 'Потребность',
      description:
        'Заказы и производственные задания, формирующие потребность в выбранной позиции. Раскройте строки, чтобы проследить состав изделия или сборочной единицы. Серым фоном выделены строки с нулевым значением «Дефицит на заказ», включая их раскрытый состав.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Element-1"]' },
    content: {
      title: '№',
      description:
        'Порядковый номер в списке. Нажмите на стрелку рядом с номером, чтобы раскрыть состав позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение позиции, участвующей в потребности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Foto-4"]' },
    content: {
      title: 'Фото',
      description: 'Изображение позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-ZakazaPokupatelyaZp-5"]'
    },
    content: {
      title: '№ Заказа покупателя (ЗП)',
      description:
        'Заказ покупателя, связанный с потребностью. Нажмите на номер, чтобы открыть заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-ZakazaSkladaZs-6"]'
    },
    content: {
      title: '№ Заказа склада (ЗС)',
      description:
        'Заказы склада, связанные с потребностью. Нажмите на номер, чтобы открыть заказ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Pz-7"]' },
    content: {
      title: '№ ПЗ',
      description:
        'Производственные задания, связанные с потребностью. Нажмите на номер, чтобы открыть ПЗ. При переходе из строки родителя его позиция выделена рамкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDemandOrder-Column-Zakazy-8"]' },
    content: {
      title: 'Заказы',
      description:
        'Оставшееся количество по связанным заказам: ЗП — заказы покупателей, ЗС — заказы склада, ПЗ — производственные задания.'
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
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция должна быть полностью готова для выполнения заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-KolVoNaZakaz-10"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Количество выбранной позиции, необходимое для заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-PotrebNostNaZakaz-11"]'
    },
    content: {
      title: 'Потребность на заказ',
      description: 'Потребность в выбранной позиции по заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableDemandOrder-Column-DeficitNaZakaz-12"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Недостающее количество выбранной позиции по заказу с учётом выделенных складских остатков и обеспечения по связанным заказам склада. Строки с нулевым дефицитом выделяются серым фоном.'
    }
  },

  // Заказы покупателей.
  {
    attachTo: { element: '[data-tour-id="ModalShipmentsToIzed-Title-Block"]' },
    content: {
      title: 'Заказы покупателей',
      description: 'Заказы покупателей, в которых требуется выбранная позиция.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Element-1"]'
    },
    content: {
      title: '№',
      description:
        'Порядковый номер в списке. Нажмите на стрелку рядом с номером, чтобы раскрыть состав заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение позиции из заказа покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-Foto-4"]'
    },
    content: {
      title: 'Фото',
      description: 'Изображение позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-ZakazaPokupatelyaZp-5"]'
    },
    content: {
      title: '№ Заказа покупателя (ЗП)',
      description:
        'Номер заказа покупателя. Нажмите на номер, чтобы открыть заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableShipmentOrderParent-Column-DataZakaza-6"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата и время оформления заказа покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-DataPlanovoiOtgruzki-7"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description:
        'Дата, на которую запланирована отгрузка по заказу покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Дата и время, к которым позиция заказа должна быть готова на складе. Нажмите на заголовок, чтобы изменить порядок сортировки по этой дате.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-TrebuemayaDataGotovnosti-8"]'
    },
    content: {
      title: 'Требуемая дата готовности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому позиция должна быть полностью готова по потребности заказчика или следующего этапа процесса.'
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
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция должна быть полностью готова по потребности этого заказа покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-KolVoNaZakaz-10"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description: 'Количество выбранной позиции по заказу покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableShipmentOrderParent-Column-PotrebNostNaZakaz-11"]'
    },
    content: {
      title: 'Потребность на заказ',
      description:
        'Количество выбранной позиции, необходимое для выполнения заказа покупателя.'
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
        'Недостающее количество выбранной позиции по заказу покупателя.'
    }
  },

  // Заказы склада родителей.
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TitleParentSclad-Orders"]'
    },
    content: {
      title: 'Заказы склада родителей',
      description:
        'Заказы склада на изделия и сборочные единицы, в состав которых входит выбранная позиция.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Element-1"]'
    },
    content: {
      title: '№',
      description:
        'Порядковый номер в списке. Нажмите на стрелку рядом с номером, чтобы раскрыть состав родительского изделия или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение родительского изделия или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование родительского изделия или сборочной единицы. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-Foto-4"]'
    },
    content: {
      title: 'Фото',
      description: 'Изображение родительского изделия или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-ZakazaSkladaZs-5"]'
    },
    content: {
      title: '№ Заказа склада (ЗС)',
      description:
        'Номер заказа склада родителя. Нажмите на номер, чтобы открыть заказ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-DataZakaza-6"]'
    },
    content: {
      title: 'Дата заказа',
      description: 'Дата и время создания заказа склада родителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-WarehouseReadinessDate"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Дата и время, к которым родительская позиция должна быть готова на складе.'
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
        'Срок, к которому выбранная позиция нужна для заказа склада родителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-KolVoNaZakaz-8"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description:
        'Количество родительских изделий или сборочных единиц, заказанное на склад.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderParent-Column-TekuschayaSuschnost-9"]'
    },
    content: {
      title: 'Текущая сущность',
      description:
        'Потребность, оприходованное количество и дефицит выбранной позиции по заказу склада родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderParent-Column-PotrebNostNaZakaz-10"]'
    },
    content: {
      title: 'Потребность на заказ',
      description:
        'Количество выбранной позиции, необходимое для заказа склада родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TableStockOrderParent-Column-OprihodoVanoPoZakazu-11"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description:
        'Количество выбранной позиции, уже принятое на склад по заказу родителя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableStockOrderParent-Column-DeficitNaZakaz-12"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description:
        'Недостающее количество выбранной позиции по заказу склада родителя. Прочерк означает, что показатель для строки не указан.'
    }
  },

  // Производственные задания родителей.
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-ParentProductionTask-Title"]'
    },
    content: {
      title: 'ПЗ сборки родителей',
      description:
        'Производственные задания непосредственных родителей выбранной сущности. Нажмите на строку, чтобы открыть ПЗ родителя. Строки родителей выбранного комплектующего выделены рамкой.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec30-30"]'
    },
    content: {
      title: 'Действия с ПЗ родителя',
      description: 'В меню по троеточию доступны: «Список заказов».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentnumber-31"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер родительской позиции в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentdesignation-32"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение родительского изделия или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentname-33"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование родительского изделия или сборочной единицы. Нажмите на название, чтобы открыть краткую информацию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentphoto-34"]'
    },
    content: {
      title: 'Фото',
      description: 'Изображение родительского изделия или сборочной единицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersProductiontasknumber-35"]'
    },
    content: {
      title: '№ ПЗ',
      description: 'Номер производственного задания родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersDatecreate-36"]'
    },
    content: {
      title: 'Дата создания',
      description:
        'Плановая дата выполнения производственного задания родителя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-ParentProductionTask-RequiredTime"]'
    },
    content: {
      title: 'Требуемое время готовности текущей сущности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция должна быть полностью готова для ПЗ родителя.<br /><br />Нажмите на заголовок, чтобы изменить сортировку по этому сроку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersCounttask-37"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description:
        'Количество родительских изделий или сборочных единиц, заказанное по ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-OstatokNaSklade-38"]'
    },
    content: {
      title: 'Остаток на складе',
      description:
        'Количество родительских изделий или сборочных единиц на складе.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-SkomplektovannoeKolichestvo-39"]'
    },
    content: {
      title: 'Скомплектованное количество',
      description:
        'Количество родительских изделий или сборочных единиц, для которого выполнена комплектация.'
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
        'Количество родительских изделий или сборочных единиц, изготовленное по производственному заданию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentproductiontaskneed-41"]'
    },
    content: {
      title: 'Потребность текущей сущности',
      description:
        'Количество выбранной позиции, необходимое для ПЗ родителя. Общая потребность одного ПЗ показана в объединённой ячейке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentproductiontaskdeficit-42"]'
    },
    content: {
      title: 'Дефицит',
      description:
        'Недостающее количество выбранной позиции для ПЗ родителя. Для нескольких родительских строк одного ПЗ показатель объединён.'
    }
  },

  // Заказы склада выбранной сущности.
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TitleSclad-Orders"]'
    },
    content: {
      title: 'Заказы склада',
      description:
        'Заказы склада непосредственно на выбранную позицию. Нажмите на строку, чтобы открыть заказ.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Number"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа склада на выбранную позицию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Date"]'
    },
    content: {
      title: 'Последнее изменение заказа',
      description:
        'Дата и время последнего изменения заказа склада. Если заказ ещё не изменяли, отображается дата и время его создания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-RequiredTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция должна быть полностью готова по заказу склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-warehouse"]'
    },
    content: {
      title: 'Дата требуемой готовности склада',
      description:
        'Дата, к которой выбранная позиция должна быть готова на складе. Нажмите на заголовок, чтобы изменить сортировку, или на дату в строке, чтобы открыть список исполнителей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Colvo"]'
    },
    content: {
      title: 'Кол-во сущностей на заказ',
      description: 'Количество выбранной позиции, заказанное на склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-Capitalized"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description:
        'Количество выбранной позиции, уже принятое на склад по этому заказу.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-TheadSclad-deficit"]'
    },
    content: {
      title: 'Дефицит на заказ',
      description: 'Недостающее количество выбранной позиции по заказу склада.'
    }
  },

  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ScladTotalLabel1"]'
    },
    content: {
      title: 'Всего по заказам',
      description:
        'Общее количество выбранной позиции по показанным заказам склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ScladTotal-Label2"]'
    },
    content: {
      title: 'Осталось сделать',
      description:
        'Количество выбранной позиции, которое ещё нужно принять на склад по показанным заказам. Сумма остатков заказанного количества за вычетом оприходованного.'
    }
  },

  // Производственные задания выбранной сущности.
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Title"]'
    },
    content: {
      title: 'Производственные задания',
      description:
        'Производственные задания на выбранную позицию. Нажмите на номер ПЗ, чтобы открыть его.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec43-43"]'
    },
    content: {
      title: 'Очередь производственных заданий',
      description:
        'Перетащите строку за значок перемещения, чтобы изменить приоритет ПЗ в общей производственной очереди.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Column-Stolbec44-44"]'
    },
    content: {
      title: 'Действия с ПЗ',
      description: 'В меню по троеточию доступны: «Разделить ПЗ».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Number"]'
    },
    content: {
      title: '№ Заказа',
      description:
        'Номер производственного задания на выбранную позицию. Нажмите на номер, чтобы открыть ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Date"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Плановая дата выполнения производственного задания.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-ProductionTask-RequiredTime"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#calculated-create-time" target="_blank" rel="noopener noreferrer" class="link">Срок</a>, к которому выбранная позиция в количестве по ПЗ должна быть полностью готова.<br /><br />Для изделий, деталей и сборочных единиц срок соответствует сводной таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Colvo"]'
    },
    content: {
      title: 'Кол-во на заказ',
      description:
        'Количество выбранной позиции, которое необходимо изготовить по ПЗ.'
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
        'Количество выбранной позиции, уже изготовленное по производственному заданию.'
    }
  },

  // Поставки материалов и закрытие окна.
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Deliveries-Title"]'
    },
    content: {
      title: 'Поставки',
      description:
        'Поставки выбранного материала. Раздел доступен в списке заказов материала.'
    },
    options: { popper: sectionStepPopperOptions }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersNumber-50"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер поставки материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersDatecreate-51"]'
    },
    content: {
      title: 'Дата создания',
      description: 'Дата создания поставки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersCountdelivery-52"]'
    },
    content: {
      title: 'Кол-во материалов на заказ',
      description: 'Количество выбранного материала в поставке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersMeasurementunit-53"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения материала в поставке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersShippeddelivery-54"]'
    },
    content: {
      title: 'Оприходовано по заказу',
      description:
        'Количество выбранного материала, уже оприходованное по поставке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersProvider-55"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Поставщик материала. Нажмите на название, чтобы открыть сведения о поставщике.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShipmentsToIzed-Button-Zakryt-1"]'
    },
    content: {
      title: 'Закрыть',
      description: 'Закрывает список заказов и возвращает к предыдущему окну.'
    }
  }
];
