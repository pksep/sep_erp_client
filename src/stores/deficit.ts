import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { useMaterialStore } from '@/stores/material';
import { ModelDeficit } from '@sep-erp-server/zod-shared';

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
    async fetchDeficit() {
      const res = await Req(`api/deficits/table_deficit`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setDeficit(result);
      return result;
    },
    async fetchUpdateDeficit(data: ModelDeficit): Promise<ModelDeficit | null> {
      const res = await Req(`api/deficits/table_deficit`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return null;
      const result = await res.json();

      return result;
    },

    /**
     * @fix не работает эндпоинт. нужно исправить
     * @date 06.05.2024
     */
    /**
     * Получаем все дефицитные материалы с учетом фильтров
     * working = all (Все дефициты) | metall (Дефициты для материалов в МО) | ass (Дефициты для материалов в Сборке)
     * @returns
     */
    async fetchGetAllDeficitPPM() {
      // ctx,
      // data = {
      //   working: 'all'
      // }
      // const res = await Req(`api/deficits/materialdeficit`, {
      //   method: 'POST',
      //   headers: {
      //     Accept: 'application/json',
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify({
      //     ...data
      //   })
      // });
      // if (!res.ok) return false;
      // const result = await res.json();
      // ctx.commit('sortAllForeficitMaterial', result);
      // console.log(data);
      return [];
    },
    /**
     * @param {*} data { id: shipments.id, type: 'cbed' | 'detal' }
     * @returns
     */
    async fetchMaterialToShipments(data) {
      const res = await Req(
        `api/deficits/materials/shipments/${data.id}/${data.type}`
      );
      if (!res.ok) return false;
      const materialStore = useMaterialStore();

      const result = await res.json();
      materialStore.unsetSortMaterial();
      materialStore.setDeficitToPlan(result);
      return result;
    },
    async getShipmentsForOneMaterial(id) {
      const res = await Req(`api/deficits/materialonecshipments/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchMatRemParent(id) {
      const res = await Req(`api/deficits/materialparents/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    setDeficit(result) {
      this._deficit = result;
    }
  }
});
