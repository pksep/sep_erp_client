export interface IComplectationTable {
  izdel: any;
}

export interface IModalOperationPath {
  assembleId: number;
}

export interface ITableOperation {
  type_operation_id: number;
  name_operaiton: string;
  filterByIds: {
    typeIzd: 'cbed' | 'prod';
    id: number;
  }[];

  setResponsibleUsers: boolean;

  userForResponsibles: any[];
}
