import { beforeEach, describe, expect, it, vi } from 'vitest';
import useDocuments from '@/api/documents';
import serverApi from '@/utils/api/server-api';

vi.mock('@/utils/api/server-api', () => ({
  default: { post: vi.fn(), get: vi.fn(), delete: vi.fn() }
}));

describe('Document folder creation client API', (): void => {
  beforeEach((): void => {
    vi.resetAllMocks();
    vi.mocked(serverApi.post).mockResolvedValue({
      id: 1,
      name: 'Чертежи',
      parent_id: null,
      owner_id: 17,
      ban: false
    });
  });

  it.each([
    { selected: undefined, expected: [] },
    { selected: [], expected: [] },
    { selected: [2, 3], expected: [2, 3] }
  ])(
    'creates folder and access in one request for $selected',
    async ({ selected, expected }): Promise<void> => {
      const created = await useDocuments().createFolder('Чертежи', selected);
      expect(created).toEqual({
        id: 1,
        name: 'Чертежи',
        parent_id: null,
        owner_id: 17,
        ban: false,
        files_count: 0,
        access_user_ids: expected,
        can_edit: true
      });
      expect(serverApi.post).toHaveBeenCalledOnce();
      expect(serverApi.post).toHaveBeenCalledWith(
        '/documents/folders',
        { name: 'Чертежи', access_user_ids: expected },
        { parsed: true }
      );
    }
  );

  it('returns a created child without assigning a separate access list', async (): Promise<void> => {
    vi.mocked(serverApi.post).mockResolvedValue({
      id: 2,
      name: 'Вложенная',
      parent_id: 9,
      owner_id: 17,
      ban: false
    });

    await expect(
      useDocuments().createFolder('Вложенная', [], 9)
    ).resolves.toMatchObject({
      id: 2,
      parent_id: 9,
      files_count: 0,
      access_user_ids: [],
      can_edit: true
    });
    expect(serverApi.post).toHaveBeenCalledWith(
      '/documents/folders',
      { name: 'Вложенная', access_user_ids: [], parent_id: 9 },
      { parsed: true }
    );
  });

  it.each([
    undefined,
    null,
    {},
    { id: -1, name: 'Чертежи', parent_id: null },
    { id: 1, name: '', parent_id: null },
    { id: 1, name: 'Чертежи', parent_id: 3 }
  ])(
    'rejects an unconfirmed folder creation result %j',
    async (result): Promise<void> => {
      vi.mocked(serverApi.post).mockResolvedValue(result);

      await expect(useDocuments().createFolder('Чертежи')).rejects.toThrow(
        'Некорректный результат создания папки'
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
