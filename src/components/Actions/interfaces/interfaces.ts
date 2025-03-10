import type { IDataTestidProp } from '@/utils/types/types';
export interface ITableActionProps extends IDataTestidProp {
    typeObjects: any;
    type: string;
    responsibleUserId: number;
}

export interface ITooltipProps extends IDataTestidProp {
    entityId: number;
    dataTestid?: string;
}
