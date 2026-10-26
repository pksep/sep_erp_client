import serverApi from '@/utils/api/server-api';
import {
  CompaniesPaginationDtoZodType,
  CreateCompanyDtoZodType,
  IPaginationReturnData,
  ModelCompany,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';
import type { ICompanyApi } from '@/api/interface/company.interface';

/** Создаёт клиент существующих маршрутов компаний. */
const useCompany = (): ICompanyApi => {
  /** Загружает страницу компаний по переданным фильтрам. */
  const fetchAllCompaniesPagination = async (
    data: Partial<CompaniesPaginationDtoZodType>
  ): Promise<IPaginationReturnData<ModelCompany>> => {
    // Сервер применяет фильтры, сортировку и пагинацию к исходному DTO.
    const response = await serverApi.post('/companies/pagination', data, {
      parsed: true
    });

    return response;
  };

  /**
   * Возвращает компанию по идентификатору.
   * @param id идентификатор компании
   */
  const fetchOneCompany = async (id: number): Promise<ModelCompany> => {
    // Сохраняем маршрут чтения выбранной компании по идентификатору.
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
  const fetchDeleteCompany = async (id: number): Promise<ModelCompany> => {
    // Архивируем выбранную компанию напрямую через API.
    const response = await serverApi.delete(`/companies/${id}`, {
      parsed: true
    });

    return response;
  };

  /** Архивирует выбранные компании одной серверной транзакцией. */
  const fetchBulkDeleteCompaniesById = async (
    ids: number[]
  ): Promise<boolean> => {
    // Передаём идентификаторы в том же порядке и формате через запятую.
    const response = await serverApi.delete(
      `/companies/bulk/${ids.toString()}`,
      {
        parsed: true
      }
    );

    return response;
  };

  // Публикуем те же операции для компонентов и store.
  return {
    fetchAllCompaniesPagination,
    fetchOneCompany,
    fetchIncludesCompany,
    fetchCreateCompany,
    fetchUpdateCompany,
    fetchDeleteCompany,
    fetchBulkDeleteCompaniesById
  };
};

export default useCompany;
