import { describe, expect, it } from 'bun:test';
import type { ModelComment } from '@pksep/zod-shared';
import {
  compareComments,
  mergeCommentTreeUpdate
} from '../src/components/Comments/utils/comment-tree';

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
  it('keeps pinned comments first in updated order after edits and unpinning', () => {
    const comments = [
      createComment('ordinary', {
        created_at: '2026-09-07',
        updated_at: '2026-09-08'
      }),
      createComment('pin-old', {
        is_pinned: true,
        created_at: '2026-09-01',
        updated_at: '2026-09-02'
      }),
      createComment('pin-new', {
        is_pinned: true,
        created_at: '2026-08-01',
        updated_at: '2026-09-06'
      })
    ];
    expect(
      [...comments].sort(compareComments).map(comment => comment.id)
    ).toEqual(['pin-new', 'pin-old', 'ordinary']);
    const edited = mergeCommentTreeUpdate(
      comments,
      createComment('pin-old', { is_pinned: true, updated_at: '2026-09-09' })
    );
    expect(edited.sort(compareComments)[0].id).toBe('pin-old');
  });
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
