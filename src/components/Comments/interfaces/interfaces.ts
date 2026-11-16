import { ActionEntityTypes, ModelComment } from '@pksep/zod-shared';
import type { IEditorMentionParticipant } from '@/components/TiptapEditor/interface/editor-mentions';

export interface ICommentsPanelProps {
  entityId: number;
  entityType: ActionEntityTypes;
  active?: boolean;
  readOnly?: boolean;
  mentionParticipants?: IEditorMentionParticipant[];
  /** Селектор предка, если список прокручивается вместе с внешним окном. */
  scrollContainerSelector?: string;
}

export interface ICommentsContentProps {
  /** Без селектора сохраняется собственная прокрутка списка комментариев. */
  scrollContainerSelector?: string;
}

export interface ICommentsPanelEmit {
  (e: 'unmount-change-first-comment', comment: ModelComment | null): void;
}

export interface ICommentItemEmit {
  (e: 'unmount-reply', params: ICommentsUnmountReplyEmitParams): void;
}

export interface ICommentEditorSendPayload {
  content?: string;
  files?: File[] | FileList;
  mediaFiles?: File[] | FileList;
  threadId?: string;
  answerCommentId?: string;
}

/** Публичные методы редактора, используемые формами комментария и ответа. */
export interface ICommentEditorExposed {
  addSpanLink: (content: string, attrs?: Record<string, string>) => void;
  queueAttachFiles: (
    files: File[] | FileList,
    onlyMedia: boolean
  ) => Promise<void>;
}

export interface ICommentsUnmountReplyEmitParams
  extends ICommentEditorSendPayload {
  content: string;
  threadId: string;
}

export interface ICommentsContentEmit {
  (e: 'unmount-reply', params: ICommentsUnmountReplyEmitParams): void;
  (e: 'unmount-paginate'): void;
  (e: 'unmount-change-first-comment', comment: ModelComment | null): void;
}
