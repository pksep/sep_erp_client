import useProductApi from '@/api/product';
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
  RecursiveGraphParentType,
  IResponseRowsPagination,
  ModelProduct,
  IPaginationReturnData
} from '@pksep/zod-shared';
import { debounce } from 'lodash';
import type { PaginationApplyGuard } from '@/stores/interfaces/tables';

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
    async checkDesignationUniq(
      designation: string
    ): Promise<number | boolean | null> {
      const res = await useProductApi().checkDesignationUniq(designation);
      if (!res) return null;

      return res;
    },

    async createNewProduct(
      data: UpCreateProductDtoZodType
    ): Promise<ModelProduct | null> {
      const res = await useProductApi().createProduct(data);
      return res;
    },

    async fetchIncludesProduct(
      data: GetIncludeProductDto
    ): Promise<ModelProduct | null> {
      return await useProductApi().fetchIncludes(data);
    },

    async getAllProduct(data?: {
      light?: boolean;
      attributes?: string;
    }): Promise<ModelProduct[] | null> {
      const res = await useProductApi().fetchAllProduct(
        data?.light,
        data?.attributes
      );
      if (res) this.addAllProduct(res);
      return res;
    },

    async getAllProductArchive(
      data: IGetArchiveEntities
    ): Promise<ModelProduct[] | null> {
      const res = await useProductApi().fetchAllProductArchive(data);
      if (res) this.addAllProduct(res);
      return res;
    },

    async getAllProductByIdLight(id: number): Promise<ModelProduct | null> {
      return await useProductApi().fetchAllProductByIdLight(id);
    },

    async getProductRemains(
      data: GetRemainsProductDtoZodType
    ): Promise<IPaginationReturnData<ModelProduct> | null> {
      const res = await useProductApi().fetchProductRemains(data);
      if (!res) return null;

      if (data.page === 0) {
        this.setProductsPagination(res);
      } else {
        this.addProductsPagination(res);
      }

      return res;
    },

    async getAllProductById(
      data: GetOneProductDtoZodType
    ): Promise<ModelProduct | null> {
      return await useProductApi().fetchById(data);
    },

    async fetchGetShipmentsAndOrders(id: number): Promise<ModelProduct | null> {
      const res = await useProductApi().fetchShipmentsAndOrders(id);
      if (!res) return null;

      return res;
    },

    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneProductTechProcess(id: number): Promise<any> {
      return await useProductApi().fetchProductTechProcess(id);
    },

    async updateProduct(
      data: UpCreateProductDtoZodType
    ): Promise<ModelProduct | null> {
      const result = await useProductApi().updateProduct(data);
      if (result) this.updateProductMutation(result);
      return result;
    },

    async fetchDeleteProduct(id: number): Promise<ModelProduct | null> {
      const res = await useProductApi().deleteProduct(id);
      if (!res) return null;

      showMessage('Успешно', 'Изделие успешно перенесено в архив', 's');
      this.deleteProductById(id);
      return res;
    },

    async fetchAllProductOperation(
      dto: Partial<ProductPaginationDtoZodType> = {}
    ): Promise<ModelProduct[]> {
      const fullDto = {
        page: 0,
        ...dto
      } as ProductPaginationDtoZodType;

      try {
        const res = await useProductApi().fetchAllProductOperation(fullDto);
        this.setProductWithOperationCount(res?.length || 0);
        return res;
      } catch (error) {
        this.setProductWithOperationCount(0);
        console.error('Ошибка при получении данных', error);
        throw error;
      }
    },

    async getAllChildrensListProduct(
      data: ProductRecursiveChildrenDtoZodType
    ): Promise<RecursiveGraphParentType | null> {
      return await useProductApi().fetchAllChildrensListProduct(data);
    },

    async _getAllProductPagination(
      data: ProductPaginationDtoZodType,
      deleteOlds = false,
      shouldApply?: PaginationApplyGuard
    ): Promise<IPaginationReturnData<ModelProduct> | null> {
      const res = await useProductApi().fetchAllProductPagination(data);
      if (!res) return null;

      // Устаревший ответ не должен заменять результат более нового поиска.
      if (shouldApply && !shouldApply()) return res;

      if (deleteOlds || data.page === 0) {
        this.setProductsPagination(res);
      } else {
        this.addProductsPagination(res);
      }

      return res;
    },

    /**
     * Загружает страницу изделий без debounce и возвращает результат запроса.
     * @param data Параметры пагинации и фильтрации изделий.
     * @param deleteOlds Флаг очистки старых строк перед записью результата.
     * @param shouldApply Проверка актуальности ответа перед записью в store.
     */
    async fetchAllProductPagination(
      data: ProductPaginationDtoZodType,
      deleteOlds = false,
      shouldApply?: PaginationApplyGuard
    ): Promise<IPaginationReturnData<ModelProduct> | null> {
      // Используем существующую реализацию записи результата в стор без задержки debounce.
      return await this._getAllProductPagination(data, deleteOlds, shouldApply);
    },

    getAllProductPagination(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllProductPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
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
