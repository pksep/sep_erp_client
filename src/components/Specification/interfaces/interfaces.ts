import { IzdType } from '@sep-erp-server/zod-shared/dist/utils/enums';
import type { IDataTestidProp } from '@/utils/types/types';

interface ITableSpecification {
  entities: any[];
  title: string;
}

export interface ISpecificationProps extends IDataTestidProp {
  title?: string;
  tableSpecification?: ITableSpecification[];
  izd?: any;
  type?: IzdType;
  isShortInformation?: boolean;
  disabled?: boolean;
}
