import { sortState } from '@/js/index';
import Req, { Reqi } from '@/js/req';

export default {
  state: {
    setOneTypeM: {},
    materialType: [], // тип
    instansTypeM: [],
    subtypeMaterials: [], // под тип
    instansSubtypeMaterial: [],

    tmp_attention: [],

    materials: [], // материалы
    oneMaterial: {},
    linkId: 0,

    sTypeM: [],
    sPTypeM: [],
    sProviderPM: [],

    stateMaterialTime: [],
    statePodMaterialTime: [],

    searchTypeM: [],
    searchPTypeM: [],
    searchMaterial: [],

    date_is: '<'
  },
  getters: {
    alltypeMaterials(state) {
      return state.materialType;
    },
    allSubTypeMaterial(state) {
      return state.subtypeMaterials;
    },
    getOneSubtypeMaterial(state) {
      return state.materials;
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
    async getOneTypeMaterial(ctx, _id) {
      const res = await Req(`api/material/materials/one/${_id}`);
      if (!res.ok) return false;
      const result = await res.json();

      return result;
    },
    async getAllPodTypeMaterial(ctx, instans = 'all') {
      const res = await Req(`api/material/typematerial/${instans}`);
      const result = await res.json();

      await ctx.commit('filterMatByPodType', result);
      return result;
    },
    async createMaterialType(ctx, materialType) {
      const res = await Req(`api/material/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...materialType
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
    async updateSubtypeMaterial(ctx, materialType) {
      const res = await Req(`api/material/subtype/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...materialType
        })
      });

      const result = await res.json();
      ctx.commit('pushNewSubtypeMaterial', {
        result,
        matId: materialType.parentId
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

      ctx.commit('setOneTypeMMytation', result);
      ctx.commit('addOnePodType', result);
      return result;
    },
    async createNewMaterial(ctx, data) {
      const res = await Req(`api/material/podpodtype/`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      ctx.commit('onePPTClear');
      return true;
    },
    async removeMaterial(ctx, id) {
      const res = await Req(`api/material/podpodtype/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      ctx.dispatch('getAllTypeMaterial');
    },
    async bannedMaterial(ctx, id) {
      const res = await Req(`api/material/podpodtype/${id}`);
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
        `api/material/podpodtype/get/${data.id}/${data.light}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addOneMaterial', result);
      return result;
    },
    async fetchGetAllMaterials(ctx) {
      const res = await Req(`api/material/podpodtype`);
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('pushAllMaterials', result);
      return result;
    },
    async fetchGetArchiveMaterials(ctx) {
      const res = await Req(`api/material/podpodtype/archive/`);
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
    clearPodmaterial(state) {
      state.materialType = [];
    },
    clearMaterial(state) {
      state.clearMaterial = [];
    },
    sortMaterialbyParent(state, result) {
      state.materials = result;
      state.materialType = [];
      state.subtypeMaterials = [];

      for (const mat of result) {
        let check = false;
        if (mat.typeMaterial) {
          for (const inx in state.materialType) {
            if (state.materialType[inx].id == mat.typeMaterial.id) {
              check = true;
              state.materialType[inx].podPodMaterials.push(mat);
            }
          }
          if (!check)
            state.materialType.push({
              ...mat.typeMaterial,
              podPodMaterials: [mat]
            });
          else check = false;
          if (!state.materialType.length)
            state.materialType.push({
              ...mat.typeMaterial,
              podPodMaterials: [mat]
            });
        }

        check = false;
        if (mat.material) {
          for (const inx in state.subtypeMaterials) {
            if (state.subtypeMaterials[inx].id == mat.material.id) {
              check = true;
              if (
                state.materials[inx] &&
                state.materials[inx].podPodMaterials &&
                state.materials[inx].podPodMaterials.length
              )
                state.materials[inx].podPodMaterials.push(mat);
              else if (state.materials[inx])
                state.materials[inx]['podPodMaterials'] = [mat];
            }
          }
          if (!check)
            state.subtypeMaterials.push({
              ...mat.material,
              podPodMaterials: [mat]
            });
          else check = false;
          if (!state.subtypeMaterials.length)
            state.subtypeMaterials.push({
              ...mat.material,
              podPodMaterials: [mat]
            });
        }
      }
    },
    sortAllForeficitMaterial(state, result) {
      for (const item of state.subtypeMaterials) {
        const materials = [];
        for (const inx in item.podPodMaterials) {
          for (const mat of result) {
            if (mat.id == item.podPodMaterials[inx].id) materials.push(mat);
          }
        }
        item.podPodMaterials = materials;
      }

      for (const item of state.materialType) {
        const materials = [];
        for (const item2 of item.podPodMaterials) {
          for (const mat of result) {
            if (mat.id == item2.id) materials.push(mat);
          }
        }
        item.podPodMaterials = materials;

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
      state.instansTypeM = [];
      state.instansSubtypeMaterial = [];
      state.linkId = 0;
    },
    getInstansMaterial(state, instans) {
      state.searchMaterial = [];
      state.searchPTypeM = [];
      state.searchTypeM = [];

      state.materials = [];
      if (instans == 0) {
        state.materialType = state.instansTypeM;
        state.subtypeMaterials = state.instansSubtypeMaterial;
        state.materialType.forEach(el => {
          el.podPodMaterials.forEach(e => {
            state.materials.push(e);
          });
        });
        state.linkId = 0;
        return 0;
      }
      if (state.instansTypeM.length == 0)
        state.instansTypeM = state.materialType;
      if (state.instansSubtypeMaterial.length == 0)
        state.instansSubtypeMaterial = state.subtypeMaterials;

      state.linkId = instans;
      state.materialType = state.instansTypeM.filter(
        mat => mat.instansTypeMaterial == instans
      );
      state.subtypeMaterials = state.instansSubtypeMaterial.filter(
        mat => mat.instansSubtypeMaterial == instans
      );
      state.materialType.forEach(el => {
        el.podPodMaterials.forEach(e => {
          state.materials.push(e);
        });
      });
    },
    addTypeMaterial(state, newMaterialType) {
      state.materialType.push(newMaterialType);
    },
    getTypeMaterial(state, materisls) {
      state.materialType = materisls;
    },
    pushNewMaterialType(state, newMaterialType) {
      state.materialType = state.materialType.filter(
        mat => mat.id != newMaterialType.id
      );
      state.materialType.push(newMaterialType);
    },
    filterMatByPodType(state, subtypeMaterials) {
      state.subtypeMaterials = subtypeMaterials;
    },
    deleteMaterialType(state, id) {
      state.materialType = state.materialType.filter(typ => typ.id != id);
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
      state.materialType.forEach(res => {
        if (data.typeMatId == res.id) {
          res.subtypeMaterials = res.subtypeMaterials.filter(
            podM => podM.id != data.result.id
          );
          res.subtypeMaterials.push(data.result);
        }
      });
    },
    pushNewSubtype(state, data) {
      state.subtypeMaterials.push(data);
    },
    addOnePodType(state, typMaterial) {
      state.materials = typMaterial.podPodMaterials.filter(mat => !mat.ban);
      if (!typMaterial.podPodMaterials || !state.setOneTypeM?.podPodMaterials)
        return false;

      try {
        const new_arr = [];

        for (const item of state.setOneTypeM.podPodMaterials) {
          let check = false;
          for (const item_two of typMaterial.podPodMaterials) {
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
    addOneMaterial(state, PPT) {
      state.oneMaterial = PPT;
    },
    bannedMaterial(state, id) {
      state.materials = state.materials.filter(material => material.id != id);
    },
    filterMaterialById(state, id) {
      state.materialType = state.materialType.filter(m => m.id == id);
    },
    filterPodMaterialById(state, id) {
      state.subtypeMaterials = state.subtypeMaterials.filter(m => m.id == id);
    },
    onePPTClear(state) {
      state.oneMaterial = {};
    },
    toEmptyPPT(state) {
      state.materials = [];
    },
    filterByNameMaterial(state, mat) {
      state.materials = mat.podPodMaterials;
    },

    /**
     * Фильтрует тип и подтипы в находящиеся
     * обьекте подпод материала
     * @param {*} state
     * @param {*} mat
     */
    filterByNameMaterialPodMat(state, mat) {
      if (state.stateMaterialTime.length == 0)
        state.stateMaterialTime = state.materials;
      if (state.statePodMaterialTime.length == 0)
        state.statePodMaterialTime = state.subtypeMaterials;

      state.materials = mat.podPodMaterials;
      state.subtypeMaterials = [];
      for (const name_m of mat.podPodMaterials) {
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
      if (!mat.podPodMaterials && !mat.podPodMaterials.length) return [];
      if (!state.searchMaterial.length) state.searchMaterial = state.materials;
      const new_arr = state.searchMaterial.map(e => {
        for (const podm of mat.podPodMaterials) {
          if (podm.id == e.id) return e;
        }
      });
      state.materials = new_arr.filter(e => e);
    },
    pushAllMaterials(state, data) {
      state.materials = data;
    },
    searchTypeMutation(state, tm) {
      if (!state.searchTypeM.length) state.searchTypeM = state.materialType;

      state.materialType = state.searchTypeM;
      if (!tm) return;

      state.materialType = state.materialType.filter(
        t => t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    searchPTypeMutation(state, tm) {
      if (!state.searchPTypeM.length)
        state.searchPTypeM = state.subtypeMaterials;
      state.subtypeMaterials = state.searchPTypeM;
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
      state.materialType = [];
      state.instansTypeM = [];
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
    setOneTypeMMytation(state, materialType) {
      state.setOneTypeM = materialType;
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
