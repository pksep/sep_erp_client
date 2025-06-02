import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import {
  GetIncludeProductDto,
  GetOneProductDto,
  GetRemainsProductDto
} from '@/stores/dto/product.dto';
import { myQuantityForDeficit } from '@/utils/deficits';
import {
  IzdType,
  IGetArchiveEntities,
  GetDeficitDto,
  IResponseRowsPagination,
  ModelProductDeficit
} from '@sep-erp-server/zod-shared';
import { debounce } from 'lodash';

const defaultState = {
  _product: [],
  _productCount: 0,
  _filterProduct: [],
  _select_product: null,
  _middleware_state: [],

  _tmpAttention: [],
  _tmpOperation: [],
  _tmpResponsible: []
};
let debouncedFetch = null;

export const useProductStore = defineStore('product', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    allProduct: state => state._product,
    allProductsCount: state => state._productCount,
    getOneSelectProduct: state => state._select_product
  },
  actions: {
    async checkDesignationUniq(designation: string) {
      const res = await Req(`api/product/designation/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ designation: designation.trim() })
      });
      if (!res.ok) return true;

      const result = await res.json();
      return result;
    },
    async createNewProduct(data) {
      const res = await Req(`api/product`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      return result;
    },
    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns {documents: [], id}
     */
    async fetchIncludesProduct(data: GetIncludeProductDto) {
      const res = await Req(`api/product/getinclude/${data.id} `, {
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
    async getAllProduct(data?) {
      const light = data?.light || false;
      const attributes = data?.attributes || '[]';

      const res = await Req(`api/product/all/${light}/${attributes}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllProduct(result);
      return result;
    },
    async fetchProductAva(id) {
      const res = await Req(`api/product/ava/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async getAllProductArchive(data: IGetArchiveEntities) {
      const res = await Req(`api/product/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllProduct(result);
      return result;
    },
    /**
     * @todo нигде не используется
     * @date 17.05.2024
     */
    async fetchProductRemains() {
      const res = await Req(`api/product/remains`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllProduct(result);
      return result;
    },

    async getAllProductByIdLight(id) {
      const res = await Req(`api/product/light/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async getProductRemains(data: GetRemainsProductDto) {
      const res = await Req(`api/product/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          page: data.page,
          searchString: data.searchString
        })
      });
      if (!res.ok) return false;
      const result = await res.json();
      if (data.page === 0) {
        this.setProductsPagination(result);
      } else {
        this.addProductsPagination(result);
      }

      return result;
    },
    async getAllProductById(data: GetOneProductDto) {
      const res = await Req(`api/product/one`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: data.id,
          modelsInclude: JSON.stringify(data?.modelsInclude || [])
        })
      });
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneProductTechProcess(id) {
      const res = await Req(`api/product/tech_by_id_product/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    /**
     *
     * @todo удалить. функция нигде не используется
     * @date 17.05.2024
     */
    async getAllProductShipmentsById(id) {
      const res = await Req(`api/product/shipments/${id}`);
      if (!res.ok) return false;
      return await res.json();
    },

    async updateProduct(data) {
      const res = await Req(`api/product/update`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');
      showMessage('', 'Изделие успешно обновлено!', 's');
      this.updateProductMutation(result);

      return result;
    },
    async fetchDeleteProduct(id) {
      const res = await Req(`api/product/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер файл не дошел, мы работаем над исправлением',
          'e'
        );
        return false;
      }
      showMessage('Успешно', 'Файл успешно перенесён в архив', 's');
      const result = await res.json();
      this.deleteProductById(id);
      return result;
    },

    async attachFileToProduct(data) {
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
    async getAllChildrensListProduct(data) {
      const res = await Reqi(`api/product/graph-childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    /**
     *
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
     */
    async getAllChildrensListProductGraph(data) {
      const res = await Reqi(`api/product/graph-childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },

    async _getAllProductPagination(data, deleteOlds = false) {
      const res = await Reqi(`api/product/pagination`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (deleteOlds || data.page === 0) {
        this.setProductsPagination(res);
      } else {
        this.addProductsPagination(res);
      }

      return res;
    },

    getAllProductPagination(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllProductPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
    },
    /**
     * Получаем все дефицитные позиции для Изделия
     * @returns
     */
    async fetchDeficit(
      data: GetDeficitDto
    ): Promise<IResponseRowsPagination<ModelProductDeficit> | null> {
      try {
        const result = await Req(`api/product/deficits`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });

        if (!result.ok) return null;
        const res =
          (await result.json()) as IResponseRowsPagination<ModelProductDeficit>;
        this.addDeficit(res);
        return res;
      } catch (error) {
        console.error(error);
      }
    },
    clearProduct() {
      this._productCount = 0;
      this._product = [];
    },
    addProductsPagination(res) {
      this._product = this._product.concat(res.rows);
      this._productCount = res.count;
    },
    setProductsPagination(res) {
      this._product = res.rows;
      this._productCount = res.count;
    },
    addAllProduct(products) {
      this._product = products;
    },
    addNewProducts(products): void {
      if (this._product && this._product.length) {
        this._product.push(...products);
      } else {
        this._product = products;
      }
    },
    updateProductMutation(result) {
      for (const inx in this._product) {
        if (this._product[inx].id == result.id) this._product[inx] = result;
      }
    },
    setOneProduct(product) {
      this._select_product = product;
    },
    deleteProductById(id) {
      this._product = this._product.filter(product => product.id != id);
    },
    setProductById(id: number, product): void {
      const item = this._product.find(item => item.id === id);

      if (item) {
        Object.assign(item, product);
      }
    },
    searchProduct(str) {
      if (!this._filterProduct.length) this._filterProduct = this._product;
      this._product = this._filterProduct;
      return (this._product = this._product.filter(
        product =>
          product.articl?.slice(0, str.length).toLowerCase() ==
            str.toLowerCase() ||
          product.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1 ||
          product.designation?.slice(0, str.length).toLowerCase() ==
            str.toLowerCase()
      ));
    },
    reverseMidlevareProduct() {
      if (!this._middleware_state.length) return false;
      this._product = this._middleware_state;
      this._middleware_state = [];
    },
    productToShipmentsSort(product) {
      if (this._middleware_state.length == 0)
        this._middleware_state = this._product;
      this._product = [];

      for (const id of product) {
        if (!id) continue;
        for (const prod_two of this._middleware_state) {
          if (prod_two.id == id) this._product.push(prod_two);
        }
      }
    },
    changeStatusDeficitProduct(status) {
      if (this._middleware_state.length < 1)
        this._middleware_state = this._product;

      this._product = this._middleware_state;
      if (status === 'Все') return false;
      this._product = this._product.filter(el => {
        if (status === 'Заказано' && isShipments(el)) return el;
        else if (status === 'Не заказано' && !isShipments(el)) return el;
      });

      function isShipments(izd) {
        return (
          izd.quantity + izd.production_ordered - izd.shipments_kolvo >=
          izd.min_remaining
        );
      }
    },
    changeKolDeficitProduct(props) {
      if (this._middleware_state.length < 1)
        this._middleware_state = this._product;

      this._product = this._middleware_state;
      if (props.status === 'Все') return false;

      this._product = this._product.filter(el => {
        if (props.status === 'Общий' && el.deficit < 0) return el;
        if (props.status === 'По заказам покупателя' && el.shipments_kolvo > 0)
          return el;
      });

      this._product = this._product.sort((a, b) => a - b);
    },
    resetInKitsProduct() {
      this._product = this._product.map(el => {
        el.in_kit = 0;
        return el;
      });
    },
    addDeficit(result: IResponseRowsPagination<any>) {
      const updatedRows = result.rows.map(product => {
        return {
          ...product,
          my_kolvo: myQuantityForDeficit(product, IzdType.product)
        };
      });
      this._productCount = result.count;

      this.addNewProducts(updatedRows);
    },
    /**
     * Очищаем польностью стор
     */
    resetState() {
      Object.assign(this, defaultState);
    }
  }
});
