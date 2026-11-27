import { v4 } from 'uuid';
import { useNotificationsStore } from '@/stores/notifications';
import { FORBIDDEN_NOTIFICATION } from '@/utils/constants/api-error-messages';
import {
  SHOW_MESSAGE_PERSIST_LIFETIME,
  SHOW_MESSAGE_STORAGE_KEY
} from '@/utils/constants/show-message';
import type { IStoredShowMessage } from '@/utils/interface/show-message';

const MESSAGE_TYPE_TITLES: Record<string, string> = {
  w: 'Предупреждение',
  e: 'Ошибка',
  s: 'Успешно',
  i: 'Уведомление'
};

/**
 * Проверяет, что объект из sessionStorage соответствует формату сохраненного уведомления.
 */
const isStoredShowMessage = (
  message: unknown
): message is IStoredShowMessage => {
  if (!message || typeof message !== 'object') return false;

  const storedMessage = message as Record<string, unknown>;

  return (
    typeof storedMessage.title === 'string' &&
    typeof storedMessage.message === 'string' &&
    typeof storedMessage.type === 'string' &&
    typeof storedMessage.id === 'string' &&
    typeof storedMessage.expiresAt === 'number'
  );
};

/**
 * Удаляет сохраненное уведомление из sessionStorage.
 */
const removeStoredShowMessage = (): void => {
  sessionStorage.removeItem(SHOW_MESSAGE_STORAGE_KEY);
};

/**
 * Возвращает сохраненное уведомление из sessionStorage.
 */
const getStoredShowMessage = (): IStoredShowMessage | null => {
  const storedMessage = sessionStorage.getItem(SHOW_MESSAGE_STORAGE_KEY);

  if (!storedMessage) return null;

  try {
    const parsedMessage = JSON.parse(storedMessage);

    if (!isStoredShowMessage(parsedMessage)) {
      removeStoredShowMessage();
      return null;
    }

    return parsedMessage;
  } catch (error) {
    console.error('Не удалось прочитать сохраненное уведомление:', error);
    removeStoredShowMessage();
    return null;
  }
};

/**
 * Возвращает сохраненное уведомление, если у него еще не истек срок жизни.
 */
const getActualStoredShowMessage = (): IStoredShowMessage | null => {
  const storedMessage = getStoredShowMessage();

  if (!storedMessage) return null;

  if (storedMessage.expiresAt <= Date.now()) {
    removeStoredShowMessage();
    return null;
  }

  return storedMessage;
};

/**
 * Сохраняет уведомление для повторного показа после перезагрузки страницы.
 */
const persistShowMessage = (
  title: string,
  message: string,
  type: string,
  id: string
): void => {
  const storedMessage: IStoredShowMessage = {
    title,
    message,
    type,
    id,
    expiresAt: Date.now() + SHOW_MESSAGE_PERSIST_LIFETIME
  };

  sessionStorage.setItem(
    SHOW_MESSAGE_STORAGE_KEY,
    JSON.stringify(storedMessage)
  );
};

/**
 * Удаляет сохраненное уведомление, если оно совпадает с текущим уведомлением в интерфейсе.
 */
const clearPersistedShowMessage = (id?: string): void => {
  const storedMessage = getActualStoredShowMessage();

  if (!storedMessage) return;

  if (!id || storedMessage.id === id) {
    removeStoredShowMessage();
  }
};

/**
 * Возвращает стандартный заголовок для уведомления по его типу.
 */
const getMessageTypeTitle = (type: string): string => {
  return MESSAGE_TYPE_TITLES[type] || MESSAGE_TYPE_TITLES.i;
};

/**
 * Показывает уведомление и при необходимости сохраняет его для повторного показа после reload.
 */
const showMessage = (
  title: string,
  message: string,
  type = 'i',
  id = v4(),
  isNeedPersist = true
): void => {
  const notificationStore = useNotificationsStore();

  if (!message) return;

  // Отказ в доступе уже показан единым уведомлением и не восстанавливается после reload.
  const isForbiddenMessage =
    type === FORBIDDEN_NOTIFICATION.type &&
    message === FORBIDDEN_NOTIFICATION.message;

  if (isNeedPersist && !isForbiddenMessage) {
    persistShowMessage(title, message, type, id);
  }

  const messageTypeTitle = getMessageTypeTitle(type);

  notificationStore.addUserActionNotified({
    title: title || messageTypeTitle,
    message,
    type,
    id
  });

  window.setTimeout(() => {
    clearPersistedShowMessage(id);
  }, notificationStore.getTimeout * 1000);
};

/**
 * Восстанавливает уведомление после перезагрузки страницы.
 */
const restoreShowMessages = (): void => {
  const storedMessage = getActualStoredShowMessage();

  if (!storedMessage) return;

  removeStoredShowMessage();

  showMessage(
    storedMessage.title,
    storedMessage.message,
    storedMessage.type,
    storedMessage.id,
    false
  );
};

export { showMessage, restoreShowMessages, clearPersistedShowMessage };
