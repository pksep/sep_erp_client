import { sortState } from '@/js/index';
import Req, { Reqi } from '@/js/req';

export default {
  state: {
    setOneTypeM: {},
    materialType: [], // тип
    instansTypeM: [],
    subtypeMaterial: [], // под тип
    instansPodTypeM: [],

    tmp_attention: [],

    materialSubtype: [], // материал c
    onePPT: {},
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
    alltypeM(state) {
      return state.materialType;
    },
    allPodTypeM(state) {
      return state.subtypeMaterial;
    },
    getOneSubtypeMaterial(state) {
      return state.materialSubtype;
    },
    getOnePPT(state) {
      return state.onePPT;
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
    async createTypeM(ctx, material) {
      const res = await Req(`api/material/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...material
        })
      });

      const result = await res.json();
      ctx.commit('addTypeMaterial', result);
    },
    async createSubType(ctx, pod_type) {
      const res = await Req(`api/material/subtype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...pod_type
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
    async updateSubtypeMaterial(ctx, podM) {
      const res = await Req(`api/material/subtype/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...podM
        })
      });

      const result = await res.json();
      ctx.commit('pushNewSubtypeMaterial', { result, matId: podM.parentId });
    },
    async deleteSubtype(ctx, id) {
      const res = await Req(`api/material/subtype/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      ctx.commit('deleteSubtypeMaterial', id);
    },
    async getOnePodType(ctx, id) {
      const result = await Reqi(`api/material/typematerialid/${id}`);
      if (!result) return false;

      ctx.commit('setOneTypeMMytation', result);
      ctx.commit('addOnePodType', result);
      return result;
    },
    async createNewPodPodMaterial(ctx, data) {
      const res = await Req(`api/material/podpodtype/`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      ctx.commit('onePPTClear');
      return true;
    },
    async removePPM(ctx, id) {
      const res = await Req(`api/material/podpodtype/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      ctx.dispatch('getAllTypeMaterial');
    },
    async bannedPPM(ctx, id) {
      const res = await Req(`api/material/podpodtype/${id}`);
      if (!res.ok) return false;

      ctx.commit('bannedPPM', id);
      ctx.dispatch('getAllTypeMaterial');
      return true;
    },
    /**
     *
     * @param {*} ctx
     * @param {id: Number, light: true || false} data
     * @returns
     */
    async fetchGetOnePPM(ctx, data) {
      const res = await Req(
        `api/material/podpodtype/get/${data.id}/${data.light}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addOnePPTyep', result);
      return result;
    },
    async fetchGetAllPPM(ctx) {
      const res = await Req(`api/material/podpodtype`);
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('pushAllPPT', result);
      return result;
    },
    async fetchGetArchivePPM(ctx) {
      const res = await Req(`api/material/podpodtype/archive/`);
      if (!res.ok) return false;
      const result = await res.json();

      ctx.commit('pushAllPPT', result);
      return result;
    },
    async fetchPPMNoLight(ctx) {
      const res = await Req(`api/material/materials/subtypematerial`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('pushAllPPT', result);
      return result;
    },
    async fetchAllProviderMaterial(ctx) {
      const res = await Req(`api/material/materialprovider`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('sortPPMtoParent', result);
      return result;
    },
    async fetchAllProviderMaterialById(ctx, id) {
      const res = await Req(`api/material/materialprovider/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('materialForProvider', result);
      return result;
    },
    async fetchGetAllShipmentsPPM(ctx) {
      const res = await Req(`api/material/materialshipment`);
      if (!res.ok) return false;

      const result = await res.json();
      const new_result = [];
      for (const obj of result) {
        new_result.push({ ...obj.mat, dev: obj.dev });
      }
      ctx.commit('sortPPMtoParent', new_result);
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
      state.materialSubtype = [];
    },
    clearMaterial(state) {
      state.clearMaterial = [];
    },
    sortPPMtoParent(state, result) {
      state.materialSubtype = result;
      state.materialType = [];
      state.subtypeMaterial = [];

      for (const mat of result) {
        let check = false;
        if (mat.material) {
          for (const inx in state.materialType) {
            if (state.materialType[inx].id == mat.material.id) {
              check = true;
              state.materialType[inx].podPodMaterials.push(mat);
            }
          }
          if (!check)
            state.materialType.push({
              ...mat.material,
              podPodMaterials: [mat]
            });
          else check = false;
          if (!state.materialType.length)
            state.materialType.push({
              ...mat.material,
              podPodMaterials: [mat]
            });
        }

        check = false;
        if (mat.materialSubtype) {
          for (const inx in state.subtypeMaterial) {
            if (state.subtypeMaterial[inx].id == mat.materialSubtype.id) {
              check = true;
              if (
                state.materialSubtype[inx] &&
                state.materialSubtype[inx].podPodMaterials &&
                state.materialSubtype[inx].podPodMaterials.length
              )
                state.materialSubtype[inx].podPodMaterials.push(mat);
              else if (state.materialSubtype[inx])
                state.materialSubtype[inx]['podPodMaterials'] = [mat];
            }
          }
          if (!check)
            state.subtypeMaterial.push({
              ...mat.materialSubtype,
              podPodMaterials: [mat]
            });
          else check = false;
          if (!state.subtypeMaterial.length)
            state.subtypeMaterial.push({
              ...mat.materialSubtype,
              podPodMaterials: [mat]
            });
        }
      }
    },
    sortAllForeficitMaterial(state, result) {
      for (const item of state.subtypeMaterial) {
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

        for (const inx in item.podMaterials) {
          for (const pt of state.subtypeMaterial) {
            if (pt.id == item.podMaterials[inx].id) item.podMaterials[inx] = pt;
          }
        }
      }

      state.materialSubtype = result;
    },
    throwInstans(state) {
      state.instansTypeM = [];
      state.instansPodTypeM = [];
      state.linkId = 0;
    },
    getInstansMaterial(state, instans) {
      state.searchMaterial = [];
      state.searchPTypeM = [];
      state.searchTypeM = [];

      state.materialSubtype = [];
      if (instans == 0) {
        state.materialType = state.instansTypeM;
        state.subtypeMaterial = state.instansPodTypeM;
        state.materialType.forEach(el => {
          el.podPodMaterials.forEach(e => {
            state.materialSubtype.push(e);
          });
        });
        state.linkId = 0;
        return 0;
      }
      if (state.instansTypeM.length == 0)
        state.instansTypeM = state.materialType;
      if (state.instansPodTypeM.length == 0)
        state.instansPodTypeM = state.subtypeMaterial;

      state.linkId = instans;
      state.materialType = state.instansTypeM.filter(
        mat => mat.instansTypeMaterial == instans
      );
      state.subtypeMaterial = state.instansPodTypeM.filter(
        mat => mat.instansSubtypeMaterial == instans
      );
      state.materialType.forEach(el => {
        el.podPodMaterials.forEach(e => {
          state.materialSubtype.push(e);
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
    filterMatByPodType(state, podMaterials) {
      state.subtypeMaterial = podMaterials;
    },
    deleteMaterialType(state, id) {
      state.materialType = state.materialType.filter(typ => typ.id != id);
    },
    deleteSubtypeMaterial(state, id) {
      state.subtypeMaterial = state.subtypeMaterial.filter(typ => typ.id != id);
    },
    pushNewSubtypeMaterial(state, data) {
      state.subtypeMaterial = state.subtypeMaterial.filter(
        typ => typ.id != data.result.id
      );
      state.subtypeMaterial.push(data.result);
      state.materialType.forEach(res => {
        if (data.matId == res.id) {
          res.podMaterials = res.podMaterials.filter(
            podM => podM.id != data.result.id
          );
          res.podMaterials.push(data.result);
        }
      });
    },
    pushNewSubtype(state, data) {
      state.subtypeMaterial.push(data);
    },
    addOnePodType(state, typMaterial) {
      state.materialSubtype = typMaterial.podPodMaterials.filter(
        mat => !mat.ban
      );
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
        return (state.materialSubtype = new_arr);
      } catch (err) {
        console.error(err);
      }
    },
    addOnePPTyep(state, PPT) {
      state.onePPT = PPT;
    },
    bannedPPM(state, id) {
      state.materialSubtype = state.materialSubtype.filter(ppm => ppm.id != id);
    },
    filterMaterialById(state, id) {
      state.materialType = state.materialType.filter(m => m.id == id);
    },
    filterPodMaterialById(state, id) {
      state.subtypeMaterial = state.subtypeMaterial.filter(m => m.id == id);
    },
    onePPTClear(state) {
      state.onePPT = {};
    },
    toEmptyPPT(state) {
      state.materialSubtype = [];
    },
    filterByNameMaterial(state, mat) {
      state.materialSubtype = mat.podPodMaterials;
    },

    /**
     * Фильтрует тип и подтипы в находящиеся
     * обьекте подпод материала
     * @param {*} state
     * @param {*} mat
     */
    filterByNameMaterialPodMat(state, mat) {
      if (state.stateMaterialTime.length == 0)
        state.stateMaterialTime = state.materialSubtype;
      if (state.statePodMaterialTime.length == 0)
        state.statePodMaterialTime = state.subtypeMaterial;

      state.materialSubtype = mat.podPodMaterials;
      state.subtypeMaterial = [];
      for (const name_m of mat.podPodMaterials) {
        if (!name_m.materialSubtype) continue;
        for (const pm of state.statePodMaterialTime) {
          if (pm.id == name_m.materialSubtype.id) {
            let check = true;
            for (const pm_two of state.subtypeMaterial) {
              if (pm_two.id == pm.id) check = false;
            }
            if (check) {
              state.subtypeMaterial.push(pm);
              continue;
            } else check = false;
          }
        }
      }
    },
    filterByNameMaterialById(state, mat) {
      if (!mat.podPodMaterials && !mat.podPodMaterials.length) return [];
      if (!state.searchMaterial.length)
        state.searchMaterial = state.materialSubtype;
      const new_arr = state.searchMaterial.map(e => {
        for (const podm of mat.podPodMaterials) {
          if (podm.id == e.id) return e;
        }
      });
      state.materialSubtype = new_arr.filter(e => e);
    },
    pushAllPPT(state, data) {
      state.materialSubtype = data;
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
        state.searchPTypeM = state.subtypeMaterial;
      state.subtypeMaterial = state.searchPTypeM;
      if (!tm) return;

      state.subtypeMaterial = state.subtypeMaterial.filter(
        t => t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    searchMaterialMutation(state, tm) {
      if (!state.searchMaterial.length)
        state.searchMaterial = state.materialSubtype;

      state.materialSubtype = state.searchMaterial;
      if (!tm) return;
      state.materialSubtype = state.materialSubtype.filter(
        t => t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    clearCascheMaterial(state) {
      state.materialType = [];
      state.instansTypeM = [];
      state.subtypeMaterial = [];
      state.instansPodTypeM = [];
      state.materialSubtype = [];
      state.stateMaterialTime = [];
      state.onePPT = {};
    },
    filterToAttentionMat(state) {
      if (state.tmp_attention.length == 0)
        state.tmp_attention = state.materialSubtype;
      else {
        state.materialSubtype = state.tmp_attention;
        return (state.tmp_attention = []);
      }
      state.materialSubtype = state.materialSubtype.filter(
        detal => detal.attention
      );
    },
    filterMaterialToDate(state) {
      state.date_is = sortState(state.materialSubtype, state.date_is);
    },
    /**
     *
     * @param {*} state
     * @param {{status: 'order', val}} params
     */
    filterMaterialStatus(state, params) {
      if (state.stateMaterialTime.length == 0)
        state.stateMaterialTime = state.materialSubtype;

      state.materialSubtype = state.stateMaterialTime;
      if (params.status == 'all') return null;

      if (params.val == 'yes')
        state.materialSubtype = state.stateMaterialTime.filter(
          m => m.deliveries_kolvo > 0
        );
      if (params.val == 'no')
        state.materialSubtype = state.stateMaterialTime.filter(
          m => m.deliveries_kolvo <= 0
        );

      if (params.val == 'def') {
        state.materialSubtype = state.stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );
        state.materialSubtype.sort(
          (a, b) =>
            a.quantity -
            (a.min_remaining + a.shipments_kolvo) -
            (b.quantity - (b.min_remaining + b.shipments_kolvo))
        );
      }
      if (params.val == 'ship') {
        state.materialSubtype = state.stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        state.materialSubtype.sort(
          (a, b) => b.shipments_kolvo - a.shipments_kolvo
        );
      }

      if (params.val == 'all_def') {
        state.materialSubtype = state.stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );

        state.materialSubtype = state.stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        state.materialSubtype.sort(
          (a, b) => b.shipments_kolvo - a.shipments_kolvo
        );
      }
    },
    setOneTypeMMytation(state, materialType) {
      state.setOneTypeM = materialType;
    },
    // Кладем
    setDeficitToPlan(state, mats) {
      if (!state.stateMaterialTime.length)
        state.stateMaterialTime = state.materialSubtype;
      state.materialSubtype = mats;
    },
    unsetSortMaterial(state) {
      if (state.stateMaterialTime.length)
        state.materialSubtype = state.stateMaterialTime;
      state.stateMaterialTime = [];
    },
    filterMaterialBySpetification(state, materialArr) {
      const filtersMaterials = [];
      for (const item of state.materialSubtype) {
        for (const id of materialArr) {
          if (item.id == id) filtersMaterials.push(item);
        }
      }

      state.materialSubtype = filtersMaterials;
    }
  }
};
