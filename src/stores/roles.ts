import { CreateRoleDto } from '@/stores/dto/roles/create-role.dto';
import EditRoleByIdDto from '@/stores/dto/roles/edit-role-by-id.dto';
import { FetchUpdateAccessesRoleDto } from '@/stores/dto/roles/fetch-update-accesses-role.dto';
import { IRole } from '@/stores/interfaces/roles/interface';
import { showMessage } from '@/utils';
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

    async checkNameExisting(data): Promise<number> {
      const res = await Req(`api/roles/name/unique`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      return result;
    },

    async removeRole(id: number): Promise<boolean> {
      const res = await Req(`api/roles/${id}`, {
        method: 'delete'
      });

      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return false;
      }
      this.filterById(id);

      return true;
    },
    async createRole(param: CreateRoleDto): Promise<IRole | null> {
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

      const result = await res.json();
      if (res.status != 201) return null;
      this.addRole(result);

      return result;
    },
    async editRoleById(param: EditRoleByIdDto): Promise<IRole | null> {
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

      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return null;
      }

      this.changeRole(result);

      return result;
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
