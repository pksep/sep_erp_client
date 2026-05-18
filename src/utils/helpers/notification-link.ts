import type { NotificationEntityModalType } from '@/types/notification';

export type NotificationLinkType = NotificationEntityModalType | 'document';

type NotificationLinkPayload = {
  id: number;
  type: NotificationLinkType;
  label: string;
};

const NOTIFICATION_LINK_REGEXP =
  /^<mark class="link" data-id="(?<id>\d+)" data-type="(?<type>[^"]+)">(?<label>[\s\S]*)<\/mark>$/;

const DOCUMENT_NAME_MAX_LENGTH = 48;

/**
 * Экранирует строку перед вставкой в HTML-разметку.
 */
const escapeHtml = (value: string): string => {
  // Приводим специальные символы к HTML-сущностям, чтобы не ломать разметку.
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
};

/**
 * Укорачивает длинное имя файла с сохранением расширения.
 */
const shortenDocumentFileName = (fileName: string): string => {
  // Короткие имена оставляем как есть, чтобы не ухудшать читаемость.
  if (fileName.length <= DOCUMENT_NAME_MAX_LENGTH) {
    return fileName;
  }

  const extensionIndex = fileName.lastIndexOf('.');

  // Если расширение не найдено, оставляем только начало строки и троеточие.
  if (extensionIndex <= 0 || extensionIndex === fileName.length - 1) {
    return `${fileName.slice(0, DOCUMENT_NAME_MAX_LENGTH - 3)}...`;
  }

  const baseName = fileName.slice(0, extensionIndex);
  const extension = fileName.slice(extensionIndex);
  const visibleBaseLength = Math.max(
    8,
    DOCUMENT_NAME_MAX_LENGTH - extension.length - 3
  );

  // Сохраняем начало имени файла и полное расширение для быстрого распознавания.
  return `${baseName.slice(0, visibleBaseLength)}...${extension}`;
};

/**
 * Разбирает HTML-строку уведомления с кликабельной ссылкой.
 */
export const parseNotificationLinkValue = (
  value?: string
): NotificationLinkPayload | null => {
  if (!value) {
    return null;
  }

  const match = value.match(NOTIFICATION_LINK_REGEXP);

  if (!match?.groups) {
    return null;
  }

  const id = Number(match.groups.id);
  const type = match.groups.type as NotificationLinkType;
  const label = match.groups.label;

  // Некорректные id не должны попадать в обработчик клика.
  if (!Number.isFinite(id) || !label || !type) {
    return null;
  }

  return {
    id,
    type,
    label
  };
};

/**
 * Проверяет, является ли значение diff-поля кликабельной HTML-ссылкой.
 */
export const isNotificationLinkValue = (value?: string): boolean => {
  return parseNotificationLinkValue(value) !== null;
};

/**
 * Подготавливает HTML для отображения значения уведомления.
 */
export const formatNotificationValueHtml = (value?: string): string | null => {
  const payload = parseNotificationLinkValue(value);

  if (!payload) {
    return null;
  }

  const displayLabel =
    payload.type === 'document'
      ? shortenDocumentFileName(payload.label)
      : payload.label;

  // Сохраняем полное имя в title, а в контенте показываем укороченную версию.
  return `<mark class="link" data-id="${payload.id}" data-type="${payload.type}" title="${escapeHtml(payload.label)}">${escapeHtml(displayLabel)}</mark>`;
};

/**
 * Извлекает payload ссылки из целевого DOM-элемента.
 */
export const getNotificationLinkPayloadFromTarget = (
  target: EventTarget | null
): Omit<NotificationLinkPayload, 'label'> | null => {
  if (!(target instanceof Element)) {
    return null;
  }

  const linkElement = target.closest('mark.link');

  if (!(linkElement instanceof HTMLElement)) {
    return null;
  }

  const id = Number(linkElement.dataset.id);
  const type = linkElement.dataset.type as NotificationLinkType | undefined;

  // Если разметка повреждена, тихо отменяем обработку.
  if (!Number.isFinite(id) || !type) {
    return null;
  }

  return {
    id,
    type
  };
};
