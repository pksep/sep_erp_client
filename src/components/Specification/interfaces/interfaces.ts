import { IListCbedType } from '@/components/CbEd/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared/dist/utils/enums';
import type { IDataTestidProp } from '@/utils/types/types';

interface ITableSpecification extends IDataTestidProp {
  entity: IListCbedType[];
  functions: ((id: number) => any)[];
}

export interface ISpecificationProps extends IDataTestidProp {
  title?: string;
  tableSpecification?: ITableSpecification[];
  izd?: any;
  type?: IzdType;
  isShortInformation?: boolean;
  disabled?: boolean;
}
