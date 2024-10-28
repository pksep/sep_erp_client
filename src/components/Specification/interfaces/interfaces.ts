interface ITableSpecification {
  entity: listCbedType[];
  functions: ((id: number) => any)[];
}

export interface ISpecificationProps {
  /*
    listCbed?: listCbedType[];
    listDetal?: listCbedType[];
    listPokDet?: listCbedType[];
    materialList?: listCbedType[];
  */
  tableSpecification?: ITableSpecification[] | ITableSpecification;
  izd?: any;
  typeIzd?: 'cbed' | 'izd';
  isShortInformation: boolean;
}
