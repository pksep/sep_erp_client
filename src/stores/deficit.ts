import Req, { Reqi } from '@/js/req';
import { moreMinusNum, sortDateShipments } from '@/js/methods';
import { defineStore, createPinia, setActivePinia } from 'pinia';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from './detal';
import { useProductStore } from './product';

const pinia = createPinia();
setActivePinia(pinia);
const materialStore = useMaterialStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const productStore = useProductStore();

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
    async fetchDeficitProducts() {
      const result = await Reqi(`api/deficits/products`);
      if (!result) return false;

      this.sortDeficit({ result, type: 'product' });
      return true;
    },
    async fetchDeficitCbed() {
      const result = await Reqi(`api/deficits/cbeds`);
      if (!result) return false;

      this.sortDeficit({ result, type: 'cbed' });
      return true;
    },
    async fetchDeficitDetal() {
      const result = await Reqi(`api/deficits/detals`);
      if (!result) return false;

      this.sortDeficit({ result, type: 'detal' });
      return true;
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
    },
    sortDeficit({ result, type }) {
      let prefix_kolvo = '';
      let prefix_working = 'assemble_kolvo';

      if (type == 'detal') {
        prefix_kolvo = 'detal_kolvo';
        prefix_working = 'metalloworking_kolvo';
      } else if (type === 'cbed') {
        prefix_kolvo = 'cbed_kolvo';
      } else prefix_kolvo = 'product_kolvo';

      for (const item of result) {
        const shipments_kolvo =
          type == 'product' ? Number(item.shipments_kolvo) : 0;
        const deficit_by_sclad =
          type == 'product' ? 0 : Number(item.deficit_by_sclad);

        item.my_kolvo = moreMinusNum(
          item.min_remaining * 3 +
            shipments_kolvo +
            deficit_by_sclad -
            (item[prefix_kolvo] + item[prefix_working])
        );
      }

      const sort = sortDateShipments(result);

      if (type == 'detal') detalStore.setDetalMutation(sort);
      else if (type === 'cbed') cbedStore.addAllCbed(sort);
      else productStore.addAllProduct(sort);
    }
  }
});
