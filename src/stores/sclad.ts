import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import {
  ModelRevision,
  IResponseRowsPagination,
  GetRemainsDto,
  EntityTypes
} from '@sep-erp-server/zod-shared';

export const useScladStore = defineStore('sclad', {
  state: () => ({
    _remains: [],
    _remainsCount: 0,
    _revision: [],
    _revisionCount: 0
  }),
  getters: {
    getRevisions: state => state._revision,
    getRevisionCount: state => state._revisionCount,
    getRemains: state => state._remains,
    getRemainsCount: state => state._remainsCount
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

      if (type_object === EntityTypes.detal)
        detalStore.setDetalMutation(result);
      else if (type_object === EntityTypes.product)
        productStore.addAllProduct(result);
      else if (type_object === EntityTypes.cbed) cbedStore.addAllCbed(result);
      else if (type_object === EntityTypes.material)
        materialStore.pushAllMaterials(result);

      return result;
    },
    async fetchRemainsPagination(
      dto: GetRemainsDto
    ): Promise<IResponseRowsPagination<any>> {
      const result = await Reqi(`api/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dto)
      });
      if (!result) return null;
      if (dto.page === 0) {
        this.setRemaimsPagination(result);
      } else {
        this.addRemaimsPagination(result);
      }
      return result;
    },
    async putRemains(
      data: GetRemainsDto
    ): Promise<IResponseRowsPagination<ModelRevision> | false> {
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
      this.setRevision(result);
      return result;
    },
    async fetchHistoryRevision(
      data: GetRemainsDto
    ): Promise<IResponseRowsPagination<ModelRevision> | false> {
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
      if (data.page === 0) {
        this.setRevisionHistory(result);
      } else {
        this.addRevisionHistory(result);
      }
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
      this._revisionCount = 0;
      this._revision = [];
    },
    clearRemains() {
      this._remains = [];
      this._remainsCount = 0;
    },
    addRemaimsPagination(res) {
      this._remains = this._remains.concat(res.rows);
      console.log('res', res.count);
      this._remainsCount = res.rows.length ? res.count : 0;
    },
    setRemaimsPagination(res) {
      this._remains = res.rows;
      this._remainsCount = res.count;
    },
    addRevisionHistory(res) {
      this._revision = this._revision.concat(res.rows);
      this._revisionCount = res.rows.length ? res.count : 0;
    },
    setRevisionHistory(res) {
      this._revision = res.rows;
      this._revisionCount = res.count;
    },
    setRevision(new_revision) {
      this._revision = new_revision.rows;
      this._revisionCount = new_revision.count;
    }
  }
});
