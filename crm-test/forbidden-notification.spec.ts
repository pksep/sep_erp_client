import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useNotificationsStore } from '@/stores/notifications';
import {
  notifyForbiddenResponse,
  subscribeForbiddenAccess,
  subscribeForbiddenResponse
} from '@/utils/api/forbidden-interceptor';
import { FORBIDDEN_NOTIFICATION } from '@/utils/constants/api-error-messages';
import { SHOW_MESSAGE_STORAGE_KEY } from '@/utils/constants/show-message';
import { restoreShowMessages, showMessage } from '@/utils/helpers/show-message';

let now = Date.now();

beforeEach((): void => {
  vi.useFakeTimers();
  // Каждый сценарий начинается за пределами общего debounce уведомлений 403.
  now += 5000;
  vi.setSystemTime(now);
  setActivePinia(createPinia());
  sessionStorage.clear();
});

afterEach((): void => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('Единое уведомление об отказе в доступе', (): void => {
  it.each(['global-first', 'component-first'])(
    'keeps only access restriction when global and component handlers run: %s',
    (order): void => {
      if (order === 'global-first') notifyForbiddenResponse();

      showMessage('', FORBIDDEN_NOTIFICATION.message, 'e', 'component-error');

      if (order === 'component-first') notifyForbiddenResponse();

      expect(useNotificationsStore().getUserActionNotified).toEqual([
        FORBIDDEN_NOTIFICATION
      ]);
      expect(sessionStorage.getItem(SHOW_MESSAGE_STORAGE_KEY)).toBeNull();
    }
  );

  it('merges direct store notifications without mutating the original action', (): void => {
    const action = {
      id: 'local-error',
      title: 'Ошибка',
      message: FORBIDDEN_NOTIFICATION.message,
      type: 'e'
    };
    const notifications = useNotificationsStore();
    notifications.addUserActionNotified(action);
    notifyForbiddenResponse();

    expect(notifications.getUserActionNotified).toEqual([
      FORBIDDEN_NOTIFICATION
    ]);
    expect(action).toMatchObject({ id: 'local-error', title: 'Ошибка' });
  });

  it('preserves other errors, warnings and their reload persistence', (): void => {
    showMessage('', 'Не удалось сохранить документ', 'e', 'other-error');
    const persisted = sessionStorage.getItem(SHOW_MESSAGE_STORAGE_KEY);
    notifyForbiddenResponse();
    showMessage('Ошибка', FORBIDDEN_NOTIFICATION.message, 'e', 'local-error');
    showMessage('', 'Выберите файл', 'w', 'warning', false);

    expect(useNotificationsStore().getUserActionNotified).toEqual([
      {
        id: 'other-error',
        title: 'Ошибка',
        message: 'Не удалось сохранить документ',
        type: 'e'
      },
      FORBIDDEN_NOTIFICATION,
      {
        id: 'warning',
        title: 'Предупреждение',
        message: 'Выберите файл',
        type: 'w'
      }
    ]);
    expect(sessionStorage.getItem(SHOW_MESSAGE_STORAGE_KEY)).toBe(persisted);
  });

  it('preserves persistent operation status separately from ordinary access errors', (): void => {
    const notifications = useNotificationsStore();
    const operation = {
      id: 'operation',
      title: 'Состояние операции',
      message: FORBIDDEN_NOTIFICATION.message,
      type: 'e',
      persistent: true
    };
    notifications.addUserActionNotified(operation);
    notifyForbiddenResponse();
    showMessage('', FORBIDDEN_NOTIFICATION.message, 'e');

    expect(notifications.getUserActionNotified).toEqual([
      operation,
      FORBIDDEN_NOTIFICATION
    ]);
    vi.advanceTimersByTime(3000);
    expect(notifications.getUserActionNotified).toEqual([operation]);
  });

  it('still notifies synchronization listeners for each server rejection', (): void => {
    const finishLoading = vi.fn();
    const refreshPermissions = vi.fn();
    const unsubscribeAccess = subscribeForbiddenAccess(finishLoading);
    const unsubscribeResponse = subscribeForbiddenResponse(refreshPermissions);

    try {
      notifyForbiddenResponse();
      notifyForbiddenResponse();
      showMessage('', FORBIDDEN_NOTIFICATION.message, 'e');

      expect(useNotificationsStore().getUserActionNotified).toEqual([
        FORBIDDEN_NOTIFICATION
      ]);
      expect(finishLoading).toHaveBeenCalledTimes(2);
      expect(refreshPermissions).toHaveBeenCalledTimes(2);
    } finally {
      unsubscribeAccess();
      unsubscribeResponse();
    }
  });

  it('restores a legacy generic access error with the canonical title and ID', (): void => {
    sessionStorage.setItem(
      SHOW_MESSAGE_STORAGE_KEY,
      JSON.stringify({
        id: 'old-generic-error',
        title: 'Ошибка',
        message: FORBIDDEN_NOTIFICATION.message,
        type: 'e',
        expiresAt: now + 10000
      })
    );
    restoreShowMessages();
    notifyForbiddenResponse();

    expect(useNotificationsStore().getUserActionNotified).toEqual([
      FORBIDDEN_NOTIFICATION
    ]);
    expect(sessionStorage.getItem(SHOW_MESSAGE_STORAGE_KEY)).toBeNull();
  });
});
