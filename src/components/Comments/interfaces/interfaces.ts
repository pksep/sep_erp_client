import { ModelComment } from '@pksep/zod-shared';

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
