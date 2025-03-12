import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddRolesProps extends IDataTestidProp {
    parametrs: {
        type: 'create' | 'edit';
        id: number;
        name: string;
        description: string;
    };
}
