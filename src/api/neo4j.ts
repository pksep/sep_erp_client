import serverApi from '@/utils/api/server-api';
import { IzdType, Neo4jRelativesStairsResponse } from '@pksep/zod-shared';

/**
 * Предоставляет запросы для получения связей сущностей из Neo4j.
 */
const useNeo4j = () => {
  /**
   * Загружает дерево заказов покупателя и склада для выбранной сущности.
   * @param entityType Тип сущности.
   * @param entityId Идентификатор сущности.
   */
  const fetchGetRelativesStairs = async (
    entityType: IzdType,
    entityId: number
  ): Promise<Neo4jRelativesStairsResponse> => {
    // Запрашиваем подготовленное дерево связей с сервера.
    const res = await serverApi.get(`/neo4j/stairs/${entityType}/${entityId}`, {
      parsed: true
    });

    // Возвращаем обе независимые группы связанных заказов.
    return res;
  };

  // Открываем запрос дерева связей для компонентов приложения.
  return {
    fetchGetRelativesStairs
  };
};

export default useNeo4j;
