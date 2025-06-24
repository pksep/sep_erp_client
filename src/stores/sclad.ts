import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  DtoNeedsByParentZodType,
  GetRemainsDtoZodType,
  GetRevisionHistoryDtoZodType,
  IPaginationReturnData,
  ModelRemain,
  RevisionUpdateDtoZodType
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

    async fetchRemainsPagination(
      dto: GetRemainsDtoZodType
    ): Promise<IPaginationReturnData<ModelRemain> | null> {
      const result = await Reqi(`api/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dto)
      });
      if (!result) return null;
      this.addRemaimsPagination(result);
      return result;
    },
    async putRemains(data: RevisionUpdateDtoZodType) {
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
    async fetchHistoryRevision(data: GetRevisionHistoryDtoZodType) {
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
    async fetchNeedsByParent(data: DtoNeedsByParentZodType) {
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
      this._remainsCount = res.rows.length ? res.count : 0;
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
