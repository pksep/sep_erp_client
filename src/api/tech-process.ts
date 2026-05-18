import serverApi from '@/utils/api/server-api';
import {
  ModelTechProcess,
  TechProcessWithOptions,
  UpCreateTechProcessDtoZodType
} from '@pksep/zod-shared';

const useTechProcess = () => {
  /**
   * Возвращает техпроцесс по id
   * @param id
   * @returns
   */
  const fetchGetTechProcess = async (
    id: number
  ): Promise<TechProcessWithOptions> => {
    const response = await serverApi.get(`/tech-process/${id}`, {
      parsed: true
    });

    return response;
  };

  /**
   * Создает или обновляет техпроцесс
   * @param data
   * @returns
   */
  const fetchCreateOrUpdatedTechProcess = async (
    data: UpCreateTechProcessDtoZodType
  ): Promise<ModelTechProcess> => {
    const res = await serverApi.post(`/tech-process/`, data, {
      parsed: true
    });

    return res;
  };

  return {
    fetchGetTechProcess,
    fetchCreateOrUpdatedTechProcess
  };
};

export default useTechProcess;
