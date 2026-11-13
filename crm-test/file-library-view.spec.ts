import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
  DocumentsSchema,
  FileCategory,
  FileType,
  ModuleIncludeForDocumentEnum,
  type ModelDocuments
} from '@pksep/zod-shared';
import type { LocationQueryRaw, Router } from 'vue-router';
import BaseFile from '@/views/File/BaseFile.vue';
import type { TFileDragTestTransfer } from './interface/file-drag';
import { FILE_CARD_DRAG_TYPE } from '@/components/FileBase/extenstions/file-drag';
import FileImageCard from '@/components/FileBase/FileImageCard.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import FileLoader from '@/UI/FileLoader.vue';
import DropZone from '@/UI/DropZone.vue';
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import FileFolderEdit from '@/components/FileBase/FileFolderEdit.vue';
import type { IFileFolder } from '@/components/FileBase/interfaces/file-folder';
import FileImageList from '@/components/FileBase/FileImageList.vue';
import { usePermissionsStore } from '@/stores/permissions';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { permissions } from './native-fixture';

const api = vi.hoisted(() => ({
  fetchFilesByParams: vi.fn(),
  fetchFileById: vi.fn(),
  bannedFiles: vi.fn(),
  createFolder: vi.fn(),
  fetchRootFolders: vi.fn(),
  fetchFolderById: vi.fn(),
  fetchFolderFiles: vi.fn(),
  updateFolder: vi.fn(),
  archiveFolder: vi.fn(),
  fetchGetAllUsers: vi.fn(),
  moveFileToFolder: vi.fn(),
  checkNameUniq: vi.fn(),
  pushDocuments: vi.fn()
}));

vi.mock('@/api/users', () => ({ default: () => api }));

vi.mock('@/api/documents', () => ({ default: () => api }));
vi.mock('@/components/FileBase/NodeTable.vue', () => ({
  default: { name: 'NodeTable', template: '<aside>Принадлежность</aside>' }
}));
vi.mock('@/components/FileBase/Assign.vue', () => ({
  default: { name: 'Assign', props: ['modelValue'], template: '<div />' }
}));
vi.mock('@/components/FileBase/ModalOpenFile.vue', () => ({
  __esModule: true,
  default: {
    name: 'ModalOpenFile',
    props: ['open', 'parametrs'],
    template: '<div :data-open="open" :data-file-id="parametrs?.id" />'
  }
}));

enableAutoUnmount(afterEach);

/** Возвращает обычный серверный документ с реальной датой для таблицы. */
function fileDocument(
  id: number,
  ban = false
): ModelDocuments & { updatedAt: string } {
  return {
    ...DocumentsSchema.parse({
      id,
      name: `Изображение ${id}.jpg`,
      path: `fixture/${id}.jpg`,
      responsible_user_id: null,
      ban
    }),
    updatedAt: '2026-07-26T12:00:00.000Z'
  };
}

beforeEach((): void => {
  vi.resetAllMocks();
  // Просмотрщик внутри формы использует браузерный MediaQueryList даже закрытым.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (media: string): MediaQueryList => ({
      media,
      matches: false,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: (): boolean => false
    })
  });
  // В jsdom нет hit testing; настоящее позиционирование меню проверяется в браузере.
  Object.defineProperty(document, 'elementFromPoint', {
    configurable: true,
    value: (): Element | null => null
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn()
  });
  api.fetchFilesByParams.mockResolvedValue({
    rows: [fileDocument(1), fileDocument(2)],
    count: 2
  });
  api.fetchFileById.mockImplementation(
    async (id: number): Promise<ModelDocuments> => fileDocument(id)
  );
  api.bannedFiles.mockResolvedValue(fileDocument(2, true));
  api.createFolder.mockResolvedValue(undefined);
  api.moveFileToFolder.mockResolvedValue({
    document_id: 1,
    folder_id: 2,
    previous_folder_id: null
  });
  api.fetchRootFolders.mockResolvedValue([]);
  api.fetchFolderById.mockResolvedValue(folder(1));
  api.fetchFolderFiles.mockResolvedValue({ rows: [], count: 0 });
  api.checkNameUniq.mockResolvedValue(0);
  api.pushDocuments.mockResolvedValue([fileDocument(7)]);
  api.fetchGetAllUsers.mockResolvedValue([
    { id: 2, initial: 'Иванов', login: 'ivanov', tabel: '002' }
  ]);
  api.updateFolder.mockImplementation(async (id, data) => ({
    ...folder(id),
    ...data
  }));
  api.archiveFolder.mockImplementation(async (id, ban) => ({
    ...folder(id),
    ban
  }));
});

/** Монтирует настоящую страницу с router, правами и API на границе сети. */
async function page(
  category?: FileCategory,
  query: LocationQueryRaw = {}
): Promise<{
  wrapper: ReturnType<typeof mount>;
  router: Router;
}> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ name: 'files', path: '/files', component: BaseFile }]
  });
  await router.push({
    name: 'files',
    query: { fileQ: 'Изображение', fileCategory: category, ...query }
  });
  await router.isReady();
  const pinia = permissions();
  usePermissionsStore().$patch({
    _permissionKeys: [
      'files.library:view',
      'files.library:create',
      'files.library:update',
      'files.library:archive'
    ]
  });
  const wrapper = mount(BaseFile, {
    attachTo: globalThis.document.body,
    global: {
      plugins: [pinia, router],
      directives: { permissionDisabled: vPermissionDisabled },
      mocks: { $tt: (key: string): string => key },
      stubs: { teleport: true }
    }
  });
  await flushPromises();

  return { wrapper, router };
}

describe('File library view query', (): void => {
  it.each([
    { value: 'grid', expected: 'grid' },
    { value: 'list', expected: 'list' },
    { value: undefined, expected: 'list' },
    { value: null, expected: 'list' },
    { value: 'unknown', expected: 'list' },
    { value: ['grid', 'list'], expected: 'list' }
  ])(
    'restores the initial view from $value',
    async ({ value, expected }): Promise<void> => {
      const { wrapper } = await page(undefined, { viewMode: value });

      expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe(expected);
      expect(wrapper.findComponent(FileImageList).exists()).toBe(
        expected === 'grid'
      );
      expect(
        wrapper
          .get(
            `[data-testid="BaseFile-ViewSwitch-Item${expected === 'grid' ? 0 : 1}"]`
          )
          .classes()
      ).toContain('switch-yui-kit-active');
      expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
      if (expected === 'grid')
        expect(api.fetchRootFolders).toHaveBeenCalledTimes(1);
    }
  );

  it('saves both modes, preserves other query parameters and restores a reopened link', async (): Promise<void> => {
    const first = await page(FileCategory.noTies, {
      fileType: FileType.MD,
      custom: 'keep'
    });
    await first.wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    const savedQuery = { ...first.router.currentRoute.value.query };

    expect(savedQuery).toMatchObject({
      viewMode: 'grid',
      fileQ: 'Изображение',
      fileCategory: FileCategory.noTies,
      fileType: FileType.MD,
      custom: 'keep'
    });
    first.wrapper.unmount();
    const reopened = await page(undefined, savedQuery);

    expect(reopened.wrapper.getComponent(FileWindow).props('viewMode')).toBe(
      'grid'
    );
    await reopened.wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(reopened.router.currentRoute.value.query).toEqual({
      ...savedQuery,
      viewMode: 'list'
    });
  });

  it('follows browser history without refetching files or losing checked cards', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, { viewMode: 'grid' });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);
    await router.push({
      name: 'files',
      query: { ...router.currentRoute.value.query, viewMode: 'list' }
    });
    await flushPromises();
    expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe('list');

    router.back();
    await flushPromises();
    expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe('grid');
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    expect(
      wrapper.get('[data-testid="BaseFile-ViewSwitch-Item0"]').classes()
    ).toContain('switch-yui-kit-active');

    router.forward();
    await flushPromises();
    expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe('list');
    expect(
      wrapper.get('[data-testid="BaseFile-ViewSwitch-Item1"]').classes()
    ).toContain('switch-yui-kit-active');
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
  });

  it.each([
    { value: 'list', expected: 'list' },
    { value: undefined, expected: 'grid' }
  ])(
    'opens a folder in $expected mode when viewMode is $value',
    async ({ value, expected }): Promise<void> => {
      const { wrapper, router } = await page(undefined, {
        folderId: '1',
        viewMode: value
      });

      expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe(expected);
      expect(router.currentRoute.value.query.folderId).toBe('1');
      expect(api.fetchFolderById).toHaveBeenCalledWith(1);
      expect(api.fetchFolderFiles).toHaveBeenCalledTimes(1);
      expect(api.fetchFilesByParams).not.toHaveBeenCalled();

      if (expected === 'grid') {
        await wrapper
          .get('.base-file-page__folder-heading button')
          .trigger('click');
        await flushPromises();

        expect(router.currentRoute.value.query.folderId).toBeUndefined();
        expect(router.currentRoute.value.query.viewMode).toBe('grid');
        expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe('grid');
      }
    }
  );

  it('merges a view change with a simultaneous filter change', async (): Promise<void> => {
    const { wrapper, router } = await page();

    // Два быстрых действия должны попасть в один URL, сохранив поисковую строку.
    await Promise.all([
      wrapper.get('[data-testid="BaseFile-ViewSwitch-Item0"]').trigger('click'),
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Switch-Item1"]')
        .trigger('click')
    ]);
    await flushPromises();

    expect(router.currentRoute.value.query).toMatchObject({
      viewMode: 'grid',
      fileCategory: FileCategory.ban,
      fileQ: 'Изображение'
    });
    expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe('grid');
  });
});

describe('File library display modes', () => {
  it('keeps direct upload in the table and offers two actions in the grid', async (): Promise<void> => {
    const { wrapper } = await page();
    const fileClick = vi.spyOn(HTMLInputElement.prototype, 'click');

    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    expect(fileClick).toHaveBeenCalledTimes(1);
    expect(fileClick.mock.contexts[0].type).toBe('file');
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');

    const menu = wrapper.get('[data-testid="BaseFile-AddFile-Menu"]');

    expect(menu.isVisible()).toBe(true);
    expect(menu.text()).toContain('Загрузить файл');
    expect(menu.text()).toContain('Создать папку');
    expect(fileClick).toHaveBeenCalledTimes(1);
    await wrapper
      .get('[data-testid="BaseFile-AddFile-Upload"]')
      .trigger('click');
    expect(fileClick).toHaveBeenCalledTimes(2);
    await flushPromises();
    expect(
      wrapper
        .get('[data-testid="BaseFile-AddFile"]')
        .attributes('aria-expanded')
    ).toBe('false');
    fileClick.mockRestore();
  });

  it('creates a named folder once and prevents closing during the request', async (): Promise<void> => {
    const { wrapper } = await page();

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    const input = wrapper.get(
      '[data-testid="BaseFile-CreateFolder-Name-Input"]'
    );
    const save = wrapper.get('[data-testid="BaseFile-CreateFolder-Save"]');

    expect(save.attributes('disabled')).toBeDefined();
    await input.setValue('   ');
    expect(save.attributes('disabled')).toBeDefined();
    await input.setValue('  Чертежи  ');

    let resolveCreate: () => void;
    api.createFolder.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          resolveCreate = resolve;
        })
    );
    await save.trigger('click');
    await save.trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder"]')
      .trigger('cancel');
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      true
    );
    expect(api.createFolder).toHaveBeenCalledTimes(1);
    expect(api.createFolder).toHaveBeenCalledWith('Чертежи');
    expect(save.attributes('disabled')).toBeDefined();
    api.fetchRootFolders.mockResolvedValue([folder(9)]);
    resolveCreate!();
    await flushPromises();
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card9"]').exists()).toBe(
      true
    );
  });

  it('keeps the folder name after a failed request and allows retrying', async (): Promise<void> => {
    const { wrapper } = await page();

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="BaseFile-CreateFolder-Name-Input"]'
    );

    await input.setValue('Чертежи');
    api.createFolder.mockRejectedValueOnce(new Error('Offline'));
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Save"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="BaseFile-CreateFolder-Error"]').text()
    ).toContain('Не удалось создать папку');
    expect(input.element.value).toBe('Чертежи');
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Save"]')
      .trigger('click');
    await flushPromises();
    expect(api.createFolder).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      false
    );
  });

  it('closes the action menu with Escape and cancels creation without a request', async (): Promise<void> => {
    const { wrapper } = await page();

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    const add = wrapper.get('[data-testid="BaseFile-AddFile"]');

    await add.trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-Menu"]')
      .trigger('keydown', { key: 'Escape' });
    expect(add.attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(add.element);
    await add.trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Cancel"]')
      .trigger('click');
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      false
    );
    expect(api.createFolder).not.toHaveBeenCalled();
  });

  it('disables grid creation when the user lacks library create permission', async (): Promise<void> => {
    const { wrapper } = await page();

    usePermissionsStore().$patch({ _permissionKeys: ['files.library:view'] });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper
        .get('[data-testid="BaseFile-AddFile"]')
        .attributes('aria-disabled')
    ).toBe('true');
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    expect(
      wrapper
        .get('[data-testid="BaseFile-AddFile"]')
        .attributes('aria-expanded')
    ).toBe('false');
    expect(api.createFolder).not.toHaveBeenCalled();
  });

  it('switches the same files without requests and hides ownership only in grid mode', async (): Promise<void> => {
    const { wrapper, router } = await page();
    const table = wrapper.get(
      '[data-testid="BaseFile-FileWindow-Table-Wrapper"]'
    );
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Table-TableRow-0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('Принадлежность');

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(table.isVisible()).toBe(false);
    expect(wrapper.findAllComponents(FileImageList)).toHaveLength(1);
    expect(wrapper.text()).not.toContain('Принадлежность');
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(table.isVisible()).toBe(true);
    expect(wrapper.text()).toContain('Принадлежность');
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
    expect(api.fetchFilesByParams).toHaveBeenCalledWith(
      expect.objectContaining({ searchString: 'Изображение', rootOnly: true })
    );
    expect(router.currentRoute.value.query.fileQ).toBe('Изображение');
  });

  it('opens and assigns the clicked file, then archives only after the existing confirmation', async (): Promise<void> => {
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Open"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper
        .get('[data-testid="BaseFile-ModalOpenFile"]')
        .attributes('data-file-id')
    ).toBe('1');
    expect(
      wrapper
        .get('[data-testid="BaseFile-ModalOpenFile"]')
        .attributes('data-open')
    ).toBe('true');

    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card2-Assign"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.getComponent({ name: 'Assign' }).props('modelValue').id
    ).toBe(2);

    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card2-Archive"]')
      .trigger('click');
    await flushPromises();
    expect(api.bannedFiles).not.toHaveBeenCalled();
    expect(
      wrapper.get('[data-testid="BaseFile-BanDialog-Content-Text"]').text()
    ).toContain('Изображение 2.jpg');
    await wrapper
      .get('[data-testid="BaseFile-BanDialog-Content-Buttons-Yes"]')
      .trigger('click');
    await flushPromises();
    expect(api.bannedFiles).toHaveBeenCalledWith({ id: 2, unpin: false });
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card2"]').exists()
    ).toBe(false);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(true);
  });

  it('preserves archive filtering and resets selection when the filter changes', async (): Promise<void> => {
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);
    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(1, true)],
      count: 1
    });
    api.fetchFileById.mockResolvedValue(fileDocument(1, true));
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Switch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filterOptions: { category: FileCategory.ban, typeFile: null },
        page: 0
      })
    );
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(false);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Archive"]')
        .text()
    ).toContain('Вернуть из архива');
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Archive"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="BaseFile-BanDialog-Content-Text"]').text()
    ).toContain('вернуть из архива');
  });

  it('deduplicates pagination and completes it when the view changes during the request', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 2
    });
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    let complete: (value: {
      rows: ReturnType<typeof fileDocument>[];
      count: number;
    }) => void;
    api.fetchFilesByParams.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    const loadMore = wrapper.get(
      '[data-testid="BaseFile-FileWindow-Grid-LoadMore"]'
    );
    await loadMore.trigger('click');
    await loadMore.trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    complete!({ rows: [fileDocument(2)], count: 2 });
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card2"]').exists()
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(2);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1 })
    );
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-LoadMore"]').exists()
    ).toBe(false);
  });

  it('loads the next page from the inner YUI scroll area', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 2
    });
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    const scroller = wrapper.get(
      '[data-testid="BaseFile-FileWindow-Grid-ScrollWrapper"] .scroll-wrapper__slot'
    );

    // jsdom не вычисляет геометрию: воспроизводим достижение низа прокрутки.
    Object.defineProperties(scroller.element, {
      scrollHeight: { configurable: true, value: 800 },
      clientHeight: { configurable: true, value: 200 },
      scrollTop: { configurable: true, value: 600 }
    });
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(2)],
      count: 2
    });
    await scroller.trigger('scroll');
    await flushPromises();

    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1 })
    );
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card2"]').exists()
    ).toBe(true);
  });

  it('retries the failed next page without duplicating the loaded cards', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 2
    });
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    api.fetchFilesByParams.mockRejectedValueOnce(new Error('Offline'));
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-LoadMore"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(true);
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(2)],
      count: 2
    });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Refresh"]')
      .trigger('click');
    await flushPromises();
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1 })
    );
    expect(
      wrapper.findAll('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
    ).toHaveLength(1);
    expect(
      wrapper.findAll('[data-testid="BaseFile-FileWindow-Grid-Card2"]')
    ).toHaveLength(1);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Error"]').exists()
    ).toBe(false);
  });

  it('keeps uploaded files in both views and uses the actual archived status from an initial URL', async (): Promise<void> => {
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    wrapper.getComponent(FileWindow).vm.addedDocument([fileDocument(3)]);
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card3"]').exists()
    ).toBe(true);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="BaseFile-FileWindow-Table-TableRow-2"]').text()
    ).toContain('Изображение 3.jpg');

    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(1, true)],
      count: 1
    });
    api.fetchFileById.mockResolvedValue(fileDocument(1, true));
    // При начальном URL событие смены категории ещё не отправлялось.
    const second = await page(FileCategory.ban);
    await second.wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await second.wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Archive"]')
      .trigger('click');
    await flushPromises();
    expect(
      second.wrapper
        .get('[data-testid="BaseFile-BanDialog-Content-Text"]')
        .text()
    ).toContain('вернуть из архива');
  });

  it('keeps the table and checkbox column in the existing modal picker', async (): Promise<void> => {
    const { router } = await page();
    const window = mount(FileWindow, {
      props: { inModal: true, viewMode: 'grid' },
      global: {
        plugins: [permissions(), router],
        directives: { permissionDisabled: vPermissionDisabled },
        mocks: { $tt: (key: string): string => key },
        stubs: { teleport: true }
      }
    });
    await flushPromises();
    expect(window.findComponent(FileImageList).exists()).toBe(false);
    expect(
      window.get('[data-testid="FileWindow-Table-Wrapper"]').isVisible()
    ).toBe(true);
    expect(
      window.find('[data-testid="FileWindow-Table-Thead-Checkbox"]').exists()
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ rootOnly: true })
    );
  });
});

/** Строит ответ папочного API с доступом создателя. */
function folder(id: number, overrides: Partial<IFileFolder> = {}): IFileFolder {
  return {
    id,
    name: `Папка ${id}`,
    ban: false,
    parent_id: null,
    owner_id: 1,
    files_count: 24,
    access_user_ids: [],
    can_edit: true,
    ...overrides
  };
}

describe('Root folders', () => {
  it('hides the empty block and displays only roots in the grid', async (): Promise<void> => {
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="FileFolderList"]').exists()).toBe(false);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    api.fetchRootFolders.mockResolvedValue([
      folder(1),
      folder(2, { parent_id: 1 })
    ]);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="FileFolderList-Card1"]').text()
    ).toContain('24 файла');
    expect(wrapper.find('[data-testid="FileFolderList-Card2"]').exists()).toBe(
      false
    );
  });

  it('copies an ERP folder link and uses the protected file endpoint when opened', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([folder(1)]);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const { wrapper, router } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Share"]')
      .trigger('click');
    expect(writeText).toHaveBeenCalledWith(
      new URL('/files?folderId=1', window.location.origin).href
    );
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Open"]')
      .trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.folderId).toBe('1');
    expect(api.fetchFolderById).toHaveBeenCalledWith(1);
    expect(api.fetchFolderFiles).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ page: 0 })
    );
    wrapper
      .getComponent({ name: 'FileLoader' })
      .vm.$emit('unmount', { files: [fileDocument(7)] });
    await flushPromises();
    expect(api.fetchFolderFiles).toHaveBeenCalledTimes(1);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card7"]').exists()
    ).toBe(false);
  });

  it('shows access errors for unavailable shared folders', async (): Promise<void> => {
    const { wrapper, router } = await page();
    api.fetchFolderById.mockRejectedValue(new Error('denied'));
    await router.push('/files?folderId=5');
    await flushPromises();
    expect(wrapper.text()).toContain('Папка не найдена или недоступна');
    expect(wrapper.getComponent(FileWindow).isVisible()).toBe(false);
  });

  it('preserves the name and access draft on save failure, then saves an empty list as private', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([
      folder(1, { access_user_ids: [2] })
    ]);
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Edit"]')
      .trigger('click');
    await flushPromises();
    const form = wrapper.getComponent(FileFolderEdit);
    await form
      .get('[data-testid="FileFolderEdit-Name-Input"]')
      .setValue('Новое имя');
    form
      .getComponent({ name: 'BoardUserFilter' })
      .vm.$emit('update:modelValue', []);
    api.updateFolder.mockRejectedValueOnce(new Error('offline'));
    await form.get('[data-testid="FileFolderEdit-Save"]').trigger('click');
    await flushPromises();
    expect(form.text()).toContain('Не удалось сохранить папку');
    expect(
      (
        form.get('[data-testid="FileFolderEdit-Name-Input"]')
          .element as HTMLInputElement
      ).value
    ).toBe('Новое имя');
    await form.get('[data-testid="FileFolderEdit-Save"]').trigger('click');
    await flushPromises();
    expect(api.updateFolder).toHaveBeenLastCalledWith(1, {
      name: 'Новое имя',
      access_user_ids: []
    });
    expect(
      wrapper.get('[data-testid="FileFolderList-Card1-Name"]').text()
    ).toBe('Новое имя');
    expect(wrapper.findComponent(FileFolderEdit).exists()).toBe(false);
  });

  it('requires confirmation to archive and keeps the dialog on failure', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([folder(1)]);
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');
    expect(api.archiveFolder).not.toHaveBeenCalled();
    api.archiveFolder.mockRejectedValueOnce(new Error('offline'));
    await wrapper
      .get('[data-testid="BaseFile-ConfirmFolderArchive"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain(
      'Не удалось изменить архивный статус папки'
    );
    api.fetchRootFolders.mockResolvedValue([]);
    await wrapper
      .get('[data-testid="BaseFile-ConfirmFolderArchive"]')
      .trigger('click');
    await flushPromises();
    expect(api.archiveFolder).toHaveBeenLastCalledWith(1, true);
    expect(wrapper.find('[data-testid="FileFolderList"]').exists()).toBe(false);
  });

  it('hides owner actions on shared folder cards', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([folder(1, { can_edit: false })]);
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.find('[data-testid="FileFolderList-Card1-Share"]').exists()
    ).toBe(true);
    expect(
      wrapper.find('[data-testid="FileFolderList-Card1-Edit"]').exists()
    ).toBe(false);
    expect(
      wrapper.find('[data-testid="FileFolderList-Card1-Archive"]').exists()
    ).toBe(false);
  });
});

describe('File upload destination', (): void => {
  /** Выбирает изображение через настоящий загрузчик и ждёт подготовки формы. */
  async function selectImage(wrapper: ReturnType<typeof mount>): Promise<void> {
    const picker = wrapper.get('[data-testid$="-FilePicker"]');

    Object.defineProperty(picker.element, 'files', {
      configurable: true,
      value: [new File(['image'], 'Изображение.jpg', { type: 'image/jpeg' })]
    });
    await picker.trigger('change');
    await vi.waitFor((): void => {
      expect(wrapper.findComponent(ModalAddFile).exists()).toBe(true);
      expect(wrapper.find('[data-testid$="-Input-FileName"]').exists()).toBe(
        true
      );
    });
    // Проверка уникальности имени выполняется штатным debounce формы.
    await vi.waitFor((): void => {
      expect(api.checkNameUniq).toHaveBeenCalledTimes(2);
    });
  }

  it('opens the document modal and creates files in the selected folder', async (): Promise<void> => {
    const { wrapper } = await page(undefined, {
      folderId: '1',
      viewMode: 'grid'
    });
    await selectImage(wrapper);
    expect(wrapper.getComponent(ModalAddFile).text()).toContain(
      'Добавление документа'
    );
    api.pushDocuments.mockResolvedValue([{ ...fileDocument(7), folder_id: 1 }]);
    api.fetchFolderFiles.mockResolvedValue({
      rows: [fileDocument(7)],
      count: 1
    });
    await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
    await flushPromises();

    const form = api.pushDocuments.mock.calls[0][0] as FormData;

    expect(form.get('folder_id')).toBe('1');
    expect(form.getAll('document')).toHaveLength(1);
    expect(api.fetchFolderFiles).toHaveBeenCalledTimes(2);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card7"]').exists()
    ).toBe(true);
    expect(wrapper.findComponent(ModalAddFile).exists()).toBe(false);
    expect(api.fetchRootFolders).toHaveBeenCalledTimes(2);
  });

  it.each([undefined, '2'])(
    'keeps the original destination when navigation changes to folder %s',
    async (nextFolder): Promise<void> => {
      const { wrapper, router } = await page(undefined, {
        folderId: '1',
        viewMode: 'grid'
      });
      await selectImage(wrapper);
      await router.push({ query: { viewMode: 'grid', folderId: nextFolder } });
      await flushPromises();
      expect(wrapper.getComponent(FileLoader).props('folderId')).toBe(
        nextFolder ? 2 : undefined
      );
      expect(wrapper.getComponent(ModalAddFile).props('folderId')).toBe(1);
      // Ещё один drop поверх открытой формы не меняет её первоначальную папку.
      wrapper
        .getComponent(DropZone)
        .vm.$emit('files-dropped', [
          new File(['second'], 'Другое изображение.jpg', { type: 'image/jpeg' })
        ]);
      await flushPromises();
      expect(wrapper.getComponent(ModalAddFile).props('folderId')).toBe(1);
      api.pushDocuments.mockResolvedValue([
        { ...fileDocument(7), folder_id: 1 }
      ]);
      await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
      await flushPromises();

      expect(api.pushDocuments.mock.calls[0][0].get('folder_id')).toBe('1');
      expect(
        wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card7"]').exists()
      ).toBe(false);
    }
  );

  it('preserves uploads without a folder from the root list', async (): Promise<void> => {
    const { wrapper } = await page();
    await selectImage(wrapper);
    await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
    await flushPromises();

    expect(api.pushDocuments.mock.calls[0][0].has('folder_id')).toBe(false);
    expect(wrapper.findComponent(ModalAddFile).exists()).toBe(false);
    expect(wrapper.getComponent(FileWindow).text()).toContain(
      'Изображение 7.jpg'
    );
  });

  it('preserves the entity context for shared loader consumers without a folder', async (): Promise<void> => {
    const pinia = permissions();
    usePermissionsStore().$patch({
      _permissionKeys: ['files.attachments.product:attach']
    });
    const wrapper = mount(FileLoader, {
      props: {
        dataTestid: 'AttachmentLoader',
        attachmentEntityType: ModuleIncludeForDocumentEnum.product,
        uploadPermission: {
          resource: 'files.attachments.product',
          action: 'attach'
        }
      },
      global: {
        plugins: [pinia],
        directives: { permissionDisabled: vPermissionDisabled },
        stubs: { teleport: true }
      }
    });
    await selectImage(wrapper);
    await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
    await flushPromises();

    expect(api.pushDocuments).toHaveBeenCalledWith(
      expect.any(FormData),
      ModuleIncludeForDocumentEnum.product
    );
    expect(api.pushDocuments.mock.calls[0][0].has('folder_id')).toBe(false);
    expect(wrapper.emitted('unmount')?.[0]).toEqual([
      expect.objectContaining({ files: [fileDocument(7)] })
    ]);
  });

  it('retains the original folder and file after failure so the upload can be retried', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, {
      folderId: '1',
      viewMode: 'grid'
    });
    await selectImage(wrapper);
    api.pushDocuments.mockRejectedValueOnce(new Error('offline'));
    await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
    await flushPromises();
    expect(wrapper.findComponent(ModalAddFile).exists()).toBe(true);
    await router.push({ query: { folderId: '2', viewMode: 'grid' } });
    await flushPromises();
    api.pushDocuments.mockResolvedValue([{ ...fileDocument(7), folder_id: 1 }]);
    await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
    await flushPromises();

    expect(api.pushDocuments).toHaveBeenCalledTimes(2);
    expect(
      api.pushDocuments.mock.calls.map(([form]) => form.get('folder_id'))
    ).toEqual(['1', '1']);
    expect(wrapper.findComponent(ModalAddFile).exists()).toBe(false);
  });
});

/** Эмулирует защищённый drag payload, не подменяя обработчики компонентов. */
function fileTransfer(
  id: number | null,
  type = FILE_CARD_DRAG_TYPE
): TFileDragTestTransfer {
  const values = new Map<string, string>();
  if (id !== null) values.set(type, String(id));

  return {
    get types(): readonly string[] {
      return [...values.keys()];
    },
    getData: type => values.get(type) ?? '',
    setData: (type, value): void => {
      values.set(type, value);
    },
    clearData: (): void => {
      values.clear();
    },
    setDragImage: vi.fn(),
    effectAllowed: 'none',
    dropEffect: 'none'
  };
}

describe('Dragging files into folders', (): void => {
  it('moves the dragged ERP card out of the root list and updates its folder count', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([folder(2, { files_count: 0 })]);
    const { wrapper, router } = await page();
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Table-TableRow-0"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    const card = wrapper.get('[data-testid="BaseFile-FileWindow-Grid-Card1"]');
    const target = wrapper.get('[data-testid="FileFolderList-Card2"]');
    const dataTransfer = fileTransfer(999, 'text/uri-list');
    vi.spyOn(card.element, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(40, 80, 180, 190)
    );
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);
    expect(card.attributes('draggable')).toBe('true');
    expect(card.get('img').attributes('draggable')).toBe('false');
    await card.get('[data-testid$="-Open"]').trigger('dragstart', {
      dataTransfer,
      clientX: 64,
      clientY: 100
    });
    expect(dataTransfer.types).toEqual([FILE_CARD_DRAG_TYPE]);
    expect(dataTransfer.getData(FILE_CARD_DRAG_TYPE)).toBe('1');
    expect(dataTransfer.effectAllowed).toBe('move');
    expect(dataTransfer.setDragImage).toHaveBeenCalledWith(
      card.element,
      24,
      20
    );
    await target.trigger('dragover', { dataTransfer });
    expect(target.classes()).toContain('file-folder-card_drop-target');
    api.fetchRootFolders.mockResolvedValue([folder(2, { files_count: 1 })]);
    await target.trigger('drop', { dataTransfer });
    await flushPromises();
    expect(api.moveFileToFolder).toHaveBeenCalledWith(2, 1);
    expect(target.text()).toContain('1 файл');
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(false);
    expect(wrapper.getComponent(FileImageList).props('modelValue').has(1)).toBe(
      false
    );
    expect(wrapper.getComponent(FileImageList).props('hasMore')).toBe(false);
    expect(wrapper.find('.drag-overlay').exists()).toBe(false);

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    const table = wrapper.get(
      '[data-testid="BaseFile-FileWindow-Table-Wrapper"]'
    );
    expect(table.text()).not.toContain('Изображение 1.jpg');
    expect(table.text()).toContain('Изображение 2.jpg');
    expect(
      wrapper
        .get('[data-testid="BaseFile-Buttons-Edit"]')
        .attributes('disabled')
    ).toBeDefined();

    // Сохранённый файл доступен внутри целевой папки, включая новый запрос списка.
    api.fetchFolderById.mockResolvedValue(folder(2, { files_count: 1 }));
    api.fetchFolderFiles.mockResolvedValue({
      rows: [{ ...fileDocument(1), folder_id: 2 }],
      count: 1
    });
    await router.push('/files?folderId=2');
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(true);
    expect(api.fetchFolderFiles).toHaveBeenLastCalledWith(
      2,
      expect.not.objectContaining({ rootOnly: true })
    );
  });

  it('keeps the original state on failure and prevents repeated drops while saving', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([folder(2, { files_count: 0 })]);
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    let rejectMove: (error: Error) => void;
    api.moveFileToFolder.mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectMove = reject;
        })
    );
    const target = wrapper.get('[data-testid="FileFolderList-Card2"]');
    await target.trigger('drop', { dataTransfer: fileTransfer(1) });
    expect(target.attributes('aria-busy')).toBe('true');
    expect(target.text()).toContain('Перенос…');
    await target.trigger('drop', { dataTransfer: fileTransfer(1) });
    expect(api.moveFileToFolder).toHaveBeenCalledTimes(1);
    rejectMove!(new Error('offline'));
    await flushPromises();
    expect(target.attributes('aria-busy')).toBeUndefined();
    expect(target.text()).toContain('0 файлов');
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBeUndefined();
  });

  it('removes a moved file and its selection from an open source folder', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([
      folder(1, { files_count: 1 }),
      folder(2, { files_count: 0 })
    ]);
    api.fetchFolderFiles.mockResolvedValue({
      rows: [fileDocument(1)],
      count: 1
    });
    api.moveFileToFolder.mockResolvedValue({
      document_id: 1,
      folder_id: 2,
      previous_folder_id: 1
    });
    const { wrapper, router } = await page();
    await router.push('/files?folderId=1');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);
    api.fetchRootFolders.mockResolvedValue([
      folder(1, { files_count: 0 }),
      folder(2, { files_count: 1 })
    ]);
    await wrapper
      .get('[data-testid="FileFolderList-Card2"]')
      .trigger('drop', { dataTransfer: fileTransfer(1) });
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(false);
    expect(
      wrapper.get('[data-testid="FileFolderList-Card1"]').text()
    ).toContain('0 файлов');
    expect(
      wrapper.get('[data-testid="FileFolderList-Card2"]').text()
    ).toContain('1 файл');
    expect(wrapper.getComponent(FileImageList).props('modelValue').has(1)).toBe(
      false
    );
  });

  it('ignores shared or archived targets, external files, invalid payloads and cancelled drags', async (): Promise<void> => {
    api.fetchRootFolders.mockResolvedValue([
      folder(2, { can_edit: false }),
      folder(3, { ban: true }),
      folder(4)
    ]);
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    for (const id of [2, 3]) {
      const target = wrapper.get(`[data-testid="FileFolderList-Card${id}"]`);
      await target.trigger('dragover', { dataTransfer: fileTransfer(1) });
      expect(target.classes()).not.toContain('file-folder-card_drop-target');
      await target.trigger('drop', { dataTransfer: fileTransfer(1) });
    }
    const target = wrapper.get('[data-testid="FileFolderList-Card4"]');
    for (const transfer of [
      fileTransfer(1, 'Files'),
      fileTransfer(1, 'text/plain'),
      fileTransfer(null)
    ]) {
      await target.trigger('drop', { dataTransfer: transfer });
    }
    await target.trigger('dragover', { dataTransfer: fileTransfer(1) });
    expect(target.classes()).toContain('file-folder-card_drop-target');
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
      .trigger('dragend');
    expect(target.classes()).not.toContain('file-folder-card_drop-target');
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
  });

  it('disables dragging archived files and users without library update permission', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(1, true)],
      count: 1
    });
    api.fetchRootFolders.mockResolvedValue([folder(2)]);
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    const card = wrapper.get('[data-testid="BaseFile-FileWindow-Grid-Card1"]');
    expect(card.attributes('draggable')).toBe('false');
    usePermissionsStore(wrapper.vm.$pinia).$patch({
      _permissionKeys: ['files.library:view']
    });
    await flushPromises();
    await wrapper
      .get('[data-testid="FileFolderList-Card2"]')
      .trigger('drop', { dataTransfer: fileTransfer(1) });
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
  });
});
