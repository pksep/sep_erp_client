import useEquipment from '@/api/equipment';
import type {
  IEquipmentTypeName,
  TArchivedEquipment
} from '@/api/interface/equipment.interface';
import {
  CheckNameUniqueEquipmentDtoZodType,
  CreateEquipmentTypeDtoType,
  EquipmentPaginationDtoType,
  IGetArchiveEntities,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType,
  UpdateEquipmentTypeDtoType
} from '@pksep/zod-shared';
import { isHttpError } from '@pksep/reqi';
import { defineStore } from 'pinia';
import { isAbortError, showMessage } from '@/utils';

const equipmentApi = useEquipment();

/** Сохраняет прежний null-результат при HTTP-ошибке старого Req. */
const requestEquipmentOrNull = async <T>(
  request: Promise<T>
): Promise<T | null> => {
  try {
    // Успешный разобранный ответ передаём действиям store без преобразования.
    return await request;
  } catch (error: unknown) {
    // Старый Req возвращал null для неуспешного HTTP-ответа.
    if (isHttpError(error)) return null;

    // Сетевые ошибки раньше показывали общее уведомление и прерывали действие.
    if (!isAbortError(error)) {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }

    throw error;
  }
};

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
    /**
     * Загружает страницу типов оборудования и корректирует count,
     * если API вернул пустую страницу при завышенном общем количестве.
     * @param data Параметры пагинации и фильтрации типов оборудования.
     */
    async fetchEquipmentTypePagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      // Запрашиваем страницу типов оборудования с текущими параметрами таблицы.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchEquipmentTypePaginate(data)
      );

      if (!res) return null;

      if (data?.page === 0) {
        // Первая страница полностью заменяет текущий список.
        this.setAllEquipmentTypePagination(res);
      } else {
        if (res.rows.length === 0) {
          // Если следующая страница пустая, ограничиваем count фактической длиной.
          this._equipmentTypeCount = this._equipmentType?.length || 0;
        } else {
          // Непустые страницы добавляем к уже загруженным данным.
          this.pushAllEquipmentTypePagination(res);
        }
      }
    },
    /** Проверяет уникальность имени типа или подтипа. */
    async checkNameExisting(
      data: CheckNameUniqueEquipmentDtoZodType
    ): Promise<number> {
      // Повторно используем существующую каноническую проверку имени.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchCheckEquipmentNameExisting(data)
      );

      if (!res) return null;

      return res;
    },
    /**
     * Загружает страницу подтипов оборудования и корректирует count,
     * если API вернул пустую страницу при завышенном общем количестве.
     * @param data Параметры пагинации и фильтрации подтипов оборудования.
     */
    async fetchEquipmentSubtypePagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      // Запрашиваем страницу подтипов оборудования с текущими параметрами таблицы.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchEquipmentSubtypePaginate(data)
      );

      if (!res) return null;

      if (data.page === 0) {
        // Первая страница полностью заменяет текущий список.
        this.setAllEquipmentSubtypePagination(res);
      } else {
        if (res.rows.length === 0) {
          // Если следующая страница пустая, ограничиваем count фактической длиной.
          this._equipmentSubtypeCount = this._equipmentSubtype?.length || 0;
        } else {
          // Непустые страницы добавляем к уже загруженным данным.
          this.pushAllEquipmentSubtypePagination(res);
        }
      }
    },

    /** Проверяет имя отдельной единицы оборудования. */
    async checkNameUniq(name: string): Promise<number> {
      // API сохраняет прежнее удаление пробелов по краям имени.
      const res = await requestEquipmentOrNull(
        equipmentApi.checkEquipmentName(name)
      );

      if (!res) return 0;

      return res;
    },

    /**
     * Загружает страницу оборудования и корректирует count,
     * если API вернул пустую страницу при завышенном общем количестве.
     * @param data Параметры пагинации и фильтрации оборудования.
     */
    async fetchEquipmentPagination(
      data: EquipmentPaginationDtoType
    ): Promise<void> {
      // Запрашиваем страницу оборудования с текущими параметрами таблицы.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchEquipmentPaginate(data)
      );

      if (!res) return null;

      if (data.page === 0) {
        // Первая страница полностью заменяет текущий список.
        this.setAllEquipmentPagination(res);
        // Сбрасываем выбранное оборудование после обновления основной страницы.
        this.addOneEquipment(null);
      } else {
        if (res.rows.length === 0) {
          // Если следующая страница пустая, ограничиваем count фактической длиной.
          this._equipmentsCount = this._equipments?.length || 0;
        } else {
          // Непустые страницы добавляем к уже загруженным данным.
          this.pushAllEquipmentPagination(res);
        }
      }
    },
    /** Загружает типы оборудования со связями в store. */
    async fetchAllEquipmentType(): Promise<void> {
      // Обновляем состояние только после успешной загрузки справочника.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchAllEquipmentTypes()
      );
      if (!res) return null;

      this.addAllEquipmentType(res);
    },
    /** Создаёт тип и добавляет его в текущий список. */
    async addEquipmentType(
      name: IEquipmentTypeName
    ): Promise<ModelEquipmentType> {
      // Передаём исходное имя серверному сценарию создания.
      const res = await requestEquipmentOrNull(
        equipmentApi.createEquipmentType(name)
      );

      if (!res) return null;

      this.addOneEquipmentType(res);
      showMessage('', 'Тип создан успешно', 's');
      return res;
    },
    /** Архивирует тип и удаляет его из видимого списка. */
    async banEquipmentType(id: number): Promise<boolean> {
      // Список меняется лишь после подтверждения от сервера.
      const res = await requestEquipmentOrNull(
        equipmentApi.archiveEquipmentType(id)
      );

      if (!res) return null;

      this.removeEquipmentTyp(id);
      return Boolean(res);
    },
    /** Обновляет тип и перезагружает справочник. */
    async updateEquipmentType(data: UpdateEquipmentTypeDtoType): Promise<void> {
      // Сервер обновляет тип до перезагрузки локального списка.
      const res = await requestEquipmentOrNull(
        equipmentApi.updateEquipmentType(data)
      );

      if (!res) return null;

      this.fetchAllEquipmentType();
      showMessage('', 'Тип обновлен успешно', 's');
    },

    /** Создаёт подтип и добавляет его в текущий список. */
    async createEquipmentPT(data: CreateEquipmentTypeDtoType): Promise<void> {
      // Сохраняем прежний порядок обновления списка после ответа сервера.
      const res = await requestEquipmentOrNull(
        equipmentApi.createEquipmentSubtype(data)
      );

      if (!res) return null;

      this.fetchAllEquipmentType();
      this.mutationCreateEquipmentPT(res);
      showMessage('', 'Подтип создан успешно', 's');
    },
    /** Архивирует подтип и убирает его из видимого списка. */
    async banEquipmentPType(id: number): Promise<boolean> {
      // Не меняем локальное состояние при HTTP-ошибке.
      const res = await requestEquipmentOrNull(
        equipmentApi.archiveEquipmentSubtype(id)
      );

      if (!res) return false;

      this.removeEquipmentPType(id);
      return Boolean(res);
    },
    /** Обновляет имя подтипа в хранилище после ответа сервера. */
    async updateEquipmentPType(
      data: UpdateEquipmentTypeDtoType
    ): Promise<void> {
      // Сохраняем локальное изменение имени только после серверного обновления.
      const res = await requestEquipmentOrNull(
        equipmentApi.updateEquipmentSubtype(data)
      );

      if (!res) return null;

      showMessage('', 'Подтип обновлен успешно', 's');

      const Ptype = this._equipmentSubtype.find(
        subtype => subtype.id === data.id
      );

      if (Ptype) Ptype.name = data.name;
    },
    /** Получает подтип и его оборудование. */
    async getOneEquipmentPType(id: number): Promise<ModelEquipmentPType> {
      // Связанный список оборудования заполняется только успешным ответом.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchEquipmentSubtype(id)
      );

      if (!res) return null;

      this.allEquipments(res);
      return res;
    },
    /** Получает тип для редактирования справочника. */
    async getOneEquipmentType(id: number): Promise<ModelEquipmentType> {
      // Передаём серверный тип вызывающему экрану.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchEquipmentType(id)
      );

      if (!res) return null;

      return res;
    },
    /** Загружает все подтипы в store. */
    async getAllEquipmentPType(): Promise<void> {
      // Сохраняем порядок подтипов, полученный от сервера.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchAllEquipmentSubtypes()
      );

      if (!res) return null;

      this.pushAllEquipmentsPT(res);
    },
    /** Создаёт оборудование с приложенными файлами. */
    async createEquipment(data: FormData): Promise<ModelEquipment> {
      // Файлы остаются в FormData для серверного multipart-контракта.
      const res = await requestEquipmentOrNull(
        equipmentApi.createEquipment(data)
      );

      if (!res) return null;

      return res;
    },
    /** Получает выбранное оборудование и сохраняет его в store. */
    async fetchOneEquipment(id: number): Promise<ModelEquipment> {
      // Сохраняем прежнее обновление выбранной карточки после запроса.
      const result = await requestEquipmentOrNull(
        equipmentApi.fetchEquipment(id)
      );

      this.addOneEquipment(result);
      return result;
    },

    /** Получает оборудование, связанное с типом операции. */
    async getEquipmentsByTypeOperation(
      typeOperationId: number
    ): Promise<ModelEquipment[]> {
      // Связи рассчитываются существующим серверным сервисом.
      const result = await requestEquipmentOrNull(
        equipmentApi.fetchByTypeOperation(typeOperationId)
      );

      return result;
    },

    /** Загружает все оборудование для выбора и фильтрации. */
    async fetchAllEquipment(light = false): Promise<ModelEquipment[]> {
      // Повторно используем существующий метод API-слоя.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchAllEquipment(light)
      );

      if (!res) return null;

      this.pushAllEquipment(res);
      return res;
    },
    /** Загружает короткий список архивного оборудования. */
    async fetchAllEquipmentArchive(
      data: IGetArchiveEntities
    ): Promise<TArchivedEquipment[]> {
      // Сервер возвращает для архива только id и name.
      const res = await requestEquipmentOrNull(
        equipmentApi.fetchEquipmentArchive(data)
      );

      if (!res) return null;

      this.pushAllEquipment(res);
      return res;
    },
    /** Обновляет оборудование и приложенные файлы. */
    async updateEquipment(data: FormData): Promise<ModelEquipment> {
      // Отправляем multipart-форму без ручной сериализации.
      const res = await requestEquipmentOrNull(
        equipmentApi.updateEquipment(data)
      );

      if (!res) return null;

      return res;
    },
    /** Переносит оборудование в архив и обновляет видимый список. */
    async banEquipment(id: number): Promise<void> {
      // Состояние и сообщения обновляются только после успешного ответа.
      const res = await requestEquipmentOrNull(
        equipmentApi.archiveEquipment(id)
      );
      if (!res) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер оборудоавние не дошло, мы работаем над исправлением',
          'e'
        );
        return null;
      }
      this.hideEquipment(id);
      this.fetchAllEquipmentType();
      this._equipment = null;
      showMessage('Успешно', 'Оборудование успешно перенесено в архив', 's');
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
      this._equipmentsCount = data.count;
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
      if (!equipmentT.equipments) {
        this._equipments = [];
      } else {
        this._equipments = equipmentT.equipments.filter(el => !el.ban);
      }
      this._equipmentSubtype = equipmentT.equipmentsPT;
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
    clearCascheEquipment() {
      this._equipments = [];
      this._equipmentType = [];
      this._equipmentSubtype = [];
    }
  }
});
