import useTablesStore from '@/stores/tables';
import serverApi from '@/utils/api/server-api';
import { defineStore } from 'pinia';
import Cookies from 'universal-cookie';
import { usePermissionsStore } from '@/stores/permissions';

interface ILoginAuthData {
  tabel: string;
  password: string;
  saveSession?: boolean;
}

interface ISessionType {
  id: number;
  tabel: string;
  login: string;
}

const cookies = new Cookies(null, { path: '/', sameSite: 'lax' });

export const useAuthStore = defineStore('auth', {
  state: () => ({
    _auth: localStorage.getItem('auth')
      ? JSON.parse(localStorage.getItem('auth'))
      : null,
    _sessionHistory: null
  }),
  getters: {
    getAuth: state => state._auth,
    getSessionHistory: state => state._sessionHistory
  },
  actions: {
    /**
     * @param data
     * @returns
     */
    async loginAuth(data: ILoginAuthData): Promise<void> {
      const res = await serverApi.post(`/auth/login`, data, {
        parsed: true
      });

      const auth = res;

      if (auth.id) {
        this.updateAuth({ auth }, data.saveSession);

        const permissionsStore = usePermissionsStore();
        const tableStore = useTablesStore();

        permissionsStore.clearPermissions();
        tableStore.clearConfigTables();

        await Promise.all([
          permissionsStore.loadPermissions(true),
          tableStore.getConfigTables()
        ]);
      }

      return res;
    },
    updateAuth({ auth }, saveSession = false): void {
      if (!auth?.role) {
        this.unAuth();
        return;
      }

      // При частичном обновлении профиля сохраняем текущий токен и прочие
      // служебные поля, которые не приходят из обычного user payload.
      const normalizedAuth = {
        ...this._auth,
        ...auth,
        token: auth.token || this._auth?.token || null
      };

      this._auth = normalizedAuth;
      localStorage.setItem('auth', JSON.stringify(normalizedAuth));
      if (saveSession) {
        this._sessionHistory = {
          id: normalizedAuth.id,
          tabel: normalizedAuth.tabel,
          login: normalizedAuth.login,
          image: normalizedAuth.image
        };
        cookies.set(`userSession-${normalizedAuth.id}`, this._sessionHistory, {
          maxAge: 86400
        });
      }
    },
    /**
     * Запрашивает у бэкенда актуальные данные авторизации.
     */
    async refreshAuth(): Promise<void> {
      try {
        const res = await serverApi.post(`/auth/refresh`, {}, { parsed: true });
        if (!res?.id) {
          throw new Error('Ошибка обновления токена');
        }
        this.updateAuth({ auth: res });
      } catch (error) {
        console.error('Ошибка обновления токена:', error);
        throw error;
      }
    },
    async logout(): Promise<void> {
      try {
        await serverApi.post(`/auth/logout`, {});
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        this.unAuth();
      }
    },
    unAuth(): void {
      this._auth = null;
      localStorage.removeItem('auth');
      const tableStore = useTablesStore();
      tableStore.clearConfigTables();
      const permissionsStore = usePermissionsStore();
      permissionsStore.clearPermissions();
    },
    /** Завершает активную сессию при 401 и запускает один переход к авторизации. */
    handleUnauthorized(): void {
      // После первого ответа 401 остальные обработчики уже не видят сессию.
      if (!this.getAuth) return;

      this.unAuth();

      // На главной странице форма входа показывается без смены адреса.
      if (window.location.pathname !== '/') {
        window.location.replace('/');
      }
    },
    removeSession(id: number): void {
      this._sessionHistory = null;
      cookies.remove(`userSession-${id}`);
    },
    getSessions(): ISessionType[] {
      const allCookies = cookies.getAll();
      if (!allCookies) return [];

      const objectCookies: Record<string, ISessionType> = allCookies;

      if (!objectCookies) return [];

      const regex = /^userSession-\d+$/;
      const validSessions: ISessionType[] = [];

      for (const [key, value] of Object.entries(objectCookies)) {
        if (regex.test(key)) {
          if (
            value &&
            typeof value.id === 'number' &&
            typeof value.login === 'string' &&
            typeof value.tabel === 'string'
          ) {
            validSessions.push(value as ISessionType);
          }
        }
      }
      return validSessions;
    },
    getSession(id: number): void {
      if (cookies.get(`userSession-${id}`))
        this._sessionHistory = cookies.get(`userSession-${id}`);
    }
  }
});
