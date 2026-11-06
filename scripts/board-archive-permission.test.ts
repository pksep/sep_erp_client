import { describe, expect, it } from 'bun:test';
import { getBoardRequestAction } from '../src/utils/permissions/board-request-action';

it('reads board card comment counters with project view permission', (): void => {
  expect(getBoardRequestAction('POST', '/tasks/comment-counters')).toBe('view');
});

describe('board archive permissions', () => {
  it('uses update permission for restoring existing boards and tasks', (): void => {
    expect(getBoardRequestAction('POST', '/boards/1/restore')).toBe('update');
    expect(getBoardRequestAction('POST', '/tasks/67/restore')).toBe('update');
  });

  it('preserves create permission for new entities and other POST actions', (): void => {
    expect(getBoardRequestAction('POST', '/projects/1/boards')).toBe('create');
    expect(getBoardRequestAction('POST', '/columns/10/tasks')).toBe('create');
    expect(getBoardRequestAction('POST', '/tasks/67/time-entries')).toBe(
      'create'
    );
  });

  it('preserves read, update and archive permission mapping', (): void => {
    expect(getBoardRequestAction(undefined, '/tasks/67')).toBe('view');
    expect(getBoardRequestAction('GET', '/tasks/67')).toBe('view');
    expect(getBoardRequestAction('PUT', '/tasks/67')).toBe('update');
    expect(getBoardRequestAction('PATCH', '/tasks/67/move')).toBe('update');
    expect(getBoardRequestAction('DELETE', '/tasks/67')).toBe('archive');
  });
});
