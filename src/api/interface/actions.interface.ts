import type {
  ActionsByParamDtoZodType,
  ActionWithParsedTextType,
  IPaginationReturnData,
  ModelActions
} from '@pksep/zod-shared';

/** Контракт запросов истории и цепочки действий. */
export interface IActionsApi {
  fetchActionsByObject(
    data: ActionsByParamDtoZodType
  ): Promise<IPaginationReturnData<ActionWithParsedTextType>>;
  fetchActionWithChilds(id: number): Promise<ModelActions>;
}
