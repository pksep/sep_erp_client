interface ITableSpecification {
  entity: listCbedType[];
  functions: ((id: number) => any)[];
}

export interface ISpecificationProps {
  title?: string;
  tableSpecification?: ITableSpecification[] | ITableSpecification;
  izd?: any;
  typeIzd?: 'cbed' | 'izd';
  isShortInformation?: boolean;
}
