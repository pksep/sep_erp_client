import { defineStore } from 'pinia';
import { AddUserActionNotifiedDto } from '@/stores/dto/notifications/notifications.dto';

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
      const existingIndex = this._userActionNotified.findIndex(
        item => item.id === action.id
      );
      const duplicateIndex = this._userActionNotified.findIndex(
        item =>
          Boolean(item.persistent) === Boolean(action.persistent) &&
          item.type === action.type &&
          item.title === action.title &&
          item.message === action.message
      );

      if (existingIndex !== -1) {
        this._userActionNotified[existingIndex] = { ...action };
      } else if (duplicateIndex !== -1) {
        // Повторное завершение одной операции обновляет уведомление, а не дублирует его.
        this._userActionNotified[duplicateIndex] = { ...action };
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
        this._userActionNotified.push({ ...action });
      }

      // Для обычных сообщений сохраняем прежние три секунды показа.
      if (!action.persistent) {
        setTimeout(() => {
          const currentAction = this._userActionNotified.find(
            item => item.id === action.id
          );

          if (!currentAction?.persistent) {
            this.removeUserActionNotified(action.id);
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
