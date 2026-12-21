import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import { TourStep } from '@/stores/onboarding';

/**
 * @title Тур для модального окна добавления накладной
 * @type Modal
 */
export const modalAddWaybillTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-Main"]' },
    content: {
      title: 'Накладная на комплектацию',
      description:
        'В карточке накладной показаны комплектация и связанные заказы. При оформлении выбирают заказ и создают приход или набор.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-AssemblyDesignationColumn"]'
    },
    content: {
      title: 'Обозначение ',
      description: 'Обозначение сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-AssemblyNameColumn"]'
    },
    content: {
      title: 'Наименование',
      description: 'Название текущей сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-AssemblyShipmentDateColumn"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description:
        'Ближайшая <a class="link" href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#date-shipment" target="_blank">плановая дата отгрузки</a> по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-AssemblyRequiredQuantityColumn"]'
    },
    content: {
      title: 'Необходимое количество',
      description:
        'Сумма["Кол-во сущностей на ЗС" - "Оприходованное по ЗС кол-во"]'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-AssemblyCollectedQuantityColumn"]'
    },
    content: {
      title: 'Скомплектовано',
      description:
        'Количество уже собранных единиц по этой сущности. По нажатию на значение открывается страница набора в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-OwnQuantityColumn"]' },
    content: {
      title: 'Свое количество',
      description: 'Колонка с вводом количества комплектуемых наборов.'
    }
  },

  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-OwnQuantityFilter"]' },
    content: {
      title: 'Фильтр по своему количеству',
      description:
        'Поле задает собственное количество комплектуемых наборов и пересчитывает потребность по всем таблицам.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CompletionLevelColumn"]'
    },
    content: {
      title: 'Уровень комплектации',
      description:
        'Скомплектовано / Необходимое кол-во по заказу склада × 100%. Например, 12 из 24 — 50%. Результат округляется до целого; «Свое кол-во» на него не влияет.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-ShipmentSelectColumn"]'
    },
    content: {
      title: 'Выбор заказа',
      description:
        'Колонка выбора заказа, для которого будет выполняться комплектация.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-ShipmentOrderNumberColumn"]'
    },
    content: {
      title: 'Номер заказа',
      description: 'Номер заказа покупателя или внутреннего заказа.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-ShipmentPlannedDateColumn"]'
    },
    content: {
      title: 'Плановая отгрузка',
      description:
        'Ближайшая <a class="link" href="https://docs.pksep.ru/erp_docs/guide/formulas/0001-formulas.html#date-shipment" target="_blank">плановая дата отгрузки</a> по задачам на отгрузку.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-ShipmentCustomerColumn"]'
    },
    content: {
      title: 'Заказчик',
      description: 'Компания-покупатель или склад.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-ShipmentQuantityColumn"]'
    },
    content: {
      title: 'Количество в заказе',
      description: 'Количество наборов или изделий по выбранному заказу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-StockOrdersLabel"]' },
    content: {
      title: 'Заказы склада',
      description: 'Внутренние складские заказы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedActionsColumn"]' },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступны документы, примечание и список заказов. Производственный путь открывается по иконке операций у наименования.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedNumberColumn"]' },
    content: {
      title: 'Номер строки сборки',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedImageColumn"]' },
    content: {
      title: 'Изображение сборки',
      description: 'Превью сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedDesignationColumn"]'
    },
    content: {
      title: 'Обозначение сборки',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedNameColumn"]' },
    content: {
      title: 'Наименование сборки',
      description:
        'Название сборочной единицы. По нажатию на значение открывается модальное окно сборки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedQuantityPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во на ед.',
      description: 'Кол-во данной сущности в спецификации текущего родителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedNeedColumn"]' },
    content: {
      title: 'Потребность сборок',
      description: '"Кол-во на ед." * "Необходимое кол-во наборов"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedCollectedSetsColumn"]'
    },
    content: {
      title: 'Скомплектованные наборы',
      description:
        'Количество уже собранных наборов по сущности. По нажатию на значение открывается страница набора в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedDeficitColumn"]' },
    content: {
      title: 'Дефицит по комплектации сборок',
      description: '"Потребность" - "Свободное кол-во".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedScladNeedColumn"]'
    },
    content: {
      title: 'Потребность по заказам склада',
      description:
        'Потребность по заказам склада указанной сущности. По нажатию на значение открывается модальное окно с детализацией потребности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedTotalDeficitColumn"]'
    },
    content: {
      title: 'Общий дефицит сборок',
      description: 'Суммарный дефицит по комплектации и заказам склада.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedOnScladColumns"]'
    },
    content: {
      title: 'Сборки на складе',
      description:
        'Группа столбцов с доступным и общим количеством сборок, количеством в наборах и местом хранения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedFreeQuantityColumn"]'
    },
    content: {
      title: 'Свободное количество сборок',
      description: '"кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedQuantityColumn"]'
    },
    content: {
      title: 'Количество сборок на складе',
      description:
        'Общее количество сборок в наличии. По нажатию на значение открывается окно ревизии выбранной позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedInKitsColumn"]' },
    content: {
      title: 'Сборки в наборах',
      description:
        'Сколько единиц уже входит в скомплектованные наборы сущности. По нажатию на значение открывается страница набора в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedLocationColumn"]'
    },
    content: {
      title: 'Место хранения сборок',
      description: 'Место хранения сборок на складе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedStatusColumn"]' },
    content: {
      title: 'Статус сборок',
      description: 'Показывает, заказаны ли сбороки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedAssemblyColumns"]'
    },
    content: {
      title: 'Сборка',
      description:
        'Группа данных о количестве сборок, заказанных в производство, и проценте их готовности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CbedOrderedColumn"]' },
    content: {
      title: 'Заказано сборок',
      description: 'Сколько сборок уже заказано в производство.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CbedCompletionPercentageColumn"]'
    },
    content: {
      title: 'Готовность сборок',
      description:
        'Свободный остаток / потребность для «Свое кол-во» × 100%, не более 100%.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsActionsColumn"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступны документы, примечание и список заказов. Производственный путь открывается по иконке операций у наименования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsNumberColumn"]'
    },
    content: {
      title: 'Номер строки',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsImageColumn"]'
    },
    content: {
      title: 'Изображение детали',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsDesignationColumn"]'
    },
    content: {
      title: 'Обозначение детали',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-DetailsNameColumn"]' },
    content: {
      title: 'Наименование детали',
      description:
        'Название детали. По нажатию на значение открывается модальное окно детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsQuantityPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во деталей на ед.',
      description: 'Количество деталей на одну единицу изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsZagParamColumn"]'
    },
    content: {
      title: 'Параметры заготовки',
      description: 'Размеры и характеристики заготовки детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsMaterialColumn"]'
    },
    content: {
      title: 'Материал детали',
      description: 'Сущность, используемая для изготовления детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-DetailsNeedColumn"]' },
    content: {
      title: 'Потребность деталей',
      description: '"Кол-во на ед." * "Необходимое кол-во наборов"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsDeficitColumn"]'
    },
    content: {
      title: 'Дефицит по комплектации деталей',
      description: '"Потребность" - "Свободное кол-во"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsScladNeedColumn"]'
    },
    content: {
      title: 'Потребность деталей по складу',
      description:
        'Потребность по заказам склада указанной сущности. По нажатию на значение открывается модальное окно с детализацией потребности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsTotalDeficitColumn"]'
    },
    content: {
      title: 'Общий дефицит деталей',
      description: 'Суммарный дефицит деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsOnScladColumns"]'
    },
    content: {
      title: 'Детали на складе',
      description:
        'Группа столбцов с доступным и общим количеством деталей, количеством в наборах и местом хранения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsFreeQuantityColumn"]'
    },
    content: {
      title: 'Свободное количество деталей',
      description: '"кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsQuantityColumn"]'
    },
    content: {
      title: 'Количество деталей',
      description:
        'Общее количество деталей на складе. По нажатию на значение открывается окно ревизии выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsInKitsColumn"]'
    },
    content: {
      title: 'Детали в наборах',
      description:
        'Сколько единиц уже входит в скомплектованные наборы сущности. По нажатию на значение открывается страница набора в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsLocationColumn"]'
    },
    content: {
      title: 'Место хранения деталей',
      description: 'Место хранения деталей на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsStatusColumn"]'
    },
    content: {
      title: 'Статус деталей',
      description: 'Показывает, заказаны ли детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsMetalworkColumns"]'
    },
    content: {
      title: 'Металлообработка',
      description:
        'Группа данных о количестве деталей, заказанных в металлообработку, и проценте их готовности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-DetailsOrderedColumn"]'
    },
    content: {
      title: 'Заказано деталей',
      description: 'Количество деталей, уже заказанных в металлообработку.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-DetailsCompletionPercentageColumn"]'
    },
    content: {
      title: 'Готовность деталей',
      description:
        'Свободный остаток / потребность для «Свое кол-во» × 100%, не более 100%.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsActionsColumn"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: документы, примечание и список заказов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsNumberColumn"]'
    },
    content: {
      title: 'Номер строки покупной детали',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsNameColumn"]'
    },
    content: {
      title: 'Наименование покупной детали',
      description:
        'Название покупной детали. По нажатию на значение открывается модальное окно материала.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsQuantityPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во покупной детали на ед.',
      description: 'Количество покупной детали на одну единицу изделия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsMeasureNameColumn"]'
    },
    content: {
      title: 'Единица измерения покупной детали',
      description:
        'Единица измерения, в которой указано количество покупных деталей в спецификации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsNeedColumn"]'
    },
    content: {
      title: 'Потребность покупных деталей',
      description: '"Кол-во на ед." * "СВОЕ кол-во".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsDeficitColumn"]'
    },
    content: {
      title: 'Дефицит покупных деталей',
      description: 'Нехватка покупных деталей по комплектации.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsScladNeedColumn"]'
    },
    content: {
      title: 'Потребность покупных деталей по складу',
      description: 'Потребность по заказам склада указанной сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsTotalDeficitColumn"]'
    },
    content: {
      title: 'Общий дефицит покупных деталей',
      description:
        '"Кол-во на складе" - "Минимальный остаток" + "Потребность по сущности"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsOnScladColumns"]'
    },
    content: {
      title: 'Покупные детали на складе',
      description:
        'Группа столбцов с доступным и общим количеством покупных деталей и местом хранения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsFreeQuantityColumn"]'
    },
    content: {
      title: 'Свободное количество покупных деталей',
      description:
        'Количество, доступное для комплектации: "Кол-во на складе" - "В наборах".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsQuantityColumn"]'
    },
    content: {
      title: 'Количество покупных деталей',
      description:
        'Общее количество покупных деталей на складе. По нажатию на значение открывается окно ревизии выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsLocationColumn"]'
    },
    content: {
      title: 'Место хранения покупных деталей',
      description: 'Место хранения покупных деталей на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-PurchasedDetailsStatusColumn"]'
    },
    content: {
      title: 'Статус покупных деталей',
      description: 'Показывает, заказаны ли покупные детали у поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsSupplierOrdersColumns"]'
    },
    content: {
      title: 'Заказано у поставщиков',
      description:
        'Группа данных о заказанном количестве покупных деталей, планируемой дате прихода и связанных заказах поставщикам.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsOrderedQuantityColumn"]'
    },
    content: {
      title: 'Заказано кол-во',
      description: 'Количество покупных деталей, уже заказанных у поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsPlannedArrivalDateColumn"]'
    },
    content: {
      title: 'Планируемая дата прихода',
      description: 'Самая ранняя планируемая дата прихода покупных деталей.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-PurchasedDetailsSupplierOrdersColumn"]'
    },
    content: {
      title: 'Заказы поставщиков',
      description: 'Колонка со связанными заказами поставщикам.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsActionsColumn"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'При клике по троеточию доступно открытие модальных окон: документы, примечания и список заказов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsNumberColumn"]'
    },
    content: {
      title: 'Номер строки материала',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsNameColumn"]'
    },
    content: {
      title: 'Наименование материала',
      description:
        'Название материала. По нажатию на значение открывается модальное окно материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsQuantityPerUnitColumn"]'
    },
    content: {
      title: 'Кол-во материала на ед.',
      description: 'Количество материала на одну единицу изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsMeasureNameColumn"]'
    },
    content: {
      title: 'Единица измерения материала',
      description:
        'Единица измерения, в которой указано количество материала в спецификации.'
    }
  },

  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsNeedColumn"]'
    },
    content: {
      title: 'Потребность материалов',
      description: '"Кол-во на ед." * "СВОЕ кол-во"'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsDeficitColumn"]'
    },
    content: {
      title: 'Дефицит материалов',
      description: 'Нехватка материалов по комплектации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsScladNeedColumn"]'
    },
    content: {
      title: 'Потребность материалов по складу',
      description: 'Потребность по заказам склада указанной сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsTotalDeficitColumn"]'
    },
    content: {
      title: 'Общий дефицит материалов',
      description: 'Суммарный дефицит материалов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsOnScladColumns"]'
    },
    content: {
      title: 'Материалы на складе',
      description:
        'Группа столбцов с доступным и общим количеством материалов и местом хранения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsFreeQuantityColumn"]'
    },
    content: {
      title: 'Свободное количество материалов',
      description:
        'Количество, доступное для комплектации: "Кол-во на складе" - "В наборах".'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsQuantityColumn"]'
    },
    content: {
      title: 'Количество материалов',
      description:
        'Общее количество материалов на складе. По нажатию на значение открывается окно ревизии выбранной позиции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsLocationColumn"]'
    },
    content: {
      title: 'Место хранения материалов',
      description: 'Колонка места хранения материалов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsStatusColumn"]'
    },
    content: {
      title: 'Статус материалов',
      description: 'Показывает, заказаны ли материалы у поставщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsSupplierOrdersColumns"]'
    },
    content: {
      title: 'Материалы, заказанные у поставщиков',
      description:
        'Группа данных о заказанном количестве материалов, планируемой дате прихода и связанных заказах поставщикам.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsOrderedQuantityColumn"]'
    },
    content: {
      title: 'Заказано кол-во материалов',
      description: 'Количество материалов, уже заказанных у поставщика.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalAddWaybill-MaterialsPlannedArrivalDateColumn"]'
    },
    content: {
      title: 'Планируемая дата прихода материала',
      description: 'Самая ранняя планируемая дата прихода материала.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-MaterialsSupplierOrdersColumn"]'
    },
    content: {
      title: 'Заказы поставщиков по материалам',
      description: 'Связанные заказы поставщикам для материалов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CancelButton"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает модальное окно без сохранения действий.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-RefreshButton"]' },
    content: {
      title: 'Обновить',
      description: 'Перезагружает данные комплектации и заказов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-PrintButton"]' },
    content: {
      title: 'Печать',
      description: `${tourActionDescriptions.printDirectly} В печатную форму попадёт текущий расчёт комплектации.`
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-ExcelExport"]' },
    content: {
      title: 'Экспорт в Excel',
      description: `${tourActionDescriptions.exportWithColumns} В файл попадёт расчёт комплектации.`
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalAddWaybill-CreateIncomeButton"]'
    },
    content: {
      title: 'Создать приход',
      description: 'Создает приходную накладную по выбранной комплектации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalAddWaybill-CompleteSetButton"]' },
    content: {
      title: 'Скомплектовать',
      description:
        'Создает набор из доступных комплектующих, если дефицита нет.'
    }
  }
];
