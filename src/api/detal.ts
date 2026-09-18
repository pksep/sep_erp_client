import serverApi from '@/utils/api/server-api';
import type { IRelativesProductionTaskResponse } from '@/api/interface/relatives-production-task.interface';
import {
  GetDetalDeficitDtoType,
  GetOneDetalDtoType,
  IResponseRowsPagination,
  ModelDetal,
  ModelDetalDeficit,
  DetalPaginationDtoType,
  GetRemainsDetalDtoType,
  IPaginationReturnData,
  GetIncludeDetalDtoType,
  UpCreateDetalDtoType,
  IGetArchiveEntities
} from '@pksep/zod-shared';

const useDetal = () => {
  const fetchAllDetalPagination = async (
    data: DetalPaginationDtoType
  ): Promise<IPaginationReturnData<ModelDetal>> => {
    const res = await serverApi.post(`/detal/pagination`, data, {
      parsed: true
    });
    return res;
  };

  const checkDesignationUniq = async (
    designation: string
  ): Promise<number | boolean> => {
    const res = await serverApi.post(
      `/detal/designation/check`,
      { designation: designation.trim() },
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchDetalRemains = async (
    data: GetRemainsDetalDtoType
  ): Promise<IPaginationReturnData<ModelDetal>> => {
    const res = await serverApi.post(`/detal/sclad/remains`, data, {
      parsed: true
    });
    return res;
  };

  const fetchIncludes = async (
    data: GetIncludeDetalDtoType & { id: number }
  ): Promise<ModelDetal> => {
    const res = await serverApi.post(`/detal/getinclude/${data.id}`, data, {
      parsed: true
    });
    return res;
  };

  const fetchShipmentsAndOrders = async (id: number): Promise<ModelDetal> => {
    const res = await serverApi.get(`/detal/shipments/${id}`, {
      parsed: true
    });
    return res;
  };

  const createDetal = async (
    data: UpCreateDetalDtoType
  ): Promise<ModelDetal> => {
    const res = await serverApi.post(`/detal`, data, {
      parsed: true
    });
    return res?.data;
  };

  const deleteDetal = async (id: number): Promise<ModelDetal> => {
    const res = await serverApi.delete(`/detal/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Восстанавливает деталь из архива.
   * @param id идентификатор детали
   */
  const fetchUnarchiveDetal = async (id: number): Promise<ModelDetal> => {
    // Сервер снимает архивный признак у выбранной детали.
    const res = await serverApi.put(
      `/detal/unarchive/${id}`,
      {},
      {
        parsed: true
      }
    );

    // Возвращаем восстановленную деталь вызывающему слою.
    return res;
  };

  const updateDetal = async (
    data: UpCreateDetalDtoType
  ): Promise<ModelDetal> => {
    const res = await serverApi.post(`/detal/update`, data, {
      parsed: true
    });
    return res?.data;
  };

  const fetchAllDetalsArchive = async (
    data: IGetArchiveEntities
  ): Promise<ModelDetal[]> => {
    const res = await serverApi.post(`/detal/archive/`, data, {
      parsed: true
    });
    return res;
  };

  const fetchAllDetalOperation = async (
    dto: DetalPaginationDtoType
  ): Promise<ModelDetal[]> => {
    const res = await serverApi.post('/detal/operation/include', dto, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает родительские ПЗ по id детали
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (
    id: number
  ): Promise<IRelativesProductionTaskResponse<ModelDetal>> => {
    const res = await serverApi.get(`/detal/relatives/production/task/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает список дефицитов деталей
   * @param data
   * @returns
   */
  const fetchDetalDeficit = async (
    data: GetDetalDeficitDtoType,
    signal?: AbortSignal
  ): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
    const res = await serverApi.post(`/detal/deficits`, data, {
      parsed: true,
      requset: {
        signal
      }
    });

    return res;
  };

  /**
   * Возвращает деталь по id
   * @param data
   * @returns
   */
  const fetchGetDetal = async (
    data: GetOneDetalDtoType
  ): Promise<ModelDetal> => {
    const result = await serverApi.post(
      `/detal/one`,
      {
        ...data,
        modelsInclude: JSON.stringify(data.modelsInclude || [])
      },
      {
        parsed: true
      }
    );

    return result;
  };

  /**
   * Получаем тех процесс и отсортированные операции
   * @param id
   * @returns
   */
  const fetchGetOneDetalTechProcess = async (id: number) => {
    const res = await serverApi.get(`/detal/tech_by_id_detal/${id}`, {
      parsed: true
    });
    return res;
  };

  return {
    fetchAllDetalPagination,
    checkDesignationUniq,
    fetchDetalRemains,
    fetchIncludes,
    fetchShipmentsAndOrders,
    createDetal,
    deleteDetal,
    fetchUnarchiveDetal,
    updateDetal,
    fetchAllDetalsArchive,
    fetchAllDetalOperation,
    fetchGetRelativesProductionTask,
    fetchDetalDeficit,
    fetchGetDetal,
    fetchGetOneDetalTechProcess
  };
};

export default useDetal;
