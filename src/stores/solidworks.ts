import { PATH_TO_SOLIDWORKS } from '@/js/path';
import { defineStore } from 'pinia';

export const useSolidworksStore = defineStore('solidworks', {
  state: () => ({}),
  getters: {},
  actions: {
    /**
     * Отправляем токен в SOLIDWORKS после успешной авторизации
     * @param token
     * @returns
     */
    redirectToSolidWorks(token: string): void {
      // Не используем await потому что не ждем ответ
      fetch(`${PATH_TO_SOLIDWORKS}/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain'
        },
        body: token
      }).catch(() => console.log('sync solidworks'));
    }
  }
});
