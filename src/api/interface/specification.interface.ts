import type {
  FirstLevelChildrenResponse,
  GetAttributesFromIdsDto,
  IzdType,
  ModelSpecificationAttributes
} from '@pksep/zod-shared';

/** Параметры загрузки непосредственных потомков изделия. */
export interface IGetFirstLevelChildrenDto {
  itemId: number;
  itemType: IzdType.product | IzdType.cbed | IzdType.detal;
  requiredQuantity?: number;
  productionTaskId?: number;
}

/** Методы существующих маршрутов чтения спецификации. */
export interface ISpecificationApi {
  fetchGetFirstLevelChildren(
    dto: IGetFirstLevelChildrenDto
  ): Promise<FirstLevelChildrenResponse>;
  fetchGetAttributesFromIds(
    data: GetAttributesFromIdsDto
  ): Promise<ModelSpecificationAttributes>;
}
