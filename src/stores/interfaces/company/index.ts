import { EnumCompanyType } from '@sep-erp-server/zod-shared';

export interface IShortCompany {
  id: number;
  attention: boolean;
  name: string;
  type: EnumCompanyType;
}
