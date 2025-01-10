import { IListCbedType } from '@/components/CbEd/interfaces/interfaces';

interface ITableSpecification {
  entity: IListCbedType[];
  functions: ((id: number) => any)[];
}

export interface ISpecificationProps {
  title?: string;
  tableSpecification?: ITableSpecification[];
  izd?: any;
  typeIzd?: 'cbed' | 'izd';
  isShortInformation?: boolean;
}
