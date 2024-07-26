import { MetalloworkingStatus } from '@/lib/metaloworking/metaloworkong.enum';

export interface IModalOperationPathMetaloworkingProps {
  metaloworkingId: number;
}

// export interface ITableOperationProps {
//   type_operation_id: number;
//   name_operaiton?: number;
//   filterByIds?: { id: number }[];
//   setResponsibleUsers?: boolean;
//   userForResponsibles?: any[];
// }

export interface ITableOperationProps {
  parentData?: {
    parentType: string | null;
    parentId: number | null;
  };
  selectStatusOperation?: MetalloworkingStatus;
  starting_print?: boolean;
  type_operation_id: string;
  name_operaiton: string;
  filterByIds?: number[];
}

export interface ITableZagProps {
  characteristics: any;
}

export interface ITableOperationBodyProps {
  type_operation_id: string;
  name_operaiton?: string;
  filterByIds?: number[];
  setResponsibleUsers?: boolean;
}
