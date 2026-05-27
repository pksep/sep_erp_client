/**
 * Поддерживаемые события уведомлений в интерфейсе.
 */
export type NotificationEvent = 'create' | 'change' | 'ban' | 'delete' | 'info';

/**
 * Поддерживаемые типы diff-элементов в уведомлении.
 */
export type NotificationDiffType = 'update' | 'add' | 'remove';

/**
 * Сущности, для которых открываются связанные модальные окна.
 */
export type NotificationEntityModalType =
  | 'detal'
  | 'product'
  | 'cbed'
  | 'material'
  | 'document';

/**
 * Информация об авторе уведомления.
 */
export interface INotificationUserInfo {
  id: number;
  avatar: string | null;
  name: string;
}

/**
 * Отдельная строка diff-описания изменения.
 */
export interface INotificationStructuredValueItem {
  id: number;
  name: string;
  designation: string;
  quantity: number | string;
  measure: string;
}

/**
 * Поддерживаемый формат значения в diff-уведомлении.
 */
export type NotificationDiffFieldValue =
  | string
  | INotificationStructuredValueItem
  | INotificationStructuredValueItem[];

/**
 * Отдельная строка diff-описания изменения.
 */
export interface INotificationDiffValue {
  type: NotificationDiffType;
  label?: string;
  groupLabel?: string;
  before?: NotificationDiffFieldValue;
  after?: NotificationDiffFieldValue;
}

/**
 * Блок изменений для одного смыслового раздела уведомления.
 */
export interface INotificationChangeBlock {
  type: NotificationDiffType;
  label: string;
  items: INotificationDiffValue[];
}

/**
 * Модель уведомления, используемая на клиенте.
 */
export interface INotification {
  changes: INotificationChangeBlock[] | null;
  id: number;
  uuid: string;
  event: NotificationEvent;
  entityId: number;
  entityType: string;
  title: string;
  message: string;
  authorId: number;
  userInfo: INotificationUserInfo | null;
  isRead: boolean;
  isSystem: boolean;
  createdAt: string;
}

/**
 * Состояние конкретного события уведомления в настройках роли.
 */
export interface IRoleNotificationEventState {
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Набор событий для одной сущности в рамках настроек роли.
 */
export interface IRoleNotificationEntitySettings {
  [event: string]: IRoleNotificationEventState;
}

/**
 * Матрица настроек уведомлений по доменам, сущностям и событиям.
 */
export interface IRoleNotificationSettings {
  [domain: string]: {
    [entity: string]: IRoleNotificationEntitySettings;
  };
}

/**
 * Настройка уведомлений, привязанная к роли.
 */
export interface IRoleNotificationSetting {
  uuid: string;
  roleId: number;
  settings: IRoleNotificationSettings;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Пропсы модального окна уведомлений.
 */
export interface INotificationModalProps {
  open: boolean;
}
