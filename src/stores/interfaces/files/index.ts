export interface IFile {
  id: number;
  name: string;
  path: string;
  type: string;
  desctiption?: string;
  version: number;
  ban: boolean;
  ava: boolean;
  sync_s3: boolean;
  hash: string;
  responsible_user_id: null | number;
  createdAt: string;
  updatedAt: string;
  DocumentsUser: IDocumentUser;
}

export interface IDocumentUser {
  id: number;
  documentsId: number;
  userId: number;
}
