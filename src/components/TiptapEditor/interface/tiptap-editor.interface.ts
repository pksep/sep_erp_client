import type { HocuspocusProvider } from '@hocuspocus/provider';
import type * as Y from 'yjs';
import type { IEditorMentionParticipant } from './editor-mentions';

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
  /** Позволяет форме отличить серверный снимок от ввода пользователя. По умолчанию совместимо с прежним поведением. */
  emitModelSync?: boolean;
  modelValue?: string;
  placeholder?: string;
  editable?: boolean;
  dataTestid?: string;
  uploadFn?: (file: File) => Promise<string>;
  lazyImages?: boolean;
  collaboration?: ITiptapCollaborationOptions | null;
  mediaSlider?: boolean;
  /** Компактные фотографии с изменением размера за углы, только для описания задачи. */
  resizableImages?: boolean;
  /** Проверяет вставку в ограниченное по размеру описание, не меняя другие редакторы. */
  maxPasteLength?: number;
  /** Список ограничен участниками проекта; включение независимо от его загрузки. */
  mentionParticipants?: IEditorMentionParticipant[];
  mentionsEnabled?: boolean;
}

export interface ITiptapMediaSliderItem {
  path: string;
  name: string;
}
