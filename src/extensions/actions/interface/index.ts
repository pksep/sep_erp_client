import type { Reactive } from 'vue';
import type {
  ActionEntityTypes,
  ActionWithParsedTextType,
  ActionsByParamDtoZodType
} from '@pksep/zod-shared';

export interface IOptionsUseActionTable {
  loader?: Reactive<boolean>;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export type TActionTableRetryFetch = () => Promise<boolean>;

/** Справочники, которые сервер возвращает отдельными типами действий. */
export type CatalogActionType =
  | 'type_equipment'
  | 'subtype_equipment'
  | 'type_instrument'
  | 'subtype_instrument'
  | 'type_inventary'
  | 'subtype_inventary';

export type ActionHistoryRow = ActionWithParsedTextType & {
  boardAction?: {
    author: string;
    authorId?: number;
    text: string;
  };
};

export type ActionHistoryType = ActionEntityTypes | CatalogActionType;

export type ActionsHistoryQuery = Omit<
  ActionsByParamDtoZodType,
  'typeObject'
> & {
  typeObject: ActionHistoryType | null;
  entitySearch?: string;
};
