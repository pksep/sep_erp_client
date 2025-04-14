import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  GetUsersDto,
  IGetArchiveEntities,
  CheckTabelUniqueDto
} from '@sep-erp-server/zod-shared';
import {
  IFullUser,
  IPaginationUsers,
  IUser,
  IUserData
} from '@/stores/interfaces/users';
import GetAllUsersDto from '@/stores/dto/users/get-all-users.dto';
import AttachFileToUserDto from '@/stores/dto/users/attach-file-to-user.dto';

export const useUsersStore = defineStore('users', {
  state: () => ({
    _users: [] as IUser[] | IFullUser[],
    _usersFromPaginate: [] as IUser[] | IFullUser[],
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
      const res = await Req(`api/users`, {
        method: 'post',

        body: data
      });
      const result = await res.json();

      if (result.statusCode == 400)
        return { type: 'error', message: result.message };
      else if (result.id)
        return {
          type: 'success',
          message: 'Пользователь успешно создан',
          result
        };

      return {
        type: 'error',
        message: 'Произошла ошика при добавлении пользователя',
        result
      };
    },
    async updateUser(data: FormData): Promise<IUserData> {
      const res = await Req(`api/users/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return;

      return res.json();
    },
    async changeRoleById(id: number, oldId: number) {
      const res = await Req(`api/users/role/${id}/${oldId}`, {
        method: 'post'
      });
      if (!res.ok) return false;

      return res.json();
    },

    async getUserWithRole(id: number) {
      const res = await Req(`api/users/role/${id}`);
      if (!res.ok) return [];

      return res.json();
    },
    /**
     * Получаем и возвращаем всех актуальных пользователей
     * @param {GetAllUsersDto} data
     * @returns {Promise<IUser[] | IFullUser[] | null>}
     */
    async getAllUsers(
      data: GetAllUsersDto
    ): Promise<IUser[] | IFullUser[] | null> {
      // Если пользователи уже есть - возвращаем созраненный результат
      const { light = false, checkedCaсhе = false, includeRole = false } = data;

      if (checkedCaсhе && this._users.length) return this._users;

      const res = await Req(`api/users/list/${light}/${includeRole}`);
      if (!res.ok) return null;

      const result = await res.json();
      this.updateUsers(result);
      return result;
    },
    /**
     * Получаем и возвращаем всех актуальных пользователей
     * @returns {Promise<IUser[] | null>}
     */
    async getAllUsersList(): Promise<IUser[] | null> {
      const res = await Req(`api/users/list`);
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    /**
     * Получаем и возвращаем всех актуальных пользователей с пагинацией
 
     * @param {*} data : {
     *  light: boolean
     *  checkedCaсhе boolean,
     *  searchSring: string,
     *  page: number,
     *  ids: number[]
     * }
     * @returns { count:number, rows:users[] }
     */
    async getAllUsersPagination(
      data: GetUsersDto
    ): Promise<IPaginationUsers | null> {
      const res = await Req(`api/users/pagination/all`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.updateUsersPagination(result);
      return result;
    },
    async getAllUsersArchive(data: IGetArchiveEntities) {
      const res = await Req(`api/users/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.updateUsersBan(result);
      return result;
    },
    async banUserById(id: number) {
      const res = await Req(`api/users/ban`, {
        method: 'delete',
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

    async getUserById(id: number): Promise<IUserData> {
      const res = await Req(`api/users/${id}`);
      if (!res.ok) return;

      const respons = await res.json();
      return respons;
    },
    async attachFileToUser(data: AttachFileToUserDto) {
      const res = await Req(`api/users/files/${data.user_id}/${data.file_id}`);
      if (!res.ok) return;

      const result = await res.json();
      return result;
    },

    async removeFileToUser(userId: number, documentId: number): Promise<void> {
      const res = await Req(`api/users/files/${userId}/${documentId}`, {
        method: 'delete'
      });
      if (!res.ok) return;

      const result = await res.json();
      return result;
    },
    async getUsersByTypeOperation(typeOperationId: number) {
      const result = await Reqi(
        `api/users/by-type-operation/${typeOperationId}`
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
        const res = await Req('api/users/tabel/unique', {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          method: 'post',
          body: JSON.stringify(data)
        });

        return res.json();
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
