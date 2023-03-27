import { Reqi } from '../../js/req';

export default {
  state: {
  }, 
  getters: {
  }, 
  actions: {
    async fetchActionsByObject(ctx, { type_object, object_id }) {
      const res = await Reqi(`api/actions/${type_object}/${object_id}`);
      return res;
    },
  },
  mutations: {
  }
}