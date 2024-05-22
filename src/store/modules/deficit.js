import Req, { Reqi } from '@/js/req';
import { moreMinusNum, sortDateShipments } from '@/js/methods';

export default {
  state: {
    deficit: []
  },
  getters: {
    /**
     * В БД хранится только единственная запись
     * @param {*} state
     * @returns
     */
    getDeficit(state) {
      return state.deficit[0];
    }
  },
  actions: {
    async fetchDeficit(ctx) {
      const res = await Req(`api/deficits/table_deficit`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('setDeficit', result);
      return result;
    },
    async fetchUpdateDeficit(ctx, data) {
      return await Req(`api/sclad/deficits/table_deficit`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });
    },
    async fetchDeficitProducts(ctx) {
      const result = await Reqi(`api/deficits/products`);
      if (!result) return false;

      ctx.commit('sortDeficit', { result, type: 'product', ctx });
      return true;
    },
    async fetchDeficitCbed(ctx) {
      const result = await Reqi(`api/deficits/cbeds`);
      if (!result) return false;

      ctx.commit('sortDeficit', { result, type: 'cbed', ctx });
      return true;
    },
    async fetchDeficitDetal(ctx) {
      const result = await Reqi(`api/deficits/detals`);
      if (!result) return false;

      ctx.commit('sortDeficit', { result, type: 'detal', ctx });
      return true;
    },

    /**
     * @fix не работает эндпоинт. нужно исправить
     * @date 06.05.2024
     */
    /**
     * Получаем все дефицитные материалы с учетом фильтров
     * working = all (Все дефициты) | metall (Дефициты для материалов в МО) | ass (Дефициты для материалов в Сборке)
     * @param {*} ctx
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
     *
     * @param {*} ctx
     * @param {*} data { id: shipments.id, type: 'cbed' | 'detal' }
     * @returns
     */
    async fetchMaterialToShipments(ctx, data) {
      const res = await Req(
        `api/deficits/materials/shipments/${data.id}/${data.type}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('unsetSortMaterial');
      ctx.commit('setDeficitToPlan', result);
      return result;
    },
    async getShipmentsForOneMaterial(ctx, id) {
      const res = await Req(`api/deficits/materialonecshipments/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchMatRemParent(ctx, id) {
      const res = await Req(`api/deficits/materialparents/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchUpdateAllDeficit() {
      return await Reqi(`api/deficits/update_all_deficit`);
    }
  },
  mutations: {
    setDeficit(state, result) {
      state.deficit = result;
    },
    sortDeficit(state, { result, type, ctx }) {
      let prefix_kolvo = '';
      let prefix_working = 'assemble_kolvo';

      if (type == 'detal') {
        prefix_kolvo = 'detal_quantity';
        prefix_working = 'metalloworking_kolvo';
      } else if (type === 'cbed') {
        prefix_kolvo = 'cbed_quantity';
      } else prefix_kolvo = 'product_quantity';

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

      if (type == 'detal') ctx.commit('setDetalMutation', sort);
      else if (type === 'cbed') ctx.commit('addAllCbed', sort);
      else ctx.commit('addAllProduct', sort);
    }
  }
};
