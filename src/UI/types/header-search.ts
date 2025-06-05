import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export type ResultSearchType = {
  nameArea: string;
  searchResult: string;
  id: string;
  type: ActionEntityTypes;
  banned: boolean;
  isRemain?: boolean;
};
