import Req from '../../js/req';

export default {
  state: {
    auth: localStorage.getItem('auth')
      ? JSON.parse(localStorage.getItem('auth'))
      : null,
    roleAccesses: localStorage.getItem('roleAccesses')
      ? JSON.parse(localStorage.getItem('roleAccesses'))
      : null,
  },
  getters: {
    getAuth(state) {
      return state.auth;
    },
    getRoleAccesses(state) {
      return state.roleAccesses;
    },
    hasRoleAcess:
      (state) =>
      (relativeItem, acessType, childItem, isChild = false) => {
        if (isChild) {
          return state.roleAccesses.accesses[relativeItem].childrens[childItem][
            acessType
          ];
        } else {
          return state.roleAccesses.accesses[relativeItem][acessType];
        }
      },
  },
  actions: {
    /**
     *
     * @param {*} ctx
     * @param {*} data {
     *  login: string,
     *  password: string
     * }
     * @returns
     */
    async loginAuth(ctx, data) {
      const res = await Req(`api/auth/login`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        method: 'post',
        body: JSON.stringify({ ...data }),
      });

      if (!res)
        return {
          type: 'e',
          message: 'Пользователь не авторизирован',
        };

      const auth = await res.json();

      if (auth && !auth.id) {
        return {
          type: 'e',
          message: auth.message,
        };
      }
      if (auth.id) {
        ctx.commit('updateAuth', { ctx, auth });
        return {
          type: 's',
          message: 'Пользователь авторизован',
        };
      }
      return {
        type: 'e',
        message: 'Произошла ошибка при авторизации',
      };
    },
    async loadRoleAccesses(ctx) {
      if (ctx.state.auth && ctx.state.auth.role && ctx.state.auth.role.id) {
        const res = await Req(`api/roles/one/${ctx.state.auth.role.id}`);
        const result = await res.json();
        ctx.commit('setroleAccesses', result);
      }
    },
  },
  mutations: {
    updateAuth(state, { ctx, auth }) {
      if (!auth?.role || !auth?.role?.accesses) return ctx.commit('unAuth');
      ctx.commit('setroleAccesses', {
        ...auth.role,
        accesses: auth.role.accesses,
      });

      state.auth = auth;
      localStorage.setItem('auth', JSON.stringify(auth));
    },
    unAuth(state) {
      state.auth = null;
      state.roleAccesses = null;
      localStorage.removeItem('auth');
      localStorage.removeItem('roleAccesses');
    },
    setroleAccesses(state, role) {
      state.roleAccesses = role;
      localStorage.setItem('roleAccesses', JSON.stringify(state.roleAccesses));
    },
  },
};
