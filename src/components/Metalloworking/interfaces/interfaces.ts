export interface IModalOperationPathMetaloworkingProps {
  metaloworkingId?: number;
}

export interface ITableOperationProps {
  type_operation_id?: number;
  name_operaiton?: number;
  filterByIds?: { id?: number }[];
  setResponsibleUsers?: boolean;
  userForResponsibles?: any[];
}

export interface ITableZagProps {
  characteristics?: any;
}
