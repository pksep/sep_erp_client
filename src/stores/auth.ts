import useTablesStore from '@/stores/tables';
import serverApi from '@/utils/api/server-api';
import { acceptHMRUpdate, defineStore } from 'pinia';
import { isHttpError, isUnauthorizedError } from '@pksep/reqi';
import Cookies from 'universal-cookie';
import { usePermissionsStore } from '@/stores/permissions';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { useTaskBoardStore } from '@/stores/task-board';
import { useTaskActivityStore } from '@/stores/task-activity';
import { useNotificationsStore } from '@/stores/notifications';
import { clearPersistedShowMessage } from '@/utils/helpers/show-message';
import { withBrowserLoginAttempts } from '@/utils/api/browser-login-attempts';
import { resumeTelemetryAfterLogin } from '@/telemetry/otel-logs';
import {
  requestClientGeolocation,
  resetClientGeolocation
} from '@/telemetry/client-geolocation';
import {
  isLocalDevelopmentLoginEnabled,
  requestLocalDevelopmentLogin
} from '@/utils/api/local-development-login';

let localDevelopmentLoginPromise: Promise<void> | null = null;
let refreshAuthPromise: Promise<void> | null = null;
let refreshAuthRevision: number | null = null;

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
    _sessionHistory: null,
    _sessionRevision: 0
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
    async loginAuth(
      data: ILoginAuthData,
      localDevelopment = false
    ): Promise<void> {
      // Обычный вход, сохранённый аккаунт и автовход используют один лимит браузера.
      const res = await withBrowserLoginAttempts(() =>
        localDevelopment
          ? requestLocalDevelopmentLogin()
          : serverApi.post(`/auth/login`, data, { parsed: true })
      );

      const auth = res;

      if (auth.id) {
        this.updateAuth({ auth }, data.saveSession, true);

        const permissionsStore = usePermissionsStore();
        const tableStore = useTablesStore();

        await Promise.all([
          permissionsStore.loadPermissions(),
          tableStore.getConfigTables()
        ]);

        // Вход на текущем URL может не вызвать router guard.
        const sessionRevision = this._sessionRevision;

        void requestClientGeolocation(
          auth.id,
          () =>
            this.getAuth?.id === auth.id &&
            this._sessionRevision === sessionRevision
        );
      }

      return res;
    },
    /** Объединяет повторные запросы автовхода в одну штатную авторизацию. */
    async loginLocalDevelopment(): Promise<void> {
      if (!isLocalDevelopmentLoginEnabled() || this.getAuth) return;
      if (localDevelopmentLoginPromise) return localDevelopmentLoginPromise;

      localDevelopmentLoginPromise = this.loginAuth(
        { tabel: '', password: '', saveSession: true },
        true
      ).finally((): void => {
        localDevelopmentLoginPromise = null;
      });

      return localDevelopmentLoginPromise;
    },
    /** Обновляет профиль, отделяя данные нового аккаунта от предыдущей сессии. */
    updateAuth({ auth }, saveSession = false, newSession = false): void {
      if (!auth?.role) {
        this.unAuth();
        return;
      }

      const sameAccount = (auth.id ?? this._auth?.id) === this._auth?.id;
      if (newSession || !sameAccount) {
        this.clearAccountState();
        resetClientGeolocation();
      }

      // Частичное обновление сохраняет служебные поля только своего аккаунта.
      const normalizedAuth = {
        ...(sameAccount ? this._auth : {}),
        ...auth,
        token: auth.token || (sameAccount ? this._auth?.token : null) || null
      };

      this._auth = normalizedAuth;
      // Новая подтверждённая ERP-сессия разрешает дальнейшую доставку логов.
      resumeTelemetryAfterLogin();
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
      const sessionRevision = this._sessionRevision;

      // Все API-клиенты и вкладка профиля используют одно обновление этой сессии.
      if (refreshAuthPromise && refreshAuthRevision === sessionRevision) {
        return refreshAuthPromise;
      }

      /** Применяет ответ только к аккаунту, который начал обновление. */
      const refresh = async (): Promise<void> => {
        // Повторяем только обновление сессии, чей результат сервер сохраняет
        // на 30 секунд. Пользовательские записи здесь не повторяются.
        for (let attempt = 0; attempt < 3; attempt += 1) {
          if (sessionRevision !== this._sessionRevision) return;

          try {
            const res = await serverApi.post(
              `/auth/refresh`,
              {},
              { parsed: true, requset: { signal: AbortSignal.timeout(5000) } }
            );

            if (sessionRevision !== this._sessionRevision) return;

            // Некорректный ответ не должен попадать в updateAuth и очищать вход.
            if (!res?.id || !res.role || !res.token) {
              throw new Error('Ошибка обновления токена');
            }

            this.updateAuth({ auth: res });

            return;
          } catch (error) {
            const transient =
              (isHttpError(error) && [502, 503, 504].includes(error.status)) ||
              error instanceof TypeError ||
              (error instanceof DOMException &&
                ['TimeoutError', 'AbortError'].includes(error.name));

            // 401 остаётся окончательным отказом; сбой инфраструктуры допускает
            // две короткие попытки внутри серверного окна повторов.
            if (!transient || attempt === 2) throw error;

            await new Promise<void>(resolve =>
              setTimeout(resolve, attempt === 0 ? 250 : 750)
            );
          }
        }
      };

      const pending = refresh();
      refreshAuthPromise = pending;
      refreshAuthRevision = sessionRevision;

      try {
        await pending;
      } catch (error) {
        // Единственная точка завершения сессии при отказе refresh, включая
        // ручное обновление. Временный сбой auth оставляет аккаунт активным.
        if (
          isUnauthorizedError(error) &&
          sessionRevision === this._sessionRevision
        ) {
          this.handleUnauthorized();
        }

        throw error;
      } finally {
        // Позднее завершение старого аккаунта не сбрасывает refresh нового.
        if (refreshAuthPromise === pending) {
          refreshAuthPromise = null;
          refreshAuthRevision = null;
        }
      }
    },
    async logout(): Promise<void> {
      try {
        await serverApi.post(`/auth/logout`, {});
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        this.unAuth();
        await this.loginLocalDevelopment();
      }
    },
    /** Очищает авторизацию вместе с данными и незавершёнными ответами её сессии. */
    unAuth(): void {
      this._auth = null;
      resetClientGeolocation();
      localStorage.removeItem('auth');
      this.clearAccountState();

      // Сообщения завершённой сессии не должны появляться на форме входа.
      useNotificationsStore().removeAllUserActionNotified();
      clearPersistedShowMessage();
    },
    /** Сбрасывает только загруженные права и данные доски, не удаляя записи сервера. */
    clearAccountState(): void {
      // Версия отличает даже возврат A → B → A от первой сессии A.
      this._sessionRevision += 1;
      const tableStore = useTablesStore();
      tableStore.clearConfigTables();
      const permissionsStore = usePermissionsStore();
      permissionsStore.clearPermissions();
      useTaskBoardProjectsStore().resetSessionState();
      useTaskActivityStore().resetSessionState();
      const taskBoardStore = useTaskBoardStore();
      taskBoardStore.resetProjectState();
      taskBoardStore.currentProjectId = null;
    },
    /** Завершает активную сессию при 401 и запускает один переход к авторизации. */
    handleUnauthorized(): void {
      // После первого ответа 401 остальные обработчики уже не видят сессию.
      if (!this.getAuth) return;

      this.unAuth();

      if (isLocalDevelopmentLoginEnabled()) {
        void this.loginLocalDevelopment()
          .then((): void => {
            window.location.reload();
          })
          .catch((error: unknown): void => {
            console.error('Не удалось восстановить локальную сессию:', error);
          });
        return;
      }

      // На главной странице форма входа показывается без смены адреса.
      const path = window.location.pathname;
      if (path === '/apps' || path.startsWith('/apps/')) {
        if (path !== '/apps/login') {
          sessionStorage.setItem(
            'redirectUrl',
            path + window.location.search + window.location.hash
          );
          window.location.replace('/apps/login');
        }
        return;
      }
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

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot));
}
