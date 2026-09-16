import { defineStore } from 'pinia';
import Cookies from 'universal-cookie';
import { useAuthStore } from '@/stores/auth';
const cookies = new Cookies(null, { path: '/', sameSite: 'lax' });
import {
  GetUsersDto,
  IGetArchiveEntities,
  CheckTabelUniqueDto,
  IPaginationReturnData,
  ModelUser
} from '@pksep/zod-shared';
import { IUserData, TCroppedUser } from '@/stores/interfaces/users';
import GetAllUsersDto from '@/stores/dto/users/get-all-users.dto';
import serverApi from '@/utils/api/server-api';
import useUsers from '@/api/users';
import { showMessage } from '@/utils';

type UsersListApiItem = {
  id?: unknown;
  initial?: unknown;
  login?: unknown;
  serviceNumber?: unknown;
  tabel?: unknown;
};

export const useUsersStore = defineStore('users', {
  state: () => ({
    _users: [] as ModelUser[],
    _usersFromPaginate: [] as ModelUser[],
    _userBan: [],
    _usersCount: 0,

    _searchUser: [],
    _selectUser: {}
  }),
  getters: {
    getUsers: state => state._users,
    getUsersPaginate: state => state._usersFromPaginate,
    getUsersCount: state => state._usersCount,
    getUserBan: state => state._userBan
  },
  actions: {
    async saveUser(data: FormData): Promise<{
      type: string;
      message: string;
      result?: IUserData;
    }> {
      const res = await serverApi.post(`/users`, data, {
        parsed: true
      });

      if (!res) return { type: 'error', message: res.message };
      else if (res.id)
        return {
          type: 'success',
          message: 'Пользователь успешно создан',
          result: res
        };

      return {
        type: 'error',
        message: 'Произошла ошика при добавлении пользователя',
        result: res
      };
    },
    async updateUser(data: FormData): Promise<IUserData> {
      try {
        // Guard выполняется до разбора multipart body, поэтому id дублируется в query.
        const targetUserId = data.get('id');
        const updatePath =
          typeof targetUserId === 'string'
            ? `/users/update?userId=${encodeURIComponent(targetUserId)}`
            : '/users/update';
        const res = await serverApi.post(updatePath, data, {
          parsed: true
        });

        if (res && typeof res.id === 'number') {
          const sessionKey = `userSession-${res.id}`;
          const existing = cookies.get(sessionKey);
          if (existing) {
            const updatedSession = {
              id: res.id,
              tabel: res.tabel,
              login: res.login,
              image: res.image
            };
            cookies.set(sessionKey, updatedSession, { maxAge: 86400 });
            // also update in-memory sessionHistory if currently loaded
            if (this._sessionHistory && this._sessionHistory.id === res.id) {
              this._sessionHistory = updatedSession;
            }
          }

          const authStore = useAuthStore();
          const currentAuth = authStore._auth;
          if (currentAuth && currentAuth.id === res.id) {
            const updatedAuth = { ...currentAuth, ...res };
            authStore._auth = updatedAuth;
            localStorage.setItem('auth', JSON.stringify(updatedAuth));
            if (
              authStore._sessionHistory &&
              authStore._sessionHistory.id === res.id
            ) {
              const updatedSession = {
                id: res.id,
                tabel: res.tabel,
                login: res.login,
                image: res.image
              };
              authStore._sessionHistory = updatedSession;
              cookies.set(sessionKey, updatedSession, { maxAge: 86400 });
            }
          }
        }

        return res;
      } catch (error) {
        showMessage('', error.message, 'e');

        return null;
      }
    },
    /**
     * Получаем и возвращаем всех актуальных пользователей
     * @param {GetAllUsersDto} data
     * @returns {Promise<ModelUser[] | null>}
     */
    async getAllUsers(data: GetAllUsersDto): Promise<ModelUser[]> {
      // Если пользователи уже есть - возвращаем созраненный результат
      const { checkedCache = false } = data;

      if (checkedCache && this._users.length) return this._users;

      const result = await useUsers().fetchGetAllUsers(data);
      if (!result) return [];

      this.updateUsers(result);
      return result;
    },
    /**
     * Получаем и возвращаем всех актуальных пользователей
     * @returns {Promise<TCroppedUser[]>}
     */
    async getAllUsersList(): Promise<TCroppedUser[]> {
      const res = await serverApi.get<unknown>(`/users/list`, {
        parsed: true
      });

      if (!Array.isArray(res)) {
        throw new TypeError('Users list API must return an array');
      }

      return res.reduce<TCroppedUser[]>((users, item: unknown) => {
        if (!item || typeof item !== 'object') return users;

        const user = item as UsersListApiItem;
        const tabel = user.tabel ?? user.serviceNumber;

        if (
          typeof user.id !== 'number' ||
          typeof user.login !== 'string' ||
          typeof tabel !== 'string'
        ) {
          return users;
        }

        users.push({
          id: user.id,
          initial: typeof user.initial === 'string' ? user.initial : user.login,
          login: user.login,
          tabel
        });

        return users;
      }, []);
    },
    /**
     * Получаем и возвращаем всех актуальных пользователей с пагинацией
     * @param {*} data : {
     *  light: boolean
     *  checkedCache boolean,
     *  searchSring: string,
     *  page: number,
     *  ids: number[]
     * }
     * @returns { count:number, rows:users[] }
     */
    async getAllUsersPagination(
      data: GetUsersDto
    ): Promise<IPaginationReturnData<ModelUser> | null> {
      const res = await serverApi.post(`/users/pagination/all`, data, {
        parsed: true
      });
      if (!res) return null;

      this.updateUsersPagination(res);
      return res;
    },
    async getAllUsersArchive(data: IGetArchiveEntities) {
      const res = await serverApi.post(`/users/archive/`, data, {
        parsed: true
      });

      this.updateUsersBan(res);
      return res;
    },
    async banUserById(id: number) {
      const res = await serverApi.sendRequest(`/users/ban`, {
        request: {
          body: {
            userId: id,
            banReason: '...'
          },
          method: 'DELETE'
        },
        parsed: true
      });

      if (!res)
        return {
          type: 'e',
          message: 'Произошла ошика при изменении пользователя'
        };

      return { type: 's', message: 'Пользователь успешно изменен' };
    },

    async getUserById(id: number): Promise<IUserData> {
      const res = await serverApi.get(`/users/${id}`, {
        parsed: true
      });

      return res;
    },
    async getUsersByTypeOperation(typeOperationId: number) {
      const result = await serverApi.get(
        `/users/by-type-operation/${typeOperationId}`,
        {
          parsed: true
        }
      );
      return result;
    },

    /**
     *  Функция проверки существует ли данный табель в системе.
     *
     * @param {CheckTabelUniqueDto} data
     * @returns {number} возвращает 0, если нет, и возвращает id пользователя с данным табелем
     */
    async getUnicUserTabel(data: CheckTabelUniqueDto): Promise<number> {
      try {
        const res = await serverApi.post('/users/tabel/unique', data, {
          parsed: true
        });

        return Number(res);
      } catch {
        return;
      }
    },

    clearUsersFromPagination() {
      this._usersFromPaginate = [];
      this._usersCount = 0;
    },
    updateUsersPagination(users): void {
      const filterUsers = users.rows.filter(user => {
        if (this._usersFromPaginate.length === 0) return true;

        const isExist = this._usersFromPaginate.some(
          existing => existing.id === user.id
        );
        return !isExist;
      });

      this._usersFromPaginate = this._usersFromPaginate.concat(filterUsers);
      this._usersCount = users.count;
    },
    updateUsers(users) {
      this._users = [];
      this._userBan = [];
      this._users = users.filter(user => !user.ban);
      this._userBan = users.filter(user => user.ban);
    },
    updateUsersBan(users) {
      this._users = users;
    },
    searchUser(str) {
      if (!this._searchUser.length) this._searchUser = this._users;

      this._users = this._searchUser;
      if (!str) return;

      this._users = this._users.filter(
        t =>
          String(t.initial).slice(0, String(str).length) == String(str) ||
          t.login.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    }
  }
});
