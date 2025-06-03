import Req from '@/utils/req';
import {
  CheckNameUniqueInventaryDtoZodType,
  CreateInventaryDtoType,
  CreatePTInventaryDtoType,
  IGetArchiveEntities,
  InventaryPaginationDtoType,
  ModelDocuments,
  ModelInventary,
  ModelPInventary,
  ModelPTInventary,
  UpdateInventaryDtoType
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

export const useInventaryStore = defineStore('inventary', {
  state: () => ({
    _inventaryType: [],
    _inventarySubtype: [],
    _inventary: [],

    _inventaryTypeCount: 0,
    _inventarySubtypeCount: 0,
    _inventaryCount: 0,

    _nameInventary: null,

    _tmpAttention: [],

    _instansInventaryPT: [],
    _instansInventary: [],

    _searchTypeInv: [],
    _searchPTypeInv: [],
    _searchInventary: []
  }),
  getters: {
    getTypeInventary: state => state._inventaryType,
    getSubtypeInventary: state => state._inventarySubtype,
    getInventary: state => state._inventary,
    getTypeInventaryCount: state => state._inventaryTypeCount,
    getSubtypeInventaryCount: state => state._inventarySubtypeCount,
    getInventaryCount: state => state._inventaryCount,
    getOneInventary: state => state._nameInventary
  },
  actions: {
    async fetchInventaryTypePagination(data: InventaryPaginationDtoType) {
      const res = await Req(`api/inventary/pagination/type`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return false;
      const result = await res.json();
      if (data.page === 0) {
        this.setAllInventaryTypePagination(result);
      } else {
        this.pushAllInventaryTypePagination(result);
      }
    },
    async checkNameExisting(
      data: CheckNameUniqueInventaryDtoZodType
    ): Promise<number> {
      const res = await Req(`api/inventary/name/unique`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      return result;
    },
    async checkNameUniq(name: string): Promise<number> {
      const res = await Req(`api/inventary/name/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name.trim() })
      });
      if (!res.ok) return 0;

      const result = await res.json();
      return result;
    },
    async fetchInventarySubypePagination(
      data: InventaryPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/inventary/pagination/subtype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;
      const result = await res.json();
      if (data.page === 0) {
        this.setAllInventarySubtypePagination(result);
      } else {
        this.pushAllInventarySubtypePagination(result);
      }
    },
    async fetchInventaryPagination(
      data: InventaryPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/inventary/pagination/inventary`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;
      const result = await res.json();
      if (data.page === 0) {
        this.setAllInventaryPagination(result);
        this.addOneInventaryMytation(null);
      } else {
        this.pushAllInventaryPagination(result);
      }
    },
    async fetchAllInventary(): Promise<ModelPInventary[]> {
      const res = await Req(`api/inventary`);
      if (!res.ok) return null;

      const result = await res.json();
      this.pushAllTInventary(result);
      return result;
    },
    async addNewTInventary(
      data: UpdateInventaryDtoType
    ): Promise<ModelPInventary> {
      const res = await Req(`api/inventary`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      const result = await res.json();
      if (!res.ok) return showMessage('', result.message, 'e');
      this.addNewTInventaryMutation(result);
      return result;
    },
    async removeTInventary(id: number): Promise<boolean> {
      const res = await Req(`api/inventary/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;

      this.removeTInventaryMutation(id);
      return res.ok;
    },
    async updateNewTInventary(data: {
      name: string;
    }): Promise<ModelPInventary> {
      const res = await Req(`api/inventary`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      const result = await res.json();
      if (!res.ok) return showMessage('', result.message, 'e');
      this.updateTInventary(result);
      return result;
    },
    async fetchAllPInventary(): Promise<ModelPTInventary[]> {
      const res = await Req(`api/inventary/pt/`);
      if (!res.ok) return null;

      const result = await res.json();
      this.pushAllPTInventary(result);
      return result;
    },
    async addNewPTInventary(
      data: CreatePTInventaryDtoType
    ): Promise<ModelPTInventary> {
      const res = await Req(`api/inventary/pt/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      this.addNewPTInventaryMutation(result);
      return result;
    },
    async removePTInventary(id: number): Promise<boolean> {
      const res = await Req(`api/inventary/pt/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;

      this.removePTInventaryMutation(id);

      return res.ok;
    },
    async fetchUpdatePTInventary(
      data: UpdateInventaryDtoType
    ): Promise<ModelPTInventary | void> {
      const res = await Req(`api/inventary/pt/`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      const result = await res.json();
      if (!res.ok) return showMessage('', result.message, 'e');
      this.updatePTInventary(result);
      return result;
    },
    async fetchOneInventary(id: number): Promise<ModelInventary> {
      const res = await Req(`api/inventary/name/${id}`);
      if (!res.ok) return null;

      const result = await res.json();
      this.addOneInventaryMytation(result);
      return result;
    },
    async getOneInventaryType(_id: number): Promise<ModelPInventary> {
      const res = await Req(`api/inventary/type/${_id}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async getOneInventarySubType(_id: number): Promise<ModelPTInventary> {
      const res = await Req(`api/inventary/pt/${_id}`);
      if (!res.ok) return null;
      const result = await res.json();

      return result;
    },

    async fetchAllNameInventary(): Promise<ModelInventary[]> {
      const res = await Req(`api/inventary/name/`);
      if (!res.ok) return null;
      const result = await res.json();
      this.addAllInventary(result);
      return result;
    },
    async fetchAllNameInventaryArchive(
      data: IGetArchiveEntities
    ): Promise<ModelInventary[]> {
      const res = await Req(`api/inventary/name/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;
      const result = await res.json();
      this.addAllInventary(result);
      return result;
    },
    async createNewInventary(
      data: CreateInventaryDtoType
    ): Promise<ModelInventary> {
      const res = await Req(`api/inventary/name/`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    async fetchUpdateInventary(
      data: CreateInventaryDtoType
    ): Promise<ModelInventary> {
      const res = await Req(`api/inventary/name/`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    async banInventary(id: number): Promise<void> {
      const res = await Req(`api/inventary/name/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер файл не дошел, мы работаем над исправлением',
          'e'
        );
        return;
      }
      showMessage('Успешно', 'Файл успешно перенесён в архив', 's');
      this.banInventaryMutation(id);
    },
    async attachFileToInventary(data: {
      inventary_id: number;
      file_id: number;
    }): Promise<ModelDocuments> {
      const res = await Req(
        `api/inventary/files/${data.inventary_id}/${data.file_id}`
      );
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    pushAllTInventary(inventary) {
      this._inventaryType = inventary;
    },
    addNewTInventaryMutation(inventary) {
      this._inventaryType.push(inventary);
    },
    updateTInventary(inventary) {
      for (const inx in this._inventaryType) {
        if (this._inventaryType[inx].id == inventary.id)
          this._inventaryType[inx] = inventary;
      }
    },
    removeTInventaryMutation(id: number): void {
      this._inventaryType = this._inventaryType.filter(e => e.id != id);
      this._inventarySubtype = this._inventarySubtype.filter(
        inventory => inventory.inventary_type_id !== id
      );
    },
    pushAllPTInventary(inventary) {
      this._inventarySubtype = inventary;
    },
    addNewPTInventaryMutation(inventary) {
      this._inventarySubtype.push(inventary);
    },
    updatePTInventary(inventary) {
      for (const inx in this._inventarySubtype) {
        if (this._inventarySubtype[inx].id == inventary.id)
          this._inventarySubtype[inx] = inventary;
      }
    },
    clearInventary() {
      this._inventary = [];
      this._inventaryCount = 0;
    },
    clearInventaryType() {
      this._inventaryType = [];
      this._inventaryTypeCount = 0;
    },
    clearInventarySubtype() {
      this._inventarySubtype = [];
      this._inventarySubtypeCount = 0;
    },
    pushAllInventaryPagination(data) {
      this._inventary = this._inventary.concat(data.rows);
    },
    pushAllInventaryTypePagination(data) {
      this._inventaryType = this._inventaryType.concat(data.rows);
    },
    pushAllInventarySubtypePagination(data) {
      this._inventarySubtype = this._inventarySubtype.concat(data.rows);
    },
    setAllInventaryPagination(data) {
      this._inventary = data.rows;
      this._inventaryCount = data.count;
    },
    setAllInventaryTypePagination(data) {
      this._inventaryType = data.rows;
      this._inventaryTypeCount = data.count;
    },
    setAllInventarySubtypePagination(data) {
      this._inventarySubtype = data.rows;
      this._inventarySubtypeCount = data.count;
    },
    removePTInventaryMutation(id) {
      this._inventarySubtype = this._inventarySubtype.filter(e => e.id != id);
    },
    filterPTByTInvetary(inventary) {
      if (this._instansInventaryPT.length == 0)
        this._instansInventaryPT = this._inventarySubtype;
      this._inventarySubtype = inventary.pt_inventary;
    },
    resetFilterTInventary() {
      this._inventarySubtype = this._instansInventaryPT;
    },
    resetFilterInventary() {
      this._inventary = this._instansInventary;
    },
    searchTInventary(inst) {
      if (!this._searchTypeInv.length)
        this._searchTypeInv = this._inventaryType;

      this._inventaryType = this._searchTypeInv;
      if (!inst) return;

      this._inventaryType = this._inventaryType.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchPTInventary(inst) {
      if (!this._searchPTypeInv.length)
        this._searchPTypeInv = this._inventarySubtype;

      this._inventarySubtype = this._searchPTypeInv;
      if (!inst) return;

      this._inventarySubtype = this._inventarySubtype.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchInventary(inst) {
      if (!this._searchInventary.length)
        this._searchInventary = this._inventary;

      this._inventary = this._searchInventary;
      if (!inst) return;

      this._inventary = this._inventary.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    addOneInventaryMytation(result) {
      this._nameInventary = result;
    },
    addAllInventary(inventary) {
      this._inventary = inventary;
    },
    filterByTypeInventary(id) {
      this._searchTypeInv = this._inventaryType;
      this._inventaryType = this._inventaryType.filter(inv => inv.id == id);
    },
    filterByPTypeInventary(id) {
      this._searchPTypeInv = this._inventarySubtype;
      this._inventarySubtype = this._inventarySubtype.filter(
        inv => inv.inventary_type_id == id
      );
    },
    clearFilterTypeInventary() {
      this._inventaryType = this._searchTypeInv;
    },
    clearFilterPTypeInventary() {
      this._inventarySubtype = this._searchPTypeInv;
    },
    banInventaryMutation(id) {
      this._inventary = this._inventary.filter(inv => inv.id != id);
    },
    filterNameInventaryByPT(inventary) {
      if (this._instansInventary.length == 0)
        this._instansInventary = this._inventary;
      this._inventary = inventary.filter(inv => !inv.ban);
    },
    filterToAttentionInventary() {
      if (this._tmpAttention.length == 0) this._tmpAttention = this._inventary;
      else {
        this._inventary = this._tmpAttention;
        return (this._tmpAttention = []);
      }
      this._inventary = this._inventary.filter(detal => detal.attention);
    },
    clearCacheInventary() {
      this._inventary = [];
      this._inventaryType = [];
      this._inventarySubtype = [];
    }
  }
});
