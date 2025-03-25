import { showMessage } from '@/utils';
import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useRolesStore = defineStore('roles', {
  state: () => ({
    _roles: []
  }),
  getters: {
    allRoles: state => state._roles
  },
  actions: {
    async fetchRoles() {
      const res = await Req(`api/roles/`);
      if (!res.ok) return false;

      const result = await res.json();
      this.updateRoles(result);
      return true;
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

      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return 'error';
      }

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

      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return false;
      }

      this.changeRole(result);
    },
    async fetchUpdateAccessesRole(data) {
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
