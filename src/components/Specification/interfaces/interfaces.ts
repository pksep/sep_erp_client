interface ITableSpecification {
  entity: listCbedType[];
  functions: ((id: number) => any)[];
}

export interface ISpecificationProps {
  tableSpecification?: ITableSpecification[] | ITableSpecification;
  izd?: any;
  typeIzd?: 'cbed' | 'izd';
  isShortInformation?: boolean;
}
