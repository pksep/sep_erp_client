import type { RevisionEntityTypes } from '@pksep/zod-shared';

export interface CatalogEditorButtonProps {
  objectType: `${RevisionEntityTypes}`;
  objectId: number;
  compact?: boolean;
}
