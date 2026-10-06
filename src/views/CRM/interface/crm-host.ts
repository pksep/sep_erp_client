import type { CrmAccess, CrmReference } from '@pksep/crm-contracts';

export interface CrmPickerState {
  kind: 'contact' | 'company' | 'product';
  resolve: (value: CrmReference | null) => void;
}

export interface CrmCommentsProps {
  recordId: number;
  editable: boolean;
}

export interface CrmDocumentsProps {
  editable: boolean;
  access: CrmAccess;
}
