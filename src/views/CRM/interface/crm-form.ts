import type {
  CrmDraft,
  CrmDraftValue,
  CrmField,
  CrmModuleDefinition,
  CrmOption
} from '@pksep/crm-contracts';

export interface CrmFieldProps {
  field: CrmField;
  modelValue: CrmDraftValue;
  options?: CrmOption[];
  disabled?: boolean;
  error?: string;
  attribute?: boolean;
}

export interface CrmFieldEmits {
  (event: 'update:modelValue', value: CrmDraftValue): void;
}

export interface CrmFormProps {
  module: CrmModuleDefinition;
  currentUserId?: string;
  ownerOptions?: CrmOption[];
  referenceOptions?: Record<string, CrmOption[]>;
  values?: CrmDraft;
  busy?: boolean;
  canSubmit?: boolean;
  readOnly?: boolean;
  showValidationButton?: boolean;
  externalErrors?: CrmFormErrors;
  attributes?: boolean;
  canUpload?: boolean;
  showActions?: boolean;
  titleField?: string;
  descriptionPlaceholder?: string;
}

export interface CrmFormEmits {
  (event: 'submit', values: CrmDraft): void;
  (event: 'cancel'): void;
  (event: 'uploading-change', uploading: boolean): void;
  (event: 'change', draft: CrmDraft, field: string): void;
}

export interface CrmFormHandle {
  submitForm: () => void;
}

export interface CrmFormSection {
  title: string;
  fields: CrmField[];
}

export interface CrmNativeLabel {
  labelId: string;
  errorId?: string;
  numericStep?: '1' | 'any';
}

export type CrmFormErrors = Record<string, string>;
