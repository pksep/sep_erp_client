import Req from '../../js/req';

export default { 
  actions: {
    async createTechProcess(ctx, data) {
      if (!ctx.getters.getAuth) return 0;
      const res = await Req(`api/tech-process/`, {
        method  :   'post',
        body    :   data
      });

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchTechProcess(ctx, id) {
      const res = await Req(`api/tech-process/${id}`);
      if (!res.ok) return false;
      const result = await res.json();

      return result ;
    },
  },
}