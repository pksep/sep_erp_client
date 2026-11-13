import { beforeEach, describe, expect, it, vi } from 'vitest';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { useNotificationsStore } from '@/stores/notifications';

const writeText = vi.fn();

beforeEach((): void => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText }
  });
});

describe('Clipboard notifications', (): void => {
  it.each([
    { options: undefined, type: 'i', title: 'Уведомление' },
    { options: { successType: 's' }, type: 's', title: 'Успешно' }
  ] as const)(
    'preserves clipboard copying and shows $type notification',
    async ({ options, type, title }): Promise<void> => {
      const store = useNotificationsStore();
      await copyToClipboard(
        'https://erp.test/files?folderId=1',
        'Ссылка на папку',
        'скопирована',
        options
      );

      expect(writeText).toHaveBeenCalledWith(
        'https://erp.test/files?folderId=1'
      );
      expect(store.getUserActionNotified).toHaveLength(1);
      expect(store.getUserActionNotified[0]).toMatchObject({
        type,
        title,
        message: 'Ссылка на папку скопирована'
      });
    }
  );

  it('shows only an error when clipboard writing fails', async (): Promise<void> => {
    const store = useNotificationsStore();
    writeText.mockRejectedValueOnce(new Error('Clipboard denied'));
    await copyToClipboard(
      'https://erp.test/files?folderId=1',
      'Ссылка на папку',
      'скопирована',
      { successType: 's' }
    );

    expect(store.getUserActionNotified).toHaveLength(1);
    expect(store.getUserActionNotified[0].type).toBe('e');
  });
});
