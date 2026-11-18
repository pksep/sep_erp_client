import { beforeEach, describe, expect, it, vi } from 'vitest';
import useDocuments from '@/api/documents';
import serverApi from '@/utils/api/server-api';

vi.mock('@/utils/api/server-api', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn() }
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

  it.each([
    { parentId: undefined, all: false, query: 'archived=false' },
    { parentId: 9, all: false, query: 'archived=false&parent_id=9' },
    {
      parentId: undefined,
      all: true,
      query: 'archived=false&include_nested=true'
    }
  ])(
    'loads folders with scope $query',
    async ({ parentId, all, query }): Promise<void> => {
      vi.mocked(serverApi.get).mockResolvedValue([]);

      await useDocuments().fetchFolders(false, parentId, all);

      expect(serverApi.get).toHaveBeenCalledWith(
        `/documents/folders?${query}`,
        {
          parsed: true
        }
      );
    }
  );

  it('removes the confirmed membership and accepts a null destination', async (): Promise<void> => {
    const result = { document_id: 1, folder_id: null, previous_folder_id: 9 };
    vi.mocked(serverApi.delete).mockResolvedValue(result);

    await expect(useDocuments().removeFileFromFolder(9, 1)).resolves.toEqual(
      result
    );

    expect(serverApi.delete).toHaveBeenCalledOnce();
    expect(serverApi.delete).toHaveBeenCalledWith(
      '/documents/folders/9/files/1',
      { parsed: true }
    );
  });

  it.each([
    undefined,
    'ok',
    {},
    { document_id: 2, folder_id: null, previous_folder_id: 9 },
    { document_id: 1, folder_id: 8, previous_folder_id: 9 },
    { document_id: 1, folder_id: null, previous_folder_id: 8 }
  ])(
    'rejects an unconfirmed file removal result %j',
    async (result): Promise<void> => {
      vi.mocked(serverApi.delete).mockResolvedValue(result);

      await expect(useDocuments().removeFileFromFolder(9, 1)).rejects.toThrow(
        'Некорректный результат переноса файла'
      );
    }
  );
});
