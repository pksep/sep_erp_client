import useProductApi from '@/api/product';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { GetIncludeProductDto } from '@/stores/dto/product.dto';

import {
  UpCreateProductDtoZodType,
  ProductRecursiveChildrenDtoZodType,
  ProductPaginationDtoZodType,
  GetOneProductDtoZodType,
  RecursiveGraphParentType,
  ModelProduct
} from '@pksep/zod-shared';

const defaultState = {
  _select_product: null,
  _productsWithOperationCount: 0,
  _tmpAttention: [],
  _tmpOperation: [],
  _tmpResponsible: []
};

export const useProductStore = defineStore('product', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    productsWithOperations: state => state._productsWithOperationCount,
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

    async getAllProductByIdLight(id: number): Promise<ModelProduct | null> {
      return await useProductApi().fetchAllProductByIdLight(id);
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

      return result;
    },

    async fetchDeleteProduct(id: number): Promise<ModelProduct | null> {
      const res = await useProductApi().deleteProduct(id);
      if (!res) return null;

      showMessage('Успешно', 'Изделие успешно перенесено в архив', 's');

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
    setProductWithOperationCount(count: number): void {
      this._productsWithOperationCount = count;
    },
    setOneProduct(product) {
      this._select_product = product;
    }
  }
});
