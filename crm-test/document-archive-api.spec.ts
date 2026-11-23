import { beforeEach, describe, expect, it, vi } from 'vitest';
import useDocuments from '@/api/documents';
import serverApi from '@/utils/api/server-api';

vi.mock('@/utils/api/server-api', () => ({
  default: { delete: vi.fn() }
}));

describe('Document archive client API', (): void => {
  beforeEach((): void => {
    vi.resetAllMocks();
    vi.mocked(serverApi.delete).mockResolvedValue({ id: 4, ban: true });
  });

  it.each([
    [undefined, '/documents/4/false'],
    [true, '/documents/4/false?archived=true'],
    [false, '/documents/4/false?archived=false']
  ] as const)(
    'preserves old calls and serializes explicit archived=%s',
    async (archived, url): Promise<void> => {
      await expect(
        useDocuments().bannedFiles({ id: 4, unpin: false, archived })
      ).resolves.toEqual({ id: 4, ban: true });
      expect(serverApi.delete).toHaveBeenCalledWith(url, { parsed: true });
    }
  );
});
