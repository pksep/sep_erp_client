import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddEditInstrumentProps extends IDataTestidProp {
    parametrs: {
        type: 'create' | 'edit';
        instrument: 'PODTYPE' | 'TYPE';
        parent: any;
        data: any;
    };
}

export interface IModalBaseToolProps extends IDataTestidProp {
    listInstrument: any[];
    typeInstrument: number;
    get_one: boolean;
}

export interface IModalInformationProps extends IDataTestidProp {
    id?: number;
}

export interface ITableInstrumentList extends IDataTestidProp {
    instanceTypeIndex?: number;
    noFilter: boolean;
}
