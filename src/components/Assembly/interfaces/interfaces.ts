export interface IComplectationTableProps {
  izdel: any;
}

export interface IModalOperationPathProps {
  assembleId: number;
}

export interface ITableOperationProps {
  type_operation_id: number;
  name_operaiton: string;
  filterByIds: {
    typeIzd: 'cbed' | 'prod';
    id: number;
  }[];
  setResponsibleUsers: boolean;
  userForResponsibles: any[];
}
