import serverApi from '@/utils/api/server-api';
import useWaybill from '@/api/waybill';
import type { IWaybillPaginationRequest } from '@/api/interface/waybill.interface';
import {
  CreateWaybillDtoZodType,
  IPaginationReturnData,
  ModelWaybill,
  UpdateWaybillDto
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const waybillApi = useWaybill();

export const useWaybillsStore = defineStore('waybills', {
  state: () => ({
    _waybills: [],
    _waybillsCount: 0,
    _waybillsSort: [],
    _middlewareDateWaybill: []
  }),
  getters: {
    getAllWaybills: state => state._waybills,
    getAllWaybillsCount: state => state._waybillsCount
  },
  actions: {
    /** Создаёт накладную и добавляет её полную карточку в начало списка. */
    async fetchPushWaybillCreate(
      data: CreateWaybillDtoZodType
    ): Promise<ModelWaybill> {
      // Сохраняем существующий маршрут серверной очереди создания.
      const res = await serverApi.post('/waybill/create', data, {
        parsed: true
      });

      // После создания загружаем полную карточку по ответу очереди.
      const waybill = await this.fetchWaybillById(res.data.id);
      this._waybills.unshift(waybill);

      return waybill;
    },

    /** Загружает страницу накладных и добавляет её в store. */
    async fetchWaybill(
      data: IWaybillPaginationRequest
    ): Promise<IPaginationReturnData<ModelWaybill>> {
      // Используем готовый API-метод с теми же фильтрами.
      const res = await waybillApi.fetchWaybills(data);

      if (!res) return null;

      this.setAllWaybill(res);

      return res;
    },

    /** Возвращает полную карточку накладной по идентификатору. */
    async fetchWaybillById(waybill_id: number): Promise<ModelWaybill | null> {
      // Сервер сам возвращает null для отсутствующей записи.
      return await waybillApi.fetchWaybillById(waybill_id);
    },

    /** Обновляет накладную и её уже загруженную строку. */
    async fetchUpdateWaybill(
      dto: UpdateWaybillDto
    ): Promise<ModelWaybill | null> {
      // Передаём прежний DTO обновления напрямую через API.
      const res = await waybillApi.updateWaybill(dto);

      if (!res) return null;

      // Локальную строку обновляем только после ответа сервера.
      this.updateWaybill(res);

      return res;
    },

    /**
     * Получаем последнюю созданную накладную
     * @returns {ModelWaybill | null}
     */
    async fetchGetLastWaybill(): Promise<ModelWaybill | null> {
      // Возвращаем ответ серверного маршрута без обёртки.
      return await waybillApi.fetchLastWaybill();
    },

    /** Добавляет страницу накладных и обновляет счётчик. */
    setAllWaybill(result: IPaginationReturnData<ModelWaybill>): void {
      // Пустая страница сохраняет прежнюю длину списка в счётчике.
      this._waybills = this._waybills.concat(result.rows);
      this._waybillsCount = result.rows.length
        ? result.count
        : this._waybills.length;
    },

    /** Очищает список накладных перед новой загрузкой. */
    clearWaybill(): void {
      // Счётчик остаётся без изменения, как и раньше.
      this._waybills = [];
    },

    /**
     * Заменяет накладную в списке уже загруженный накладных, если она там есть
     * @param {ModelWaybill} waybill
     */
    updateWaybill(waybill: ModelWaybill): void {
      // Находим уже загруженную строку и обновляем её поля на месте.
      const oldWaybill = this._waybills.find(old => old.id === waybill.id);
      if (oldWaybill) {
        Object.assign(oldWaybill, waybill);
      }
    },

    /** Удаляет накладную из основных и промежуточных строк store. */
    removeWaybillById(id: number): void {
      // Оба списка очищаются по тому же идентификатору.
      this._waybills = this._waybills.filter(el => el.id != id);
      this._middlewareDateWaybill = this._middlewareDateWaybill.filter(
        el => el.id != id
      );
    }
  }
});
