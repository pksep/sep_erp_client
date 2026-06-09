import useTablesStore from '@/stores/tables';
import serverApi from '@/utils/api/server-api';
import { defineStore } from 'pinia';
import Cookies from 'universal-cookie';

interface ILoginAuthData {
  tabel: string;
  password: string;
  saveSession?: boolean;
}

interface IMessageType {
  status: number;
  message: string;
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
    _roleAccesses: null,
    _sessionHistory: null
  }),
  getters: {
    getAuth: state => state._auth,
    getRoleAccesses: state => state._roleAccesses,
    hasRoleAccess:
      state =>
      (relativeItem, acessType, childItem?, isChild = false) => {
        return isChild
          ? state._roleAccesses?.accesses?.[relativeItem]?.childrens[
              childItem
            ]?.[acessType]
          : state._roleAccesses?.accesses?.[relativeItem]?.[acessType];
      },
    getSessionHistory: state => state._sessionHistory
  },
  actions: {
    /**
     * @param data
     * @returns
     */
    async loginAuth(data: ILoginAuthData): Promise<IMessageType> {
      try {
        const res = await serverApi.post(`/auth/login`, data, {
          parsed: true
        });

        if (!res.id && res.status !== 201) {
          return {
            status: 401,
            message:
              res.message ||
              'Введены неверные данные или удаленное подключение отсутствует'
          };
        }

        const auth = res;

        if (auth && !auth.id) {
          return {
            status: res.status,
            message: auth.message
          };
        }

        if (auth.id) {
          this.updateAuth({ auth }, data.saveSession);
          const tableStore = useTablesStore();
          tableStore.clearConfigTables();
          tableStore.getConfigTables();
          return {
            status: 201,
            message: 'Пользователь авторизован'
          };
        }

        return {
          status: res.status,
          message: 'Произошла ошибка при авторизации'
        };
      } catch (error) {
        const prefixRegex = new RegExp(`^('Error:')\\s*`, 'i');
        const message = error.message.replace(prefixRegex, '');
        return {
          status: 500,
          message: message
        };
      }
    },
    async loadRoleAccesses(): Promise<void> {
      if (this._auth && this._auth.role && this._auth.role.id) {
        const result = await serverApi.get(`/roles/one/${this._auth.role.id}`, {
          parsed: true
        });

        this.setRoleAccesses(result);
      }
    },
    updateAuth({ auth }, saveSession = false): void {
      if (!auth?.role || !auth?.role?.accesses) {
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

      this.setRoleAccesses({
        ...normalizedAuth.role,
        accesses: normalizedAuth.role.accesses
      });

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
      this._roleAccesses = null;
      localStorage.removeItem('auth');
      const tableStore = useTablesStore();
      tableStore.clearConfigTables();
    },
    setRoleAccesses(role): void {
      this._roleAccesses = role;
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
