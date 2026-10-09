import type {
  CrmAccess,
  CrmListQuery,
  CrmRecordKind,
  CrmReference
} from '@pksep/crm-contracts';

export interface CrmPickerState {
  kind: 'contact' | 'company' | 'product';
  resolve: (value: CrmReference | null) => void;
}

export interface CrmContactLinkProps {
  contact: CrmReference;
}

export interface CrmCommentsProps {
  recordId: number;
  editable: boolean;
}

export interface CrmDocumentsProps {
  editable: boolean;
  access: CrmAccess;
}

export interface CrmExcelProps {
  kind: CrmRecordKind;
  filters: CrmListQuery | null;
  disabled: boolean;
}
