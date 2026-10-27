/** Результат массового чтения, включая серверную границу для новых уведомлений. */
export interface IMarkAllNotificationsReadResult {
  success: boolean;
  affectedCount: number;
  readBefore?: string;
}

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
 * Пропсы модального окна уведомлений
 */
export interface INotificationModalProps {
  open: boolean;
}

/**
 * Состояние события в настройках уведомлений
 */
export interface INotificationEventState {
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Набор событий для одной сущности
 */
export interface INotificationEntitySettings {
  [event: string]: INotificationEventState;
}

/**
 * Матрица настроек уведомлений по доменам, сущностям и событиям
 */
export interface INotificationDomainSettings {
  [domain: string]: {
    [entity: string]: INotificationEntitySettings;
  };
}

/**
 * Настройка уведомлений, привязанная к пользователю
 */
export interface INotificationSettings {
  uuid: string;
  userId: number;
  settings: INotificationDomainSettings;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICreateUserNotificationSettingsPayload {
  userId: number;
  settings: INotificationDomainSettings;
}

export interface IUpdateUserNotificationSettingsPayload {
  settings: INotificationDomainSettings;
}
