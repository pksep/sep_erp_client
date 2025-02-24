import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';

export interface ITableCompanyProps {
  params: {
    isSortedByAttention?: boolean;
    isSortedByDate?: boolean;
    isSortedByOwn?: boolean;
    filterByTypes?: EnumCompanyType[];
  };
}
