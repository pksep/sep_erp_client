import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { GetRemainsDto } from './dto/sclad/get-remains.dto';
import { revisionObject } from '@/utils/enum';

export const useScladStore = defineStore('sclad', {
  state: () => ({
    _revision: [],
    _revisionCount: 0
  }),
  getters: {
    getRevisions: state => state._revision,
    getRevisionCount: state => state._revisionCount
  },
  actions: {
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
    async fetchRemainsPagination(dto: GetRemainsDto) {
      const result = await Reqi(`api/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dto)
      });
      if (!result) return null;

      const productStore = useProductStore();
      const cbedStore = useCbedStore();
      const materialStore = useMaterialStore();
      const detalStore = useDetalStore();

      if (dto.typeObject === revisionObject.detal)
        detalStore.addDetalPagination(result);
      else if (dto.typeObject === revisionObject.product)
        productStore.addProductsPagination(result);
      else if (dto.typeObject === revisionObject.cbed)
        cbedStore.addAllCbedPagination(result);
      else if (dto.typeObject === revisionObject.material)
        materialStore.pushAllMaterialsPagination(result);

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
    async fetchHistoryRevision(data: GetRemainsDto) {
      const res = await Req(`api/sclad/revision/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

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
    clearRevision() {
      this._revision = [];
    },
    setRevision(res) {
      this._revision = this._revision.concat(res.rows);
      this._revisionCount = res.rows.length ? res.count : 0;
    },
    addRevision(new_revision) {
      this._revision.push(new_revision);
    }
  }
});
