import { PATH_TO_SOLIDWORKS } from '@/js/path';
import { defineStore } from 'pinia';

export const useSolidworksStore = defineStore('solidworks', {
  state: () => ({}),
  getters: {},
  actions: {
    /**
     * Отправляем токен в SOLIDWORKS после успешной авторизации
     *
     * Не используем await потому что не ждем ответ
     * @param token
     * @returns
     */
    redirectToSolidWorks(token: string): void {
      const url = new URL(`${PATH_TO_SOLIDWORKS}/token`);
      url.searchParams.append('token', token);
      console.log('SW href', url);

      fetch(url.href).catch(() => console.log('sync solidworks'));
    }
  }
});
