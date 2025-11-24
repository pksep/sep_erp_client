import serverApi from '@/utils/api/server-api';
import {
  IResponseRowsPagination,
  ModelMaterial,
  GetMaterialDeficitDto
} from '@pksep/zod-shared';

const useMaterials = () => {
  /**
   * Возвращает дефицит по материалам
   * @param dto
   * @returns
   */
  const fetchDeficitMaterial = async (
    dto: GetMaterialDeficitDto
  ): Promise<IResponseRowsPagination<ModelMaterial>> => {
    const result = await serverApi.post('/material/deficits', dto, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает родительские ПЗ по id материала
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (id: number) => {
    const res = await serverApi.get(
      `/material/relatives/production/task/${id}`,
      {
        parsed: true
      }
    );
    return res;
  };

  return {
    fetchDeficitMaterial,
    fetchGetRelativesProductionTask
  };
};

export default useMaterials;
