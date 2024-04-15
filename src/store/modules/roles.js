import Req, { Reqi } from '../../js/req';

export default {
  state: {
    roles: []
  },
  getters: {
    allRoles(state) {
      return state.roles;
    }
  },
  actions: {
    async fetchRoles(ctx) {
      const res = await Req(`api/roles/`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('updateRoles', result);
      return true;
    },
    async removeRole(ctx, data) {
      const res = await Req(`api/roles/${data.id}`, {
        method: 'delete'
      });

      if (res.status != 200) return 'error';
      ctx.commit('filterById', data.id);
    },
    async createRole(ctx, param) {
      const res = await Req(`api/roles/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: param.dolzn,
          value: param.short_dolzn
        })
      });

      if (!res.status == 201) return 'error';
      ctx.dispatch('fetchRoles');
    },
    async editRoleById(ctx, param) {
      const res = await Req(`api/roles/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: param.id,
          description: param.dolzn,
          value: param.short_dolzn
        })
      });

      if (res.status != 201) return 'error';
      ctx.dispatch('fetchRoles');
    },
    async fetchUpdateAccessesRole(ctx, data) {
      const res = await Reqi(`api/roles/accesses`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return false;
      ctx.dispatch('fetchRoles');
      return true;
    }
  },
  mutations: {
    updateRoles(state, roles) {
      state.roles = roles;
    },
    filterById(state, id) {
      state.roles = state.roles.filter(el => el.id != id);
    }
  }
};
