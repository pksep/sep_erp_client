import Req, { Reqi } from '@/js/req';
import { defineStore } from 'pinia';
import { useProductStore } from './product';
import { useCbedStore } from './cbed';
import { useMaterialStore } from './material';
import { useDetalStore } from './detal';

export const useScladStore = defineStore('sclad', {
  state: () => ({
    _revision: []
  }),
  getters: {
    getRevisions: state => state._revision
  },
  actions: {
    /**
     * @param {*} _id
     * @returns
     */
    async fetchMarksByOperation(_id) {
      const res = await Req(`api/marks/marks/byoperation/${_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchCreateMarks(data) {
      const res = await Req(`api/marks/mark`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });
      if (res.ok) return await res.json();
      return false;
    },
    async fetchOneMark(id) {
      const res = await Req(`api/marks/mark/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchUpdateMarks(data) {
      const res = await Req(`api/marks/mark`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });
      if (res.ok) return await res.json();
      return false;
    },
    async fetchBanMarks(id) {
      const res = await Reqi(`api/marks/delete/mark/${id}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json'
        }
      });
      if (res) return await res;
      return false;
    },
    async fetchComplitAssembly(data) {
      const res = await Req(`api/sclad/complitass/${data.id}/${data.type_izd}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchRemains(type_object) {
      const result = await Reqi(`api/sclad/remains/${type_object}`);
      if (!result) return false;

      const productStore = useProductStore();
      const cbedStore = useCbedStore();
      const materialStore = useMaterialStore();
      const detalStore = useDetalStore();

      if (type_object === 'detal') detalStore.setDetalMutation(result);
      else if (type_object === 'product') productStore.addAllProduct(result);
      else if (type_object === 'cbed') cbedStore.addAllCbed(result);
      else if (type_object === 'material')
        materialStore.pushAllMaterials(result);

      return result;
    },
    async putRemains(data) {
      const res = await Req(`api/sclad/remains`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.addRevision(result);
      return result;
    },
    async fetchHistoryRevision() {
      const res = await Req(`api/sclad/revision/`);

      if (!res.ok) return false;

      const result = await res.json();
      this.setRevision(result);
      return result;
    },
    /**
     * Потребность по родителям
     * @param {*} {
     *    type: string; cbed | detal
     *    id: number;
     * }
     * @returns
     */
    async fetchNeedsByParents({ type, id }) {
      const res = await Reqi(`api/sclad/needs_by_parents/${type}/${id}`);
      return res;
    },
    /**
     * Потребность по родителю
     * @param {*} data: {
     *    type: string; cbed | detal
     *    id: number;
     *    parent_id: number;
     *    parent_type: cbed | detal
     * }
     * @returns
     */
    async fetchNeedsByParent(data) {
      const res = await Reqi(`api/sclad/needs_by_parent/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    /**
     * Обнулить все наборы - in_kit = 0
     * @returns true || false
     */
    async fetchResetInSets() {
      const res = await Reqi(`api/sclad/reset_in_sets`);
      return res;
    },
    setRevision(result) {
      this._revision = result;
    },
    addRevision(new_revision) {
      this._revision.push(new_revision);
    }
  }
});
