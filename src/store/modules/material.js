import { sortState } from '@/js/index';
import Req, { Reqi } from '@/js/req';

export default {
  state: {
    setOneTypeM: {},
    materialTypes: [], // тип
    instansTypeMaterial: [],
    subtypeMaterials: [], // под тип
    instansSubtypeMaterial: [],

    tmp_attention: [],

    materials: [], // материалы
    materialsCount: 0,
    subtypeMaterialsCount: 0,
    materialTypesCount: 0,
    oneMaterial: {},
    linkId: 0,

    stateMaterialTime: [],
    statePodMaterialTime: [],

    searchTypeMaterial: [],
    searchSubtypeMaterials: [],
    searchMaterial: [],

    date_is: '<'
  },
  getters: {
    alltypeMaterials(state) {
      return state.materialTypes;
    },
    allSubTypeMaterial(state) {
      return state.subtypeMaterials;
    },
    getAllMaterials(state) {
      return state.materials;
    },
    getMaterialCount(state) {
      return state.materialsCount;
    },
    getMaterialTypesCount(state) {
      return state.materialTypesCount;
    },
    getSubtypeMaterialsCount(state) {
      return state.subtypeMaterialsCount;
    },
    getOneMaterial(state) {
      return state.oneMaterial;
    },
    getLinkId(state) {
      return state.linkId;
    }
  },
  actions: {
    async getAllTypeMaterial(ctx) {
      const res = await Req(`api/material/type-material`);
      const result = await res.json();

      await ctx.commit('getTypeMaterial', result);
      return result;
    },
    /**
     * Функция получает с бекенда список типов материалов по фильтрам.
     * @param {*} ctx
     * @param {*} data = {
     * page: Number,
     * instans: Number,
     * searchString: String,
     * subtypeMaterialId: Number,
     * typeMaterialId: Number,
     * filterByAttention: Boolean,
     * filterByTime: Boolean
     * }
     * @returns {count: Number, rows: Array}
     */
    async fetchAllTypeMaterialPagination(ctx, data) {
      const res = await Req(`api/material/pagination/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      await ctx.commit('getTypeMaterialPagination', result);
      return result;
    },
    async getOneTypeMaterial(ctx, _id) {
      const res = await Req(`api/material/materials/one/${_id}`);
      if (!res.ok) return false;
      const result = await res.json();

      return result;
    },
    async getAllSubtypeMaterial(ctx, instans = 'all') {
      const res = await Req(`api/material/subtype-material/${instans}`);
      const result = await res.json();

      await ctx.commit('filterMaterialBySubtype', result);
      return result;
    },
    /**
     * Функция получает с бекенда список подтипов материалов по фильтрам.
     * @param {*} ctx
     * @param {*} data = {
     * page: Number,
     * instans: Number,
     * searchString: String,
     * subtypeMaterialId: Number,
     * typeMaterialId: Number,
     * filterByAttention: Boolean,
     * filterByTime: Boolean
     * }
     * @returns {count: Number, rows: Array}
     */
    async fetchAllSubtypeMaterialPagination(ctx, data) {
      const res = await Req(`api/material/pagination/subtype-materials`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      await ctx.commit('addSubtypeMaterialsPagination', result);
      return result;
    },
    async createMaterialType(ctx, materialTypes) {
      const res = await Req(`api/material/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...materialTypes
        })
      });

      const result = await res.json();
      ctx.commit('addTypeMaterial', result);
    },
    async createSubType(ctx, subtype) {
      const res = await Req(`api/material/subtype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...subtype
        })
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('pushNewSubtype', result);
    },
    async removeMaterialType(ctx, id) {
      const res = await Req(`api/material/type-material/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      ctx.commit('deleteMaterialType', id);
    },
    async updateTypeMaterial(ctx, typeMaterial) {
      const res = await Req(`api/material/type-material/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...typeMaterial
        })
      });

      const result = await res.json();
      ctx.commit('pushNewMaterialType', result);
    },
    async updateSubtypeMaterial(ctx, materialSubtype) {
      const res = await Req(`api/material/subtype/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...materialSubtype
        })
      });

      const result = await res.json();
      ctx.commit('pushNewSubtypeMaterial', {
        result,
        subtypeMatId: materialSubtype.parentId
      });
    },
    async deleteSubtype(ctx, id) {
      const res = await Req(`api/material/subtype/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      ctx.commit('deleteSubtypeMaterial', id);
    },
    async getOneSubType(ctx, id) {
      const result = await Reqi(`api/material/typematerialid/${id}`);
      if (!result) return false;

      ctx.commit('setOneTypeMaterialMytation', result);
      ctx.commit('addOneSubtypeMaterialType', result);
      return result;
    },
    async createNewMaterial(ctx, data) {
      const res = await Req(`api/material/material/`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      ctx.commit('deleteOneMaterial');
      return true;
    },
    async removeMaterial(ctx, id) {
      const res = await Req(`api/material/material/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      ctx.dispatch('getAllTypeMaterial');
    },
    async bannedMaterial(ctx, id) {
      const res = await Req(`api/material/material/${id}`);
      if (!res.ok) return false;

      ctx.commit('bannedMaterial', id);
      ctx.dispatch('getAllTypeMaterial');
      return true;
    },
    /**
     *
     * @param {*} ctx
     * @param {id: Number, light: true || false} data
     * @returns
     */
    async fetchGetOneMaterial(ctx, data) {
      const res = await Req(
        `api/material/material/get/${data.id}/${data.light}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addOneMaterial', result);
      return result;
    },
    async fetchGetAllMaterials(ctx) {
      const res = await Req(`api/material/material`);
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('pushAllMaterials', result);
      return result;
    },

    /**
     * Функция получает с бекенда список материалов по фильтрам.
     * @param {*} ctx
     * @param {*} data = {
     * page: Number,
     * instans: Number,
     * searchString: String,
     * subtypeMaterialId: Number,
     * typeMaterialId: Number,
     * filterByAttention: Boolean,
     * filterByTime: Boolean
     * }
     * @returns {count: Number, rows: Array}
     */
    async fetchGetAllMaterialsPagination(ctx, data) {
      const res = await Req(`api/material/material/pagination`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('pushAllMaterialsPagination', result);
      return result;
    },
    async fetchGetArchiveMaterials(ctx) {
      const res = await Req(`api/material/material/archive/`);
      if (!res.ok) return false;
      const result = await res.json();

      ctx.commit('pushAllMaterials', result);
      return result;
    },
    async fetchMaterialsNoLight(ctx) {
      const res = await Req(`api/material/materials/subtypematerial`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('pushAllMaterials', result);
      return result;
    },
    async fetchAllProviderMaterial(ctx) {
      const res = await Req(`api/material/materialprovider`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('sortMaterialbyParent', result);
      return result;
    },
    async fetchAllProviderMaterialById(ctx, id) {
      const res = await Req(`api/material/materialprovider/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('materialForProvider', result);
      return result;
    },
    async fetchGetAllShipmentsMaterial(ctx) {
      const res = await Req(`api/material/materialshipment`);
      if (!res.ok) return false;

      const result = await res.json();
      const new_result = [];
      for (const obj of result) {
        new_result.push({ ...obj.mat, dev: obj.dev });
      }
      ctx.commit('sortMaterialbyParent', new_result);
      return result;
    },
    async attachFileToMaterial(ctx, data) {
      return await Reqi(`api/material/files/${data.mat_id}/${data.file_id}`);
    },
    /**
     *
     * @param {*} ctx
     * @param {*} data {
     *  id: Number
     *  includes: Array<['documents', 'cbed']>
     * }
     * @returns {
     *  Array<['...']>,
     *  id: Number,
     * }
     */
    async getIncludeForMaterial(ctx, data) {
      return await Reqi(`api/material/material/include`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
    }
  },
  mutations: {
    clearSubtypeMaterial(state) {
      state.subtypeMaterials = [];
    },
    clearMaterial(state) {
      state.materials = [];
    },
    clearTypeMaterial(state) {
      state.materialTypes = [];
    },
    sortMaterialbyParent(state, result) {
      state.materials = result;
      state.materialTypes = [];
      state.subtypeMaterials = [];

      for (const mat of result) {
        let check = false;
        if (mat.typeMaterial) {
          for (const inx in state.materialTypes) {
            if (state.materialTypes[inx].id == mat.typeMaterial.id) {
              check = true;
              state.materialTypes[inx].materials.push(mat);
            }
          }
          if (!check)
            state.materialTypes.push({
              ...mat.typeMaterial,
              materials: [mat]
            });
          else check = false;
          if (!state.materialTypes.length)
            state.materialTypes.push({
              ...mat.typeMaterial,
              materials: [mat]
            });
        }

        check = false;
        if (mat.material) {
          for (const inx in state.subtypeMaterials) {
            if (state.subtypeMaterials[inx].id == mat.material.id) {
              check = true;
              if (
                state.materials[inx] &&
                state.materials[inx].materials &&
                state.materials[inx].materials.length
              )
                state.materials[inx].materials.push(mat);
              else if (state.materials[inx])
                state.materials[inx]['materials'] = [mat];
            }
          }
          if (!check)
            state.subtypeMaterials.push({
              ...mat.material,
              materials: [mat]
            });
          else check = false;
          if (!state.subtypeMaterials.length)
            state.subtypeMaterials.push({
              ...mat.material,
              materials: [mat]
            });
        }
      }
    },
    sortAllForeficitMaterial(state, result) {
      for (const item of state.subtypeMaterials) {
        const materials = [];
        for (const inx in item.materials) {
          for (const mat of result) {
            if (mat.id == item.materials[inx].id) materials.push(mat);
          }
        }
        item.materials = materials;
      }

      for (const item of state.materialTypes) {
        const materials = [];
        for (const item2 of item.materials) {
          for (const mat of result) {
            if (mat.id == item2.id) materials.push(mat);
          }
        }
        item.materials = materials;

        for (const inx in item.subtypeMaterials) {
          for (const pt of state.subtypeMaterials) {
            if (pt.id == item.subtypeMaterials[inx].id)
              item.subtypeMaterials[inx] = pt;
          }
        }
      }

      state.materials = result;
    },
    throwInstans(state) {
      state.instansTypeMaterial = [];
      state.instansSubtypeMaterial = [];
      state.linkId = 0;
    },
    getInstansMaterial(state, instans) {
      state.searchMaterial = [];
      state.searchSubtypeMaterials = [];
      state.searchTypeMaterial = [];

      state.materials = [];
      if (instans == 0) {
        state.materialTypes = state.instansTypeMaterial;
        state.subtypeMaterials = state.instansSubtypeMaterial;
        state.materialTypes.forEach(el => {
          el.materials.forEach(e => {
            state.materials.push(e);
          });
        });
        state.linkId = 0;
        return 0;
      }
      if (state.instansTypeMaterial.length == 0)
        state.instansTypeMaterial = state.materialTypes;
      if (state.instansSubtypeMaterial.length == 0)
        state.instansSubtypeMaterial = state.subtypeMaterials;

      state.linkId = instans;
      state.materialTypes = state.instansTypeMaterial.filter(
        mat => mat.instance_type == instans
      );
      state.subtypeMaterials = state.instansSubtypeMaterial.filter(
        mat => mat.instance_type == instans
      );
      state.materialTypes.forEach(el => {
        el.materials.forEach(e => {
          state.materials.push(e);
        });
      });
    },
    addTypeMaterial(state, newMaterialType) {
      state.materialTypes.push(newMaterialType);
    },
    getTypeMaterial(state, materisls) {
      state.materialTypes = materisls;
    },
    getTypeMaterialPagination(state, data) {
      state.materialTypes = state.materialTypes.concat(data.rows);
      state.materialTypesCount = data.count;
      if (!data.rows.length) state.materialTypesCount = 0;
    },
    pushNewMaterialType(state, newMaterialType) {
      state.materialTypes = state.materialTypes.filter(
        mat => mat.id != newMaterialType.id
      );
      state.materialTypes.push(newMaterialType);
    },
    filterMaterialBySubtype(state, subtypeMaterials) {
      state.subtypeMaterials = subtypeMaterials;
    },
    addSubtypeMaterialsPagination(state, data) {
      state.subtypeMaterials = state.subtypeMaterials.concat(data.rows);
      state.subtypeMaterialsCount = data.count;
      if (!data.rows.length) state.subtypeMaterialsCount = 0;
    },
    deleteMaterialType(state, id) {
      state.materialTypes = state.materialTypes.filter(typ => typ.id != id);
    },
    deleteSubtypeMaterial(state, id) {
      state.subtypeMaterials = state.subtypeMaterials.filter(
        typ => typ.id != id
      );
    },
    pushNewSubtypeMaterial(state, data) {
      state.subtypeMaterials = state.subtypeMaterials.filter(
        typ => typ.id != data.result.id
      );
      state.subtypeMaterials.push(data.result);
      state.materialTypes.forEach(res => {
        if (data.subtypeMatId == res.id) {
          res.subtypeMaterials = res.subtypeMaterials.filter(
            subtypeMaterial => subtypeMaterial.id != data.result.id
          );
          res.subtypeMaterials.push(data.result);
        }
      });
    },
    pushNewSubtype(state, data) {
      state.subtypeMaterials.push(data);
    },
    addOneSubtypeMaterialType(state, typMaterial) {
      state.materials = typMaterial.materials.filter(mat => !mat.ban);
      if (!typMaterial.materials || !state.setOneTypeM?.materials) return false;

      try {
        const new_arr = [];

        for (const item of state.setOneTypeM.materials) {
          let check = false;
          for (const item_two of typMaterial.materials) {
            if (item_two.id == item.id) check = true;
          }
          if (check && !item.ban) {
            new_arr.push(item);
            check = false;
          }
        }
        return (state.materials = new_arr);
      } catch (err) {
        console.error(err);
      }
    },
    addOneMaterial(state, material) {
      state.oneMaterial = material;
    },
    bannedMaterial(state, id) {
      state.materials = state.materials.filter(material => material.id != id);
    },
    filterMaterialById(state, id) {
      state.materialTypes = state.materialTypes.filter(m => m.id == id);
    },
    filterSubtypeMaterialById(state, id) {
      state.subtypeMaterials = state.subtypeMaterials.filter(m => m.id == id);
    },
    deleteOneMaterial(state) {
      state.oneMaterial = {};
    },
    toEmptyMaterials(state) {
      state.materials = [];
    },
    filterByNameMaterial(state, mat) {
      state.materials = mat.materials;
    },

    /**
     * Фильтрует тип и подтипы в находящиеся
     * обьекте подпод материала
     * @param {*} state
     * @param {*} mat
     */
    filterByNameMaterialSubtype(state, mat) {
      if (state.stateMaterialTime.length == 0)
        state.stateMaterialTime = state.materials;
      if (state.statePodMaterialTime.length == 0)
        state.statePodMaterialTime = state.subtypeMaterials;

      state.materials = mat.materials;
      state.subtypeMaterials = [];
      for (const name_m of mat.materials) {
        if (!name_m.material) continue;
        for (const pm of state.statePodMaterialTime) {
          if (pm.id == name_m.material.id) {
            let check = true;
            for (const pm_two of state.subtypeMaterials) {
              if (pm_two.id == pm.id) check = false;
            }
            if (check) {
              state.subtypeMaterials.push(pm);
              continue;
            } else check = false;
          }
        }
      }
    },
    filterByNameMaterialById(state, mat) {
      if (!mat.materials && !mat.materials.length) return [];
      if (!state.searchMaterial.length) state.searchMaterial = state.materials;
      const new_arr = state.searchMaterial.map(e => {
        for (const podm of mat.materials) {
          if (podm.id == e.id) return e;
        }
      });
      state.materials = new_arr.filter(e => e);
    },
    pushAllMaterials(state, data) {
      state.materials = data;
    },
    pushAllMaterialsPagination(state, data) {
      state.materials = state.materials.concat(data.rows);
      state.materialsCount = data.count;
      if (!data.rows.length) state.materialsCount = 0;
    },
    searchTypeMutation(state, tm) {
      if (!state.searchTypeMaterial.length)
        state.searchTypeMaterial = state.materialTypes;

      state.materialTypes = state.searchTypeMaterial;
      if (!tm) return;

      state.materialTypes = state.materialTypes.filter(
        t => t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    searchSubtypeMaterial(state, tm) {
      if (!state.searchSubtypeMaterials.length)
        state.searchSubtypeMaterials = state.subtypeMaterials;
      state.subtypeMaterials = state.searchSubtypeMaterials;
      if (!tm) return;

      state.subtypeMaterials = state.subtypeMaterials.filter(
        t => t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    searchMaterialMutation(state, tm) {
      if (!state.searchMaterial.length) state.searchMaterial = state.materials;

      state.materials = state.searchMaterial;
      if (!tm) return;
      state.materials = state.materials.filter(
        t => t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    clearCascheMaterial(state) {
      state.materialTypes = [];
      state.instansTypeMaterial = [];
      state.subtypeMaterials = [];
      state.instansSubtypeMaterial = [];
      state.materials = [];
      state.stateMaterialTime = [];
      state.oneMaterial = {};
    },
    filterToAttentionMat(state) {
      if (state.tmp_attention.length == 0)
        state.tmp_attention = state.materials;
      else {
        state.materials = state.tmp_attention;
        return (state.tmp_attention = []);
      }
      state.materials = state.materials.filter(detal => detal.attention);
    },
    filterMaterialToDate(state) {
      state.date_is = sortState(state.materials, state.date_is);
    },
    /**
     *
     * @param {*} state
     * @param {{status: 'order', val}} params
     */
    filterMaterialStatus(state, params) {
      if (state.stateMaterialTime.length == 0)
        state.stateMaterialTime = state.materials;

      state.materials = state.stateMaterialTime;
      if (params.status == 'all') return null;

      if (params.val == 'yes')
        state.materials = state.stateMaterialTime.filter(
          m => m.deliveries_kolvo > 0
        );
      if (params.val == 'no')
        state.materials = state.stateMaterialTime.filter(
          m => m.deliveries_kolvo <= 0
        );

      if (params.val == 'def') {
        state.materials = state.stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );
        state.materials.sort(
          (a, b) =>
            a.quantity -
            (a.min_remaining + a.shipments_kolvo) -
            (b.quantity - (b.min_remaining + b.shipments_kolvo))
        );
      }
      if (params.val == 'ship') {
        state.materials = state.stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        state.materials.sort((a, b) => b.shipments_kolvo - a.shipments_kolvo);
      }

      if (params.val == 'all_def') {
        state.materials = state.stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );

        state.materials = state.stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        state.materials.sort((a, b) => b.shipments_kolvo - a.shipments_kolvo);
      }
    },
    setOneTypeMaterialMytation(state, materialTypes) {
      state.setOneTypeM = materialTypes;
    },
    // Кладем
    setDeficitToPlan(state, mats) {
      if (!state.stateMaterialTime.length)
        state.stateMaterialTime = state.materials;
      state.materials = mats;
    },
    unsetSortMaterial(state) {
      if (state.stateMaterialTime.length)
        state.materials = state.stateMaterialTime;
      state.stateMaterialTime = [];
    },
    filterMaterialBySpetification(state, materialArr) {
      const filtersMaterials = [];
      for (const item of state.materials) {
        for (const id of materialArr) {
          if (item.id == id) filtersMaterials.push(item);
        }
      }

      state.materials = filtersMaterials;
    }
  }
};
