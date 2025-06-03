import Req from '@/utils/req';
import {
  CheckNameUniqueEquipmentDtoZodType,
  CreateEquipmentDtoType,
  CreateEquipmentTypeDtoType,
  EquipmentPaginationDtoType,
  IGetArchiveEntities,
  ModelDocuments,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType,
  sortState,
  UpdateEquipmentDtoType,
  UpdateEquipmentTypeDtoType
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

export const useEquipmentStore = defineStore('equipment', {
  state: () => ({
    _equipmentType: [],
    _equipmentSubtype: [],
    _equipments: [],
    _equipmentsCount: 0,
    _equipmentSubtypeCount: 0,
    _equipmentTypeCount: 0,

    _equipment: null,

    _tmpAttention: [],
    _tmpResponsible: [],

    _searchTypeEq: [],
    _searchPTypeEq: [],
    _searchEq: [],

    _dateIs: '<'
  }),
  getters: {
    allEquipmentType: state => state._equipmentType,
    allEquipmentSubtype: state => state._equipmentSubtype,
    allEquipment: state => state._equipments,
    allEquipmentTypeCount: state => state._equipmentTypeCount,
    allEquipmentSubtypeCount: state => state._equipmentSubtypeCount,
    allEquipmentCount: state => state._equipmentsCount,
    equipment: state => state._equipment
  },
  actions: {
    async fetchEquipmentTypePagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pagination/type`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;
      const result = await res.json();
      if (data?.page === 0) {
        this.setAllEquipmentTypePagination(result);
      } else {
        this.pushAllEquipmentTypePagination(result);
      }
    },
    async checkNameExisting(
      data: CheckNameUniqueEquipmentDtoZodType
    ): Promise<number> {
      const res = await Req(`api/equipment/name/unique`, {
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
    async fetchEquipmentSubtypePagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pagination/subtype`, {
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
        this.setAllEquipmentSubtypePagination(result);
      } else {
        this.pushAllEquipmentSubtypePagination(result);
      }
    },

    async checkNameUniq(name: string): Promise<number> {
      const res = await Req(`api/equipment/name/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name.trim() })
      });
      if (!res.ok) return 0;

      return await res.json();
    },

    async fetchEquipmentPagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pagination/equipment`, {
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
        this.setAllEquipmentPagination(result);
        this.addOneEquipment(null);
      } else {
        this.pushAllEquipmentPagination(result);
      }
    },
    async fetchAllEquipmentType(): Promise<void> {
      const res = await Req(`api/equipment`);
      const result = await res.json();

      this.addAllEquipmentType(result);
    },
    async addEquipmentType(name: {
      name: string;
    }): Promise<ModelEquipmentType> {
      const res = await Req(`api/equipment`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...name
        })
      });

      const result = await res.json();
      if (!res.ok) return showMessage('', result.message, 'e');
      this.addOneEquipmentType(result);
      return result;
    },
    async banEquipmentType(id: number): Promise<boolean> {
      const res = await Req(`api/equipment/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      this.removeEquipmentTyp(id);
      return res.ok;
    },
    async updateEquipmentType(data: UpdateEquipmentTypeDtoType): Promise<void> {
      const res = await Req(`api/equipment/update`, {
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
      this.fetchAllEquipmentType();
    },

    async createEquipmentPT(data: CreateEquipmentTypeDtoType): Promise<void> {
      const res = await Req(`api/equipment/pt`, {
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
      this.fetchAllEquipmentType();
      this.mutationCreateEquipmentPT(result);
    },
    async banEquipmentPType(id: number): Promise<boolean> {
      const res = await Req(`api/equipment/pt/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      this.removeEquipmentPType(id);
      return res.ok;
    },
    async updateEquipmentPType(
      data: UpdateEquipmentTypeDtoType
    ): Promise<void> {
      const res = await Req(`api/equipment/pt/update`, {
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

      await this.getAllEquipmentPType();

      const Ptype = this._equipmentSubtype.find(
        subtype => subtype.id === data.id
      );

      if (Ptype) Ptype.name = data.name;
    },
    async getOneEquipmentPType(id: number): Promise<ModelEquipmentPType> {
      const res = await Req(`api/equipment/pt/${id}`);
      if (!res.ok) return null;
      const result = await res.json();

      this.allEquipments(result);
      return result;
    },
    async getOneEquipmentType(id: number): Promise<ModelEquipmentType> {
      const res = await Req(`api/equipment/type/${id}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async getAllEquipmentPType(): Promise<void> {
      const res = await Req(`api/equipment/pt/`);
      const result = await res.json();
      this.pushAllEquipmentsPT(result);
    },
    async createEquipment(
      data: CreateEquipmentDtoType
    ): Promise<ModelEquipment> {
      const res = await Req(`api/equipment/eq`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async fetchOneEquipment(id: number): Promise<ModelEquipment> {
      const res = await Req(`api/equipment/eq/${id}`);
      const result = await res.json();
      this.addOneEquipment(result);
      return result;
    },
    async fetchAllEquipment(light = false): Promise<ModelEquipment[]> {
      const res = await Req(`api/equipment/eq/all/${light}`);
      if (!res.ok) return null;

      const result = await res.json();
      this.pushAllEquipment(result);
      return result;
    },
    async fetchAllEquipmentArchive(
      data: IGetArchiveEntities
    ): Promise<ModelEquipment[]> {
      const res = await Req(`api/equipment/eq/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.pushAllEquipment(result);
      return result;
    },
    async updateEquipment(
      data: UpdateEquipmentDtoType
    ): Promise<ModelEquipment> {
      const res = await Req(`api/equipment/eq/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async banEquipment(id: number): Promise<void> {
      const res = await Req(`api/equipment/ban/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер файл не дошел, мы работаем над исправлением',
          'e'
        );
        return null;
      }
      this.hideEquipment(id);
      this.fetchAllEquipmentType();
      showMessage('Успешно', 'Файл успешно перенесён в архив', 's');
    },

    async attachFileToEquipment(data: {
      eq_id: number;
      file_id: number;
    }): Promise<ModelDocuments> {
      const res = await Req(
        `api/equipment/files/${data.eq_id}/${data.file_id}`
      );
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    clearEquipment() {
      this._equipments = [];
      this._equipmentsCount = 0;
    },
    clearEquipmentType() {
      this._equipmentType = [];
      this._equipmentTypeCount = 0;
    },
    clearEquipmentSubtype() {
      this._equipmentSubtype = [];
      this._equipmentSubtypeCount = 0;
    },
    pushAllEquipmentPagination(data) {
      this._equipments = this._equipments.concat(data.rows);
    },
    pushAllEquipmentTypePagination(data) {
      this._equipmentType = this._equipmentType.concat(data.rows);
    },
    pushAllEquipmentSubtypePagination(data) {
      this._equipmentSubtype = this._equipmentSubtype.concat(data.rows);
    },
    setAllEquipmentPagination(data) {
      this._equipments = data.rows;
      this._equipmentsCount = data.count;
    },
    setAllEquipmentTypePagination(data) {
      this._equipmentType = data.rows;
      this._equipmentTypeCount = data.count;
    },
    setAllEquipmentSubtypePagination(data) {
      this._equipmentSubtype = data.rows;
      this._equipmentSubtypeCount = data.count;
    },
    hideEquipment(id) {
      this._equipments = this._equipments.filter(eq => eq.id != id);
    },
    addOneEquipment(eq) {
      this._equipment = eq;
    },
    allEquipments(data) {
      this._equipments = data.equipments.filter(eq => !eq.ban);
    },
    addAllEquipmentType(equipments) {
      this._equipmentType = equipments;
    },
    addOneEquipmentType(equipments) {
      this._equipmentType.push(equipments);
    },
    removeEquipmentTyp(id: number): void {
      this._equipmentType = this._equipmentType.filter(eq => eq.id != id);
    },
    removeEquipmentPType(id: number): void {
      this._equipmentSubtype = this._equipmentSubtype.filter(
        eq => eq.id !== id
      );
    },
    mutationCreateEquipmentPT(equipmentsPT) {
      if (!this._equipmentSubtype) this._equipmentSubtype = [];
      this._equipmentSubtype.push(equipmentsPT);
    },
    filterAllPTEquipment(equipmentT) {
      if (!equipmentT.equipmentsPT) this._equipmentSubtype = [];
      if (!equipmentT.equipments) this._equipments = [];
      this._equipments = equipmentT.equipments.filter(el => !el.ban);
      this._equipmentSubtype = equipmentT.equipmentsPT;
    },
    filterAllEquipmentById(id) {
      this._equipmentType = this._equipmentType.filter(eq => eq.id == id.type);
      this._equipmentSubtype = this._equipmentSubtype.filter(
        eq => eq.id == id.pType
      );
    },
    pushAllEquipmentsPT(data): void {
      this._equipmentSubtype = data;
    },
    pushAllEquipment(data): void {
      this._equipments = data;
    },
    searchTypeEq(eq) {
      if (!this._searchTypeEq.length) this._searchTypeEq = this._equipmentType;

      this._equipmentType = this._searchTypeEq;
      if (!eq) return;

      this._equipmentType = this._equipmentType.filter(
        t => t.name.slice(0, eq.length).toLowerCase() == eq.toLowerCase()
      );
    },
    searchPTypeEq(eq) {
      if (!this._searchPTypeEq.length)
        this._searchPTypeEq = this._equipmentSubtype;

      this._equipmentSubtype = this._searchPTypeEq;
      if (!eq) return;

      this._equipmentSubtype = this._equipmentSubtype.filter(
        t => t.name.slice(0, eq.length).toLowerCase() == eq.toLowerCase()
      );
    },
    searchEq(eq) {
      if (!this._searchEq.length) this._searchEq = this._equipments;

      this._equipments = this._searchEq;
      if (!eq) return;

      this._equipments = this._equipments.filter(
        t => t.name.slice(0, eq.length).toLowerCase() == eq.toLowerCase()
      );
    },
    filterToAttentionEq() {
      if (this._tmpAttention.length == 0) this._tmpAttention = this._equipments;
      else {
        this._equipments = this._tmpAttention;
        return (this._tmpAttention = []);
      }
      this._equipments = this._equipments.filter(detal => detal.attention);
    },
    filterEquipmentToDate() {
      this._dateIs = sortState(this._equipments, this._dateIs);
    },
    filterEquipmentToMyObject(user_id) {
      if (this._tmpResponsible.length == 0)
        this._tmpResponsible = this._equipments;
      else {
        this._equipments = this._tmpResponsible;
        return (this._tmpResponsible = []);
      }
      this._equipments = this._equipments.filter(
        eq => eq.responsibleId == user_id
      );
    },
    clearCascheEquipment() {
      this._equipments = [];
      this._equipmentType = [];
      this._equipmentSubtype = [];
    }
  }
});
