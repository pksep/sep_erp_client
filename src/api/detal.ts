import serverApi from '@/utils/api/server-api';
import {
  GetDetalDeficitDtoType,
  GetOneDetalDtoType,
  IResponseRowsPagination,
  ModelDetal,
  ModelDetalDeficit
} from '@pksep/zod-shared';

const useDetal = () => {
  /**
   * Возвращает родительские ПЗ по id детали
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (id: number) => {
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
    data: GetDetalDeficitDtoType
  ): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
    const res = await serverApi.post(`/detal/deficits`, data, {
      parsed: true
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
    fetchGetRelativesProductionTask,
    fetchDetalDeficit,
    fetchGetDetal,
    fetchGetOneDetalTechProcess
  };
};

export default useDetal;
