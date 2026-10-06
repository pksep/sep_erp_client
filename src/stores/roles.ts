import useRolesApi from '@/api/roles';
import type { IRole } from '@/stores/interfaces/roles/interface';
import {
  CheckNameUniqueRoleDtoZodType,
  CreateRoleDtoZodType,
  ModelRole,
  UpdateRoleDtoZodType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const rolesApi = useRolesApi();

export const useRolesStore = defineStore('roles', {
  state: () => ({
    _roles: [] as IRole[]
  }),
  getters: {
    allRoles: (state): IRole[] => state._roles
  },
  actions: {
    /** Загружает активные роли в общий список. */
    async fetchRoles(): Promise<ModelRole[] | null> {
      // При успешном ответе заменяем список, как в прежнем store.
      const res = await rolesApi.fetchRoles();

      if (!res) return null;

      this.updateRoles(res);

      return res;
    },

    /** Получает одну роль по её ID. */
    async getRoleByPk(id: number): Promise<ModelRole> {
      // Ответ не меняет общий список ролей.
      const res = await rolesApi.getRoleByPk(id);

      return res;
    },

    /** Проверяет занятость имени через существующий серверный маршрут. */
    async checkNameExisting(
      data: CheckNameUniqueRoleDtoZodType
    ): Promise<number> {
      // Идентификатор найденной роли нужен форме для проверки редактирования.
      const res = await rolesApi.checkNameExisting(data);

      return res;
    },

    /** Архивирует роль без физического удаления записи. */
    async archiveRole(id: number): Promise<boolean> {
      // Сервер выставляет ban = true до удаления роли из локального списка.
      const res = await rolesApi.archiveRole(id);

      if (!res) {
        return false;
      }

      this.filterById(id);

      return true;
    },

    /** Создаёт роль и добавляет ответ сервера в общий список. */
    async createRole(param: CreateRoleDtoZodType): Promise<IRole | null> {
      // API отправляет только name и description прежнего DTO.
      const res = await rolesApi.createRole(param);

      if (!res) return null;
      this.addRole(res);

      return res;
    },

    /** Обновляет роль и заменяет её в общем списке. */
    async editRoleById(param: UpdateRoleDtoZodType): Promise<IRole | null> {
      // API сохраняет id, description и name в прежнем порядке обработки.
      const res = await rolesApi.editRoleById(param);

      if (!res) {
        return null;
      }

      this.changeRole(res);

      return res;
    },

    /** Заменяет изменённую роль в локальном списке. */
    changeRole(role: IRole): void {
      // Порядок остальных ролей остаётся прежним.
      this._roles = this._roles.map(currentRole =>
        currentRole.id === role.id ? role : currentRole
      );
    },

    /** Заменяет весь список активных ролей. */
    updateRoles(roles: IRole[]): void {
      // Полный ответ сервера становится источником списка для всех экранов.
      this._roles = roles;
    },

    /** Убирает архивированную роль из локального списка. */
    filterById(id: number): void {
      // Фильтрация выполняется только после успешного ответа сервера.
      this._roles = this._roles.filter(el => el.id != id);
    },

    /** Добавляет созданную роль в конец локального списка. */
    addRole(role: IRole): void {
      // Сохраняем прежний порядок без повторной сортировки.
      this._roles.push(role);
    }
  }
});
