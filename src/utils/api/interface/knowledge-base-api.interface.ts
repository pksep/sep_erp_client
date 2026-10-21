export interface IKnowledgeBaseApiResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
}

export interface IKnowledgeBaseHealth {
  ok: boolean;
  service: string;
  collaboration: boolean;
  timestamp: string;
}

export interface IKnowledgeBaseRealtimeUser {
  id: number;
  name: string;
  login: string;
}

export interface IKnowledgeBaseRealtimeSession {
  token: string;
  user: IKnowledgeBaseRealtimeUser;
}

export interface ICreateKnowledgeBaseContentUploadPayload {
  fileName: string;
  mimeType: string;
  size: number;
}

export interface IKnowledgeBaseContentUploadTicket {
  presignedUrl: string;
  publicUrl: string;
  objectName: string;
}

export type KnowledgeBaseDocumentKind = 'document' | 'section';
export type KnowledgeBaseExportFormat = 'docx' | 'pdf';

export interface IKnowledgeBaseFavoriteState {
  isFavorite: boolean;
}

export interface IKnowledgeBaseDocument {
  access?: {
    allowedServiceNumbers: string[] | null;
    inheritedFromId: number | null;
  };
  id: number;
  title: string;
  kind: KnowledgeBaseDocumentKind;
  content?: string;
  parentId: number | null;
  position: number;
  createdById: number;
  updatedById: number;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
  children?: IKnowledgeBaseDocument[];
}

export interface IKnowledgeBaseDocumentList {
  items: IKnowledgeBaseDocument[];
  total: number;
  flat: boolean;
}

export interface IKnowledgeBaseDocumentListQuery {
  includeContent?: boolean;
}

export interface ICreateKnowledgeBaseDocumentPayload {
  title: string;
  kind: KnowledgeBaseDocumentKind;
  content?: string;
  parentId?: number | null;
}

export interface IUpdateKnowledgeBaseDocumentPayload {
  allowedServiceNumbers?: string[] | null;
  title?: string;
  content?: string;
}

export interface IMoveKnowledgeBaseDocumentPayload {
  parentId: number | null;
  position: number;
}
