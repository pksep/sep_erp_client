import serverApi from '@/utils/api/server-api';
import {
  CreateCompanyDtoZodType,
  ModelCompany,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';

const useCompany = () => {
  /**
   * Возвращает компанию по идентификатору.
   * @param id идентификатор компании
   */
  const fetchOneCompany = async (id: number): Promise<ModelCompany> => {
    const res = await serverApi.get(`/companies/${id}`, {
      parsed: true
    });

    return res;
  };

  /** Возвращает запрошенные связанные сущности компании. */
  const fetchIncludesCompany = async (
    id: number,
    includes: string[]
  ): Promise<Partial<ModelCompany>> => {
    // Отправляем идентификатор и список include напрямую в API.
    const response = await serverApi.post(
      `/companies/include`,
      { id, includes },
      {
        parsed: true
      }
    );

    // Возвращаем связанные данные для локального объединения в компоненте.
    return response;
  };

  /** Создаёт новую компанию. */
  const fetchCreateCompany = async (
    data: CreateCompanyDtoZodType
  ): Promise<ModelCompany> => {
    // Отправляем данные новой компании напрямую в API.
    const response = await serverApi.post(`/companies`, data, {
      parsed: true
    });

    // Возвращаем созданную компанию вызывающему компоненту.
    return response;
  };

  /** Обновляет существующую компанию. */
  const fetchUpdateCompany = async (
    data: UpdateCompanyDtoZodType
  ): Promise<ModelCompany> => {
    // Отправляем изменённые данные компании напрямую в API.
    const response = await serverApi.put(`/companies`, data, {
      parsed: true
    });

    // Возвращаем обновлённую компанию вызывающему компоненту.
    return response;
  };

  /** Перемещает компанию в архив. */
  const fetchDeleteCompany = async (id: number): Promise<void> => {
    // Архивируем выбранную компанию напрямую через API.
    await serverApi.delete(`/companies/${id}`, {
      parsed: true
    });
  };

  return {
    fetchOneCompany,
    fetchIncludesCompany,
    fetchCreateCompany,
    fetchUpdateCompany,
    fetchDeleteCompany
  };
};

export default useCompany;
