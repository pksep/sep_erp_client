import type {
  ActionWithParsedTextType,
  IPaginationReturnData,
  ModelActions
} from '@pksep/zod-shared';

import type { ActionsHistoryQuery } from '@/extensions/actions/interface';

/** Контракт запросов истории и цепочки действий. */
export interface IActionsApi {
  fetchActionsByObject(
    data: ActionsHistoryQuery
  ): Promise<IPaginationReturnData<ActionWithParsedTextType>>;
  fetchActionWithChilds(id: number): Promise<ModelActions>;
}
