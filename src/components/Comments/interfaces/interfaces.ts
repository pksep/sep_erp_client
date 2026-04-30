import { ModelComment } from '@pksep/zod-shared';

export interface ICommentItemEmit {
  (e: 'unmount-reply', params: ICommentsUnmountReplyEmitParams): void;
}

export interface ICommentsUnmountReplyEmitParams {
  content: string;
  threadId: string;
  answerCommentId?: string;
  files?: File[];
}

export interface ICommentsContentEmit {
  (e: 'unmount-reply', params: ICommentsUnmountReplyEmitParams): void;
  (e: 'unmount-paginate'): void;
  (e: 'unmount-change-first-comment', comment: ModelComment | null): void;
}
