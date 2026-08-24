import type { HocuspocusProvider } from '@hocuspocus/provider';
import type * as Y from 'yjs';

export interface ITiptapCollaborationUser {
  id: number;
  name: string;
  color: string;
}

export interface ITiptapCollaborationOptions {
  document: Y.Doc;
  provider: HocuspocusProvider;
  user: ITiptapCollaborationUser;
}
