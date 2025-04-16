import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalContact extends IDataTestidProp {
    id?: number;
}

export interface IRequisiteTable extends IDataTestidProp {
    editable?: boolean;
}

export interface IAttachFileComponent extends IDataTestidProp {
    editable?: boolean;
}

export interface IAttachContactComponent extends IDataTestidProp {
    editable?: boolean;
}

export interface ISelectAttachmentComponent extends IDataTestidProp {
    editable?: boolean;
}

export interface ISelectContactTableProps extends IDataTestidProp {
    selectedContacts: any[];
}
