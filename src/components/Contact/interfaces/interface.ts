import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalContact extends IDataTestidProp, IYModal {
  id?: number;
  initialData?: IContactInitialData;
  editOnOpen?: boolean;
}

export interface IContactInitialData {
  name: string;
  phone: string;
  email: string;
}

export interface IManagerContactEntry {
  contactId?: number;
  draft: IContactInitialData;
  userId: number;
}

export interface IRequisiteTable extends IDataTestidProp {
  selectedExcelColumns?: Set<string>;
  editable?: boolean;
  requiredCountRequisites?: number;
}

export interface IAttachFileComponent extends IDataTestidProp {
  editable?: boolean;
  horizontal?: boolean;
  type?: 'primary' | 'secondary';
  /** Контекстное разрешение вида files.attachments.product. */
  permissionResource?: string;
}

export interface IAttachFileComponentModal
  extends IYModal,
    IAttachFileComponent {}

export interface IAttachContactComponent extends IDataTestidProp {
  selectedExcelColumns?: Set<string>;
  editable?: boolean;
}

export interface ISelectAttachmentComponent extends IDataTestidProp {
  selectedExcelColumns?: Set<string>;
  editable?: boolean;
}

export interface ISelectContactTableProps extends IDataTestidProp {
  selectedContacts: any[];
}
