import { TypeCategoryEnum } from '@sep-erp-server/zod-shared';

export interface ISelectTypeObjectProps {
  items: any[];
  typeCategory?: TypeCategoryEnum;
}
