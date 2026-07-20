import useRolesApi from '@/api/roles';
import { IRole } from '@/stores/interfaces/roles/interface';
import Req from '@/utils/req';
import {
  CreateRoleDtoZodType,
  ModelRole,
  UpdateAssetsDtoZodType,
  UpdateRoleDtoZodType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const { fetchUpdateAccessesRole: fetchUpdateAccessesRoleApi } = useRolesApi();

export const useRolesStore = defineStore('roles', {
  state: () => ({
    _roles: [] as IRole[]
  }),
  getters: {
    allRoles: (state): IRole[] => state._roles
  },
  actions: {
    async fetchRoles(): Promise<ModelRole[]> {
      const res = await Req(`api/roles/`);

      if (!res) return null;

      this.updateRoles(res);
      return res;
    },
    async getRoleByPk(id: number): Promise<ModelRole[]> {
      const res = await Req(`api/roles/one/${id}`);

      return res;
    },

    async checkNameExisting(data): Promise<number> {
      const res = await Req(`api/roles/name/unique`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return res;
    },

    async removeRole(id: number): Promise<boolean> {
      const res = await Req(`api/roles/${id}`, {
        method: 'delete'
      });

      if (!res) {
        return false;
      }
      this.filterById(id);

      return true;
    },
    async createRole(param: CreateRoleDtoZodType): Promise<IRole | null> {
      const res = await Req(`api/roles/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: param.name,
          description: param.description
        })
      });

      if (!res) return null;
      this.addRole(res);

      return res;
    },
    async editRoleById(param: UpdateRoleDtoZodType): Promise<IRole | null> {
      const res = await Req(`api/roles/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: param.id,
          description: param.description,
          name: param.name
        })
      });

      if (!res) {
        return null;
      }

      this.changeRole(res);

      return res;
    },
    async fetchUpdateAccessesRole(
      data: UpdateAssetsDtoZodType
    ): Promise<{ success: boolean; message?: string }> {
      const result = await fetchUpdateAccessesRoleApi(data);

      if (result.success) {
        await this.fetchRoles();
      }

      return result;
    },
    changeRole(role: IRole): void {
      this._roles = this._roles.map(currentRole =>
        currentRole.id === role.id ? role : currentRole
      );
    },
    updateRoles(roles) {
      this._roles = roles;
    },
    filterById(id) {
      this._roles = this._roles.filter(el => el.id != id);
    },
    addRole(role: IRole): void {
      this._roles.push(role);
    }
  }
});
