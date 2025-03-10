import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalListUserProps extends IDataTestidProp {
    usersList: any[];
    get_one: boolean;
}

export interface IUserTableListProps extends IDataTestidProp {
    ids: number[];
    isLight: boolean;
}
