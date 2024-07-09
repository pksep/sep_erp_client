import { PATH_TO_SOLIDWORKS } from '@/js/path';
import { defineStore } from 'pinia';
import * as signalR from '@microsoft/signalr';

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

      const connection = new signalR.HubConnectionBuilder()
        .withUrl(`${PATH_TO_SOLIDWORKS}/token`)
        .build();
      connection
        .start()
        .then(() => connection.send('token', token))
        .catch(err => console.error(err));

      // fetch(`${PATH_TO_SOLIDWORKS}/token`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'text/plain'
      //   },
      //   body: token
      // }).catch(() => console.log('sync solidworks'));
    }
  }
});
