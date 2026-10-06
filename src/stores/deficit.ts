import useDeficitApi from '@/api/deficit';
import type {
  IDeficitMaterialShipment,
  IDeficitShipmentMaterial,
  IDeficitShipmentMaterialsRequest,
  TDeficitMaterialParent,
  TDeficitUpdateResult
} from '@/api/interface/deficit.interface';
import { defineStore } from 'pinia';
import { useMaterialStore } from '@/stores/material';
import type { ModelDeficit } from '@pksep/zod-shared';

const deficitApi = useDeficitApi();

export const useDeficitStore = defineStore('deficit', {
  state: () => ({
    _deficit: [] as ModelDeficit[]
  }),
  getters: {
    /**
     * В БД хранится только единственная запись
     * @param {*} state
     * @returns
     */
    getDeficit: state => state._deficit[0]
  },
  actions: {
    /** Загружает настройки дефицита и сохраняет серверные записи. */
    async fetchDeficit(): Promise<ModelDeficit[] | false> {
      // Store по-прежнему хранит весь массив, а getter выбирает первую запись.
      const res = await deficitApi.fetchDeficit();

      if (!res) return false;

      this.setDeficit(res);

      return res;
    },

    /** Сохраняет настройку и возвращает число изменённых строк сервера. */
    async fetchUpdateDeficit(
      data: ModelDeficit
    ): Promise<TDeficitUpdateResult | null> {
      // Ответ проверяет вызывающий экран, как и до замены клиента.
      const res = await deficitApi.updateDeficit(data);

      if (!res) return null;

      return res;
    },

    /**
     * Сохраняет прежнюю заглушку отключённого запроса дефицита материалов.
     */
    async fetchGetAllDeficitPPM(): Promise<[]> {
      // Запрос не выполнялся и раньше: возвращаем пустой массив.
      return [];
    },

    /**
     * Загружает материалы заказа и обновляет состояние материалов.
     */
    async fetchMaterialToShipments(
      data: IDeficitShipmentMaterialsRequest
    ): Promise<IDeficitShipmentMaterial[] | false> {
      // Сохраняем прежний маршрут и тип заказа.
      const res = await deficitApi.fetchMaterialToShipments(data);

      if (!res) return false;

      // Порядок локальных действий остаётся прежним.
      const materialStore = useMaterialStore();

      materialStore.unsetSortMaterial();
      materialStore.setDeficitToPlan(res);

      return res;
    },

    /** Возвращает связанные с материалом заказы. */
    async getShipmentsForOneMaterial(
      id: number
    ): Promise<IDeficitMaterialShipment[] | null> {
      // Сервер собирает записи заказов по идентификатору материала.
      const res = await deficitApi.getShipmentsForOneMaterial(id);

      if (!res) return null;

      return res;
    },

    /** Возвращает родителей материала и число поставщиков. */
    async fetchMatRemParent(
      id: number
    ): Promise<TDeficitMaterialParent[] | null> {
      // Сохраняем порядок строк, который использует модальное окно.
      const res = await deficitApi.fetchMaterialParents(id);

      if (!res) return null;

      return res;
    },

    /** Сохраняет загруженную таблицу настроек дефицита. */
    setDeficit(result: ModelDeficit[]): void {
      // Getter по-прежнему читает первую запись массива.
      this._deficit = result;
    }
  }
});
