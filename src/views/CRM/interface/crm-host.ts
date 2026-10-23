import type {
  CrmAccess,
  CrmDraftValue,
  CrmField,
  CrmOption,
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
  recordId: number | null;
  kind?: CrmRecordKind;
  editable: boolean;
}

export interface CrmAttributeControlProps {
  field: CrmField;
  modelValue: CrmDraftValue;
  options: CrmOption[];
  disabled?: boolean;
}

export interface CrmDescriptionProps {
  placeholder?: string;
  modelValue: string;
  editable: boolean;
  canUpload: boolean;
  users: CrmOption[];
  dataTestid?: string;
}

export interface CrmHistoryFeedProps {
  recordId: number;
  kind?: CrmRecordKind;
  entries: {
    id: number;
    createdAt: string;
    actorLabel: string;
    lines: string[];
  }[];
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
