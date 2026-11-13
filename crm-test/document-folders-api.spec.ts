import { beforeEach, describe, expect, it, vi } from 'vitest';
import useDocuments from '@/api/documents';
import serverApi from '@/utils/api/server-api';

vi.mock('@/utils/api/server-api', () => ({
  default: { post: vi.fn() }
}));

describe('Document folder creation client API', (): void => {
  beforeEach((): void => {
    vi.resetAllMocks();
    vi.mocked(serverApi.post).mockResolvedValue({ id: 1 });
  });

  it.each([
    { selected: undefined, expected: [] },
    { selected: [], expected: [] },
    { selected: [2, 3], expected: [2, 3] }
  ])(
    'creates folder and access in one request for $selected',
    async ({ selected, expected }): Promise<void> => {
      await useDocuments().createFolder('Чертежи', selected);
      expect(serverApi.post).toHaveBeenCalledOnce();
      expect(serverApi.post).toHaveBeenCalledWith(
        '/documents/folders',
        { name: 'Чертежи', access_user_ids: expected },
        { parsed: true }
      );
    }
  );
});
