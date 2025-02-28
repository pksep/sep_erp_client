import type { IDataTestidProp } from '@/utils/types/types';

type listCbedType = {
    id: number;
    name: string;
    units: number;
    designation: string;
    quantity: number;
};

export interface IModalBaseCbedProps extends IDataTestidProp {
    getListCbed?: boolean;
    listCbed?: listCbedType[];
    get_one?: boolean;
    relativeCbedId?: number;
}

export interface IModalCbedProps extends IDataTestidProp {
    id: number;
}

export interface ITableCbedProps {
    relativeId?: number;
    listCbed?: listCbedType[];
    idsToIgnore?: number[];
    width?: string;
}

export interface ITableSptificationProps {
    listCbed?: listCbedType[];
    listDetal?: listCbedType[];
    listPokDet?: listCbedType[];
    materialList?: listCbedType[];
    izd?: any;
    type_izd?: 'cbed' | 'izd';
}
