import Req from '../js/req';
import { sortState } from '../js/index';
import { defineStore } from 'pinia';

export const useEquipmentStore = defineStore('equipment', {
  state: () => ({
    _equipmentType: [],
    _equipmentPType: [],
    _equipments: [],
    _equipment: {},

    _tmpAttention: [],
    _tmpResponsible: [],

    _searchTypeEq: [],
    _searchPTypeEq: [],
    _searchEq: [],

    _dateIs: '<'
  }),
  getters: {
    allEquipmentType: state => state._equipmentType,
    allEquipmentPType: state => state._equipmentPType,
    allEquipment: state => state._equipments,
    equipment: state => state._equipment
  },
  actions: {
    async fetchAllEquipmentType() {
      const res = await Req(`api/equipment`);
      const result = await res.json();

      this.addAllEquipmentType(result);
    },
    async addEquipmentType(name) {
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

      if (!res.ok) return false;
      const result = await res.json();
      this.addOneEquipmentType(result);
    },
    async removeEquipmentType(id) {
      const res = await Req(`api/equipment/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      this.removeEquipmentTyp(id);
    },
    async updateEquipmentType(data) {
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
      if (!res.ok) return false;
      this.fetchAllEquipmentType();
    },

    async createEquipmentPT(data) {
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

      if (!res.ok) return false;
      const result = await res.json();
      this.fetchAllEquipmentType();
      this.mutationCreateEquipmentPT(result);
    },
    async removeEquipmentPType(id) {
      const res = await Req(`api/equipment/pt/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      this.fetchAllEquipmentType();
      this.removeEquipmentPType(id);
    },
    async updateEquipmentPType(data) {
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
      if (!res.ok) return false;

      const result = await res.json();
      this.updateEquipmentPType(result);
      this.fetchAllEquipmentType();
    },
    async getOneEquipmentPType(id) {
      const res = await Req(`api/equipment/pt/${id}`);
      const result = await res.json();
      this.allEquipments(result);
    },
    async getAllEquipmentPType() {
      const res = await Req(`api/equipment/pt/`);
      const result = await res.json();
      this.pushAllEquipmentsPT(result);
    },
    async createEquipment(data) {
      const res = await Req(`api/equipment/eq`, {
        method: 'post',
        body: data
      });

      if (res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchOneEquipment(id) {
      const res = await Req(`api/equipment/eq/${id}`);
      const result = await res.json();
      this.addOneEquipment(result);
      return result;
    },
    async fetchAllEquipment(light = 'false') {
      const res = await Req(`api/equipment/eq/all/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.pushAllEquipment(result);
      return result;
    },
    async fetchAllEquipmentArchive() {
      const res = await Req(`api/equipment/eq/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      this.pushAllEquipment(result);
      return result;
    },
    async removeFileEquipment(id) {
      await Req(`api/equipment/file/${id}`, {
        method: 'delete'
      });
    },
    async updateEquipment(data) {
      const res = await Req(`api/equipment/eq/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async banEquipment(id) {
      await Req(`api/equipment/ban/${id}`, {
        method: 'delete'
      });
      this.hideEquipment(id);
      this.fetchAllEquipmentType();
    },

    async attachFileToEquipment(data) {
      const res = await Req(
        `api/equipment/files/${data.eq_id}/${data.file_id}`
      );
      if (!res.ok) return false;
      const result = await res.json();
      return result;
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
    removeEquipmentTyp(id) {
      this._equipmentType = this._equipmentType.filter(eq => eq.id != id);
    },
    mutationCreateEquipmentPT(equipmentsPT) {
      if (!this._equipmentPType) this._equipmentPType = [];
      this._equipmentPType.push(equipmentsPT);
    },
    filterAllPTEquipment(equipmentT) {
      if (!equipmentT.equipmentsPT) this._equipmentPType = [];
      if (!equipmentT.equipments) this._equipments = [];
      this._equipments = equipmentT.equipments.filter(el => !el.ban);
      this._equipmentPType = equipmentT.equipmentsPT;
    },
    remove_equipmentPType(id) {
      this._equipmentPType = this._equipmentPType.filter(eq => eq.id != id);
    },
    update_equipmentPType(result) {
      this._equipmentPType = this._equipmentPType.map(eq =>
        eq.id == result.id ? result : eq
      );
    },
    filterAllEquipmentById(id) {
      this._equipmentType = this._equipmentType.filter(eq => eq.id == id.type);
      this._equipmentPType = this._equipmentPType.filter(
        eq => eq.id == id.pType
      );
    },
    pushAllEquipmentsPT(data) {
      this._equipmentPType = data;
    },
    pushAllEquipment(data) {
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
        this._searchPTypeEq = this._equipmentPType;

      this._equipmentPType = this._searchPTypeEq;
      if (!eq) return;

      this._equipmentPType = this._equipmentPType.filter(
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
      this._equipmentPType = [];
    }
  }
});
