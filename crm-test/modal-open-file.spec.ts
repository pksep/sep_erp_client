import { BadGatewayError } from '@pksep/reqi';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';

const mocks = vi.hoisted(() => ({
  fetchFileById: vi.fn(),
  getLoadFile: vi.fn(),
  downloadFile: vi.fn(),
  showMessage: vi.fn()
}));

vi.mock('@/api/documents', () => ({ default: () => mocks }));
vi.mock('@/extensions/file/use-file', () => ({ default: () => mocks }));
vi.mock('@/stores/users', () => ({
  useUsersStore: () => ({
    getUsers: [],
    getAllUsers: async (): Promise<[]> => []
  })
}));
vi.mock('@/utils/helpers/show-message', async importOriginal => ({
  ...(await importOriginal<typeof import('@/utils/helpers/show-message')>()),
  showMessage: mocks.showMessage
}));
vi.mock('@/components/FileBase/NodeTable.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('@/components/Editor/ModalHistoryAction.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('print-js', () => ({ default: vi.fn() }));

enableAutoUnmount(afterEach);

const file = { id: 7, name: 'Чертёж.pdf', path: 'drawing.pdf', version: 1 };
const previewUrl = 'https://files.test/drawing.pdf';
const loadErrorMessage = 'Не удалось загрузить файл.';
const fileActions = ['OpenButton', 'DownloadButton', 'PrintButton'];

/** Открывает карточку с настоящими кнопками, без вложенных диалогов. */
function openCard(): ReturnType<typeof mount> {
  return mount(ModalOpenFile, {
    props: { open: true, parametrs: file.id },
    global: {
      directives: { permissionDisabled: {} },
      stubs: {
        ModalRight: { template: '<div><slot /></div>' },
        BaseModal: true,
        YPicture: true,
        YSliderModal: true
      }
    }
  });
}

describe('File card actions', (): void => {
  beforeEach((): void => {
    vi.resetAllMocks();
    mocks.fetchFileById.mockResolvedValue(file);
    mocks.getLoadFile.mockResolvedValue(previewUrl);
  });

  it('enables supported actions after the file URL is verified', async (): Promise<void> => {
    const metadata = Promise.withResolvers<typeof file>();
    const preview = Promise.withResolvers<string>();
    mocks.fetchFileById.mockReturnValueOnce(metadata.promise);
    mocks.getLoadFile.mockReturnValueOnce(preview.promise);
    const wrapper = openCard();
    const buttons = fileActions.map(action =>
      wrapper.get<HTMLButtonElement>(
        `[data-testid="ModalOpenFile-Buttons-${action}"]`
      )
    );

    expect(buttons.map(button => button.element.disabled)).toEqual([
      true,
      true,
      true
    ]);

    metadata.resolve(file);
    await flushPromises();
    expect(mocks.getLoadFile).toHaveBeenCalledWith(file.path, 'pdf');
    expect(buttons.map(button => button.element.disabled)).toEqual([
      true,
      true,
      true
    ]);
    await buttons[1].trigger('click');
    expect(mocks.downloadFile).not.toHaveBeenCalled();

    preview.resolve(previewUrl);
    await flushPromises();
    expect(buttons.map(button => button.element.disabled)).toEqual([
      false,
      false,
      false
    ]);
    await buttons[1].trigger('click');
    expect(mocks.downloadFile).toHaveBeenCalledWith(file.path, file.name);
    expect(mocks.showMessage).not.toHaveBeenCalled();
  });

  it.each(['dxf', 'mp4'])(
    'allows downloading %s while opening and printing are disabled',
    async (extension): Promise<void> => {
      mocks.fetchFileById.mockResolvedValueOnce({
        ...file,
        name: `Чертёж.${extension}`,
        path: `drawing.${extension}`
      });
      const wrapper = openCard();
      await flushPromises();

      expect(
        fileActions.map(
          action =>
            wrapper.get<HTMLButtonElement>(
              `[data-testid="ModalOpenFile-Buttons-${action}"]`
            ).element.disabled
        )
      ).toEqual([true, false, true]);
    }
  );

  it('enables opening a verified image', async (): Promise<void> => {
    const image = { ...file, name: 'Чертёж.PNG', path: 'drawing.png' };
    mocks.fetchFileById.mockResolvedValueOnce(image);
    const wrapper = openCard();
    await flushPromises();

    expect(mocks.getLoadFile).toHaveBeenCalledWith(image.path, 'img');
    expect(
      wrapper.get<HTMLButtonElement>(
        '[data-testid="ModalOpenFile-Buttons-OpenButton"]'
      ).element.disabled
    ).toBe(false);
  });

  it.each([
    { source: 'metadata', error: new BadGatewayError('Bad Gateway') },
    { source: 'metadata', error: new DOMException('Cancelled', 'AbortError') },
    { source: 'file', error: new Error('Failed to fetch') },
    { source: 'file', error: null }
  ])(
    'reports a failed $source load and keeps the actions disabled',
    async ({ source, error }): Promise<void> => {
      if (source === 'metadata') {
        mocks.fetchFileById.mockRejectedValueOnce(error);
      } else if (error) {
        mocks.getLoadFile.mockRejectedValueOnce(error);
      } else {
        mocks.getLoadFile.mockResolvedValueOnce(null);
      }

      const wrapper = openCard();
      await flushPromises();

      expect(mocks.showMessage).toHaveBeenCalledOnce();
      expect(mocks.showMessage).toHaveBeenCalledWith('', loadErrorMessage, 'e');
      expect(
        wrapper.get('[data-testid="ModalOpenFile-PreviewError"] span').text()
      ).toBe(loadErrorMessage);
      expect(
        wrapper.find('[data-testid="ModalOpenFile-Buttons-Pictire"]').exists()
      ).toBe(false);
      for (const action of fileActions) {
        expect(
          wrapper.get<HTMLButtonElement>(
            `[data-testid="ModalOpenFile-Buttons-${action}"]`
          ).element.disabled
        ).toBe(true);
      }
    }
  );

  it('retries the file load from the preview error without reopening the card', async (): Promise<void> => {
    const retry = Promise.withResolvers<string>();
    mocks.getLoadFile
      .mockResolvedValueOnce(null)
      .mockReturnValueOnce(retry.promise);
    const wrapper = openCard();
    await flushPromises();

    const error = wrapper.get('[data-testid="ModalOpenFile-PreviewError"]');
    const button = error.get('[data-testid="ModalOpenFile-RetryLoadButton"]');
    expect(error.element.children[1]).toBe(button.element);
    expect(button.text()).toBe('Повторить загрузку');
    await button.trigger('click');
    await flushPromises();

    const download = wrapper.get<HTMLButtonElement>(
      '[data-testid="ModalOpenFile-Buttons-DownloadButton"]'
    );
    expect(mocks.getLoadFile).toHaveBeenCalledTimes(2);
    expect(download.element.disabled).toBe(true);
    expect(
      wrapper.find('[data-testid="ModalOpenFile-PreviewError"]').exists()
    ).toBe(false);

    retry.resolve(previewUrl);
    await flushPromises();
    expect(download.element.disabled).toBe(false);
    expect(mocks.showMessage).toHaveBeenCalledOnce();
  });

  it('ignores a late failure after the card is closed and opened again', async (): Promise<void> => {
    const previous = Promise.withResolvers<string>();
    mocks.getLoadFile.mockReturnValueOnce(previous.promise);
    const wrapper = openCard();
    await flushPromises();
    expect(mocks.getLoadFile).toHaveBeenCalledOnce();

    await wrapper.setProps({ open: false });
    await wrapper.setProps({ open: true });
    await flushPromises();
    previous.reject(new Error('Failed to fetch'));
    await flushPromises();

    expect(mocks.getLoadFile).toHaveBeenCalledTimes(2);
    expect(
      wrapper.find('[data-testid="ModalOpenFile-PreviewError"]').exists()
    ).toBe(false);
    expect(
      wrapper.get<HTMLButtonElement>(
        '[data-testid="ModalOpenFile-Buttons-DownloadButton"]'
      ).element.disabled
    ).toBe(false);
    expect(mocks.showMessage).not.toHaveBeenCalled();
  });
});
