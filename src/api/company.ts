import serverApi from '@/utils/api/server-api';
import { ModelCompany } from '@pksep/zod-shared';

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

  return {
    fetchOneCompany
  };
};

export default useCompany;
