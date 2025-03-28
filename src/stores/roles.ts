import { FetchUpdateAccessesRoleDto } from '@/stores/dto/roles/fetch-update-accesses-role.dto';
import { IRole } from '@/stores/interfaces/roles/interface';
import Req, { Reqi } from '@/utils/req';
import { ModelRole } from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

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
      if (!res.ok) return;

      const result = await res.json();
      this.updateRoles(result);
      return result;
    },
    async getRoleByPk(id: number) {
      const res = await Req(`api/roles/one/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async removeRole(data) {
      const res = await Req(`api/roles/${data.id}`, {
        method: 'delete'
      });

      if (res.status != 200) return 'error';
      this.filterById(data.id);
    },
    async createRole(param) {
      const res = await Req(`api/roles/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: param.dolzn,
          description: param.description
        })
      });

      if (res.status != 201) return 'error';
      this.fetchRoles();
    },
    async editRoleById(param) {
      const res = await Req(`api/roles/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: param.id,
          description: param.description,
          name: param.dolzn
        })
      });

      if (res.status != 201) return false;

      this.changeRole(await res.json());
    },
    async fetchUpdateAccessesRole(data: FetchUpdateAccessesRoleDto) {
      const res = await Reqi(`api/roles/accesses`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return false;
      this.fetchRoles();
      return true;
    },
    changeRole(role) {
      this._roles = this._roles.map(currentRole =>
        currentRole.id === role.id ? role : currentRole
      );
    },
    updateRoles(roles) {
      this._roles = roles;
    },
    filterById(id) {
      this._roles = this._roles.filter(el => el.id != id);
    }
  }
});
