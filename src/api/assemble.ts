import serverApi from '@/utils/api/server-api';
import { IzdType, ModelAssemble } from '@pksep/zod-shared';

const useAssemble = () => {
  const fetchAssembleByIzdIdLight = async (
    id: number,
    typeIzd: IzdType
  ): Promise<ModelAssemble> => {
    const result = serverApi.get(`/assemble/byizd/${id}/${typeIzd}`, {
      parsed: true
    });

    return result;
  };

  return {
    fetchAssembleByIzdIdLight
  };
};

export default useAssemble;
