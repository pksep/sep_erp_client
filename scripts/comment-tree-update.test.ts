import { describe, expect, it } from 'bun:test';
import type { ModelComment } from '@pksep/zod-shared';
import { mergeCommentTreeUpdate } from '../src/components/Comments/utils/comment-tree';

/**
 * Создаёт минимальную модель комментария для проверки обновления дерева.
 */
const createComment = (
  id: string,
  overrides: Partial<ModelComment> = {}
): ModelComment =>
  ({
    id,
    content: id,
    is_pinned: false,
    replies: [],
    replies_count: 0,
    ...overrides
  }) as ModelComment;

describe('mergeCommentTreeUpdate', () => {
  it('preserves loaded replies when pin response omits the thread', () => {
    const replies = [
      createComment('reply-1'),
      createComment('reply-2'),
      createComment('reply-3')
    ];
    const comments = [
      createComment('root', {
        replies,
        replies_count: 5
      })
    ];

    const [updated] = mergeCommentTreeUpdate(
      comments,
      createComment('root', {
        is_pinned: true,
        replies: [],
        replies_count: 0
      })
    );

    expect(updated.is_pinned).toBe(true);
    expect(updated.replies).toEqual(replies);
    expect(updated.replies_count).toBe(5);
  });

  it('updates a nested reply without losing its siblings', () => {
    const comments = [
      createComment('root', {
        replies: [
          createComment('reply-1'),
          createComment('reply-2', {
            replies: [createComment('nested')]
          })
        ],
        replies_count: 2
      })
    ];

    const [updated] = mergeCommentTreeUpdate(
      comments,
      createComment('nested', {
        is_pinned: true,
        replies: [],
        replies_count: 0
      })
    );

    expect(updated.replies).toHaveLength(2);
    expect(updated.replies[1].replies[0].is_pinned).toBe(true);
    expect(updated.replies_count).toBe(2);
  });
});
