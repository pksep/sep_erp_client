import { IListCbedType } from '@/components/CbEd/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared/dist/utils/enums';

interface ITableSpecification {
  entity: IListCbedType[];
  functions: ((id: number) => any)[];
}

export interface ISpecificationProps {
  title?: string;
  tableSpecification?: ITableSpecification[];
  izd?: any;
  type?: IzdType;
  isShortInformation?: boolean;
  disabled?: boolean;
}
