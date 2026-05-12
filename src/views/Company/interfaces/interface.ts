import { EnumCompanyType } from '@pksep/zod-shared';

export interface ITableCompanyProps {
  searchString?: string;
  params: {
    isSortedByAttention?: boolean;
    isSortedByDate?: boolean;
    isSortedByOwn?: boolean;
    filterByTypes?: EnumCompanyType[];
  };
}
