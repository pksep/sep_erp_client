import type { ITiptapCollaborationOptions } from '@/components/TiptapEditor/interface/tiptap-editor.interface';
import type { HocuspocusProvider } from '@hocuspocus/provider';

export interface IKnowledgeBaseTreeChangedEvent {
  action: 'created' | 'updated' | 'moved' | 'archived';
  documentId: number;
}

export interface IKnowledgeBaseFavoriteChangedEvent {
  documentId: number;
  isFavorite: boolean;
}

export interface IKnowledgeBaseContentUpdatedEvent {
  documentId: number;
  updatedAt: string;
}

export interface IKnowledgeBaseCollaborationConnection {
  options: ITiptapCollaborationOptions;
  provider: HocuspocusProvider;
}
