import type { ICommentEditorSendPayload } from '../interfaces/interfaces';

/** Объединяет обычные и медиа-вложения из редактора в одну очередь загрузки. */
export const getCommentEditorFiles = (
  payload: ICommentEditorSendPayload
): File[] => {
  // YContentEditor разделяет документы и фото/видео, сервер принимает общий массив.
  const files = Array.from(payload.files || []);
  const mediaFiles = Array.from(payload.mediaFiles || []);

  return [...files, ...mediaFiles];
};
