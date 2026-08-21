import type { KnowledgeBaseDocumentKind } from '@/utils/api/interface/knowledge-base-api.interface';

export interface KnowledgeBaseNavigationItem {
  id: string;
  serverId: number | null;
  parentId: number | null;
  depth: number;
  type: KnowledgeBaseDocumentKind;
  title: string;
  description: string;
  updatedAt: string;
  isFavorite: boolean;
  isContentLoaded: boolean;
}
