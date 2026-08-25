export interface ICommentDocument {
  id?: number | null;
  external_id?: number | null;
  name: string;
  original_name?: string;
  path: string;
  type?: string;
  width?: number | null;
  height?: number | null;
  size?: number | null;
  description?: string;
  version?: number;
  ban?: boolean;
  ava?: boolean;
  sync_s3?: boolean;
  hash?: string;
  responsible_user_id?: number | null;
}

export type TCommentDocumentKind = 'image' | 'video' | 'file';

export interface ICommentMediaSliderItem {
  path: string;
  name: string;
}

export interface ICommentAttachmentsProps {
  documents?: ICommentDocument[] | null;
  dataTestid?: string;
}
