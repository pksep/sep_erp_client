import useInventaryApi from '@/api/inventary';
import type {
  IArchivedInventary,
  TInventaryPayload
} from '@/api/interface/inventary.interface';
import {
  CheckNameUniqueInventaryDtoZodType,
  CreatePTInventaryDtoType,
  IGetArchiveEntities,
  InventaryPaginationDtoType,
  ModelInventary,
  ModelPInventary,
  ModelPTInventary,
  UpdateInventaryDtoType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

const inventaryApi = useInventaryApi();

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
    /** Загружает страницу типов инвентаря. */
    async fetchInventaryTypePagination(
      data: InventaryPaginationDtoType
    ): Promise<void> {
      // Сохраняем прежнюю замену или добавление страницы.
      const res = await inventaryApi.fetchInventaryTypePagination(data);

      if (!res) return null;

      if (data.page === 0) {
        this.setAllInventaryTypePagination(res);
      } else {
        this.pushAllInventaryTypePagination(res);
      }
    },
    /** Проверяет уникальность имени типа или подтипа. */
    async checkNameExisting(
      data: CheckNameUniqueInventaryDtoZodType
    ): Promise<number> {
      // Передаём исходный DTO в серверную проверку.
      const res = await inventaryApi.fetchCheckNameExisting(data);
      if (!res) return null;

      return res;
    },
    /** Проверяет существование имени карточки инвентаря. */
    async checkNameUniq(name: string): Promise<number> {
      // API сохраняет удаление пробелов перед запросом.
      const res = await inventaryApi.fetchCheckNameInventary(name);
      if (!res) return 0;

      return res;
    },
    /** Загружает страницу подтипов инвентаря. */
    async fetchInventarySubypePagination(
      data: InventaryPaginationDtoType
    ): Promise<void> {
      // Список обновляется после успешной загрузки страницы.
      const res = await inventaryApi.fetchInventarySubtypePagination(data);

      if (!res) return null;

      if (data.page === 0) {
        this.setAllInventarySubtypePagination(res);
      } else {
        this.pushAllInventarySubtypePagination(res);
      }
    },
    /** Загружает страницу карточек инвентаря. */
    async fetchInventaryPagination(
      data: InventaryPaginationDtoType
    ): Promise<void> {
      // Сохраняем сброс выбранной карточки для первой страницы.
      const res = await inventaryApi.fetchInventaryPagination(data);

      if (!res) return null;

      if (data.page === 0) {
        this.setAllInventaryPagination(res);
        this.addOneInventaryMytation(null);
      } else {
        this.pushAllInventaryPagination(res);
      }
    },
    /** Загружает все активные типы инвентаря. */
    async fetchAllInventary(): Promise<ModelPInventary[]> {
      // Сохраняем ответ в локальном справочнике типов.
      const res = await inventaryApi.fetchAllInventaryTypes();
      if (!res) return null;

      this.pushAllTInventary(res);
      return res;
    },
    /** Создаёт тип инвентаря и добавляет его в локальный список. */
    async addNewTInventary(
      data: Pick<UpdateInventaryDtoType, 'name'>
    ): Promise<ModelPInventary> {
      // Передаём прежний объект создания серверному маршруту.
      const res = await inventaryApi.fetchCreateInventaryType(data);

      if (!res) return null;

      showMessage('', 'Тип создан успешно', 's');
      this.addNewTInventaryMutation(res);
      return res;
    },
    /** Архивирует тип инвентаря и скрывает его после ответа. */
    async removeTInventary(id: number): Promise<boolean> {
      // Сервер архивирует связанные подтипы до локальной мутации.
      const res = await inventaryApi.fetchDeleteInventaryType(id);

      if (!res) return false;

      this.removeTInventaryMutation(id);
      return Boolean(res);
    },
    /** Обновляет тип инвентаря и его локальную запись. */
    async updateNewTInventary(
      data: UpdateInventaryDtoType
    ): Promise<ModelPInventary> {
      // Исходное тело запроса остаётся без дополнительных полей.
      const res = await inventaryApi.fetchUpdateInventaryType(data);

      if (!res) return null;

      showMessage('', 'Тип обновлен успешно', 's');
      this.updateTInventary(res);
      return res;
    },
    /** Загружает все активные подтипы инвентаря. */
    async fetchAllPInventary(): Promise<ModelPTInventary[]> {
      // Список подтипов заменяется серверным ответом.
      const res = await inventaryApi.fetchAllInventarySubtypes();
      if (!res) return null;

      this.pushAllPTInventary(res);
      return res;
    },
    /** Создаёт подтип инвентаря и добавляет его в store. */
    async addNewPTInventary(
      data: CreatePTInventaryDtoType
    ): Promise<ModelPTInventary> {
      // Сохраняем DTO создания подтипа и порядок локальных действий.
      const res = await inventaryApi.fetchCreateInventarySubtype(data);

      if (!res) return null;

      this.addNewPTInventaryMutation(res);
      showMessage('', 'Подтип создан успешно', 's');
      return res;
    },
    /** Архивирует подтип инвентаря и скрывает его из списка. */
    async removePTInventary(id: number): Promise<boolean> {
      // Мутация списка выполняется после ответа сервера.
      const res = await inventaryApi.fetchDeleteInventarySubtype(id);

      if (!res) return false;

      this.removePTInventaryMutation(id);

      return true;
    },
    /** Обновляет подтип инвентаря и его локальную запись. */
    async fetchUpdatePTInventary(
      data: UpdateInventaryDtoType
    ): Promise<ModelPTInventary | void> {
      // Передаём исходный DTO без изменения порядка обновления store.
      const res = await inventaryApi.fetchUpdateInventarySubtype(data);

      if (!res) return null;

      this.updatePTInventary(res);
      showMessage('', 'Подтип обновлен успешно', 's');
      return res;
    },
    /** Загружает выбранную карточку инвентаря. */
    async fetchOneInventary(id: number): Promise<ModelInventary> {
      // Сохраняем полученную карточку в прежнем поле store.
      const result = await inventaryApi.fetchInventaryById(id);
      this.addOneInventaryMytation(result);
      return result;
    },
    /** Возвращает тип инвентаря по идентификатору. */
    async getOneInventaryType(_id: number): Promise<ModelPInventary> {
      // Используем существующий маршрут чтения типа.
      const res = await inventaryApi.fetchInventaryTypeById(_id);
      if (!res) return null;

      return res;
    },
    /** Возвращает подтип инвентаря по идентификатору. */
    async getOneInventarySubType(_id: number): Promise<ModelPTInventary> {
      // Используем существующий маршрут чтения подтипа.
      const res = await inventaryApi.fetchInventarySubtypeById(_id);
      if (!res) return null;

      return res;
    },

    /** Загружает все активные карточки инвентаря. */
    async fetchAllNameInventary(): Promise<ModelInventary[]> {
      // Список сохраняем в прежнем поле store.
      const res = await inventaryApi.fetchAllNameInventary();
      if (!res) return null;

      this.addAllInventary(res);
      return res;
    },
    /** Загружает короткие записи архивного инвентаря. */
    async fetchAllNameInventaryArchive(
      data: IGetArchiveEntities
    ): Promise<IArchivedInventary[]> {
      // Сервер возвращает только id и name для архива.
      const res = await inventaryApi.fetchArchivedInventary(data);
      if (!res) return null;

      this.addAllInventary(res);
      return res;
    },
    /** Создаёт карточку инвентаря с возможными файлами. */
    async createNewInventary(data: TInventaryPayload): Promise<ModelInventary> {
      // FormData передаётся без преобразования, как в старом Req.
      const res = await inventaryApi.fetchCreateInventary(data);
      if (!res) return null;

      return res;
    },
    /** Обновляет карточку инвентаря с вложениями. */
    async fetchUpdateInventary(
      data: TInventaryPayload
    ): Promise<ModelInventary> {
      // Сохраняем исходное тело запроса для серверного загрузчика файлов.
      const res = await inventaryApi.fetchUpdateInventary(data);
      if (!res) return null;

      return res;
    },
    /** Архивирует карточку инвентаря и обновляет локальный список. */
    async banInventary(id: number): Promise<void> {
      // Локальные изменения и уведомление выполняются после ответа сервера.
      const res = await inventaryApi.fetchArchiveInventary(id);
      if (!res) return null;

      this._nameInventary = null;
      showMessage('Успешно', 'Инвентарь успешно перенесён в архив', 's');
      this.banInventaryMutation(id);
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
      this._inventaryCount = data.count;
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
    banInventaryMutation(id) {
      this._inventary = this._inventary.filter(inv => inv.id != id);
    },
    filterNameInventaryByPT(inventary) {
      if (this._instansInventary.length == 0)
        this._instansInventary = this._inventary;
      this._inventary = inventary.filter(inv => !inv.ban);
    },
    clearCacheInventary() {
      this._inventary = [];
      this._inventaryType = [];
      this._inventarySubtype = [];
    }
  }
});
