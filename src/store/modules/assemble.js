import Req, { Reqi } from '../../js/req';
import { moreMinusNum, sortDateShipmentsWorkings } from '../../js/methods';

export default {
  state: {
    assembles: [],
    filter_assembl: [],
    filter_ass_readiness: [],
    assembleCount: 0
  },
  getters: {
    getAssembles(state) {
      return state.assembles;
    },
    getAssemblesCount(state) {
      return state.assembleCount;
    }
  },
  actions: {
    async fetchAssemble(ctx, isBan = false) {
      const res = await Req(`api/assemble/all/${isBan}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allAssemble', result);
    },
    async fetchAssNoComing(ctx, isBan = false) {
      const res = await Req(`api/assemble/allnocomducted/${isBan}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allAssemble', result);
    },
    async fetchAssemblePlan(ctx, data) {
      const res = await Req(`api/assemble/asstoplan`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allAssemble', result);
    },
    async fetchCreateAssemble(ctx, data) {
      const res = await Req(`api/assemble`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchUpdateAssemble(ctx, data) {
      const res = await Req(`api/assemble`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'put',
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return false;
      return true;
    },
    /**
     * Получаем сборку по ID
     * @param {*} ctx
     * @param {*} id
     * @returns
     */
    async fetchAssembleById(ctx, id) {
      const result = await Reqi(`api/assemble/${id}`);
      return result;
    },
    async fetchAssemblyDelete(ctx, id) {
      const res = await Req(`api/assemble/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('deleteAssemble', id);
      return result;
    },
    async fetchCombackAssemble(ctx, id) {
      const res = await Req(`api/assemble/comback/${id}`, {
        method: 'put'
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('deleteAssemble', id);
      return result;
    },
    async fetchAllAssembleTypeOperation(ctx, op_id) {
      const res = await Req(`api/assemble/typeoperation/${op_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allAssembleOperation', result);
      return result;
    },
    async fetchCreateAssembleKit(ctx, data) {
      return await Reqi(`api/assemble/complectkit/create`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });
    },
    /**
     *
     * @param {*} ctx
     * @param {*} data : {
     *  offset: number
     *  status: string
     *  date_rande: { start: date, end: date }
     *  search_str: string | null
     *  sort_kit_count: string,
     *  responsible_user: number,
     *  assembly_id: number
     * }
     * @returns
     */
    async fetchGetAssembleKit(
      ctx,
      data = {
        currentPage: 1,
        offset: 0,
        status: 'all',
        date_range: {
          start: new Date(),
          end: new Date()
        },
        search_str: null,
        sort_kit_count: 'all',
        responsible_user: 0,
        assembly_id: 0,
        cbeds_ids: []
      }
    ) {
      const res = await Req(`api/assemble/complectkit/getall/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;
      const result = await res.json();

      ctx.commit('allAssemble', result);
    },
    /**
     *
     * @param {*} ctx
     * @param {*} data : {
     *  status: string
     *  date_rande: { start: date, end: date }
     *  search_str: string | null
     *  sort_kit_count: string
     *  responsible_user: number
     * }
     * @returns
     */
    async countAssembleKit(
      ctx,
      data = {
        status: 'Собрано',
        date_range: {
          start: new Date(),
          end: new Date()
        },
        search_str: null,
        responsible_user: 0
      }
    ) {
      const res = await Req(`api/assemble/count_kit/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchAssembleKitByAssId(ctx, assembly_id) {
      const result = await Reqi(
        `api/assemble/complectkit/getbyassembly/${assembly_id}`
      );
      return result;
    },
    async fetchUpdateAssembleKitResponsible(ctx, data) {
      const res = await Req(
        `api/assemble/complectkit/update_responsible/${data.id}/${data.user_id}`
      );
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('kitUpdateResponsible', result);
    },
    async fetchUpdateAssembleKit(ctx, data) {
      const res = await Req(`api/assemble/complectkit/update`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return false;
      const result = await res.json();

      ctx.commit('kitUpdateResponsible', result);
      return true;
    },
    async fetchAsseblyByIzdId(ctx, { id, type_izd }) {
      return await Reqi(`api/assemble/byizd/${id}/${type_izd}`);
    },
    async fetchAssenblyKitBan(ctx, { kit_id, uncomplect_quntity }) {
      const res = await Req(
        `api/assemble/uncomplect/${kit_id}/${uncomplect_quntity}`,
        {
          method: 'delete'
        }
      );
      if (!res) return false;
      const result = await res.json();

      ctx.commit('changeAssemblyKit', result);
      return true;
    },
    /**
     * Получаем excel таблицу Сборки в blob
     * @returns
     */
    async fetchExportExcelAssembly() {
      const res = await Req(`api/assemble/upload_to_excel`);
      if (!res.ok) return false;
      const blob = await res.blob();

      return blob;
    },
    /**
     * @params izd_id : number
     * @params izd_type : 'cbed' | 'prod'
     * @return {
     *  KOLVO_COLLECTED: number,
     *  KOLVO_SUBMITTED: number
     * }}
     */
    async countValueKitByObj(ctx, { izd_id, izd_type }) {
      const result = await Reqi(
        `api/assemble/count_value_by_obj/${izd_id}/${izd_type}`
      );

      return result;
    }
  },
  mutations: {
    clearAssemble(state) {
      state.assembles = [];
    },
    allAssemble(state, result) {
      const arr = [];
      state.assembleCount = result?.count || 0;

      for (const ass of result?.rows ? result.rows : result) {
        ass.tech_process = [];
        if ((ass.cbed && ass.cbed?.techProcesses) || []) {
          ass.tech_process = ass.cbed?.techProcesses || [];
        }
        arr.push(ass);
      }
      if (!arr.length) {
        state.assembleCount = state.assembles.length;
      }
      state.assembles = state.assembles.concat(arr);
    },
    deleteAssemble(state, id) {
      state.assembles = state.assembles.filter(ass => ass.id != id);
    },
    allAssembleOperation(state, result) {
      state.assembles = [];
      const arr = [];

      for (const r of result) {
        r.work.tech_process = [];
        if (r.work.cbed && r.work.cbed?.techProcesses)
          r.work.tech_process = r.work.cbed.techProcesses;

        const { description, id, ...operation } = r.operation;
        arr.push({ ...operation, ...r.work, description, operation_id: id });
      }

      state.assembles = arr;
    },
    filterAssemblByShipments(state, cbeds) {
      const new_arr = [];
      for (const ass of state.assembles) {
        for (const id of cbeds) {
          if (!ass.cbed) continue;
          if (id == ass.cbed.id) new_arr.push(ass);
        }
      }
      if (state.filter_assembl.length == 0)
        state.filter_assembl = state.assembles;
      state.assembles = sortDateShipmentsWorkings(new_arr, 'cbed');
    },
    breackFIlterAssembl(state) {
      if (state.filter_assembl.length) state.assembles = state.filter_assembl;
    },
    sortAssemply(state, str) {
      if (!state.filter_assembl.length) state.filter_assembl = state.assembles;
      if (!str) return (state.assembles = state.filter_assembl);

      state.assembles = state.filter_assembl.filter(
        ass =>
          ass?.cbed?.name.toLowerCase()?.indexOf(str.toLowerCase(), 0) != -1 ||
          ass?.cbed?.articl.toLowerCase()?.indexOf(str.toLowerCase(), 0) != -1
      );
    },
    sortAssemblyType(state, type) {
      if (!state.filter_assembl.length) state.filter_assembl = state.assembles;
      if (type === 'all') return (state.assembles = state.filter_assembl);

      state.assembles = state.filter_assembl.filter(
        ass => ass.type_izd === type
      );
    },
    sortAssemblyReadiness(state, val) {
      if (!state.filter_ass_readiness.length)
        state.filter_ass_readiness = state.assembles;
      if (val === 'any') return (state.assembles = state.filter_ass_readiness);

      state.assembles = state.filter_ass_readiness.filter(ass => {
        const actualCollected = moreMinusNum(
          ass?.KOLVO_COLLECTED - ass.kolvo_create
        );
        if (val === 'yes' && actualCollected) return ass;
        if (val === 'no' && !actualCollected) return ass;
      });
    },
    kitUpdateResponsible(state, updKit) {
      for (const item of state.assembles) {
        if (item.id !== updKit?.assemble_id) continue;

        item.assembly_kits = item.assembly_kits.map(kit => {
          if (kit.id === updKit.id) return updKit;
          return kit;
        });
      }
    },
    changeAssemblyKit(state, kit) {
      if (kit.ban)
        state.assembles = state.assembles.filter(el => el?.kit?.id !== kit.id);
      else {
        for (const item of state.assembles) {
          if (item?.kit?.id === kit.id)
            item.kit.kolvo_collected = kit.kolvo_collected;
        }
      }
    },
    addMarksForAssembly(state, newMarks) {
      for (const item of state.assembles) {
        if (item.id === newMarks.assemble_id) item.marks.push(newMarks);
      }
    }
  }
};
