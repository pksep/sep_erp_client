import type { InjectionKey } from 'vue';
import type {
  CrmAccess,
  CrmRecord,
  CrmRecordData,
  CrmRecordKind,
  CrmReference,
  CrmStage
} from '@pksep/crm-contracts';

export interface CrmWorkspaceHost {
  currentUserId: () => number;
  selectContact: (current: CrmReference | null) => Promise<CrmReference | null>;
  selectCompany: (current: CrmReference | null) => Promise<CrmReference | null>;
  selectProduct: () => Promise<CrmReference | null>;
  copyText?: (value: string) => Promise<void>;
  onUnauthorized?: () => void;
  onHelp?: () => void;
}

export const CRM_WORKSPACE_HOST: InjectionKey<CrmWorkspaceHost> =
  Symbol('crm-workspace-host');

export interface CrmApiErrorDetails {
  message?: string | string[];
  errors?: Record<string, string[]>;
}

export interface CrmRecordListProps {
  kind: 'deal' | 'lead';
}

export interface CrmStageSelectProps {
  stage: unknown;
  editable: boolean;
}

export interface CrmBoardUserOption {
  key: string;
  value: string;
  hint: string;
  fullName: string;
  serviceNumber: string;
  image: string | null;
}

export interface CrmBoardTagOption {
  value: string;
  label: string;
  color: string;
  bg: string;
}

export interface CrmRecordEditorProps {
  kind: CrmRecordKind;
  record: CrmRecord | null;
  access: CrmAccess;
  users: CrmReference[];
  sourceRecord?: CrmRecord | null;
  initialStage?: CrmStage;
}

export interface CrmRecordEditorHandle {
  flushChanges: () => Promise<boolean>;
}

export interface CrmPendingSave {
  snapshot: string;
  data: CrmRecordData;
  version: number;
  operationId: string;
  references: Pick<
    CrmRecord,
    'contact' | 'company' | 'legalCompany' | 'products'
  >;
}

export interface CrmHistoryProps {
  recordId: number;
  kind?: CrmRecordKind;
}

export interface CrmWorkspaceProps {
  host?: CrmWorkspaceHost;
}
