import serverApi from '@/utils/api/server-api';
import type {
  IGetFirstLevelChildrenDto,
  ISpecificationApi,
  TFirstLevelChildrenResponse
} from '@/api/interface/specification.interface';
import type {
  GetAttributesFromIdsDto,
  ModelSpecificationAttributes
} from '@pksep/zod-shared';

/** Возвращает методы существующих маршрутов чтения спецификации. */
const useSpecification = (): ISpecificationApi => {
  /** Получает непосредственных потомков изделия. */
  const fetchGetFirstLevelChildren = async (
    dto: IGetFirstLevelChildrenDto
  ): Promise<TFirstLevelChildrenResponse> => {
    // Передаём идентификатор и вид изделия серверному маршруту.
    const response = await serverApi.post(
      `/specification/first-level-children`,
      dto,
      {
        parsed: true
      }
    );

    // Возвращаем готовую структуру потомков вызывающему компоненту.
    return response;
  };

  /** Получает выбранные атрибуты деталей, сборок и материалов по ID. */
  const fetchGetAttributesFromIds = async (
    data: GetAttributesFromIdsDto
  ): Promise<ModelSpecificationAttributes> => {
    // Передаём исходные списки ID и атрибутов без изменения состава запроса.
    const response = await serverApi.post('/specification/attributes/', data, {
      parsed: true
    });

    // Возвращаем три массива атрибутов вызывающему компоненту.
    return response;
  };

  // Открываем существующие методы чтения спецификации.
  return {
    fetchGetFirstLevelChildren,
    fetchGetAttributesFromIds
  };
};

export default useSpecification;
