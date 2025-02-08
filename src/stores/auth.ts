import Req from '@/utils/req';
import { defineStore } from 'pinia';
import Cookies from 'universal-cookie';

interface ILoginAuthData {
  login: string;
  password: string;
  saveSession?: boolean;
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
          ? state._roleAccesses?.accesses[relativeItem]?.childrens[childItem][
              acessType
            ]
          : state._roleAccesses?.accesses[relativeItem][acessType];
      },
    getSessionHistory: state => state._sessionHistory
  },
  actions: {
    /**
     * @param data
     * @returns
     */
    async loginAuth(data: ILoginAuthData) {
      const res = await Req(`api/auth/login`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });

      if (!res)
        return {
          type: 'e',
          message: 'Пользователь не авторизирован'
        };

      const auth = await res.json();

      if (auth && !auth.id) {
        return {
          type: 'e',
          message: auth.message
        };
      }

      if (auth.id) {
        this.updateAuth({ auth }, data.saveSession);
        return {
          type: 's',
          message: 'Пользователь авторизован'
        };
      }
      return {
        type: 'e',
        message: 'Произошла ошибка при авторизации'
      };
    },
    async loadRoleAccesses() {
      if (this._auth && this._auth.role && this._auth.role.id) {
        const res = await Req(`api/roles/one/${this._auth.role.id}`);

        const result = await res.json();
        this.setRoleAccesses(result);
      }
    },
    updateAuth({ auth }, saveSession = false) {
      if (!auth?.role || !auth?.role?.accesses) this.unAuth();
      this.setRoleAccesses({
        ...auth.role,
        accesses: auth.role.accesses
      });

      this._auth = auth;
      localStorage.setItem('auth', JSON.stringify(auth));
      if (saveSession) {
        this._sessionHistory = {
          id: auth.id,
          tabel: auth.tabel,
          login: auth.login
        };
        cookies.set(`userSession-${auth.id}`, this._sessionHistory, {
          maxAge: 86400
        });
      }
    },
    unAuth() {
      this._auth = null;
      this._roleAccesses = null;
      localStorage.removeItem('auth');
    },
    setRoleAccesses(role) {
      this._roleAccesses = role;
    },
    removeSession(id) {
      this._sessionHistory = null;
      cookies.remove(`userSession-${id}`);
    },
    getSessions() {
      const allCookies = cookies.getAll();
      return Object.values(allCookies);
    },
    getSession(id) {
      if (cookies.get(`userSession-${id}`))
        this._sessionHistory = cookies.get(`userSession-${id}`);
    }
  }
});
