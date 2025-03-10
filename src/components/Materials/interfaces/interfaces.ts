import type { InstansMaterial } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IMaterialTableListProps {
    defaultInstans?: InstansMaterial;
}

export interface IModalAddEditMatProps extends IDataTestidProp {
    typeObject?: 'TYPE' | 'SUBTYPE';
    typeMaterial: any;
    instance?: number;
}

export interface IModalBaseMaterialProps extends IDataTestidProp {
    getOneMaterial?: boolean;
    matLightList?: boolean;
    instanMaterial?: InstansMaterial;
    allMaterial?: any[];
}

export interface IModalMaterialInformationProps extends IDataTestidProp {
    id: string;
}

export interface ITableMaterialProps extends IDataTestidProp {
    items?: any[];
    type?: string;
    title?: string;
    width?: string;
    attention?: boolean;
    hide_filter_responsibil?: boolean;
    count?: number;
    pagination_req: string;
    instans?: InstansMaterial;
    subtypeMaterialId?: number | null;
    typeMaterialId?: number | null;
}

export interface ITableNodeProps extends IDataTestidProp {
    izd?: any;
    border_show?: boolean;
    css?: string;
    no_show_izd?: string;
    no_show_cb?: string;
    no_show_det?: string;
    title?: string;
    type_izd?: string;
}
