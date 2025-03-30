import { EntityTypes } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface ITableRevisionProps extends IDataTestidProp {
    typeObject?: EntityTypes;
    selectedItemName: string;
}

export interface ITableRevisionPaginationProps extends IDataTestidProp {
    isTypeChanged: boolean;
    typeObject: EntityTypes;
    totalCount: number;
    items: any[];
    title: string;
    searchStringPlaceholder: string;
}
