type listCbedType = {
    id: number;
    name: string;
    units: number;
    designation: string;
    quantity: number;
};

export interface IModalBaseCbedProps {
    getListCbed?: boolean;
    listCbed?: listCbedType[];
    get_one?: boolean;
    relativeCbedId?: number;
}

export interface IModalCbedProps {
    id: number;
}

export interface ITableCbedProps {
    listCbed?: listCbedType[];
    idsToIgnore?: number[];
    width?: string;
}

interface ITableSpecification {
    entity: listCbedType[];
    functions: ((id: number) => any)[];
}

export interface ITableSpecificationProps {
    /*
    listCbed?: listCbedType[];
    listDetal?: listCbedType[];
    listPokDet?: listCbedType[];
    materialList?: listCbedType[];
  */
    tableSpecification?: ITableSpecification[] | ITableSpecification;
    izd?: any;
    typeIzd?: 'cbed' | 'izd';
}

export interface IButtonSaveAndCancelProps {
    path: string
}
