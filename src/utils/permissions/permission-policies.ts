import type {
  IPermissionRequirement,
  TPermissionPolicy
} from '@/stores/interfaces/permissions/interface';
import {
  ActionEntityTypes,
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

/** Разрешения раздела календаря по поддерживаемым действиям. */
export const CALENDAR_PERMISSIONS = {
  view: { resource: 'general.calendar', action: 'view' },
  create: { resource: 'general.calendar', action: 'create' },
  update: { resource: 'general.calendar', action: 'update' },
  archive: { resource: 'general.calendar', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения раздела проектов по поддерживаемым действиям. */
export const PROJECTS_PERMISSIONS = {
  view: { resource: 'general.projects', action: 'view' },
  create: { resource: 'general.projects', action: 'create' },
  update: { resource: 'general.projects', action: 'update' },
  archive: { resource: 'general.projects', action: 'archive' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update' | 'archive', IPermissionRequirement>
>;

/** Разрешения складского раздела «Задачи на отгрузку». */
export const WAREHOUSE_SHIPPING_TASKS_PERMISSIONS = {
  view: { resource: 'warehouse.shipping-tasks', action: 'view' },
  create: { resource: 'warehouse.shipping-tasks', action: 'create' },
  update: { resource: 'warehouse.shipping-tasks', action: 'update' }
} as const satisfies Readonly<
  Record<'view' | 'create' | 'update', IPermissionRequirement>
>;

/** Создание задачи из календаря требует доступа к обоим разделам. */
export const CALENDAR_BOARD_TASK_CREATE_POLICY = {
  allOf: [CALENDAR_PERMISSIONS.create, PROJECTS_PERMISSIONS.create]
} as const satisfies TPermissionPolicy;

/** Разрешение на просмотр подробной информации о сотрудниках. */
export const EMPLOYEES_VIEW_PERMISSION = {
  resource: 'settings.employees',
  action: 'view'
} as const satisfies IPermissionRequirement;

/** Разрешение на изменение данных личного профиля. */
export const ACCOUNT_PROFILE_UPDATE_PERMISSION = {
  resource: 'account.profile',
  action: 'update'
} as const satisfies IPermissionRequirement;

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

/**
 * Возвращает требование просмотра для поддерживаемого типа продукции.
 * @param entityType Тип сущности из строки результата работы.
 * @returns Требование роли или undefined для ещё не покрытого типа.
 */
export const getCatalogEntityViewPermission = (
  entityType?: string
): IPermissionRequirement | undefined => {
  // Каждый редактор продукции защищается собственным ресурсом каталога.
  switch (entityType) {
    case ActionEntityTypes.product:
      return PRODUCTS_VIEW_PERMISSION;
    case ActionEntityTypes.cbed:
      return CBEDS_VIEW_PERMISSION;
    case ActionEntityTypes.detal:
      return DETALS_VIEW_PERMISSION;
    default:
      // Непокрытые типы сохраняют принятое в проекте поведение по умолчанию.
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
