import serverApi from '@/utils/api/server-api';
import {
  CreateExclusionDtoType,
  GetExclusionPaginationDtoType,
  IPaginationReturnData,
  ModelExclusion,
  UpdateExclusionDtoType
} from '@pksep/zod-shared';

const useException = () => {
  /**
   * Получение исключения по id
   * @param id
   * @returns
   */
  const fetchExceptionById = async (id: number): Promise<ModelExclusion> => {
    const res = await serverApi.get(`/exclusion/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Получение списка исключений с пагинацией
   * @param dto
   * @returns
   */
  const fetchExceptionPagination = async (
    dto: GetExclusionPaginationDtoType
  ): Promise<IPaginationReturnData<ModelExclusion>> => {
    const res = await serverApi.post(`/exclusion/pagination`, dto, {
      parsed: true
    });
    return res;
  };

  /**
   * Создание нового исключения
   * @param dto
   * @returns
   */
  const fetchCreateException = async (
    dto: CreateExclusionDtoType
  ): Promise<ModelExclusion> => {
    const res = await serverApi.post(`/exclusion`, dto, {
      parsed: true
    });
    return res;
  };

  /**
   * Обновление исключения
   * @param id
   * @param dto
   * @returns
   */
  const fetchUpdateException = async (
    id: number,
    dto: UpdateExclusionDtoType
  ): Promise<ModelExclusion> => {
    const res = await serverApi.put(`/exclusion/${id}`, dto, {
      parsed: true
    });
    return res;
  };

  /**
   * Перенос в архив исключения
   * @param id
   * @returns
   */
  const fetchDeleteException = async (id: number): Promise<ModelExclusion> => {
    const res = await serverApi.delete(`/exclusion/${id}`, {
      parsed: true
    });
    return res;
  };

  return {
    fetchExceptionById,
    fetchExceptionPagination,
    fetchCreateException,
    fetchUpdateException,
    fetchDeleteException
  };
};

export default useException;
