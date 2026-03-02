import serverApi from '@/utils/api/server-api';
import { ModelMetaloworking } from '@pksep/zod-shared';

const useMetalloworking = () => {
  const fetchMetalloworkingByDetalIdLight = async (
    detalId: number
  ): Promise<ModelMetaloworking> => {
    const result = serverApi.get(`/metaloworking/bydetal/light/${detalId}`, {
      parsed: true
    });

    return result;
  };

  return {
    fetchMetalloworkingByDetalIdLight
  };
};

export default useMetalloworking;
