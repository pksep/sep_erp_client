import serverApi from '@/utils/api/server-api';
import {
  GetDeficitProductDtoType,
  GetIncludeDtoZodType,
  GetOneProductDtoZodType,
  IResponseRowsPagination,
  ModelProduct,
  ModelProductDeficit,
  UpCreateProductDtoZodType,
  IGetArchiveEntities,
  GetRemainsProductDtoZodType,
  IPaginationReturnData,
  ProductPaginationDtoZodType,
  ProductRecursiveChildrenDtoZodType,
  RecursiveGraphParentType
} from '@pksep/zod-shared';
import { GetIncludeProductDto } from '@/stores/dto/product.dto';

const useProduct = () => {
  const checkDesignationUniq = async (
    designation: string
  ): Promise<number | boolean> => {
    const res = await serverApi.post(
      `/product/designation/check`,
      { designation: designation.trim() },
      {
        parsed: true
      }
    );
    return res;
  };

  const createProduct = async (
    data: UpCreateProductDtoZodType
  ): Promise<ModelProduct> => {
    const res = await serverApi.post(`/product`, data, {
      parsed: true
    });
    return res?.data;
  };

  const fetchIncludes = async (
    data: GetIncludeProductDto
  ): Promise<ModelProduct> => {
    const res = await serverApi.post(`/product/getinclude/${data.id}`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAllProduct = async (
    light = false,
    attributes = '[]'
  ): Promise<ModelProduct[]> => {
    const res = await serverApi.get(`/product/all/${light}/${attributes}`, {
      parsed: true
    });
    return res;
  };

  const fetchAllProductArchive = async (
    data: IGetArchiveEntities
  ): Promise<ModelProduct[]> => {
    const res = await serverApi.post(`/product/archive/`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAllProductByIdLight = async (
    id: number
  ): Promise<ModelProduct> => {
    const res = await serverApi.get(`/product/light/${id}`, {
      parsed: true
    });
    return res;
  };

  const fetchProductRemains = async (
    data: GetRemainsProductDtoZodType
  ): Promise<IPaginationReturnData<ModelProduct>> => {
    const res = await serverApi.post(`/product/sclad/remains`, data, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает один продукт с включенными сущностями
   * @param data
   * @returns
   */
  const fetchById = async (
    data: GetOneProductDtoZodType
  ): Promise<ModelProduct> => {
    const result = await serverApi.post(
      `/product/one/`,
      {
        id: data.id,
        modelsInclude: JSON.stringify(data?.modelsInclude || [])
      },
      {
        parsed: true
      }
    );

    return result;
  };

  const fetchProductTechProcess = async (id: number): Promise<any> => {
    const res = await serverApi.get(`/product/tech_by_id_product/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает список отгрузок и заказов изделия для модалки "Список заказов"
   */
  const fetchShipmentsAndOrders = async (id: number): Promise<ModelProduct> => {
    const res = await serverApi.get(`/product/shipments/${id}`, {
      parsed: true
    });
    return res;
  };

  const updateProduct = async (
    data: UpCreateProductDtoZodType
  ): Promise<ModelProduct> => {
    const res = await serverApi.post(`/product/update`, data, {
      parsed: true
    });
    return res?.data;
  };

  const deleteProduct = async (id: number): Promise<ModelProduct> => {
    const res = await serverApi.delete(`/product/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Восстанавливает изделие из архива.
   * @param id идентификатор изделия
   */
  const fetchUnarchiveProduct = async (id: number): Promise<ModelProduct> => {
    // Сервер снимает архивный признак у выбранного изделия.
    const res = await serverApi.put(
      `/product/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленное изделие вызывающему слою.
    return res;
  };

  const fetchAllProductOperation = async (
    dto: ProductPaginationDtoZodType
  ): Promise<ModelProduct[]> => {
    const res = await serverApi.post('/product/operation/include', dto, {
      parsed: true
    });
    return res;
  };

  const fetchAllChildrensListProduct = async (
    data: ProductRecursiveChildrenDtoZodType
  ): Promise<RecursiveGraphParentType> => {
    const res = await serverApi.post(`/product/graph-childrens`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAllProductPagination = async (
    data: ProductPaginationDtoZodType
  ): Promise<IPaginationReturnData<ModelProduct>> => {
    const res = await serverApi.post(`/product/pagination`, data, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает все дефицитные позиции для Изделия
   * @returns
   */
  const fetchDeficit = async (
    data: GetDeficitProductDtoType,
    signal?: AbortSignal
  ): Promise<IResponseRowsPagination<ModelProductDeficit>> => {
    const result = await serverApi.post(`/product/deficits`, data, {
      parsed: true,
      requset: {
        signal
      }
    });

    return result;
  };

  /**
   * Возвращает продукт с включенными параметрами
   * @param id
   * @param data
   * @returns
   */
  const fetchGetInclude = async (
    id: number,
    data: GetIncludeDtoZodType
  ): Promise<ModelProduct> => {
    const result = await serverApi.post(`/product/getinclude/${id}`, data, {
      parsed: true
    });

    return result;
  };

  return {
    checkDesignationUniq,
    createProduct,
    fetchIncludes,
    fetchAllProduct,
    fetchAllProductArchive,
    fetchAllProductByIdLight,
    fetchProductRemains,
    fetchProductTechProcess,
    fetchShipmentsAndOrders,
    updateProduct,
    deleteProduct,
    fetchUnarchiveProduct,
    fetchAllProductOperation,
    fetchAllChildrensListProduct,
    fetchAllProductPagination,
    fetchDeficit,
    fetchGetInclude,
    fetchById
  };
};

export default useProduct;
