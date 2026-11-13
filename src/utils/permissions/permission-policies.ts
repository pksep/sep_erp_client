import type {
  IPermissionRequirement,
  TPermissionPolicy
} from '@/stores/interfaces/permissions/interface';
import { SystemRoleIdEnum } from '@/stores/interfaces/permissions/interface';
import type { IWarehouseStockOrderPermissions } from '@/utils/permissions/interface/warehouse-stock-order-permissions.interface';
import {
  ActionEntityTypes,
  IzdType,
  ModuleIncludeForDocumentEnum
} from '@pksep/zod-shared';

/** Разрешение на просмотр общей базы файлов. */
export const FILE_LIBRARY_VIEW_PERMISSION = {
  resource: 'files.library',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешение на создание документа непосредственно в общей базе файлов. */
export const FILE_LIBRARY_CREATE_PERMISSION = {
  resource: 'files.library',
  action: 'create'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение документа в общей базе файлов. */
export const FILE_LIBRARY_UPDATE_PERMISSION = {
  resource: 'files.library',
  action: 'update'
} as const satisfies IPermissionRequirement;

const DOCUMENT_ENTITY_BY_ATTACHMENT_RESOURCE: Readonly<
  Record<string, ModuleIncludeForDocumentEnum>
> = {
  'files.attachments.product': ModuleIncludeForDocumentEnum.product,
  'files.attachments.cbed': ModuleIncludeForDocumentEnum.cbed,
  'files.attachments.detal': ModuleIncludeForDocumentEnum.detal,
  'files.attachments.material': ModuleIncludeForDocumentEnum.material,
  'files.attachments.company': ModuleIncludeForDocumentEnum.company,
  'files.attachments.equipment': ModuleIncludeForDocumentEnum.equipment,
  'files.attachments.instrument': ModuleIncludeForDocumentEnum.instrument,
  'files.attachments.inventory': ModuleIncludeForDocumentEnum.inventary,
  'files.attachments.user': ModuleIncludeForDocumentEnum.user,
  'files.attachments.waybill': ModuleIncludeForDocumentEnum.waybill
};

/**
 * Возвращает серверный тип сущности для ресурса файлового редактора.
 * @param permissionResource Код ресурса разрешения вложений.
 * @returns Тип сущности либо undefined для ещё не подключённого редактора.
 */
export const getDocumentEntityTypeByPermissionResource = (
  permissionResource?: string
): ModuleIncludeForDocumentEnum | undefined => {
  // Используем единую таблицу, включая историческое различие inventory/inventary.
  return permissionResource
    ? DOCUMENT_ENTITY_BY_ATTACHMENT_RESOURCE[permissionResource]
    : undefined;
};

/**
 * Формирует правило выбора существующего файла из общей базы.
 * @param permissionResource Код разрешения вложений текущей сущности.
 * @returns Просмотр базы и, для покрытого редактора, право прикрепления.
 */
export const getAddFromFileLibraryPolicy = (
  permissionResource?: string
): TPermissionPolicy => {
  // Неподключённый редактор всё равно не должен открывать закрытую базу файлов.
  if (!permissionResource) return FILE_LIBRARY_VIEW_PERMISSION;

  // Выбор из базы одновременно читает библиотеку и изменяет вложения сущности.
  return {
    allOf: [
      FILE_LIBRARY_VIEW_PERMISSION,
      { resource: permissionResource, action: 'attach' }
    ]
  };
};

/** Разрешение на просмотр главной страницы. */
export const HOME_VIEW_PERMISSION = {
  resource: 'general.home',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешение на просмотр результатов выполненных работ. */
export const WORK_RESULTS_VIEW_PERMISSION = {
  resource: 'general.work-results',
  action: 'view',
  reason:
    'Раздел заблокирован: у текущей роли нет разрешения на просмотр результатов работы'
} as const satisfies IPermissionRequirement & Readonly<{ reason: string }>;

/** Отдельное разрешение на страницу учёта времени. */
export const TIME_TRACKING_VIEW_PERMISSION = {
  resource: 'general.time-tracking',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Независимое управление добавлением самостоятельных записей времени. */
export const TIME_TRACKING_CREATE_PERMISSION = {
  resource: 'general.time-tracking',
  action: 'create'
} as const satisfies IPermissionRequirement;

/** Разрешение на просмотр истории изменений. */
export const ACTION_HISTORY_VIEW_PERMISSION = {
  resource: 'control.actions',
  action: 'view',
  reason:
    'Кнопка заблокирована: у текущей роли нет разрешения на просмотр истории изменений'
} as const satisfies IPermissionRequirement & Readonly<{ reason: string }>;

/** Разрешение на просмотр производственных заданий и их подробной информации. */
export const PRODUCTION_TASKS_VIEW_PERMISSION = {
  resource: 'production.tasks',
  action: 'view',
  reason:
    'Кнопка заблокирована: у текущей роли нет разрешения на просмотр производственных заданий'
} as const satisfies IPermissionRequirement & Readonly<{ reason: string }>;

/** Межпроектная загрузка доступна читателям производства или ПЗ без участия в проектах. */
export const EXECUTOR_PLANNING_VIEW_POLICY = {
  anyOf: [
    { resource: 'production.overview', action: 'view' },
    PRODUCTION_TASKS_VIEW_PERMISSION
  ]
} as const satisfies TPermissionPolicy;

/** Разрешение на просмотр общего онлайн-табло производства. */
export const PRODUCTION_ONLINE_BOARD_VIEW_PERMISSION = {
  resource: 'production.online-board',
  action: 'view',
  reason:
    'Раздел заблокирован: у текущей роли нет разрешения на просмотр онлайн-табло'
} as const satisfies IPermissionRequirement & Readonly<{ reason: string }>;

/** Разрешение на просмотр онлайн-табло по производственным заданиям. */
export const PRODUCTION_BOARD_VIEW_PERMISSION = {
  resource: 'production.board',
  action: 'view',
  reason:
    'Раздел заблокирован: у текущей роли нет разрешения на просмотр онлайн-табло по ПЗ'
} as const satisfies IPermissionRequirement & Readonly<{ reason: string }>;

/** Разрешение на просмотр онлайн-табло МО по ПЗ сборки. */
export const PRODUCTION_BOARD_METALWORKING_VIEW_PERMISSION = {
  resource: 'production.board-metalworking',
  action: 'view',
  reason:
    'Раздел заблокирован: у текущей роли нет разрешения на просмотр онлайн-табло МО по ПЗ сборки'
} as const satisfies IPermissionRequirement & Readonly<{ reason: string }>;

/** Изменение начала работ доступно из любого управляющего раздела производства. */
export const PRODUCTION_TASK_START_TIME_UPDATE_POLICY = {
  anyOf: [
    { resource: 'production.tasks', action: 'update' },
    { resource: 'production.board', action: 'update' },
    { resource: 'production.board-metalworking', action: 'update' },
    { resource: 'production.operation-metalworking', action: 'update' }
  ],
  reason:
    'Действие заблокировано: у текущей роли нет разрешения на изменение начала работ'
} as const satisfies TPermissionPolicy & Readonly<{ reason: string }>;

/** Разрешения раздела календаря по поддерживаемым действиям. */
export const CALENDAR_PERMISSIONS = {
  view: { resource: 'general.calendar', action: 'view' },
  create: { resource: 'general.calendar', action: 'create' },
  update: { resource: 'general.calendar', action: 'update' },
  archive: { resource: 'general.calendar', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Создание и изменение календарных отметок доступны только администратору. */
export const CALENDAR_MARK_ADMIN_POLICY = {
  systemRoleId: SystemRoleIdEnum.Administrator,
  reason:
    'Действие заблокировано: создание и редактирование отметок доступно только администратору'
} as const satisfies TPermissionPolicy & Readonly<{ reason: string }>;

/** Разрешения раздела проектов по поддерживаемым действиям. */
export const PROJECTS_PERMISSIONS = {
  view: { resource: 'general.projects', action: 'view' },
  create: { resource: 'general.projects', action: 'create' },
  update: { resource: 'general.projects', action: 'update' },
  archive: { resource: 'general.projects', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения базы оборудования по поддерживаемым действиям. */
export const CATALOG_EQUIPMENT_PERMISSIONS = {
  view: { resource: 'catalog.equipment', action: 'view' },
  create: { resource: 'catalog.equipment', action: 'create' },
  update: { resource: 'catalog.equipment', action: 'update' },
  archive: { resource: 'catalog.equipment', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения базы техники и инвентаря по поддерживаемым действиям. */
export const CATALOG_INVENTORY_PERMISSIONS = {
  view: { resource: 'catalog.inventory', action: 'view' },
  create: { resource: 'catalog.inventory', action: 'create' },
  update: { resource: 'catalog.inventory', action: 'update' },
  archive: { resource: 'catalog.inventory', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения базы материалов по поддерживаемым действиям. */
export const CATALOG_MATERIALS_PERMISSIONS = {
  view: { resource: 'catalog.materials', action: 'view' },
  create: { resource: 'catalog.materials', action: 'create' },
  update: { resource: 'catalog.materials', action: 'update' },
  archive: { resource: 'catalog.materials', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения складского раздела «Задачи на отгрузку». */
export const WAREHOUSE_SHIPPING_TASKS_PERMISSIONS = {
  view: { resource: 'warehouse.shipping-tasks', action: 'view' },
  create: { resource: 'warehouse.shipping-tasks', action: 'create' }
} as const satisfies Readonly<
  Record<'view' | 'create', IPermissionRequirement>
>;

/** Разрешения складского раздела «Приход на склад». */
export const WAREHOUSE_RECEIPTS_PERMISSIONS = {
  view: { resource: 'warehouse.receipts', action: 'view' },
  create: { resource: 'warehouse.receipts', action: 'create' },
  update: { resource: 'warehouse.receipts', action: 'update' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update', IPermissionRequirement>
>;

/** Разрешения базы инструмента и оснастки по поддерживаемым действиям. */
export const CATALOG_TOOLS_PERMISSIONS = {
  view: { resource: 'catalog.tools', action: 'view' },
  create: { resource: 'catalog.tools', action: 'create' },
  update: { resource: 'catalog.tools', action: 'update' },
  archive: { resource: 'catalog.tools', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения страницы «Заказ склада на металлообработку». */
export const WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS = {
  view: { resource: 'warehouse.metalworking-orders', action: 'view' },
  update: { resource: 'warehouse.metalworking-orders', action: 'update' },
  archive: { resource: 'warehouse.metalworking-orders', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения страницы «Заказ склада на сборку». */
export const WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS = {
  view: { resource: 'warehouse.assembly-orders', action: 'view' },
  update: { resource: 'warehouse.assembly-orders', action: 'update' },
  archive: { resource: 'warehouse.assembly-orders', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'update' | 'archive', IPermissionRequirement>
>;

/**
 * Просмотр заказов склада в общих модальных окнах.
 *
 * В модалке могут одновременно отображаться заказы на сборку и на
 * металлообработку, поэтому достаточно права чтения хотя бы одного раздела.
 */
export const WAREHOUSE_STOCK_ORDERS_VIEW_POLICY = {
  anyOf: [
    WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS.view,
    WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS.view
  ],
  reason:
    'Раздел заблокирован: у текущей роли нет разрешения на просмотр заказов склада'
} as const satisfies TPermissionPolicy & Readonly<{ reason: string }>;

/** Разрешения складского раздела «Отгруженные заказы». */
export const WAREHOUSE_SHIPPED_ORDERS_PERMISSIONS = {
  view: { resource: 'warehouse.shipped-orders', action: 'view' },
  update: { resource: 'warehouse.shipped-orders', action: 'update' },
  archive: { resource: 'warehouse.shipped-orders', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения складского раздела «Скомплектованные наборы». */
export const WAREHOUSE_COMPLETED_KITS_PERMISSIONS = {
  view: { resource: 'warehouse.completed-kits', action: 'view' },
  update: { resource: 'warehouse.completed-kits', action: 'update' },
  archive: { resource: 'warehouse.completed-kits', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'update' | 'archive', IPermissionRequirement>
>;

/** Право просмотра складской комплектации сборок. */
export const WAREHOUSE_CBED_COMPLETION_VIEW_PERMISSION = {
  resource: 'warehouse.cbed-completion',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Право просмотра складской комплектации изделий. */
export const WAREHOUSE_PRODUCT_COMPLETION_VIEW_PERMISSION = {
  resource: 'warehouse.product-completion',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешения складского раздела «Заказаны у поставщиков». */
export const WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS = {
  view: { resource: 'warehouse.supplier-orders', action: 'view' },
  create: { resource: 'warehouse.supplier-orders', action: 'create' },
  update: { resource: 'warehouse.supplier-orders', action: 'update' },
  archive: { resource: 'warehouse.supplier-orders', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Сопоставление типа складской сущности с управляющим разделом разрешений. */
const WAREHOUSE_STOCK_ORDER_PERMISSIONS_BY_ENTITY: Readonly<
  Partial<Record<IzdType, IWarehouseStockOrderPermissions>>
> = {
  [IzdType.product]: WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS,
  [IzdType.cbed]: WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS,
  [IzdType.detal]: WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS,
  [IzdType.material]: WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS
};

/**
 * Возвращает разрешения заказа склада для указанного типа сущности.
 * @param entityType Тип изделия, сборки, детали или материала.
 * @returns Разрешения управляющего складского раздела либо undefined.
 */
export const getWarehouseStockOrderPermissions = (
  entityType?: IzdType | null
): IWarehouseStockOrderPermissions | undefined => {
  // Закрытая модалка может не иметь выбранного типа сущности.
  if (!entityType) return undefined;

  // Каждый тип использует разрешения своего складского раздела.
  return WAREHOUSE_STOCK_ORDER_PERMISSIONS_BY_ENTITY[entityType];
};

/** Разрешения дефицита изделий. */
export const WAREHOUSE_PRODUCT_DEFICIT_PERMISSIONS = {
  view: { resource: 'warehouse.product-deficit', action: 'view' },
  update: { resource: 'warehouse.product-deficit', action: 'update' }
} as const satisfies Readonly<
  Record<'view' | 'update', IPermissionRequirement>
>;

/** Разрешения дефицита сборочных единиц. */
export const WAREHOUSE_CBED_DEFICIT_PERMISSIONS = {
  view: { resource: 'warehouse.cbed-deficit', action: 'view' },
  update: { resource: 'warehouse.cbed-deficit', action: 'update' }
} as const satisfies Readonly<
  Record<'view' | 'update', IPermissionRequirement>
>;

/** Разрешения дефицита деталей. */
export const WAREHOUSE_DETAL_DEFICIT_PERMISSIONS = {
  view: { resource: 'warehouse.detal-deficit', action: 'view' },
  update: { resource: 'warehouse.detal-deficit', action: 'update' }
} as const satisfies Readonly<
  Record<'view' | 'update', IPermissionRequirement>
>;

/** Разрешения дефицита материалов. */
export const WAREHOUSE_MATERIAL_DEFICIT_PERMISSIONS = {
  view: { resource: 'warehouse.material-deficit', action: 'view' },
  update: { resource: 'warehouse.material-deficit', action: 'update' }
} as const satisfies Readonly<
  Record<'view' | 'update', IPermissionRequirement>
>;

/** Возвращает право просмотра дефицита именно выбранного типа сущности. */
export const getDeficitViewPermission = (
  entityType: IzdType | ActionEntityTypes
): TPermissionPolicy => {
  switch (entityType) {
    case IzdType.product:
      return WAREHOUSE_PRODUCT_DEFICIT_PERMISSIONS.view;
    case IzdType.cbed:
      return WAREHOUSE_CBED_DEFICIT_PERMISSIONS.view;
    case IzdType.detal:
      return WAREHOUSE_DETAL_DEFICIT_PERMISSIONS.view;
    case IzdType.material:
      return WAREHOUSE_MATERIAL_DEFICIT_PERMISSIONS.view;
    default:
      // Неизвестный тип не должен получать доступ к произвольному дефициту.
      return { anyOf: [] };
  }
};

/** Разрешения раздела «Задачи на отгрузку». */
export const SHIPPING_TASKS_PERMISSIONS = {
  view: { resource: 'shipping.tasks', action: 'view' },
  create: { resource: 'shipping.tasks', action: 'create' },
  update: { resource: 'shipping.tasks', action: 'update' },
  archive: { resource: 'shipping.tasks', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Просмотр заказов покупателей из производственных и складских окон. */
export const SHIPMENT_ORDERS_VIEW_POLICY = {
  anyOf: [
    SHIPPING_TASKS_PERMISSIONS.view,
    WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.view
  ],
  reason:
    'Раздел заблокирован: у текущей роли нет разрешения на просмотр задач на отгрузку'
} as const satisfies TPermissionPolicy & Readonly<{ reason: string }>;

/** Комплектация заказа доступна из задач на отгрузку и отгруженных заказов. */
export const SHIPMENT_COMPLECTATION_VIEW_POLICY = {
  anyOf: [
    ...SHIPMENT_ORDERS_VIEW_POLICY.anyOf,
    WAREHOUSE_SHIPPED_ORDERS_PERMISSIONS.view
  ]
} as const satisfies TPermissionPolicy;

/** Вход в список заказов возможен при доступе хотя бы к одному его разделу. */
export const ORDERS_LIST_VIEW_POLICY = {
  anyOf: [
    PRODUCTION_TASKS_VIEW_PERMISSION,
    ...SHIPMENT_ORDERS_VIEW_POLICY.anyOf,
    ...WAREHOUSE_STOCK_ORDERS_VIEW_POLICY.anyOf
  ],
  reason:
    'Кнопка заблокирована: у текущей роли нет разрешения на просмотр ПЗ, заказов склада или задач на отгрузку'
} as const satisfies TPermissionPolicy & Readonly<{ reason: string }>;

/** Разрешения страниц, относящихся к операциям металлообработки. */
export const PRODUCTION_OPERATION_METALWORKING_PERMISSIONS = {
  view: {
    resource: 'production.operation-metalworking',
    action: 'view'
  },
  update: {
    resource: 'production.operation-metalworking',
    action: 'update'
  }
} as const satisfies Readonly<
  Record<'view' | 'update', IPermissionRequirement>
>;

/** Разрешения производственной страницы «Металлообработка». */
export const PRODUCTION_METALWORKING_PERMISSIONS = {
  view: { resource: 'production.metalworking', action: 'view' },
  create: { resource: 'production.metalworking', action: 'create' },
  update: { resource: 'production.metalworking', action: 'update' },
  archive: { resource: 'production.metalworking', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения производственной страницы «Сборка». */
export const PRODUCTION_ASSEMBLY_PERMISSIONS = {
  view: { resource: 'production.assembly', action: 'view' },
  create: { resource: 'production.assembly', action: 'create' },
  update: { resource: 'production.assembly', action: 'update' },
  archive: { resource: 'production.assembly', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения страниц, относящихся к операциям сборки. */
export const PRODUCTION_OPERATION_ASSEMBLY_PERMISSIONS = {
  view: {
    resource: 'production.operation-assembly',
    action: 'view'
  },
  update: {
    resource: 'production.operation-assembly',
    action: 'update'
  }
} as const satisfies Readonly<
  Record<'view' | 'update', IPermissionRequirement>
>;

/** Создание задачи из календаря требует доступа к обоим разделам. */
export const CALENDAR_BOARD_TASK_CREATE_POLICY = {
  allOf: [CALENDAR_PERMISSIONS.create, PROJECTS_PERMISSIONS.create]
} as const satisfies TPermissionPolicy;

/** Разрешения страницы сотрудников по поддерживаемым действиям. */
export const SETTINGS_EMPLOYEES_PERMISSIONS = {
  view: { resource: 'settings.employees', action: 'view' },
  create: { resource: 'settings.employees', action: 'create' },
  update: { resource: 'settings.employees', action: 'update' },
  archive: { resource: 'settings.employees', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешение на просмотр подробной информации о сотрудниках. */
export const EMPLOYEES_VIEW_PERMISSION = SETTINGS_EMPLOYEES_PERMISSIONS.view;

/**
 * Доступ к списку ролей при работе с сотрудником.
 * Политика совпадает с защитой `GET /roles` на сервере.
 */
export const USER_ROLE_OPTIONS_VIEW_POLICY = {
  anyOf: [
    { resource: 'settings.positions', action: 'view' },
    { resource: 'settings.roles', action: 'view' },
    SETTINGS_EMPLOYEES_PERMISSIONS.view
  ],
  reason:
    'Поле заблокировано: у текущей роли нет разрешения на просмотр должностей сотрудников'
} as const satisfies TPermissionPolicy & Readonly<{ reason: string }>;

/** Разрешения личного кабинета по поддерживаемым действиям. */
export const ACCOUNT_PROFILE_PERMISSIONS = {
  view: { resource: 'account.profile', action: 'view' },
  update: { resource: 'account.profile', action: 'update' }
} as const satisfies Readonly<
  Record<'view' | 'update', IPermissionRequirement>
>;

/** Разрешение на просмотр личного кабинета. */
export const ACCOUNT_PROFILE_VIEW_PERMISSION = ACCOUNT_PROFILE_PERMISSIONS.view;

/** Разрешение на изменение данных личного профиля. */
export const ACCOUNT_PROFILE_UPDATE_PERMISSION =
  ACCOUNT_PROFILE_PERMISSIONS.update;

/** Разрешения файлов, прикреплённых к сотруднику или личному профилю. */
export const USER_ATTACHMENT_PERMISSIONS = {
  view: { resource: 'files.attachments.user', action: 'view' },
  attach: { resource: 'files.attachments.user', action: 'attach' },
  detach: { resource: 'files.attachments.user', action: 'detach' }
} as const satisfies Readonly<
  Record<'view' | 'attach' | 'detach', IPermissionRequirement>
>;

/** Разрешения справочника материалов в настройках. */
export const SETTINGS_MATERIALS_PERMISSIONS = {
  view: { resource: 'settings.materials', action: 'view' },
  create: { resource: 'settings.materials', action: 'create' },
  update: { resource: 'settings.materials', action: 'update' },
  archive: { resource: 'settings.materials', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения справочника типов операций в настройках. */
export const SETTINGS_OPERATIONS_PERMISSIONS = {
  view: { resource: 'settings.operations', action: 'view' },
  create: { resource: 'settings.operations', action: 'create' },
  update: { resource: 'settings.operations', action: 'update' },
  archive: { resource: 'settings.operations', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения справочника инструмента и оснастки. */
export const SETTINGS_TOOLS_PERMISSIONS = {
  view: { resource: 'settings.tools', action: 'view' },
  create: { resource: 'settings.tools', action: 'create' },
  update: { resource: 'settings.tools', action: 'update' },
  archive: { resource: 'settings.tools', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения справочника оборудования. */
export const SETTINGS_EQUIPMENT_PERMISSIONS = {
  view: { resource: 'settings.equipment', action: 'view' },
  create: { resource: 'settings.equipment', action: 'create' },
  update: { resource: 'settings.equipment', action: 'update' },
  archive: { resource: 'settings.equipment', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения справочника техники и инвентаря. */
export const SETTINGS_INVENTORY_PERMISSIONS = {
  view: { resource: 'settings.inventory', action: 'view' },
  create: { resource: 'settings.inventory', action: 'create' },
  update: { resource: 'settings.inventory', action: 'update' },
  archive: { resource: 'settings.inventory', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения страницы исключений в настройках. */
export const SETTINGS_EXCLUSIONS_PERMISSIONS = {
  view: { resource: 'settings.exclusions', action: 'view' },
  create: { resource: 'settings.exclusions', action: 'create' },
  update: { resource: 'settings.exclusions', action: 'update' },
  archive: { resource: 'settings.exclusions', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения справочника должностей сотрудников. */
export const SETTINGS_POSITIONS_PERMISSIONS = {
  view: { resource: 'settings.positions', action: 'view' },
  create: { resource: 'settings.positions', action: 'create' },
  update: { resource: 'settings.positions', action: 'update' },
  archive: { resource: 'settings.positions', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешение на создание резервной копии базы данных. */
export const SETTINGS_BACKUPS_CREATE_PERMISSION = {
  resource: 'settings.backups',
  action: 'create'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение нормативной стоимости часа. */
export const SETTINGS_NORM_HOURS_UPDATE_PERMISSION = {
  resource: 'settings.norm-hours',
  action: 'update'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение настроек дефицита. */
export const SETTINGS_DEFICIT_UPDATE_PERMISSION = {
  resource: 'settings.deficit',
  action: 'update'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение настроек уведомлений. */
export const SETTINGS_NOTIFICATIONS_UPDATE_PERMISSION = {
  resource: 'settings.notifications',
  action: 'update'
} as const satisfies IPermissionRequirement;

/** Разрешение на просмотр изделий. */
export const PRODUCTS_VIEW_PERMISSION = {
  resource: 'catalog.products',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешение на просмотр сборочных единиц. */
export const CBEDS_VIEW_PERMISSION = {
  resource: 'catalog.cbeds',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешение на просмотр деталей. */
export const DETALS_VIEW_PERMISSION = {
  resource: 'catalog.detals',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение изделий. */
export const PRODUCTS_UPDATE_PERMISSION = {
  resource: 'catalog.products',
  action: 'update'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение сборочных единиц. */
export const CBEDS_UPDATE_PERMISSION = {
  resource: 'catalog.cbeds',
  action: 'update'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение деталей. */
export const DETALS_UPDATE_PERMISSION = {
  resource: 'catalog.detals',
  action: 'update'
} as const satisfies IPermissionRequirement;

/** Разрешение на просмотр компаний. */
export const COMPANIES_VIEW_PERMISSION = {
  resource: 'catalog.companies',
  action: 'view',
  reason:
    'Компонент заблокирован: у текущей роли нет разрешения на просмотр компаний'
} as const satisfies IPermissionRequirement & Readonly<{ reason: string }>;

/**
 * Возвращает требование просмотра для поддерживаемого типа продукции.
 * @param entityType Тип сущности из строки результата работы.
 * @returns Требование роли или undefined для ещё не покрытого типа.
 */
export const getCatalogEntityViewPermission = (
  entityType?: string
): IPermissionRequirement | undefined => {
  // Каждая карточка сущности защищается правом просмотра соответствующей базы.
  switch (entityType) {
    case ActionEntityTypes.product:
      return PRODUCTS_VIEW_PERMISSION;
    case ActionEntityTypes.cbed:
      return CBEDS_VIEW_PERMISSION;
    case ActionEntityTypes.detal:
      return DETALS_VIEW_PERMISSION;
    case ActionEntityTypes.material:
      return CATALOG_MATERIALS_PERMISSIONS.view;
    case ActionEntityTypes.instrument:
      return CATALOG_TOOLS_PERMISSIONS.view;
    case ActionEntityTypes.equipment:
      return CATALOG_EQUIPMENT_PERMISSIONS.view;
    case ActionEntityTypes.inventary:
      return CATALOG_INVENTORY_PERMISSIONS.view;
    case ActionEntityTypes.company:
      return COMPANIES_VIEW_PERMISSION;
    default:
      // Непокрытые типы сохраняют принятое в проекте поведение по умолчанию.
      return undefined;
  }
};

/**
 * Возвращает требование изменения для поддерживаемого типа продукции.
 * @param entityType Тип сущности редактора.
 * @returns Требование роли или undefined для ещё не покрытого типа.
 */
export const getCatalogEntityUpdatePermission = (
  entityType?: string
): IPermissionRequirement | undefined => {
  switch (entityType) {
    case ActionEntityTypes.product:
      return PRODUCTS_UPDATE_PERMISSION;
    case ActionEntityTypes.cbed:
      return CBEDS_UPDATE_PERMISSION;
    case ActionEntityTypes.detal:
      return DETALS_UPDATE_PERMISSION;
    default:
      return undefined;
  }
};

/** Разрешает открыть общую базу при доступе хотя бы к одному виду продукции. */
export const BASE_PRODUCTS_VIEW_POLICY = {
  anyOf: [
    PRODUCTS_VIEW_PERMISSION,
    CBEDS_VIEW_PERMISSION,
    DETALS_VIEW_PERMISSION
  ]
} as const satisfies TPermissionPolicy;
