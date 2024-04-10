import Req from '../../js/req';

export default {
  state: {
    users: [],
    usersFromPaginate: [],
    user_ban: [],
    usersCount: 0,

    searchUser: [],
    select_user: {}
  },
  getters: {
    getUsers(state) {
      return state.users;
    },
    getUsersPaginate(state) {
      return state.usersFromPaginate;
    },
    getUsersCount(state) {
      return state.usersCount;
    },
    getUserBan(state) {
      return state.user_ban;
    },
    getSelectedUser(state) {
      return state.select_user;
    }
  },
  actions: {
    async saveUser(ctx, data) {
      const res = await Req(`api/users`, {
        method: 'post',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      const result = await res.json();

      if (result.statusCode == 400)
        return { type: 'error', message: result.message };
      else if (result.id)
        return { type: 'success', message: 'Пользователь успешно создан' };

      return {
        type: 'error',
        message: 'Произошла ошика при добавлении пользователя'
      };
    },
    async updateUser(ctx, data) {
      const res = await Req(`api/users/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return res;
    },

    /**
     * Получаем и возвращаем всех актуальных пользователей
     * @param {*} ctx
     * @param {*} data : {
     *  light: boolean
     *  checked_caсhе: boolean,
     * }
     * @returns users[]
     */
    async getAllUsers(ctx, data = { light: false, checked_caсhе: false }) {
      // Если пользователи уже есть - возвращаем созраненный результат
      const { light, checked_caсhе } = data;
      if (checked_caсhе && ctx.state.users.length) return ctx.state.users;

      const res = await Req(`api/users/data/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('updateUsers', result);
      return result;
    },

    /**
     * Получаем и возвращаем всех актуальных пользователей с пагинацией
     * @param {*} ctx
     * @param {*} data : {
     *  light: boolean
     *  checked_caсhе: boolean,
     *  searchSring: string,
     *  page: number,
     *  ids: number[]
     * }
     * @returns { count:number, rows:users[] }
     */
    async getAllUsersPagination(
      ctx,
      data = {
        light: false,
        searchSring: '',
        ban: false,
        page: 1,
        ids: []
      }
    ) {
      const res = await Req(`api/users/pagination/all`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('updateUsersPagination', result);
      return result;
    },
    async getAllUsersArchive(ctx) {
      const res = await Req(`api/users/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('updateUsersBan', result);
      return result;
    },
    async banUserById(crx, id) {
      const res = await Req(`api/users/ban`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: id,
          banReason: '...'
        })
      });

      if (!res.ok)
        return {
          type: 'e',
          message: 'Произошла ошика при изменении пользователя'
        };
      return { type: 's', message: 'Пользователь успешно изменен' };
    },
    async deleteFIleForUser(ctx, data) {
      return await Req(`api/users/fileban`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });
    },
    async getUserById(ctx, id) {
      const res = await Req(`api/users/${id}`);
      if (!res.ok) return false;

      const respons = await res.json();
      return respons;
    },
    async attachFileToUser(ctx, data) {
      const res = await Req(`api/users/files/${data.user_id}/${data.file_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    }
  },
  mutations: {
    clearUsersFromPagination(state) {
      state.usersFromPaginate = [];
      state.usersCount = 0;
    },
    updateUsersPagination(state, users) {
      state.usersFromPaginate = state.usersFromPaginate.concat(users.rows);
      state.usersCount = users.count;
    },
    updateUsers(state, users) {
      state.users = [];
      state.user_ban = [];
      state.users = users.filter(user => !user.ban);
      state.user_ban = users.filter(user => user.ban);
    },
    updateUsersBan(state, users) {
      state.users = users;
    },
    selectedUser(state, user) {
      state.select_user = user;
    },
    searchUser(state, str) {
      if (!state.searchUser.length) state.searchUser = state.users;

      state.users = state.searchUser;
      if (!str) return;

      state.users = state.users.filter(
        t =>
          String(t.initial).slice(0, String(str).length) == String(str) ||
          t.login.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    }
  }
};
