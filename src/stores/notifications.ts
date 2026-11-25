import { defineStore } from 'pinia';
import { AddUserActionNotifiedDto } from '@/stores/dto/notifications/notifications.dto';
import { FORBIDDEN_NOTIFICATION } from '@/utils/constants/api-error-messages';

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    _userActionNotified: [] as AddUserActionNotifiedDto[],
    _timeout: 3000
  }),
  getters: {
    getUserActionNotified: state => state._userActionNotified,
    getTimeout: state => state._timeout / 1000
  },
  actions: {
    /** Добавляет стандартное уведомление, сохраняя сообщения активных операций. */
    addUserActionNotified(action: AddUserActionNotifiedDto): void {
      // Компонент и перехватчик 403 обновляют одно уведомление независимо от заголовка.
      const notification =
        !action.persistent &&
        action.type === FORBIDDEN_NOTIFICATION.type &&
        action.message === FORBIDDEN_NOTIFICATION.message
          ? { ...action, ...FORBIDDEN_NOTIFICATION }
          : action;
      const existingIndex = this._userActionNotified.findIndex(
        item => item.id === notification.id
      );
      const duplicateIndex = this._userActionNotified.findIndex(
        item =>
          Boolean(item.persistent) === Boolean(notification.persistent) &&
          item.type === notification.type &&
          item.title === notification.title &&
          item.message === notification.message
      );

      if (existingIndex !== -1) {
        this._userActionNotified[existingIndex] = { ...notification };
      } else if (duplicateIndex !== -1) {
        // Повторное завершение одной операции обновляет уведомление, а не дублирует его.
        this._userActionNotified[duplicateIndex] = { ...notification };
      } else {
        if (this._userActionNotified.length >= 4) {
          // Новые действия не вытесняют статус ещё выполняющейся операции.
          const removableIndex = this._userActionNotified.findIndex(
            item => !item.persistent
          );

          if (removableIndex !== -1) {
            this._userActionNotified.splice(removableIndex, 1);
          }
        }
        this._userActionNotified.push({ ...notification });
      }

      // Для обычных сообщений сохраняем прежние три секунды показа.
      if (!notification.persistent) {
        setTimeout(() => {
          const currentAction = this._userActionNotified.find(
            item => item.id === notification.id
          );

          if (!currentAction?.persistent) {
            this.removeUserActionNotified(notification.id);
          }
        }, this._timeout);
      }
    },

    /** Удаляет конкретное уведомление по завершению операции или закрытию. */
    removeUserActionNotified(_id: string | number): void {
      this._userActionNotified = this._userActionNotified.filter(
        item => item.id !== _id
      );
    },

    /** Очищает уведомления приложения. */
    removeAllUserActionNotified(): void {
      this._userActionNotified = [];
    }
  }
});
