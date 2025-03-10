import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalShComlitProps extends IDataTestidProp {
    shipments_id: number;
    change_complect: any;
    selected_sh: any[];
}

export interface IModalShComlitUpdateProps extends IDataTestidProp {
    complit: any;
    dataTestid?: string;
}
