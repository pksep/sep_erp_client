import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddEditProps extends IDataTestidProp {
    chapter: any;
    type: 'edit' | 'create';
}

export interface ModalAddFileProps extends IDataTestidProp {
    select_chapter: {
        id: number;
    };
    type_open: 'create' | 'edit';
    links: {
        is_link: boolean;
        name: string;
        id: number;
        link: string;
        description: string;
        documents: any[];
    };
}
