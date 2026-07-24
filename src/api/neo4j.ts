import serverApi from '@/utils/api/server-api';
import { IzdType, Neo4jRelativesStairsResponse } from '@pksep/zod-shared';

const useNeo4j = () => {
  const fetchGetRelativesStairs = async (
    entityType: IzdType,
    entityId: number
  ): Promise<Neo4jRelativesStairsResponse> => {
    const res = await serverApi.get(`/neo4j/stairs/${entityType}/${entityId}`, {
      parsed: true
    });

    return res;
  };

  return {
    fetchGetRelativesStairs
  };
};

export default useNeo4j;
