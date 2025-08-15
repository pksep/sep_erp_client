import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { GetIncludeProductDto } from '@/stores/dto/product.dto';
import { myQuantityForDeficit } from '@/utils/deficits';
import {
  IzdType,
  IGetArchiveEntities,
  UpCreateProductDtoZodType,
  ProductRecursiveChildrenDtoZodType,
  ProductPaginationDtoZodType,
  GetOneProductDtoZodType,
  GetRemainsProductDtoZodType,
  GetDeficitDtoZodType,
  RecursiveGraphParentType,
  IResponseRowsPagination,
  ModelProductDeficit,
  ModelProduct,
  IPaginationReturnData,
  ModelDocuments,
  sortProductionItems
} from '@sep-erp-server/zod-shared';
import { debounce } from 'lodash';

const defaultState = {
  _product: [],
  _productCount: 0,
  _filterProduct: [],
  _select_product: null,
  _middleware_state: [],
  _productsWithOperationCount: 0,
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
    productsWithOperations: state => state._productsWithOperationCount,
    allProduct: state => state._product,
    allProductsCount: state => state._productCount,
    getOneSelectProduct: state => state._select_product
  },
  actions: {
    async checkDesignationUniq(designation: string): Promise<number | boolean> {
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
    async createNewProduct(
      data: UpCreateProductDtoZodType
    ): Promise<ModelProduct> {
      const res = await Req(`api/product`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return null;
      }

      return result;
    },
    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns {documents: [], id}
     */
    async fetchIncludesProduct(
      data: GetIncludeProductDto
    ): Promise<ModelProduct> {
      const res = await Req(`api/product/getinclude/${data.id} `, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = res.json();
      return result;
    },
    async getAllProduct(data?): Promise<ModelProduct[]> {
      const light = data?.light || false;
      const attributes = data?.attributes || '[]';

      const res = await Req(`api/product/all/${light}/${attributes}`);
      if (!res.ok) return null;

      const result = await res.json();
      this.addAllProduct(result);
      return result;
    },

    async getAllProductArchive(
      data: IGetArchiveEntities
    ): Promise<ModelProduct[]> {
      const res = await Req(`api/product/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.addAllProduct(result);
      return result;
    },

    async getAllProductByIdLight(id: number): Promise<ModelProduct> {
      const res = await Req(`api/product/light/${id}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async getProductRemains(
      data: GetRemainsProductDtoZodType
    ): Promise<IPaginationReturnData<ModelProduct>> {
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
      if (!res.ok) return null;
      const result = await res.json();
      if (data.page === 0) {
        this.setProductsPagination(result);
      } else {
        this.addProductsPagination(result);
      }

      return result;
    },
    async getAllProductById(
      data: GetOneProductDtoZodType
    ): Promise<ModelProduct> {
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
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneProductTechProcess(id: number) {
      const res = await Req(`api/product/tech_by_id_product/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async updateProduct(
      data: UpCreateProductDtoZodType
    ): Promise<ModelProduct> {
      const res = await Req(`api/product/update`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return null;
      }
      this.updateProductMutation(result);

      return result;
    },
    async fetchDeleteProduct(id: number): Promise<ModelProduct> {
      const res = await Req(`api/product/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер изделие не дошло, мы работаем над исправлением',
          'e'
        );
        return null;
      }
      showMessage('Успешно', 'Изделие успешно перенесено в архив', 's');
      const result = await res.json();
      this.deleteProductById(id);
      return result;
    },

    async attachFileToProduct(data: {
      productId: number;
      fileId: number;
    }): Promise<ModelDocuments | null> {
      const res = await Req(`api/documents/attach-to-entity`, {
        method: 'post',
        body: JSON.stringify({
          idEntity: data.productId,
          idDocument: data.fileId,
          typeEntity: 'product'
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    async fetchAllProductOperation(): Promise<ModelProduct[]> {
      const res = await Req(`api/product/operation`);
      if (!res.ok) {
        this.setProductWithOperationCount(0);
        return [];
      }
      const result = await res.json();

      this.setProductWithOperationCount(result?.length || 0);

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
    async getAllChildrensListProduct(
      data: ProductRecursiveChildrenDtoZodType
    ): Promise<RecursiveGraphParentType> {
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

    async _getAllProductPagination(
      data: ProductPaginationDtoZodType,
      deleteOlds = false
    ): Promise<IPaginationReturnData<ModelProduct>> {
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
      data: GetDeficitDtoZodType
    ): Promise<IPaginationReturnData<ModelProduct>> {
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

        this._product = sortProductionItems<ModelProduct>({
          itemToSort: this._product,
          shipmentPath: [['actual_shipment']],
          entityPath: []
        });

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
    setProductWithOperationCount(count: number): void {
      this._productsWithOperationCount = count;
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

      if (this._productCount) this._productCount--;
    },
    setProductById(id: number, product): void {
      const item = this._product.find(item => item.id === id);

      if (item) {
        Object.assign(item, product);
      }
    },

    reverseMidlevareProduct() {
      if (!this._middleware_state.length) return false;
      this._product = this._middleware_state;
      this._middleware_state = [];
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
    }
  }
});
