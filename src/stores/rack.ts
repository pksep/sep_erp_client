import useRackApi from '@/api/rack';
import { showMessage } from '@/utils';
import {
  CreateRackDto,
  GetAllRacksDto,
  IPaginationReturnData,
  ModelRack,
  UpdateCellDto,
  UpdateRackDto
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const rackApi = useRackApi();

export const useRackStore = defineStore('rack', {
  state: () => ({
    _allRacks: [],
    _allRacksCount: 0,
    _oneSelectedRack: null
  }),
  getters: {
    allRacks: state => state._allRacks,
    oneRack: state => state._oneSelectedRack,
    allRacksCount: state => state._allRacksCount
  },
  actions: {
    /** Создаёт стеллаж через существующий серверный сценарий. */
    async createRack(data: CreateRackDto): Promise<ModelRack> {
      // Возвращаем карточку вызывающей форме для перехода к редактированию.
      const res = await rackApi.createRack(data);

      return res;
    },

    /** Сохраняет изменения стеллажа на сервере. */
    async updateRack(data: UpdateRackDto): Promise<ModelRack> {
      // Возвращаем ответ форме без локальных мутаций.
      const res = await rackApi.updateRack(data);

      return res;
    },

    /**
     * Удаляет выбранные идентификаторы из ячейки.
     */
    async deleteDataByIds(data: UpdateCellDto): Promise<ModelRack> {
      // Сервер получает тот же DTO в теле DELETE-запроса.
      const res = await rackApi.deleteDataByIds(data);

      return res;
    },

    /**
     * Добавляет данные к содержимому ячейки.
     */
    async addDataToCell(data: UpdateCellDto): Promise<ModelRack> {
      // Сервер объединяет данные с прежним содержимым.
      const res = await rackApi.addDataToCell(data);

      return res;
    },

    /**
     * Заменяет содержимое выбранной ячейки.
     */
    async updateCell(data: UpdateRackDto): Promise<ModelRack> {
      // Сохраняем прежний публичный тип параметра действия.
      const res = await rackApi.updateCell(data);

      return res;
    },

    /** Загружает страницу стеллажей и добавляет её в локальный список. */
    async getAllRacks(
      data: GetAllRacksDto
    ): Promise<IPaginationReturnData<ModelRack>> {
      // Мутация списка по-прежнему выполняется только после ответа сервера.
      const res = await rackApi.getAllRacks(data);

      if (!res) return null;

      this.setAllRack(res);

      return res;
    },

    /** Загружает выбранный стеллаж и сохраняет его в store. */
    async getOneRack(id: number): Promise<ModelRack | null> {
      // Отсутствующая карточка не меняет локальный выбор.
      const res = await rackApi.getOneRack(id);

      if (!res) return null;

      this.setOneRack(res);

      return res;
    },

    /** Архивирует стеллаж и убирает его из открытого списка. */
    async banRack(rackId: number): Promise<ModelRack> {
      // Сначала дожидаемся серверного архивирования.
      const res = await rackApi.banRack(rackId);

      if (!res) return null;

      // Уведомление и локальное удаление сохраняют прежний порядок.
      showMessage('Успешно', 'Стеллаж успешно перенесён в архив', 's');

      this.deleteOneRack(rackId);

      return res;
    },

    /** Добавляет загруженную страницу и обновляет её общее количество. */
    setAllRack(result: IPaginationReturnData<ModelRack>): void {
      // Сохраняем прежнюю логику накопления страниц.
      this._allRacks = this._allRacks.concat(result.rows);
      this._allRacksCount = result.rows.length ? result.count : 0;
    },

    /** Запоминает выбранный стеллаж. */
    setOneRack(result: ModelRack): void {
      // Карточка становится доступна форме редактирования.
      this._oneSelectedRack = result;
    },

    /** Удаляет архивированный стеллаж из локального списка. */
    deleteOneRack(rackIdToDelete: number): void {
      // Фильтруем только карточку с указанным идентификатором.
      this._allRacks = this._allRacks.filter(
        currentRack => currentRack.id !== rackIdToDelete
      );
    },

    /** Сбрасывает список и счётчик перед новой загрузкой. */
    clearRacks(): void {
      // Начинаем новую пагинацию с пустого списка.
      this._allRacks = [];
      this._allRacksCount = 0;
    }
  }
});
