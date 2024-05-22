import Req, { Reqi } from '@/js/req';
import { sortState } from '@/js/index';

export default {
  state: {
    product: [],
    productCount: 0,
    filterProduct: [],
    select_product: {},
    middleware_state: [],

    tmp_attention: [],
    tmp_operation: [],
    tmp_responsible: [],

    date_is: '<'
  },
  getters: {
    allProduct(state) {
      return state.product;
    },
    allProductsCount(state) {
      return state.productCount;
    },
    getOneSelectProduct(state) {
      return state.select_product;
    }
  },
  actions: {
    async createNewProduct(ctx, data) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/product`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },

    /**
     *
     * @param {*} ctx
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns {documents: [], id}
     */
    async fetchIncludesProduct(ctx, data) {
      const res = await Req(`api/product/getinclude/${data.id}/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = res.json();
      return result;
    },

    async getAllProduct(ctx, data) {
      const light = data.light || false;
      const attributes = data.attributes || '[]';

      const res = await Req(`api/product/all/${light}/${attributes}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllProduct', result);
      return result;
    },

    async fetchProductAva(ctx, id) {
      const res = await Req(`api/product/ava/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async getAllProductArchive(ctx) {
      const res = await Req(`api/product/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllProduct', result);
      return result;
    },

    async fetchProductRemains(ctx) {
      const res = await Req(`api/product/remains`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllProduct', result);
      return result;
    },

    async getAllArticlProduct() {
      const res = await Req(`api/product/articl`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async getAllProductByIdLight(ctx, id) {
      const res = await Req(`api/product/light/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async getAllProductById(ctx, id) {
      const res = await Req(`api/product/one/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} ctx
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneProductTechProcess(ctx, id) {
      const res = await Req(`api/product/tech_by_id_product/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async getAllProductShipmentsById(ctx, id) {
      const res = await Req(`api/product/shipments/${id}`);
      if (!res.ok) return false;
      return await res.json();
    },

    async updateProduct(ctx, data) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/product/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('updateProductMutation', result);
      return result;
    },

    async fetchDeleteProduct(ctx, id) {
      const res = await Req(`api/product/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('deleteProductById', id);
      return result;
    },

    async attachFileToProduct(ctx, data) {
      const res = await Req(
        `api/product/files/${data.product_id}/${data.file_id}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchAllProductOperation() {
      const res = await Req(`api/product/operation`);
      if (!res.ok) return [];
      const result = await res.json();
      return result;
    },
    /**
     * 
     * @param {*} ctx 
     * @param {*} data = {
     * 	product_id: number;
        is_appended_materials?: boolean;

        attributes?: string[];
        attributes_cbeds?: string[];
        attributes_detals?: string[];
        attributes_materials?: string[];

        includes?: any[];
        includes_cbeds?: any[];
        includes_detals?: any[];
        includes_materials?: any[];}
     * @returns 
     */
    async getAllChildrensListProduct(ctx, data) {
      const res = await Reqi(`api/product/recursive_childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    async getAllProductPagination(ctx, data) {
      const res = await Reqi(`api/product/pagination`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      ctx.commit('addProductsPagination', res);
      return res;
    }
  },
  mutations: {
    clearProduct(state) {
      state.product = [];
    },
    addProductsPagination(state, res) {
      state.product = state.product.concat(res.rows);
      state.productCount = res.rows.length ? res.count : 0;
    },
    addAllProduct(state, products) {
      state.product = products;
    },
    updateProductMutation(state, result) {
      for (const inx in state.product) {
        if (state.product[inx].id == result.id) state.product[inx] = result;
      }
    },
    setOneProduct(state, product) {
      state.select_product = product;
    },
    deleteProductById(state, id) {
      state.product = state.product.filter(prod => prod.id != id);
    },
    searchProduct(state, str) {
      if (!state.filterProduct.length) state.filterProduct = state.product;

      state.product = state.filterProduct;
      return (state.product = state.product.filter(
        prod =>
          prod.articl?.slice(0, str.length).toLowerCase() ==
            str.toLowerCase() ||
          prod.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1 ||
          prod.fabricNumber?.slice(0, str.length).toLowerCase() ==
            str.toLowerCase()
      ));
    },
    filterToAttentionProduct(state) {
      if (state.tmp_attention.length == 0) state.tmp_attention = state.product;
      else {
        state.product = state.tmp_attention;
        return (state.tmp_attention = []);
      }
      state.product = state.product.filter(product => product.attention);
    },
    filterProductToDate(state) {
      state.dete_id = sortState(state.product, state.dete_id);
    },
    filterProductToMyObject(state, user_id) {
      if (state.tmp_responsible.length == 0)
        state.tmp_responsible = state.product;
      else {
        state.product = state.tmp_responsible;
        return (state.tmp_responsible = []);
      }
      state.product = state.product.filter(
        product => product.responsibleId == user_id
      );
    },
    sortByNonOperationProduct(state, arr_operation) {
      if (state.tmp_operation.length == 0) state.tmp_operation = state.product;

      if (arr_operation.length == state.product.length)
        return (state.product = state.tmp_operation);

      state.product = [];
      for (const id of arr_operation) {
        for (const item of state.tmp_operation) {
          if (item.id == id) state.product.push(item);
        }
      }
    },
    reverseMidlevareProduct(state) {
      if (!state.middleware_state.length) return false;
      state.product = state.middleware_state;
      state.middleware_state = [];
    },
    productToShipmentsSort(state, product) {
      if (state.middleware_state.length == 0)
        state.middleware_state = state.product;
      state.product = [];

      for (const id of product) {
        if (!id) continue;
        for (const prod_two of state.middleware_state) {
          if (prod_two.id == id) state.product.push(prod_two);
        }
      }
    },
    changeStatusDeficitProduct(state, status) {
      if (state.middleware_state.length < 1)
        state.middleware_state = state.product;

      state.product = state.middleware_state;
      if (status == 'Все') return false;
      state.product = state.product.filter(el => {
        if (status == 'Заказано' && isShipments(el)) return el;
        else if (status == 'Не заказано' && !isShipments(el)) return el;
      });

      function isShipments(izd) {
        return (
          izd.product_quantity + izd.assemble_kolvo - izd.shipments_kolvo >=
          izd.min_remaining
        );
      }
    },
    changeKolDeficitProduct(state, props) {
      if (state.middleware_state.length < 1)
        state.middleware_state = state.product;

      state.product = state.middleware_state;
      if (props.status == 'Все') return false;

      state.product = state.product.filter(el => {
        if (props.status == 'Общий' && el.deficit < 0) return el;
        if (props.status == 'По заказам покупателя' && el.shipments_kolvo > 0)
          return el;
      });

      state.product = state.product.sort((a, b) => a - b);
    },
    resetInKitsProduct(state) {
      state.product = state.product.map(el => {
        el.in_kit = 0;
        return el;
      });
    }
  }
};
