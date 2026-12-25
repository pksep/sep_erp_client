import excelExport from './excel-export/ru';
import { EnumOrderSuppliersItemStatus } from '@/components/Sclad/OrderSuppliers/enum';
import { MonthEnum, RecourcesEntityEnum } from '@/utils/enums';
import {
  ActionEntityTypes,
  EntityTypes,
  EnumRequisitesUserType,
  IzdType,
  StatusStockOrderEnum,
  statusWorkingsDeficit,
  EnumSubdivision,
  ProductionOperationType,
  StockOrderType
} from '@pksep/zod-shared';

export default {
  excelExport,
  views: {
    settings: {
      unitsOfMeasurement: 'Единицы измерения (изменено)',
      technologicalProcessOperations: 'Типы операций',
      priceHors: 'Стоимость норма-час',
      uthetWorkTime: 'Учёт рабочего времени'
    },
    racks: {
      title: 'Стеллажи',
      createTitle: 'Создать стеллаж',
      editTitle: 'Редактирование стеллажа'
    },
    buttons: {
      create: 'Создать',
      edit: 'Редактировать',
      archive: 'Архив'
    },
    profile: 'Мой профиль',

    deficits: {
      designation: 'Обозначение',
      name: 'Наименование',
      dueDate: 'Дата срочности',
      plannedDeliveryDate: 'Дата плановой отгрузки',
      deficit: 'Общий дефицит',
      searchPlaceholder: 'Поиск по обозначению и наименованию',
      potentialStock: 'Потребность...',
      potentialStockTooltip: 'Потребность по заказам склада',
      stock: 'Остаток',
      status: 'Статус',
      qwq: 'СВОЕ',
      qwqTooltip: 'Кол-во (по ум.=рекомендуемому кол-ву)',
      minStock: 'Мин. остаток',
      minStockTooltip: 'Минимальный остаток',
      recommendedStock: 'Рек. остаток',
      recommendedStockTooltip: 'Рекомендуемый остаток',
      timeNormPerUnit: 'Норма времени на одну единицу',
      orderedForProduction: 'Заказано на складе',
      actualStock: 'Реальный остаток...',
      actualStockTooltip:
        'Реальный остаток с учетом планируемых отгрузок и планируемого производства'
    },

    ostatkiPCBD: {
      title: 'Остатки продукции, сборок и деталей',
      additionToTitle: 'на складе'
    },
    assembly: {
      title: 'Сборка',
      placeholder: 'Поиск по обозначению и наименованию',
      tooltipPopover: 'Список заказов, документы и др.'
    },
    assemblySclad: {
      title: 'Заказ склада на сборку',
      tooltipPopover: 'Список заказов и др.'
    },
    movement: {
      title: 'Движение продукции и компонентов'
    }
  },
  userMenu: {
    profile: 'Профиль',
    qrAuth: 'Авторизация по QR',
    downloadChat: 'Скачать ЧАТ',
    theme: 'Темная тема',
    options: 'Настройки',
    help: 'Помощь',
    exit: 'Выход'
  },
  movementObject: {
    table: {
      dateTime: 'Дата и время создания',
      incoming: 'Приход',
      outgoing: 'Расход',
      balance: 'Остаток',
      base: 'Основание'
    }
  },
  modalWorkingOperations: {
    title: 'по операциям',
    [ProductionOperationType.metalworking]: 'Детали',
    [ProductionOperationType.assembly]: 'Сборочные единицы'
  },
  revision: {
    quantityShort: 'Кол-во:',
    title: 'Ревизия на складе',
    message:
      'Для того чтобы изменения применились, введите требуемое кол-во в столбец "Фактическое" и нажмите "Enter"',
    cbedTableTitle: '(Тип СБ)',
    detalTableTitle: '(Тип Д)',
    table: {
      quantity: 'Количество',
      type: 'Тип',
      search: 'Поиск по обозначению, артиклу и наименованию',
      searchNotProduct: 'Поиск по обозначению и наименованию',
      searchMaterial: 'Поиск по наименованию',
      factoryNumber: 'Артикул',
      designation: 'Обозначение',
      name: 'Наименование',
      current: 'Текущее',
      actual: 'Фактическое'
    },
    dialog: {
      title: 'Изменение количества',
      subtitle: 'Изменить количество на'
    },
    historyTable: {
      title: 'История изменений',
      responisble: 'Ответственный',
      was: 'Было',
      search: 'Поиск по наименованию',
      became: 'Стало',
      dateTime: 'Дата и время'
    }
  },
  tables: {
    product: {
      title: 'Изделие',
      placeholder: 'Поиск по обозначению, артикулу и наименованию'
    },
    cbed: {
      title: 'Сборочная единица (Тип СБ)',
      placeholder: 'Поиск по обозначению и наименованию'
    },
    detal: {
      title: 'Деталь (тип Д)'
    }
  },
  creator: {
    informationButton: {
      techProcess: 'Технологический процесс',
      costPrice: 'Себестоимость',
      changeHistory: 'История изменений',
      accessory: 'Принадлежность',
      publication: 'Публикация'
    },
    racks: {
      inputs: {
        deept: 'Глубина:',
        xSize: 'Кол-во полок:',
        ySize: 'Кол-во рядов:'
      },
      headerTitle: 'Ширина/Высота'
    }
  },
  roles: {
    title: {
      base: 'Базы',
      production: 'Произвоство',
      storage: 'Склад',
      others: 'Остальное',
      settings: 'Настройки'
    }
  },
  sclad: {
    menuDeficits: 'Дефициты',
    menuOrdersAndIncoming: 'Заказы/Приходы',
    menuComplectation: 'Комплектация',
    menuShipmentsAndConsumption: 'Отгрузки/Расходы',
    menuOnlineBoard: 'Онлайн табло',
    menuAnalysis: 'Анализ',
    actions: 'История действий',
    deficit: 'Дефицит продукции',
    assemblies: 'Дефицит сборочных единиц',
    partsDeficit: 'Дефицит деталей',
    balances: 'Остатки продукции, сборок и деталей на складе',
    revision: 'Ревизия',
    movement: 'Движение Изд. Сб. Д',
    materialdeficit: 'Дефицит материалов',
    balancesInStock: 'Остатки материалов на складе',
    materialPurchaseRequests: 'Заявки на закупку',
    suppliers: 'Заказаны у поставщиков',
    transit: 'Заказано/ В пути',
    shipped: 'Отгруженные заказы',
    metalworking: 'Заказ склада на металлообработку',
    stockOrder: 'Заказ склада на сборку',
    consumption: 'Среднестатистическое потребление/Расход всего',
    racks: 'Стеллажи',
    warehouse: 'Приход на склад от поставщиков и производства',
    consumptionFromWarehouse: 'Расход со склада',
    office: 'Перемещение: склад/производство/офис',
    wasteWarehouse: 'Склад отходов',
    shipmentTasks: 'Задачи на отгрузку',
    shortageOnPlan: 'Дефицит материалов на план (металлообработка)',
    deficitPerPlan: 'Дефицит материалов на план (сборка)',
    profileCutting: 'Резка круга/профиля',
    sheetCutting: 'Резка листа',
    assemblyMetalworking: 'Комплектация металлообработки',
    kittingPerPlan: 'Комплектация сборок на план',
    kittingToPlan: 'Комплектация изделий на план',
    sets: 'Скомплектованные наборы',
    productWarehouse: 'Склад продукции',
    materialsWarehouse: 'Склад Материалы',
    planRequirements: 'Потребности на план',
    metalworkingEquipment: 'Комплектация металлообработки',
    assemblyAndProduct: 'Комплектация Сборок и Изделий',
    onlineBoard: 'Онлайн табло',
    onlineBoardProduction: 'Онлайн табло по ПЗ'
  },
  settings: {
    staff: 'Сотрудники',
    measurement: 'Eдиницы измерения',
    blanks: 'Базы материалов. мат. для заготовок',
    purchased: 'База материалов. покупные детали',
    consumables: 'Базы материалов. расходные материалы',
    processOperations: 'Типы операций',
    equipment: 'База инструмента и оснастки',
    equipmentBase: 'База оборудования',
    nonProduction: 'База непроизв. техники и инвентаря',
    shortage: 'Дефицит на складе',
    workingTime: 'Учет рабочего времени',
    roles: 'Роли пользователей',
    positions: 'Должности сотрудников',
    hourlyRate: 'Стоимость норма-часа',
    settings: 'Сохранение баз данных, настроек, истории действий',
    action: 'История изменений',
    notifications: 'Настройки уведомлений',
    exception: 'Исключения'
  },
  leftMenu: {
    generalPage: 'Главная',
    products: 'продукция НПО Автомотив',
    results: 'Результаты работы',
    timeTracking: 'Учёт времени',
    projects: 'Проекты',
    crm: 'CRM',
    crmPanel: 'Панель',
    crmDeals: 'Сделки',
    crmLeads: 'Обращения',
    calendar: 'Календарь',
    knowledgeBase: 'База знаний',
    tasks: 'Задачи',
    unitDatabase: 'База сборочных единиц',
    partsDatabase: 'База продукции',
    material: 'База материалов',
    equipment: 'База инструмента и оснастки',
    base: 'База оборудования',
    machinery: 'База техники и инвентаря',
    supplier: 'База поставщиков',
    buyer: 'База покупателей',
    file: 'База файлов',
    issueShipments: 'Задачи на отгрузку',
    warehouse: 'Склад',
    production: 'Производство',
    productionModel: 'Симуляция',
    actions: 'Действия',
    waste: 'Отходы',
    writeOff: 'Списание',
    archive: 'Архив',
    contacts: 'База контактов',
    companies: 'База компаний',
    basics: 'Основное',
    bases: 'Базы',
    other: 'Остальное'
  },
  notifications: {
    title: 'Настройки уведомлений',
    domains: {
      erp: 'ERP'
    },
    events: {
      assigned: 'Меня назначили ответственным',
      moved: 'Мою задачу переместили',
      commented: 'К моей задаче добавили комментарий',
      create: 'Создание',
      change: 'Обновление',
      ban: 'Удаление',
      info: 'Информация'
    },
    update: 'Сохранить',
    success: 'Настройки уведомлений успешно сохранены',
    error: 'Не удалось сохранить настройки уведомлений',
    serviceLoadingError:
      'Не удалось загрузить настройки уведомлений. Проверьте подключение к сервису',
    role: 'Роль:',

    groups: {
      base: 'Базы',
      settings: 'Настройки'
    }
  },
  production: {
    metalworking: 'Металлообработка',
    assembly: 'Сборка'
  },
  metalloworkingTable: {
    calculatedStartTimeDelay: 'Просрочка расчётного начала работ, чч:мм',
    export: {
      title: 'Металлообработка'
    },
    number: '№',
    name: 'Наименование',
    designation: 'Обозначение',
    image: 'Изображение',
    timeToProduction: 'Время на изготовление, чч:мм',
    material: 'Материал',
    workpieceParameters: 'Параметры заготовки',
    dateShipment: 'Дата плановой отгрузки',
    dateByUrgency: 'Дата по срочности',
    ordered: 'Заказано',
    demand: 'Потребность...',
    minRemainingDeficit: 'Дефицит с учетом...',
    countOnWarehouse: 'Кол-во на складе',
    operations: 'Операции',
    orderedByProduction: 'Заказано по ПЗ',
    waste: 'Отходы (стружка), кг',
    readness: 'Готовность в %',
    calculatedCreateTime: 'Расчётная дата изготовления',
    complectataionReadiness: 'Готовность к комплектации',
    warehouseReadinessDate: 'Дата требуемой готовности склада',
    requiredDate: 'Требуемое время готовности',
    calculateNeedsTime: 'Требуемое время готовности'
  },
  workType: {
    objectives: 'Задачи',
    tasksForMe: 'Задачи для меня',
    tasksFromMe: 'Задачи от меня',
    followUp: 'Контроль выполнения',
    companyWideTasks: 'Общецеховые задачи'
  },
  tableOperation: {
    placeholder: 'Поиск по обозначению и наименованию',
    number: '№',
    createMark: 'Создать отметку',
    image: 'Изображение',
    articl: 'Обозначение',
    type: 'Тип',
    name: 'Наименование',
    count: 'Заказано на складе',
    dateByUrgency: 'Дата по срочности',
    datePlanOrdered: 'Дата плановой отгрузки',
    operation: 'Операции',
    status: 'Статус',
    maked: 'Сделано, шт',
    remainder: 'Осталось, шт',
    timeNorm: 'Норма времени',
    marks: 'Отметка о выполнении',
    preTime: 'Подг.',
    preTimeTooltip: 'Подготовительное',
    auxTime: 'Всп.',
    auxTimeTooltip: 'Вспомогательное',
    mainTime: 'Осн.',
    mainTimeTooltip: 'Основное',
    dateExecution: 'Дата исполнения',
    countOfComplete: 'Кол-во сделано',
    executor: 'Исполнитель'
  },
  assembleTable: {
    export: {
      title: 'Сборка'
    },
    number: '№',
    image: 'Изображение',
    type: 'Тип',
    designation: 'Обозначение',
    name: 'Наименование',
    orderedByPz: 'Заказано по ПЗ',
    ordered: 'Заказано на складе',
    startTime: 'Начало работ',
    workStartReadinessDelay: 'Просрочка готовности начала работ, чч:мм',
    calculateNeedsTime: 'Требуемое время готовности',
    calculatedCreateTime: 'Расчётная дата изготовления',
    complectataionReadiness: 'Готовность к комплектации',
    calculatedStartTimeDelay: 'Просрочка расчётного начала работ, чч:мм',
    productionDelay: 'Просрочка изготовления, чч:мм',
    dateByUrgency: 'Дата по срочности',
    datePlanOrdered: 'Дата плановой отгрузки',
    orderDemand: 'Потребность по заказам склада и покупателя',
    orderDemandTooltip: 'Потребность по заказам склада или покупателя',
    deficit: 'Дефицит',
    deficitTooltip: 'Дефицит с учётом минимального остатка',
    countOfSclad: 'Кол-во',
    operations: 'Операции',
    completionPercent: 'Готовность в %',
    quantityToComplect: 'Готово к комплект...',
    quantityToComplectLong: 'Готово к комплектации',
    completionToBuild: 'Готовность к сборке...',
    completionToBuildTooltip: `Готовность к сборке (Кол-во на складе/кол-во на сборке)`,
    timeComplete: 'Время на сборку, чч:мм',
    readinessToComplectation: 'Готово к комплектации',
    warehouseReadyDate: 'Дата требуемой готовности склада'
  },
  fileTable: {
    number: '№',
    type: 'Тип',
    name: 'Наименование',
    date: 'Дата',
    description: 'Примечание'
  },
  baseModal: {
    add: 'Добавить',
    cancel: 'Отменить',
    boxTable: {
      designation: 'Обозначение',
      name: 'Наименование',
      ez: 'ЕИ',
      count: 'Количество',
      remove: ''
    }
  },
  workStatus: {
    data: 'Дата задачи',
    daysLeft: 'Осталось дней',
    Source: 'Источник',
    Controller: 'Контролер',
    Note: 'Примечание',
    ExecuteTo: 'Выполнить до',
    Status: 'Статус'
  },
  typeUnits: {
    'technical units': 'Технические единицы',
    'economic units': 'Экономические единицы',
    'volume units': 'Единицы объёма',
    'area units': 'Единицы площади',
    'time units': 'Единицы времени',
    'length units (length l width a height b)':
      'Единицы длины (Длина L Ширина A Высота B)',
    'mass units': 'Единицы массы',
    'quantitative units': 'Количественные единицы'
  },
  unitDefignation: {
    m2: 'м2',
    d: 'дн (дни)',
    m: 'м',
    mm: 'мм',
    kg: 'кг',
    'kg/m3': 'кг/м3',
    pcs: 'шт',
    l: 'л',
    m3: 'м3',
    'square meter': 'Квадратный метр',
    day: 'День',
    meter: 'Метр',
    millimeter: 'Миллиметр',
    kilogram: 'Килограмм',
    'kg per cubic meter': 'Килограмм на кубический метр',
    piece: 'Штука',
    liter: 'Литр',
    'cubic meter': 'Кубический метр',
    'full record': 'Полная запись',
    'short record': 'Краткая запись'
  },
  entityNames: {
    type_equipment: 'Тип оборудования',
    subtype_equipment: 'Подтип оборудования',
    type_instrument: 'Тип инструмента',
    subtype_instrument: 'Подтип инструмента',
    type_inventary: 'Тип инвентаря',
    subtype_inventary: 'Подтип инвентаря',
    board: 'Доска задач',
    all: 'Все',
    [ActionEntityTypes.production_operation_positions]:
      'Производственная операция',
    [ActionEntityTypes.product]: 'Изделие',
    [ActionEntityTypes.cbed]: 'Сборочная единица',
    [ActionEntityTypes.rack]: 'Стеллаж',
    [ActionEntityTypes.tools]: 'Инструменты',
    [ActionEntityTypes.shcomplit]: 'Отгрузка покупателю',
    [ActionEntityTypes.detal]: 'Деталь',
    [ActionEntityTypes.equipment]: 'Оборудование',
    [ActionEntityTypes.provider]: 'Поставщик',
    [ActionEntityTypes.document]: 'Документ',
    [ActionEntityTypes.document_folder]: 'Папка',
    [ActionEntityTypes.material]: 'Материалы',
    [ActionEntityTypes.instrument]: 'Инструмент',
    [ActionEntityTypes.tech_process]: 'Технологический процесс',
    [ActionEntityTypes.buyer]: 'Покупатель',
    [ActionEntityTypes.inventary]: 'Инвентарь',
    [ActionEntityTypes.shipment]: 'Задача на отгрузку',
    [ActionEntityTypes.metaloworking]: 'Металлообработка',
    [ActionEntityTypes.ass]: 'Сборка',
    [ActionEntityTypes.assembly_kit]: 'Комплект сборки',
    [ActionEntityTypes.stock_order]: 'Заказ на склад',
    [ActionEntityTypes.stock_order_item]: 'Элемент заказа на склад',
    [ActionEntityTypes.operation]: 'Операция',
    [ActionEntityTypes.mark]: 'Отметка о выполнении',
    [ActionEntityTypes.user]: 'Пользователь',
    [ActionEntityTypes.role]: 'Роль',
    [ActionEntityTypes.issue]: 'Задача',
    [ActionEntityTypes.movement_object]: 'Объект перемещения',
    [ActionEntityTypes.waybill]: 'Приход на склад',
    [ActionEntityTypes.deliveries]: 'Поставки',
    [ActionEntityTypes.production_task]: 'Производственная задача',
    [ActionEntityTypes.type_operation]: 'Тип операции',
    [ActionEntityTypes.contact]: 'Контакт',
    [ActionEntityTypes.company]: 'Компания',
    [ActionEntityTypes.revision]: 'Ревизия',
    [ActionEntityTypes.type_material]: 'Тип материала',
    [ActionEntityTypes.subtype_material]: 'Подтип материала'
  },
  operation: {
    number: '№',
    image: 'Изображение',
    designation: 'Обозначение',
    name: 'Наименование',
    count: 'Кол-во, шт',
    dateShipment: 'Дата плановой отгрузки',
    parametrs: 'Параметры заготовки',
    workpiece: 'Заготовка',
    operations: 'Операции',
    prevOperation: 'Предыдущая операция',
    status: 'Статус',
    complited: 'Сделано, шт',
    remaining: 'Осталось, шт',
    standartTime: 'Норма времени',
    dataExecution: 'Дата исполнения',
    executer: 'Исполнитель',
    worked: 'Отработано, шт',
    orderedByProduction: 'Заказано по ПЗ',
    calculatedCreateTime: 'Требуемое время готовности',
    calculateNeedsTime: 'Расчётная дата изготовления',
    nextOperation: 'Следущая операция',
    childrenCalculateNeedsTime: 'Готовность к комплектации',
    calculatedStartTimeDelay: 'Просрочка расчётного начала работ, чч:мм'
  },
  entityTypes: {
    [EntityTypes.product]: 'Изделие',
    [EntityTypes.cbed]: 'Сборки',
    [EntityTypes.detal]: 'Детали',
    [EntityTypes.material]: 'Материалы'
  },
  revisionEntityTypes: {
    product: 'Изделие',
    cbed: 'Сборки',
    detal: 'Детали',
    material: 'Материалы',
    instrument: 'Инструмент',
    equipment: 'Оборудование',
    inventary: 'Техника и инвентарь'
  },
  staff: {
    table: {
      headers: {
        tabel: 'Табельный номер',
        jobTitle: 'Должность',
        fullName: 'ФИО'
      }
    },
    requisites: {
      [EnumRequisitesUserType.addres]: 'Постоянный адрес проживания',
      // функция транслита работает только в нижнем регистре
      [EnumRequisitesUserType.adressProps.toLowerCase()]: 'Адрес по прописке',
      [EnumRequisitesUserType.email]: 'Эл. почта',
      [EnumRequisitesUserType.phone]: 'Телефон',
      workphone: 'Рабочий телефон',
      [EnumRequisitesUserType.telegram]: 'Телеграм',
      [EnumRequisitesUserType.other]: 'Остальное'
    }
  },
  dialogButtons: {
    approve: 'Да',
    exit: 'Нет'
  },
  technologicalProcessOperations: {
    table: {
      headers: {
        nameOperation: 'Наименование операции',
        accounting: 'Учёт выработки сотрудником в нормо-часах',
        others: 'Прочие параметры',
        preparatory: 'Подготовительное',
        auxiliary: 'Вспомогательное',
        main: 'Основное',
        cutCicrle: 'Резка круга/профиля',
        cutList: 'Листовая резка',
        responsible: 'Ответственные лица',
        usedInSections: 'Используется в секциях',
        metalworking: 'Металлообработка',
        assembly: 'Сборка',
        stock: 'Склад'
      }
    }
  },
  uthetWorkTime: {
    table: {
      headers: {
        mounth: 'Месяц',
        countWorkDay: 'Кол-во рабочих дней',
        workHours: 'Рабочие часы'
      }
    }
  },
  months: {
    [MonthEnum.january]: 'Январь',
    [MonthEnum.february]: 'Февраль',
    [MonthEnum.march]: 'Март',
    [MonthEnum.april]: 'Апрель',
    [MonthEnum.may]: 'Май',
    [MonthEnum.june]: 'Июнь',
    [MonthEnum.july]: 'Июль',
    [MonthEnum.august]: 'Август',
    [MonthEnum.september]: 'Сентябрь',
    [MonthEnum.october]: 'Октябрь',
    [MonthEnum.november]: 'Ноябрь',
    [MonthEnum.december]: 'Декабрь'
  },
  ostatki: {
    table: {
      designation: 'Обозначение',
      articl: 'Артикул',
      name: 'Наименование',
      stock: 'Кол-во',
      plannedArrival: 'Заказано на складе',
      inKits: 'В наборах'
    }
  },
  parentFilter: {
    buttons: {
      chooseObject: 'Выбрать объект',
      clear: 'Сбросить'
    },
    description: 'Ничего не выбрано. Нажмите «Выбрать объект», чтобы добавить.',
    table: {
      name: 'Наименование',
      designation: 'Обозначение',
      rowTitle: {
        product: 'Изделие',
        cbed: 'Сборка',
        detal: 'Деталь'
      }
    }
  },
  resultWork: {
    table: {
      tabelNumber: 'Табельный номер',
      employee: 'Сотрудник',
      date: 'Дата',
      operation: 'Операция',
      essence: 'Сущность',
      timeInMark: 'Время в отметке чч:мм',
      oneItem: 'За 1 шт.',
      party: 'За партию',
      allTime: 'Всего чч:мм',
      image: 'Изображение',
      type: 'Тип',
      name: 'Наименование',
      designation: 'Обозначение',
      quantity: 'Кол-во',
      preTime: 'Подг. вр., чч:мм',
      preTimeFull: 'Подготовительное время чч:мм',
      auxTime: 'Всп.\u00A0 вр., чч:мм',
      auxTimeFull: 'Вспомогательное время чч:мм',
      machTime: 'Маш. вр., чч:мм',
      machTimeFull: 'Машинное время чч:мм'
    }
  },
  orderFilter: {
    title: 'Фильтр по заказу',
    chips: {
      shipment: 'Задачи на отгрузку',
      storage: 'Заказы склада'
    },
    table: {
      headers: {
        order: 'Заказ покупателя из задач на отгрузку',
        storage: 'Заказ склада',
        planeDate: 'Дата требуемой готовности склада'
      },
      placeholder: {
        search: 'Поиск по номеру заказа'
      }
    },
    tooltip: {
      resetLabel: 'Сначала нужно выбрать позицию',
      table: {
        headers: {
          product: 'Изделие',
          buyer: 'Покупатель'
        }
      }
    }
  },
  archiveTable: {
    categories: {
      [ActionEntityTypes.product]: 'Изделие',
      [ActionEntityTypes.cbed]: 'Сборки',
      [ActionEntityTypes.detal]: 'Детали',
      [ActionEntityTypes.material]: 'Материалы',
      [ActionEntityTypes.instrument]: 'Инструмент и оснастка',
      [ActionEntityTypes.inventary]: 'Техника и инвентарь',
      [ActionEntityTypes.equipment]: 'Оборудование',
      [ActionEntityTypes.document]: 'Файлы',
      [ActionEntityTypes.user]: 'Пользователи'
    },
    placeholders: {
      [ActionEntityTypes.product]:
        'Поиск по обозначению, артиклу и наименованию',
      [ActionEntityTypes.user]: 'Поиск по инициалам',
      designationAndName: 'Поиск по обозначению и наименованию',
      name: 'Поиск по наименованию'
    },
    name: 'Наименование',
    designation: 'Обозначение',
    articl: 'Артикул',
    type: 'Тип',
    tabel: 'Табельный номер',
    initial: 'Инициалы',
    roleName: 'Должность',
    updatedAt: 'Дата',
    number: '№',
    description: 'Примечание'
  },
  comingToSclad: {
    filters: {
      provider: 'Поставщик'
    },
    table: {
      headers: {
        numberWaybill: '№ Накладной',
        dateArrival: 'Дата прихода',
        numberOrder: '№ Заказа',
        provider: 'Поставщик',
        cause: 'Основание',
        sum: 'Сумма,руб'
      },
      search: {
        placeholder: 'Поиск по обозначению и наименованию'
      },
      tooltips: {
        popover: 'Примечание',
        count: 'Кол-во',
        note: 'Примечание',
        table: {
          headers: {
            designation: 'Обозначение',
            name: 'Наименование',
            um: 'ЕИ',
            count: 'Кол-во',
            note: 'Примечание',
            type: 'Тип',
            sum: 'Сумма',
            totalSum: 'Общая сумма'
          }
        }
      },
      providers: {
        metalloworking: 'Металлообработка',
        assembly: 'Сборка',
        warehouse: 'Склад',
        company: 'Компания'
      },
      popover: {
        note: 'Примечание'
      }
    },
    buttons: {
      print: 'Печать',
      parish: 'Создать приход'
    }
  },
  orderToWay: {
    table: {
      headers: {
        number: '№ Заказа',
        dataCreate: 'Дата создания',
        provider: 'Поставщик',
        nameProveder: 'Наименование поставщика',
        numberWaybillAndDate: '№ Счета и дата',
        sum: 'Сумма,руб'
      },
      search: {
        placeholder: 'Поиск по номеру заказа, обозначению и наименованию'
      },
      body: {
        names: {
          metalloworking: 'Металлообработка',
          assembly: 'Сборка'
        },
        providerType: {
          [StockOrderType.metall]: 'Металлообработка',
          [StockOrderType.ass]: 'Сборка'
        }
      },
      tooltip: {
        table: {
          headers: {
            designation: 'Обозначение',
            name: 'Наименование',
            um: 'ЕИ',
            count: 'Кол-во',
            note: 'Примечание',
            sum: 'Сумма',
            totalSum: 'Общаая сумма'
          }
        }
      }
    }
  },
  entityType: {
    [EntityTypes.cbed]: 'СБ',
    [EntityTypes.detal]: 'Деталь',
    [EntityTypes.material]: 'Материал',
    [EntityTypes.product]: 'ИЗД'
  },
  stockOrder: {
    complectTable: {
      headers: {
        number: '№ заказа',
        designation: 'Обозначение',
        name: 'Наименование',
        status: 'Статус',
        numberInOrder: 'Кол-во в задании',
        numberDone: 'Кол-во сделанных'
      },
      selectDiabled: 'Эта позиция уже в архиве'
    },
    status: {
      [StatusStockOrderEnum.ready]: 'Готово',
      [StatusStockOrderEnum.ordered]: 'Заказано',
      [StatusStockOrderEnum.archive]: 'В архиве'
    }
  },
  orderList: {
    title: 'Список заказов',
    table: {
      headers: {
        number: '№ Заказа',
        dateOrder: 'Дата заказа',
        lastOrderChange: 'Последнее изменение заказа',
        requiredTime: 'Требуемое время готовности',
        datePlane: 'Дата плановой отгрузки',
        warehouseReadinessDate: 'Дата требуемой готовности склада',
        countProduct: 'Кол-во на заказ',
        countTask: 'Кол-во на заказ',
        deficit: 'Дефицит на заказ',
        arrivedOnOrder: 'Оприходавано по заказу',
        pz: 'Сделано в ПЗ',
        dateCreate: 'Дата создания',
        countDelivery: 'Кол-во материалов на заказ',
        shippedDelivery: 'Оприходавано по заказу',
        provider: 'Поставщик',
        measurementUnit: 'ЕИ',
        parentNumber: '№',
        parentName: 'Наименование',
        parentDesignation: 'Обозначение',
        parentPhoto: 'Фото',
        productionTaskNumber: '№ ПЗ',
        parentProductionTaskNeed: 'Потребность текущей сущности',
        parentProductionTaskDeficit: 'Дефицит'
      }
    },
    info: {
      cbed: 'Для сборки',
      detal: 'Для Детали',
      product: 'Для изделия',
      material: 'Для материала',
      designation: 'Обозначение',
      demandByStorageOrder: 'Потребность по заказам склада',
      quantityInStock: 'Количество на складе',
      quantityInKit: 'В наборах',
      freeQuantity: 'Свободное кол-во'
    },
    blockTitle: {
      customerOrder: 'Заказы покупателей',
      storageOrder: 'Заказы склада',
      parentStorageOrder: 'Заказы склада родителей',
      parentProductionTasks: 'ПЗ сборки родителей',
      productionTasks: 'Производственные задания',
      deliveries: 'Поставки'
    },
    summary: {
      title: 'Сводная таблица',
      loading: 'Загрузка...',
      headers: {
        productionTaskNumber: '№ ПЗ',
        quantityByProductionTask: 'Кол-во по ПЗ',
        firstPlanReadyDate: 'Дата требуемой готовности по ПЗ',
        positionNumber: '№',
        parentPTNumber: '№ ПЗ по родителю',
        parentPTQuantity: 'Кол-во на заказ по ПЗ родителя',
        parentPTNeed: 'Потребность по ПЗ',
        customerOrderNumber: '№ Заказа покупателя (ЗП)',
        quantityByCustomerOrder: 'Кол-во на заказ по ЗП',
        customerOrderNeed: 'Потребность по ЗП',
        stockOrderNumber: '№ Заказа склада (ЗС)',
        quantityByStockOrder: 'Кол-во на заказ по ЗС',
        stockOrderNeed: 'Потребность',
        requiredReadinessTime: 'Требуемое время готовности',
        parentProductionTaskRequiredReadyDate:
          'Требуемое время готовности по ПЗ',
        customerOrderRequiredReadyDate: 'Требуемое время готовности по ЗП',
        warehouseReadinessDate: 'Дата требуемой готовности',
        deficitWithPlannedIncoming: 'Дефицит с план. приходом',
        plannedIncoming: 'Планируемый приход',
        deficit: 'Дефицит'
      }
    },
    totals: {
      total: 'Всего',
      totalByOrders: 'Всего по заказам',
      remaining: 'Осталось сделать',
      onTheWay: 'В пути',
      totalPieces: 'Всего (шт)',
      onTheWayPieces: 'В пути (шт)'
    },

    empty: {
      order: 'Заказов нет',
      tasks: 'Производственных заданий нет',
      delivery: 'Поставок нет'
    }
  },
  exportTable: {
    pdf: {
      title: 'Выбор столбцов',
      description: 'Укажите какие столбцы будут видны при печати'
    },
    headerName: 'Наименование столбцов',
    searchPlaceholder: 'Поиск по наименованию',
    buttons: {
      cancel: 'Отменить',
      print: 'Печать'
    }
  },
  deficit: {
    detal: {
      filters: {
        titles: {
          status: 'Статус',
          deficit: 'Дефициты'
        }
      },
      table: {
        headers: {
          designation: 'Обозначение',
          name: 'Наименование',
          datePlane: 'Дата плановой отгрузки',
          deficit: 'Общий дефицит',
          orderDemand: 'Потребность...',
          balance: 'Кол-во',
          status: 'Статус',
          minBalance: 'Мин. остаток',
          recommendedBalance: 'Рек. остаток',
          CNC: 'ЧПУ',
          standartTimePerUnit: 'Норма времени на одну единицу чч:мм.',
          count: 'СВОЕ',
          orderFromProduction: 'Заказано на складе',
          deficitTakingIntoAccount: 'Дефицит с учетом произв.',
          realBalance: 'Реальный остаток...'
        },
        search: {
          placeholder: 'Поиск по обозначению и наименованию'
        },
        cnc: {
          yes: 'Да',
          no: 'Нет'
        },
        actions: {
          order: 'Список заказов',
          note: 'Примечание',
          techProcess: 'Тех. процесс'
        },
        tooltip: {
          orderDemand: 'Потребность по заказам склада',
          minBalance: 'Минимальный остаток',
          recommendedBalance: 'Рекомендуемый остаток',
          count: 'Кол-во (по ум.=рекомендуемому кол-ву)',
          realBalance:
            'Реальный остаток с учетом планируемых отгрузок и планируемого производства',
          orderNote: 'Список заказов, примечание и др.'
        },
        status: {
          [statusWorkingsDeficit.notOrder]: 'Не заказано',
          [statusWorkingsDeficit.order]: 'Заказано'
        }
      },
      buttons: {
        putIntoProduction: 'Запустить в производство'
      }
    },
    izd: {
      filters: {
        titles: {
          status: 'Статус',
          deficit: 'Дефицит'
        }
      },
      table: {
        headers: {
          designation: 'Обозначение',
          article: 'Артикул',
          name: 'Наименование',
          datePlane: 'Дата плановой отгрузки',
          deficit: 'Общий дефицит',
          orderDemand: 'Потребность...',
          balance: 'Кол-во',
          status: 'Статус',
          minBalance: 'Мин. остаток',
          recommendedBalance: 'Рек. остаток',
          standartTimePerUnit: 'Норма времени на одну единицу чч:мм.',
          count: 'СВОЕ',
          orderFromProduction: 'Заказано на складе',
          realBalance: 'Реальный остаток...'
        },
        search: {
          placeholder: 'Поиск по артиклу или наименованию'
        },
        tooltip: {
          orderDemand: 'Потребность по заказам покупателя',
          minBalance: 'Минимальный остаток',
          recommendedBalance: 'Рекомендуемый остаток',
          count: 'Кол-во (по ум.=рекомендуемому кол-ву)',
          realBalance:
            'Реальный остаток с учетом планируемых отгрузок и планируемого производства',
          orderNote: 'Список заказов, примечание'
        },
        actions: {
          order: 'Список заказов',
          note: 'Примечание'
        },
        status: {
          [statusWorkingsDeficit.notOrder]: 'Не заказано',
          [statusWorkingsDeficit.order]: 'Заказано'
        }
      }
    }
  },
  startProduction: {
    title: 'Запустить в производство',
    info: {
      dateOrder: 'Дата заказа',
      numberOrder: '№ заказа'
    },
    table: {
      headers: {
        type: 'Тип',
        designation: 'Обозначение',
        name: 'Наименование',
        quantityByCustomerOrders: 'Кол-во по заказам покупателя',
        recommendationForOrdering: 'Рекомендации к заказу',
        myQuantity: 'Свое кол-во'
      },
      placeholder: 'Поиск по номеру заказа',
      types: {
        [IzdType.cbed]: 'Сборка',
        [IzdType.detal]: 'Деталь',
        [IzdType.product]: 'Изделие'
      }
    },
    textarea: {
      placeholder: 'Введите примечание'
    },
    blockTitle: {
      complectation: 'Комплектация',
      description: 'Описание/Примечание'
    },
    buttons: {
      cancel: 'Отменить',
      intoProduction: 'В производство'
    }
  },
  functions: {
    copyToClipboard: {
      element: 'Элемент',
      message: 'был скопирован',
      error: 'Ошибка при копировании'
    }
  },
  orderComplit: {
    table: {
      headers: {
        dateShipment: 'Дата фактической отгрузки',
        numberShipment: '№ Отгрузки',
        buyer: 'Покупатель',
        numberOrder: '№ заказа и дата',
        article: 'Артикул',
        name: 'Наименование изделия'
      },
      search: {
        placeholder: 'Поиск по номеру заказа и наименованию'
      },
      tooltip: {
        note: 'Примечание',
        complectation: 'Комплектация'
      },
      popover: {
        note: 'Примечание',
        complectation: 'Комплектация'
      }
    }
  },
  recources: {
    [RecourcesEntityEnum.mat]: 'Материал',
    [RecourcesEntityEnum.material]: 'Материал',
    [RecourcesEntityEnum.instrument]: 'Инструмент',
    [RecourcesEntityEnum.inventary]: 'Техника',
    [RecourcesEntityEnum.equipment]: 'Оборудование'
  },
  userBlock: {
    subdivision: {
      [EnumSubdivision.Metaloworking]: 'Металлообработка',
      [EnumSubdivision.Assemble]: 'Сборка',
      [EnumSubdivision.Sclad]: 'Склад'
    }
  },
  orderSuppliers: {
    table: {
      status: {
        [EnumOrderSuppliersItemStatus.shipped]: 'Отгружено',
        [EnumOrderSuppliersItemStatus.archive]: 'В архиве',
        [EnumOrderSuppliersItemStatus.ordered]: 'В пути',
        [EnumOrderSuppliersItemStatus.overdue]: 'Просрочено'
      }
    }
  }
};
