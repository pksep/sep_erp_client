import { GetIncludeCbedDto } from '@/stores/dto/cbed.dto';
import type { IRelativesProductionTaskResponse } from '@/api/interface/relatives-production-task.interface';
import serverApi from '@/utils/api/server-api';
import {
  CbedPaginationDtoZodType,
  CbedRecursiveChildrenDtoZodType,
  GetArchiveDtoZodType,
  GetDeficitDtoZodType,
  GetOneCbedDtoZodType,
  GetRemainsCbedDtoZodType,
  IPaginationReturnData,
  IResponseRowsPagination,
  ModelCbed,
  RecursiveGraphParentType,
  UpCreateCbedDtoZodType
} from '@pksep/zod-shared';

const useCbed = () => {
  const fetchPaginateDeficit = async (
    data: GetDeficitDtoZodType,
    signal?: AbortSignal
  ): Promise<IResponseRowsPagination<ModelCbed>> => {
    const result = await serverApi.post(`/cbed/deficits`, data, {
      parsed: true,
      requset: {
        signal
      }
    });

    return result;
  };

  /**
   * Возвращает родительские ПЗ по id сборки
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (
    id: number
  ): Promise<IRelativesProductionTaskResponse<ModelCbed>> => {
    const res = await serverApi.get(`/cbed/relatives/production/task/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает cbed по id
   * @param data
   * @returns
   */
  const fetchById = async (data: GetOneCbedDtoZodType): Promise<ModelCbed> => {
    const res = await serverApi.post(
      `/cbed/one/`,
      {
        ...data,
        id: data.id,
        modelsInclude: JSON.stringify(data?.modelsInclude || []),
        attributes: JSON.stringify(data?.attributes || [])
      },
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchIncludesCbed = async (
    data: GetIncludeCbedDto
  ): Promise<ModelCbed> => {
    const response = await serverApi.post(`/cbed/getinclude/${data.id}`, data, {
      parsed: true
    });

    return response;
  };

  const fetchGetOneCbedTechProcess = async (id: number) => {
    const res = await serverApi.get(`/cbed/tech-process/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает черновики сборочной единицы по идентификатору
   * @param id идентификатор сборочной единицы
   */
  const fetchDraftsById = async (id: number) => {
    const res = await serverApi.get(`/cbed/drafts/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Создает новую сборочную единицу
   * @param data
   * @returns
   */
  const createCbed = async (
    data: UpCreateCbedDtoZodType
  ): Promise<ModelCbed> => {
    const res = await serverApi.post(`/cbed`, data, {
      parsed: true
    });

    return res?.data;
  };

  /**
   * Получить список сборочных единиц с пагинацией
   * @param data параметры пагинации
   * @param deleteOlds очищать ли старые данные
   */
  const fetchCbedWithPagination = async (
    data: CbedPaginationDtoZodType
  ): Promise<IPaginationReturnData<ModelCbed>> => {
    const res = await serverApi.post(`/cbed/pagination`, data, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает остатки сборочных единиц на складе
   * @param data
   */
  const fetchCbedRemainsWithPagination = async (
    data: GetRemainsCbedDtoZodType
  ): Promise<IPaginationReturnData<ModelCbed> | null> => {
    const res = await serverApi.post(`/cbed/sclad/remains`, data, {
      parsed: true
    });
    return res;
  };

  const checkCbedDesignationUniq = async (
    designation: string
  ): Promise<boolean | number> => {
    const res = await serverApi.post(
      `/cbed/designation/check`,
      { designation: designation.trim() },
      {
        parsed: true
      }
    );
    return res;
  };

  /**
   * Получить заархивированные сборочные единицы
   * @param data
   */
  const fetchCbedArchive = async (
    data: GetArchiveDtoZodType
  ): Promise<ModelCbed[]> => {
    const res = await serverApi.post(`/cbed/archive/`, data, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает список отгрузок и заказов сборочных единиц
   * @param id идентификатор сборочной единицы
   */
  const fetchCbedShipmentsAndOrders = async (
    id: number
  ): Promise<ModelCbed> => {
    const res = await serverApi.get(`/cbed/shipments/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает принадлежность сборочной единицы
   * @param id идентификатор сборочной единицы
   */
  const fetchCbedBelongs = async (id: number): Promise<ModelCbed> => {
    const res = await serverApi.get(`/cbed/belongs/${id}/`, {
      parsed: true
    });
    return res;
  };

  /**
   * Обновляет сборочную единицу
   * @param data
   */
  const updateCbed = async (
    data: UpCreateCbedDtoZodType
  ): Promise<ModelCbed> => {
    const res = await serverApi.post(`/cbed/update`, data, {
      parsed: true
    });
    return res;
  };

  /**
   * Удаляет сборочную единицу
   * @param id идентификатор сборочной единицы
   */
  const deleteCbedById = async (id: number): Promise<void> => {
    await serverApi.delete(`/cbed/${id}`, {
      parsed: true
    });
  };

  /**
   * Восстанавливает сборочную единицу из архива.
   * @param id идентификатор сборочной единицы
   */
  const fetchUnarchiveCbed = async (id: number): Promise<ModelCbed> => {
    // Сервер снимает архивный признак у выбранной сборочной единицы.
    const res = await serverApi.put(
      `/cbed/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленную сборочную единицу вызывающему слою.
    return res;
  };

  /**
   * Получить операции по сборочной единице
   * @param dto
   * @returns
   */
  const fetchCbedOperations = async (
    dto: CbedPaginationDtoZodType
  ): Promise<ModelCbed[]> => {
    const res = await serverApi.post('/cbed/operation/include', dto, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает дерево дочерних элементов сборочной единицы
   * @param data
   * @returns
   */
  const fetchCbedRecursiveChildren = async (
    data: CbedRecursiveChildrenDtoZodType
  ): Promise<RecursiveGraphParentType> => {
    const res = await serverApi.post(`/cbed/graph-childrens`, data, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает список дефицитов соборчной единицы
   * @param data
   * @returns
   */
  const fetchCbedDeficits = async (
    data: GetDeficitDtoZodType
  ): Promise<ModelCbed[]> => {
    const res = await serverApi.post(`/cbed/deficits`, data, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает список дефицитов соборчной единицы с пагинацией
   * @param data
   * @returns
   */
  const fetchDeficitWithPagination = async (
    data: GetDeficitDtoZodType
  ): Promise<IPaginationReturnData<ModelCbed>> => {
    const result = await serverApi.post(`/cbed/deficits`, data, {
      parsed: true
    });

    return result;
  };

  return {
    fetchPaginateDeficit,
    fetchGetRelativesProductionTask,
    fetchById,
    fetchIncludesCbed,
    fetchGetOneCbedTechProcess,
    fetchDraftsById,
    createCbed,
    fetchCbedWithPagination,
    fetchCbedRemainsWithPagination,
    checkCbedDesignationUniq,
    fetchCbedArchive,
    fetchCbedShipmentsAndOrders,
    fetchCbedBelongs,
    updateCbed,
    deleteCbedById,
    fetchUnarchiveCbed,
    fetchCbedOperations,
    fetchCbedRecursiveChildren,
    fetchCbedDeficits,
    fetchDeficitWithPagination
  };
};

export default useCbed;
