import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  DeleteFileFromUserDto,
  GetUsersDto,
  IGetArchiveEntities,
  ModelUser,
  UpCreateUserDto
} from '@sep-erp-server/zod-shared';
import { IGetAllUsersData } from './interfaces/users/interfaces';

export const useUsersStore = defineStore('users', {
  state: () => ({
    _users: [],
    _usersFromPaginate: [],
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
    async saveUser(data: UpCreateUserDto) {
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
    async updateUser(data: UpCreateUserDto) {
      const res = await Req(`api/users/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return res;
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
     * @param {*} data : IGetAllUsersData
     * @returns users[]
     */
    async getAllUsers(data: IGetAllUsersData): Promise<ModelUser[]> {
      const { light = false, checkedCaсhе = false, includeRole = false } = data;
      if (checkedCaсhе && this._users.length) return this._users;

      const res = await Req(`api/users/data/${light}`, {
        query: includeRole ? { include_role: true } : null
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.updateUsers(result);
      return result;
    },

    /**
     * Получаем и возвращаем минимальные данные для всех актуальных пользователей
     */
    async getAllUsersList() {
      const res = await Req(`api/users/list`);
      if (!res.ok) return false;

      const result = await res.json();
      this.updateUsers(result);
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
    async getAllUsersPagination(data: GetUsersDto) {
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
    /**
     * @todo удалить. нигде не используется.
     * @date 20.05.2024
     */
    async deleteFIleForUser(data: DeleteFileFromUserDto) {
      return await Req(`api/users/fileban`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });
    },
    async getUserById(id: number): Promise<ModelUser | boolean> {
      const res = await Req(`api/users/${id}`);
      if (!res.ok) return false;

      const respons = await res.json();
      return respons;
    },
    async attachFileToUser(data) {
      const res = await Req(`api/users/files/${data.user_id}/${data.file_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async getUsersByTypeOperation(typeOperationId: number) {
      const result = await Reqi(
        `api/users/by-type-operation/${typeOperationId}`
      );
      return result;
    },
    clearUsersFromPagination() {
      this._usersFromPaginate = [];
      this._usersCount = 0;
    },
    updateUsersPagination(users) {
      this._usersFromPaginate = this._usersFromPaginate.concat(users.rows);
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
