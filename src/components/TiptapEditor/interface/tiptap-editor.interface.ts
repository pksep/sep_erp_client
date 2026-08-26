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

export interface ITiptapEditorProps {
  modelValue?: string;
  placeholder?: string;
  editable?: boolean;
  dataTestid?: string;
  uploadFn?: (file: File) => Promise<string>;
  lazyImages?: boolean;
  collaboration?: ITiptapCollaborationOptions | null;
  mediaSlider?: boolean;
}

export interface ITiptapMediaSliderItem {
  path: string;
  name: string;
}
