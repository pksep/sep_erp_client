import type { ModelComment } from '@pksep/zod-shared';

/** Сначала закреплённые по обновлению, затем обычные по времени создания. */
export const compareComments = (
  left: ModelComment,
  right: ModelComment
): number => {
  const pinnedOrder =
    Number(Boolean(right.is_pinned)) - Number(Boolean(left.is_pinned));
  if (pinnedOrder) return pinnedOrder;
  const leftDate = left.is_pinned
    ? left.updated_at || left.created_at
    : left.created_at;
  const rightDate = right.is_pinned
    ? right.updated_at || right.created_at
    : right.created_at;
  return new Date(rightDate).getTime() - new Date(leftDate).getTime();
};

/**
 * Объединяет частичный ответ мутации с уже загруженным комментарием.
 * @param current Текущее полное состояние комментария.
 * @param update Ответ операции редактирования или закрепления.
 * @returns Комментарий с обновлёнными полями и сохранённой веткой ответов.
 */
const mergeCommentUpdate = (
  current: ModelComment,
  update: ModelComment
): ModelComment => {
  // Сервер pin/unpin нормализует отсутствующую ветку в пустой массив.
  return {
    ...current,
    ...update,
    replies: current.replies,
    replies_count: current.replies_count
  };
};

/**
 * Рекурсивно обновляет комментарий в корне или на любой глубине ответов.
 * @param comments Текущее дерево комментариев.
 * @param update Ответ серверной мутации.
 * @returns Новое дерево без потери соседних и вложенных ответов.
 */
export const mergeCommentTreeUpdate = (
  comments: ModelComment[],
  update: ModelComment
): ModelComment[] =>
  comments.map(comment => {
    if (comment.id === update.id) {
      return mergeCommentUpdate(comment, update);
    }

    // Закрепляться может не только корневой комментарий, но и вложенный ответ.
    return {
      ...comment,
      replies: mergeCommentTreeUpdate(comment.replies || [], update)
    };
  });
