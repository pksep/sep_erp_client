import { defineStore } from 'pinia';
import useMaterials from '@/api/materials';
import type { TArchivedMaterial } from '@/api/interface/material.interface';
import type { IMaterialAlias } from '@/api/interface/interface';
import {
  CreateMaterialDtoZodType,
  CreateSubtypeMaterialDtoZodType,
  GetMaterialIncludeDtoZodType,
  GetMaterialsPaginateDtoZodType,
  GetMaterialsProviderPaginateDtoZodType,
  IGetArchiveEntities,
  IPaginationReturnData,
  ModelMaterial,
  ModelSubtypeMaterial,
  ModelTypeMaterial,
  UpCreateTypeMaterialDtoZodType
} from '@pksep/zod-shared';

const materialsApi = useMaterials();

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
    _materialAliases: [] as IMaterialAlias[],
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
    getMaterialAliases: state => state._materialAliases,
    getLinkId: state => state._linkId
  },
  actions: {
    /** Проверяет имя материала с прежней нормализацией пробелов. */
    async checkNameUniq(name: string): Promise<number> {
      // API обрезает пробелы перед отправкой серверу.
      const res = await materialsApi.fetchCheckMaterialName(name);
      if (!res) return 0;

      return res;
    },
    /** Загружает справочник типов и сохраняет его в store. */
    async getAllTypeMaterial(): Promise<ModelTypeMaterial[]> {
      // Обновляем список только после успешного ответа.
      const res = await materialsApi.fetchAllTypeMaterials();
      if (!res) return null;

      await this.getTypeMaterial(res);
      return res;
    },
    /** Проверяет уникальность имени типа или подтипа. */
    async checkNameExisting(
      data: Parameters<typeof materialsApi.fetchCheckMaterialNameExisting>[0]
    ): Promise<number> {
      // Передаём существующий DTO в канонический API.
      const res = await materialsApi.fetchCheckMaterialNameExisting(data);
      if (!res) return null;

      return res;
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
      data: Omit<
        GetMaterialsPaginateDtoZodType,
        | 'filterByTime'
        | 'filterByAttention'
        | 'typeMaterialId'
        | 'subtypeMaterialId'
        | 'searchString'
      > & {
        subTypeId?: number;
        typeId?: number;
        searchString?: string | null | undefined;
        subtypeMaterialId?: number | null | undefined;
        typeMaterialId?: number | null | undefined;
        filterByAttention?: boolean | undefined;
        filterByTime?: boolean | undefined;
      }
    ): Promise<IPaginationReturnData<ModelTypeMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      // Сохраняем мутацию DTO и прежний порядок обновления страниц.
      const res = await materialsApi.fetchAllTypeMaterialPagination(data);
      if (!res) return null;

      if (data.page === 0) {
        await this.setAllMaterialsTypePagination(res);
      } else {
        await this.pushAllMaterialsTypePagination(res);
      }
      return res;
    },
    /** Возвращает выбранный тип материала. */
    async getOneTypeMaterial(_id: number): Promise<ModelTypeMaterial> {
      // Карточку типа загружает существующий API-метод.
      const res = await materialsApi.fetchGetOneTypeMaterial(_id);
      if (!res) return null;

      return res;
    },
    /** Загружает подтипы выбранного инстанса. */
    async getAllSubtypeMaterial(
      instans = 'all'
    ): Promise<ModelSubtypeMaterial[]> {
      // Передаём тот же инстанс серверу.
      const res = await materialsApi.fetchAllSubtypeMaterials(instans);
      if (!res) return null;

      await this.filterMaterialBySubtype(res);
      return res;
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
      data: Omit<
        GetMaterialsPaginateDtoZodType,
        | 'filterByTime'
        | 'filterByAttention'
        | 'typeMaterialId'
        | 'subtypeMaterialId'
        | 'searchString'
      > & {
        subTypeId?: number;
        typeId?: number;
        searchString?: string | null | undefined;
        subtypeMaterialId?: number | null | undefined;
        typeMaterialId?: number | null | undefined;
        filterByAttention?: boolean | undefined;
        filterByTime?: boolean | undefined;
      }
    ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      // Сохраняем подготовленный DTO и прежнюю логику страниц.
      const res = await materialsApi.fetchAllSubtypeMaterialPagination(data);
      if (!res) return null;

      if (data.page === 0) {
        await this.setAllMaterialsSubtypePagination(res);
      } else {
        await this.pushAllMaterialsSubtypePagination(res);
      }
      return res;
    },
    /** Создаёт тип и добавляет ответ в локальный список. */
    async createMaterialType(
      materialTypes: UpCreateTypeMaterialDtoZodType
    ): Promise<void> {
      // Сервер применяет прежние правила создания.
      const res = await materialsApi.fetchCreateTypeMaterial(materialTypes);

      if (!res) return null;

      this.addTypeMaterial(res);
    },
    /** Создаёт подтип и обновляет локальный список. */
    async createSubType(
      subtype: CreateSubtypeMaterialDtoZodType
    ): Promise<void> {
      // Передаём исходные поля подтипа без изменения значений.
      const res = await materialsApi.fetchCreateSubtypeMaterial(subtype);

      if (!res) return null;

      this.pushNewSubtype(res);
    },
    /** Архивирует тип и удаляет его из локального списка. */
    async removeMaterialType(id: number): Promise<void> {
      // Локальную мутацию выполняем только после серверного ответа.
      const res = await materialsApi.fetchDeleteTypeMaterial(id);
      if (!res) return null;

      this.deleteMaterialType(id);
    },
    /** Обновляет тип и заменяет его в локальном списке. */
    async updateTypeMaterial(
      typeMaterial: UpCreateTypeMaterialDtoZodType
    ): Promise<void> {
      // Передаём исходный DTO существующему API-методу.
      const res = await materialsApi.fetchUpdateTypeMaterial(typeMaterial);
      if (!res) return null;

      this.pushNewMaterialType(res);
    },
    /** Обновляет подтип и его локальную запись. */
    async updateSubtypeMaterial(
      materialSubtype: CreateSubtypeMaterialDtoZodType & { parentId: number }
    ): Promise<void> {
      // Сохраняем parentId для прежней локальной мутации.
      const res =
        await materialsApi.fetchUpdatedSubtypeMaterial(materialSubtype);

      if (!res) return null;

      this.pushNewSubtypeMaterial({
        result: res,
        subtypeMatId: materialSubtype.parentId
      });
    },
    /** Архивирует подтип и удаляет его из списка. */
    async deleteSubtype(id: number): Promise<void> {
      // После подтверждения сервера обновляем локальное состояние.
      const res = await materialsApi.fetchDeleteSubtypeMaterial(id);

      if (!res) return null;

      this.deleteSubtypeMaterial(id);
    },
    /** Загружает подтип и сохраняет его в обоих локальных представлениях. */
    async getOneSubType(id: number): Promise<ModelSubtypeMaterial> {
      // Существующий API возвращает подтип по тому же маршруту.
      const result = await materialsApi.fetchGetOneSubtypeMaterial(id);
      if (!result) return null;

      this.setOneTypeMaterialMytation(result);
      this.addOneSubtypeMaterialType(result);
      return result;
    },
    /** Создаёт или обновляет материал через единый API. */
    async createNewMaterial(
      data: CreateMaterialDtoZodType | FormData
    ): Promise<ModelMaterial> {
      // Существующий маршрут принимает и JSON, и FormData.
      return await materialsApi.fetchCreateOrUpdateMaterial(data);
    },
    /** Архивирует карточку и обновляет локальные справочники. */
    async bannedMaterial(id: number): Promise<boolean> {
      // Сначала дожидаемся серверного архивирования.
      const res = await materialsApi.fetchArchiveMaterial(id);
      if (!res) return null;

      this.filterBannedMaterial(id);
      this.getAllTypeMaterial();
      return true;
    },
    /**
     *
     * @param {id: Number, light: true || false} data
     * @returns
     */
    async fetchGetOneMaterial(
      data: {
        id: number;
        light: boolean;
      },
      options?: Pick<RequestInit, 'signal'>
    ): Promise<ModelMaterial> {
      // Передаём сигнал отмены в GET-запрос карточки.
      const result = await materialsApi.fetchMaterialById(
        data.id,
        data.light,
        options?.signal ?? undefined
      );
      if (!result) return null;

      this.addOneMaterial(result);
      return result;
    },
    /** Загружает алиасы материала и сохраняет их в store. */
    async fetchMaterialAliases(materialId: number): Promise<IMaterialAlias[]> {
      // Существующий API загружает алиасы без изменения их порядка.
      const result = await materialsApi.fetchMaterialAliases(materialId);

      this.setMaterialAliases(result || []);

      return result;
    },
    addMaterialAliasLocal(materialId: number): void {
      this._materialAliases = [
        ...this._materialAliases,
        {
          id: -Date.now(),
          material_id: materialId,
          alias: '',
          default: false
        }
      ];
    },
    setDefaultMaterialAliasLocal(aliasId: number): void {
      this._materialAliases = this._materialAliases.map(materialAlias => ({
        ...materialAlias,
        default: materialAlias.id === aliasId
      }));
    },
    removeMaterialAliasLocal(aliasId: number): void {
      this._materialAliases = this._materialAliases.filter(
        materialAlias => materialAlias.id !== aliasId
      );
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
      data: Omit<
        GetMaterialsPaginateDtoZodType,
        | 'filterByTime'
        | 'filterByAttention'
        | 'typeMaterialId'
        | 'subtypeMaterialId'
        | 'searchString'
      > & {
        subTypeId?: number;
        typeId?: number;
        searchString?: string | null | undefined;
        subtypeMaterialId?: number | null | undefined;
        typeMaterialId?: number | null | undefined;
        filterByAttention?: boolean | undefined;
        filterByTime?: boolean | undefined;
      }
    ): Promise<IPaginationReturnData<ModelMaterial>> {
      data.subtypeMaterialId = data.subTypeId;
      data.typeMaterialId = data.typeId;
      delete data.subTypeId;
      delete data.typeId;
      // Передаём прежний изменённый DTO серверной пагинации.
      const res = await materialsApi.fetchMaterialPagination(data);

      if (!res) return null;

      if (data.page === 0) {
        this.setAllMaterialsPagination(res);
        this.addOneMaterial(null);
      } else {
        this.pushAllMaterialsPagination(res);
      }
      return res;
    },

    /** Загружает страницу материалов для поставщика и обновляет нужный список. */
    async fetchGetAllMaterialsProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelMaterial>> {
      // API использует тот же фильтр поставщика.
      const res = await materialsApi.fetchMaterialsProviderPagination(data);
      if (!res) return null;

      if (data?.providerId) {
        this.pushAllMaterialsProvidersPagination(res);
      } else {
        this.pushAllMaterialsPagination(res);
      }
    },

    /** Загружает страницу типов материалов выбранного поставщика. */
    async fetchGetAllMaterialsTypeProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelTypeMaterial>> {
      // Результат по-прежнему обновляет соответствующий локальный список.
      const res = await materialsApi.fetchTypeMaterialsProviderPagination(data);
      if (!res) return null;

      if (data?.providerId) {
        this.pushAllMaterialsTypeProviderPagination(res);
      } else {
        this.pushAllMaterialsTypePagination(res);
      }
    },
    /** Загружает страницу подтипов материалов выбранного поставщика. */
    async fetchGetAllMaterialsSubtypeProviderPagination(
      data: GetMaterialsProviderPaginateDtoZodType
    ): Promise<IPaginationReturnData<ModelSubtypeMaterial>> {
      // Сохраняем прежнее разделение списков по providerId.
      const res =
        await materialsApi.fetchSubtypeMaterialsProviderPagination(data);
      if (!res) return null;

      if (data?.providerId) {
        this.pushAllMaterialsSubtypeProviderPagination(res);
      } else {
        this.pushAllMaterialsSubtypePagination(res);
      }
    },

    /** Загружает архивные записи материалов. */
    async fetchGetArchiveMaterials(
      data: IGetArchiveEntities
    ): Promise<TArchivedMaterial[]> {
      // Поиск в архиве выполняется тем же серверным маршрутом.
      const res = await materialsApi.fetchArchivedMaterials(data);
      if (!res) return null;

      this.pushAllMaterials(res);
      return res;
    },
    async fetchMaterialsNoLight() {
      this.pushAllMaterials([]);
      return [];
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
      // Существующий API сохраняет серверный список включений.
      return await materialsApi.fetchMaterialIncludes(data);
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
      this._materialsCount = data.count;
    },

    setAllMaterialsSubtypePagination(data) {
      this._subtypeMaterials = data.rows;
      this._subtypeMaterialsCount =
        data.count === 0 ? data.rows.length : data.count;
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
    setMaterialAliases(materialAliases: IMaterialAlias[]) {
      this._materialAliases = materialAliases;
    },
    filterBannedMaterial(id) {
      this._materials = this._materials.filter(material => material.id != id);
    },

    filterByNameMaterial(mat) {
      this._materials = mat.materials;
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
      this._materialAliases = [];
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
          m => m.delivery_ordered > 0
        );
      if (params.val == 'no')
        this._materials = this._stateMaterialTime.filter(
          m => m.delivery_ordered <= 0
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
