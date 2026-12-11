import { specificationItemsType } from '@/extensions/interface/interface';
import type { IDataTestidProp } from '@/utils/types/types';
import { ActionEntityTypes } from '@pksep/zod-shared';

interface ITableSpecification {
  entities: any[];
  title: string;
  type?: ActionEntityTypes;
}

export interface ISpecificationProps extends IDataTestidProp {
  selectedColumns?: ReadonlySet<string>;
  title?: string;
  tableSpecification?: ITableSpecification[];
  izd?: any;
  type?: ActionEntityTypes;
  isShortInformation?: boolean;
  disabled?: boolean;
  isDemonstration?: boolean;
}

export interface ISpecificationTableProps extends ISpecificationProps {
  continuousNumbering?: boolean;
}

export interface ISpecificationEmit {
  (e: 'unmountResponseList', value: any): void;
  (e: 'unmount-draggable-list', data: specificationItemsType[]): void;
}

export interface ISpecificationTableEmit {
  (e: 'unmount-draggable', data: specificationItemsType[]): void;
}
