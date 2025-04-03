import { EnumCompanyType } from '@sep-erp-server/zod-shared';

export interface ITableCompanyProps {
  params: {
    isSortedByAttention?: boolean;
    isSortedByDate?: boolean;
    isSortedByOwn?: boolean;
    filterByTypes?: EnumCompanyType[];
  };
}
