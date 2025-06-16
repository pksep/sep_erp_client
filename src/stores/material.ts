import { defineStore } from 'pinia';
import Req, { Reqi } from '@/utils/req';
import {
  CreateMaterialDtoZodType,
  CreateSubtypeMaterialDtoZodType,
  GetMaterialIncludeDtoZodType,
  GetMaterialsPaginateDtoZodType,
  GetMaterialsProviderPaginateDtoZodType,
  IGetArchiveEntities,
  IPaginationReturnData,
  ModelDocuments,
  ModelMaterial,
  ModelSubtypeMaterial,
  ModelTypeMaterial,
  UpCreateTypeMaterialDtoZodType
} from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';

export const useMaterialStore = defineStore('material', {
  state: () => ({
    _setOneTypeM: {},
    _materialTypes: [], // тип
    _instansTypeMaterial: [],
    _subtypeMaterials: [], // под тип
    _instansSubtypeMaterial: [],

    _materialTypesProvider: [], // тип
    _subtypeMaterialsProvider: [], // под тип
    _materialsProvider: [], // материалы
    _materialsProviderCount: 0,
    _subtypeMaterialsProviderCount: 0,
    _materialProviderTypesCount: 0,

    _tmp_attention: [],

    _materials: [], // материалы
    _materialsCount: 0,
    _subtypeMaterialsCount: 0,
    _materialTypesCount: 0,
    _oneMaterial: null,
    _linkId: 0,

    _stateMaterialTime: [],
    _stateSubtypeMaterialTime: [],

    _searchTypeMaterial: [],
    _searchSubtypeMaterials: [],
    _searchMaterial: [],

    _date_is: '<'
  }),
  getters: {
    allTypeMaterialsProvider: state => state._materialTypesProvider,
    allSubTypeMaterialProvider: state => state._subtypeMaterialsProvider,
    getAllMaterialsProvider: state => state._materialsProvider,
    getMaterialProviderCount: state => state._materialsProviderCount,
    getMaterialTypesProviderCount: state => state._materialProviderTypesCount,
    getSubtypeMaterialsProviderCount: state =>
      state._subtypeMaterialsProviderCount,
    allTypeMaterials: state => state._materialTypes,
    allSubTypeMaterial: state => state._subtypeMaterials,
    getAllMaterials: state => state._materials,
    getMaterialCount: state => state._materialsCount,
    getMaterialTypesCount: state => state._materialTypesCount,
    getSubtypeMaterialsCount: state => state._subtypeMaterialsCount,
    getOneMaterial: state => state._oneMaterial,
    getLinkId: state => state._linkId
  },
  actions: {
    async checkNameUniq(name: string): Promise<number> {
      const res = await Req(`api/material/name/check`, {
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
    async getAllTypeMaterial(): Promise<ModelTypeMaterial> {
      const res = await Req(`api/material/type-material`);
      const result = await res.json();

      await this.getTypeMaterial(result);
      return result;
    },
    async checkNameExisting(data): Promise<number> {
      const res = await Req(`api/material/name/unique`, {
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
    /**
     * Функция получает с бекенда список типов материалов по фильтрам.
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
    async fetchAllTypeMaterialPagination(
      data: GetMaterialsPaginateDtoZodType & {
        subTypeId: number;
        typeId: number;
      }
    ): Promise<IPaginationReturnData<ModelTypeMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      const res = await Req(`api/material/pagination/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      if (data.page === 0) {
        await this.setAllMaterialsTypePagination(result);
      } else {
        await this.pushAllMaterialsTypePagination(result);
      }
      return result;
    },
    async getOneTypeMaterial(_id: number): Promise<ModelTypeMaterial> {
      const res = await Req(`api/material/materials/one/${_id}`);
      if (!res.ok) return null;
      const result = await res.json();

      return result;
    },
    async getAllSubtypeMaterial(
      instans = 'all'
    ): Promise<ModelSubtypeMaterial> {
      const res = await Req(`api/material/subtype-material/${instans}`);
      const result = await res.json();

      await this.filterMaterialBySubtype(result);
      return result;
    },
    /**
     * Функция получает с бекенда список подтипов материалов по фильтрам.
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
    async fetchAllSubtypeMaterialPagination(
      data: GetMaterialsPaginateDtoZodType & {
        subTypeId: number;
        typeId: number;
      }
    ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      const res = await Req(`api/material/pagination/subtype-materials`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (data.page === 0) {
        await this.setAllMaterialsSubtypePagination(result);
      } else {
        await this.pushAllMaterialsSubtypePagination(result);
      }
      return result;
    },
    async createMaterialType(
      materialTypes: UpCreateTypeMaterialDtoZodType
    ): Promise<void> {
      const res = await Req(`api/material/type-material`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(materialTypes)
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      this.addTypeMaterial(result);
    },
    async createSubType(
      subtype: CreateSubtypeMaterialDtoZodType
    ): Promise<void> {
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

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      this.pushNewSubtype(result);
    },
    async removeMaterialType(id: number): Promise<void> {
      const res = await Req(`api/material/type-material/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return null;

      this.deleteMaterialType(id);
    },
    async updateTypeMaterial(
      typeMaterial: UpCreateTypeMaterialDtoZodType
    ): Promise<void> {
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

      if (!res.ok) return showMessage('', result.message, 'e');

      this.pushNewMaterialType(result);
    },
    async updateSubtypeMaterial(
      materialSubtype: CreateSubtypeMaterialDtoZodType & { parentId: number }
    ) {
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

      if (!res.ok) return showMessage('', result.message, 'e');

      this.pushNewSubtypeMaterial({
        result,
        subtypeMatId: materialSubtype.parentId
      });
    },
    async deleteSubtype(id: number): Promise<void> {
      const res = await Req(`api/material/subtype/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return null;
      this.deleteSubtypeMaterial(id);
    },
    async getOneSubType(id: number): Promise<ModelSubtypeMaterial> {
      const result = await Reqi(`api/material/typematerialid/${id}`);
      if (!result) return null;

      this.setOneTypeMaterialMytation(result);
      this.addOneSubtypeMaterialType(result);
      return result;
    },
    async createNewMaterial(
      data: CreateMaterialDtoZodType
    ): Promise<ModelMaterial> {
      const res = await Req(`api/material/material/`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return null;

      return await res.json();
    },
    async removeMaterial(id: number): Promise<void> {
      const res = await Req(`api/material/material/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return null;
      this.getAllTypeMaterial();
    },
    async bannedMaterial(id: number): Promise<boolean> {
      const res = await Req(`api/material/ban/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      this.filterBannedMaterial(id);
      this.getAllTypeMaterial();
      return true;
    },
    /**
     *
     * @param {id: Number, light: true || false} data
     * @returns
     */
    async fetchGetOneMaterial(data: {
      id: number;
      light: boolean;
    }): Promise<ModelMaterial> {
      const res = await Req(
        `api/material/material/get/${data.id}/${data.light}`
      );
      if (!res.ok) return null;

      const result = await res.json();
      this.addOneMaterial(result);
      return result;
    },
    /**
     * @optimize эндпоинт слишком толстый.
     * лучше использовать fetchGetAllMaterialsPagination
     * @date 16.05.2024
     */
    async fetchGetAllMaterials(): Promise<ModelMaterial[]> {
      const res = await Req(`api/material/material`);
      if (!res.ok) return null;
      const result = await res.json();
      this.pushAllMaterials(result);
      return result;
    },

    /**
     * Функция получает с бекенда список материалов по фильтрам.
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
    async fetchGetAllMaterialsPagination(
      data: GetMaterialsPaginateDtoZodType & {
        subTypeId: number;
        typeId: number;
      }
    ): Promise<IPaginationReturnData<ModelMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      const res = await Req(`api/material/material/pagination`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) return null;
      const result = await res.json();
      if (data.page === 0) {
        this.setAllMaterialsPagination(result);
        this.addOneMaterial(null);
      } else {
        this.pushAllMaterialsPagination(result);
      }
      return result;
    },

    async fetchGetAllMaterialsProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelMaterial>> {
      const res = await Req(`api/material/pagination/materials-provider`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) return null;
      const result = await res.json();
      if (data?.providerId) {
        this.pushAllMaterialsProvidersPagination(result);
      } else {
        this.pushAllMaterialsPagination(result);
      }
    },

    async fetchGetAllMaterialsTypeProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelTypeMaterial>> {
      const res = await Req(`api/material/pagination/typematerials-provider`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) return null;
      const result = await res.json();
      if (data?.providerId) {
        this.pushAllMaterialsTypeProviderPagination(result);
      } else {
        this.pushAllMaterialsTypePagination(result);
      }
    },
    async fetchGetAllMaterialsSubtypeProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> {
      const res = await Req(
        `api/material/pagination/subtypematerials-provider`,
        {
          method: 'POST',
          body: JSON.stringify(data),
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          }
        }
      );
      if (!res.ok) return false;
      const result = await res.json();
      if (data?.providerId) {
        this.pushAllMaterialsSubtypeProviderPagination(result);
      } else {
        this.pushAllMaterialsSubtypePagination(result);
      }
    },

    async fetchGetArchiveMaterials(
      data: IGetArchiveEntities
    ): Promise<ModelMaterial[]> {
      const res = await Req(`api/material/material/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;
      const result = await res.json();

      this.pushAllMaterials(result);
      return result;
    },
    async fetchMaterialsNoLight() {
      this.pushAllMaterials([]);
      return [];
    },

    async fetchGetAllShipmentsMaterial(): Promise<ModelMaterial[]> {
      const res = await Req(`api/material/materialshipment`);
      if (!res.ok) return null;

      const result = await res.json();
      const new_result = [];
      for (const entity of result) {
        new_result.push({ ...entity.mat, dev: entity.dev });
      }
      this.sortMaterialbyParent(new_result);
      return result;
    },
    async attachFileToMaterial(data: {
      mat_id: number;
      file_id: number;
    }): Promise<ModelDocuments> {
      return await Reqi(`api/material/files/${data.mat_id}/${data.file_id}`);
    },
    /**
     *
     * @param {*} data {
     *  id: Number
     *  includes: Array<['documents', 'cbed']>
     * }
     * @returns {
     *  Array<['...']>,
     *  id: Number,
     * }
     */
    async getIncludeForMaterial(
      data: GetMaterialIncludeDtoZodType
    ): Promise<ModelMaterial> {
      return await Reqi(`api/material/material/include`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
    },
    clearSubtypeMaterial() {
      this._subtypeMaterials = [];
    },
    clearMaterial() {
      this._materials = [];
    },
    clearTypeMaterial() {
      this._materialTypes = [];
    },
    clearSubtypeMaterialProvider() {
      this._subtypeMaterialsProvider = [];
    },
    clearMaterialProvider() {
      this._materialsProvider = [];
    },
    clearTypeMaterialProvider() {
      this._materialTypesProvider = [];
    },

    sortMaterialbyParent(result) {
      this._materials = result;
      this._materialTypes = [];
      this._subtypeMaterials = [];

      for (const mat of result) {
        let check = false;
        if (mat.typeMaterial) {
          for (const inx in this._materialTypes) {
            if (this._materialTypes[inx].id == mat.typeMaterial.id) {
              check = true;
              this._materialTypes[inx].materials.push(mat);
            }
          }
          if (!check)
            this._materialTypes.push({
              ...mat.typeMaterial,
              materials: [mat]
            });
          else check = false;
          if (!this._materialTypes.length)
            this._materialTypes.push({
              ...mat.typeMaterial,
              materials: [mat]
            });
        }

        check = false;
        if (mat.subtypeMaterial) {
          for (const inx in this._subtypeMaterials) {
            if (this._subtypeMaterials[inx].id == mat.subtypeMaterial.id) {
              check = true;
              this._subtypeMaterials[inx].materials.push(mat);
            }
          }
          if (!check)
            this._subtypeMaterials.push({
              ...mat.subtypeMaterial,
              materials: [mat]
            });
          else check = false;
          if (!this._subtypeMaterials.length)
            this._subtypeMaterials.push({
              ...mat.subtypeMaterial,
              materials: [mat]
            });
        }
      }
    },
    sortAllForeficitMaterial(result) {
      for (const item of this._subtypeMaterials) {
        const materials = [];
        for (const inx in item.materials) {
          for (const mat of result) {
            if (mat.id == item.materials[inx].id) materials.push(mat);
          }
        }
        item.materials = materials;
      }

      for (const item of this._materialTypes) {
        const materials = [];
        for (const item2 of item.materials) {
          for (const mat of result) {
            if (mat.id == item2.id) materials.push(mat);
          }
        }
        item.materials = materials;

        for (const inx in item.subtypeMaterials) {
          for (const pt of this._subtypeMaterials) {
            if (pt.id == item.subtypeMaterials[inx].id)
              item.subtypeMaterials[inx] = pt;
          }
        }
      }

      this._materials = result;
    },
    throwInstans() {
      this._instansTypeMaterial = [];
      this._instansSubtypeMaterial = [];
      this._linkId = 0;
    },
    getInstansMaterial(instans) {
      this._searchMaterial = [];
      this._searchSubtypeMaterials = [];
      this._searchTypeMaterial = [];

      this._materials = [];
      if (instans == 0) {
        this._materialTypes = this._instansTypeMaterial;
        this._subtypeMaterials = this._instansSubtypeMaterial;
        this._materialTypes.forEach(el => {
          el.materials.forEach(e => {
            this._materials.push(e);
          });
        });
        this._linkId = 0;
        return 0;
      }
      if (this._instansTypeMaterial.length == 0)
        this._instansTypeMaterial = this._materialTypes;
      if (this._instansSubtypeMaterial.length == 0)
        this._instansSubtypeMaterial = this._subtypeMaterials;

      this._linkId = instans;
      this._materialTypes = this._instansTypeMaterial.filter(
        mat => mat.instance_type == instans
      );
      this._subtypeMaterials = this._instansSubtypeMaterial.filter(
        mat => mat.instance_type == instans
      );
      this._materialTypes.forEach(el => {
        el.materials.forEach(e => {
          this._materials.push(e);
        });
      });
    },
    addTypeMaterial(newMaterialType) {
      this._materialTypes.push(newMaterialType);
    },
    getTypeMaterial(materisls) {
      this._materialTypes = materisls;
    },

    pushAllMaterialsSubtypeProviderPagination(data) {
      this._subtypeMaterialsProvider = this._subtypeMaterialsProvider.concat(
        data.rows
      );
      this._subtypeMaterialsProviderCount = data.rows.length ? data.count : 0;
    },
    pushAllMaterialsTypeProviderPagination(data) {
      this._materialTypesProvider = this._materialTypesProvider.concat(
        data.rows
      );
      this._materialProviderTypesCount = data.rows.length ? data.count : 0;
    },
    pushAllMaterialsProvidersPagination(data) {
      this._materialsProvider = this._materialsProvider.concat(data.rows);
      this._materialsProviderCount = data.rows.length ? data.count : 0;
    },

    pushAllMaterialsSubtypePagination(data) {
      this._subtypeMaterials = this._subtypeMaterials.concat(data.rows);
    },
    pushAllMaterialsTypePagination(data) {
      this._materialTypes = this._materialTypes.concat(data.rows);
    },
    pushAllMaterialsPagination(data) {
      this._materials = this._materials.concat(data.rows);
    },

    setAllMaterialsSubtypePagination(data) {
      this._subtypeMaterials = data.rows;
      this._subtypeMaterialsCount = data.count;
    },
    setAllMaterialsTypePagination(data) {
      this._materialTypes = data.rows;
      this._materialTypesCount = data.count;
    },
    setAllMaterialsPagination(data) {
      this._materials = data.rows;
      this._materialsCount = data.count;
    },

    pushNewMaterialType(newMaterialType) {
      this._materialTypes = this._materialTypes.filter(
        mat => mat.id != newMaterialType.id
      );
      this._materialTypes.push(newMaterialType);
    },
    filterMaterialBySubtype(subtypeMaterials) {
      this._subtypeMaterials = subtypeMaterials;
    },

    deleteMaterialType(id) {
      this._materialTypes = this._materialTypes.filter(typ => typ.id != id);
    },
    deleteSubtypeMaterial(id) {
      this._subtypeMaterials = this._subtypeMaterials.filter(
        typ => typ.id != id
      );
    },
    pushNewSubtypeMaterial(data) {
      this._subtypeMaterials = this._subtypeMaterials.filter(
        typ => typ.id != data.result.id
      );
      this._subtypeMaterials.push(data.result);
      this._materialTypes.forEach(res => {
        if (data.subtypeMatId == res.id) {
          res.subtypeMaterials = res.subtypeMaterials.filter(
            subtypeMaterial => subtypeMaterial.id != data.result.id
          );
          res.subtypeMaterials.push(data.result);
        }
      });
    },
    pushNewSubtype(data) {
      this._subtypeMaterials.push(data);
    },
    addOneSubtypeMaterialType(typMaterial) {
      this._materials = typMaterial.materials.filter(mat => !mat.ban);
      if (!typMaterial.materials || !this._setOneTypeM?.materials) return false;

      try {
        const new_arr = [];

        for (const item of this._setOneTypeM.materials) {
          let check = false;
          for (const item_two of typMaterial.materials) {
            if (item_two.id == item.id) check = true;
          }
          if (check && !item.ban) {
            new_arr.push(item);
            check = false;
          }
        }
        return (this._materials = new_arr);
      } catch (err) {
        console.error(err);
      }
    },
    addOneMaterial(material) {
      this._oneMaterial = material;
    },
    filterBannedMaterial(id) {
      this._materials = this._materials.filter(material => material.id != id);
    },
    filterMaterialById(id) {
      this._materialTypes = this._materialTypes.filter(m => m.id == id);
    },
    filterSubtypeMaterialById(id) {
      this._subtypeMaterials = this._subtypeMaterials.filter(m => m.id == id);
    },
    filterByNameMaterial(mat) {
      this._materials = mat.materials;
    },
    /**
     * Фильтрует тип и подтипы в находящиеся
     * обьекте подпод материала
     * @param {*} mat
     */
    filterByNameMaterialSubtype(mat) {
      if (this._stateMaterialTime.length == 0)
        this._stateMaterialTime = this._materials;
      if (this._stateSubtypeMaterialTime.length == 0)
        this._stateSubtypeMaterialTime = this._subtypeMaterials;

      this._materials = mat.materials;
      this._subtypeMaterials = [];
      for (const name_m of mat.materials) {
        if (!name_m.subtypeMaterial) continue;
        for (const pm of this._stateSubtypeMaterialTime) {
          if (pm.id == name_m.subtypeMaterial.id) {
            let check = true;
            for (const pm_two of this._subtypeMaterials) {
              if (pm_two.id == pm.id) check = false;
            }
            if (check) {
              this._subtypeMaterials.push(pm);
              continue;
            } else check = false;
          }
        }
      }
    },
    filterByNameMaterialById({ materials }) {
      if (!materials && !materials?.length) return [];
      if (!this._searchMaterial.length) this._searchMaterial = this._materials;
      const new_arr = this._searchMaterial.map(e => {
        for (const podm of materials) {
          if (podm.id == e.id) return e;
        }
      });
      this._materials = new_arr.filter(e => e);
    },
    pushAllMaterials(data) {
      this._materials = data;
    },

    searchTypeMutation(tm) {
      if (!this._searchTypeMaterial.length)
        this._searchTypeMaterial = this._materialTypes;

      this._materialTypes = this._searchTypeMaterial;
      if (!tm) return;

      this._materialTypes = this._materialTypes.filter(
        t => t.name?.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    searchSubtypeMaterial(tm) {
      if (!this._searchSubtypeMaterials.length)
        this._searchSubtypeMaterials = this._subtypeMaterials;
      this._subtypeMaterials = this._searchSubtypeMaterials;
      if (!tm) return;
      this._subtypeMaterials = this._subtypeMaterials.filter(
        t => t.name?.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    searchMaterialMutation(tm) {
      if (!this._searchMaterial.length) this._searchMaterial = this._materials;

      this._materials = this._searchMaterial;
      if (!tm) return;
      this._materials = this._materials.filter(
        t => t.name?.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    clearCascheMaterial() {
      this._materialTypes = [];
      this._instansTypeMaterial = [];
      this._subtypeMaterials = [];
      this._instansSubtypeMaterial = [];
      this._materials = [];
      this._stateMaterialTime = [];
      this._oneMaterial = null;
    },
    /**
     *
     * @param {{status: 'order', val}} params
     */
    filterMaterialStatus(params) {
      if (this._stateMaterialTime.length == 0)
        this._stateMaterialTime = this._materials;

      this._materials = this._stateMaterialTime;
      if (params.status == 'all') return null;

      if (params.val == 'yes')
        this._materials = this._stateMaterialTime.filter(
          m => m.deliveries_kolvo > 0
        );
      if (params.val == 'no')
        this._materials = this._stateMaterialTime.filter(
          m => m.deliveries_kolvo <= 0
        );

      if (params.val == 'def') {
        this._materials = this._stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );
        this._materials.sort(
          (a, b) =>
            a.quantity -
            (a.min_remaining + a.shipments_kolvo) -
            (b.quantity - (b.min_remaining + b.shipments_kolvo))
        );
      }
      if (params.val == 'ship') {
        this._materials = this._stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        this._materials.sort((a, b) => b.shipments_kolvo - a.shipments_kolvo);
      }

      if (params.val == 'all_def') {
        this._materials = this._stateMaterialTime.filter(
          m => m.quantity - m.min_remaining + m.shipments_kolvo < 0
        );

        this._materials = this._stateMaterialTime.filter(
          m => m.shipments_kolvo > 0
        );
        this._materials.sort((a, b) => b.shipments_kolvo - a.shipments_kolvo);
      }
    },
    setOneTypeMaterialMytation(materialTypes) {
      this._setOneTypeM = materialTypes;
    },
    // Кладем
    setDeficitToPlan(mats) {
      if (!this._stateMaterialTime.length)
        this._stateMaterialTime = this._materials;
      this._materials = mats;
    },
    unsetSortMaterial() {
      if (this._stateMaterialTime.length)
        this._materials = this._stateMaterialTime;
      this._stateMaterialTime = [];
    },
    filterMaterialBySpetification(materialArr) {
      const filtersMaterials = [];
      for (const item of this._materials) {
        for (const id of materialArr) {
          if (item.id == id) filtersMaterials.push(item);
        }
      }

      this._materials = filtersMaterials;
    }
  }
});
