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
  includeProductionCompletion?: boolean;
}

/** Поля производственного пути, отправляемые при расширенном запросе. */
type TManufacturedChild = FirstLevelChildrenResponse['cbed'][number] & {
  productionCompletionPercent?: number | null;
};

export type TFirstLevelChildrenResponse = Omit<
  FirstLevelChildrenResponse,
  'cbed' | 'detal'
> & {
  cbed: TManufacturedChild[];
  detal: TManufacturedChild[];
};

/** Методы существующих маршрутов чтения спецификации. */
export interface ISpecificationApi {
  fetchGetFirstLevelChildren(
    dto: IGetFirstLevelChildrenDto
  ): Promise<TFirstLevelChildrenResponse>;
  fetchGetAttributesFromIds(
    data: GetAttributesFromIdsDto
  ): Promise<ModelSpecificationAttributes>;
}
