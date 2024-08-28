import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { useMaterialStore } from '@/stores/material';

export const useDeficitStore = defineStore('deficit', {
  state: () => ({
    _deficit: []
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
    async fetchUpdateDeficit(data) {
      return await Req(`api/sclad/deficits/table_deficit`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });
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
    async fetchUpdateAllDeficit() {
      return await Reqi(`api/deficits/update_all_deficit`);
    },
    setDeficit(result) {
      this._deficit = result;
    }
  }
});
