import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddEditEquipmentProps extends IDataTestidProp {
    parametrs: {
        type: 'create' | 'edit';
        parent: any;
        equipment: 'TYPE' | 'PODTYPE';
        data: any;
    };
}

export interface IModalBaseEquipmentProps extends IDataTestidProp {
    listEquipment?: any[];
    get_one: boolean;
}

export interface IModalInformationProps extends IDataTestidProp {
    id: number;
}
