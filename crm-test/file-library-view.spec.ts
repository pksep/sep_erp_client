import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { ref } from 'vue';
import { setActivePinia } from 'pinia';
import { ConflictError, ForbiddenError } from '@pksep/reqi';
import { notifyForbiddenResponse } from '@/utils/api/forbidden-interceptor';
import {
  DocumentsSchema,
  FileCategory,
  FileType,
  ModuleIncludeForDocumentEnum,
  type ModelDocuments
} from '@pksep/zod-shared';
import type { LocationQueryRaw, Router } from 'vue-router';
import BaseFile from '@/views/File/BaseFile.vue';
import {
  PAGE_BREADCRUMBS_KEY,
  type IPageBreadcrumbs
} from '@/layouts/interfaces/page-breadcrumbs';
import type { TFileDragTestTransfer } from './interface/file-drag';
import {
  FILE_CARD_DRAG_TYPE,
  FOLDER_CARD_DRAG_TYPE
} from '@/components/FileBase/extenstions/file-drag';
import FileImageCard from '@/components/FileBase/FileImageCard.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import FileLoader from '@/UI/FileLoader.vue';
import DropZone from '@/UI/DropZone.vue';
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import FileFolderEdit from '@/components/FileBase/FileFolderEdit.vue';
import type {
  IFileFolder,
  IFileFolderMoveResult
} from '@/components/FileBase/interfaces/file-folder';
import FileImageList from '@/components/FileBase/FileImageList.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useNotificationsStore } from '@/stores/notifications';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { permissions } from './native-fixture';

const api = vi.hoisted(() => ({
  fetchFilesByParams: vi.fn(),
  fetchFileById: vi.fn(),
  bannedFiles: vi.fn(),
  createFolder: vi.fn(),
  fetchFolders: vi.fn(),
  fetchFolderById: vi.fn(),
  fetchFolderFiles: vi.fn(),
  updateFolder: vi.fn(),
  archiveFolder: vi.fn(),
  fetchGetAllUsers: vi.fn(),
  moveFileToFolder: vi.fn(),
  removeFileFromFolder: vi.fn(),
  moveFolder: vi.fn(),
  checkNameUniq: vi.fn(),
  pushDocuments: vi.fn(),
  getFile: vi.fn(),
  headFile: vi.fn()
}));
const browserComputedStyle = window.getComputedStyle;

vi.mock('@/utils/api/image-api', () => ({
  default: { get: api.getFile, head: api.headFile }
}));
vi.mock('@/utils/development-services', async importOriginal => ({
  ...(await importOriginal<typeof import('@/utils/development-services')>()),
  IS_FILE_SERVICE_ENABLED: true
}));

vi.mock('@/api/users', () => ({ default: () => api }));

vi.mock('@/api/documents', () => ({ default: () => api }));
vi.mock('@/components/FileBase/NodeTable.vue', () => ({
  default: {
    name: 'NodeTable',
    props: ['file'],
    template: '<aside>Принадлежность</aside>'
  }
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
  // В jsdom нет layout: библиотека открывается с вместимостью десять папок в строке.
  vi.spyOn(window, 'getComputedStyle').mockImplementation(
    (element, pseudo): CSSStyleDeclaration => {
      const style = browserComputedStyle(element, pseudo);
      if (
        element.classList.contains('file-folder-list__items') &&
        !style.gridTemplateColumns
      )
        Object.defineProperty(style, 'gridTemplateColumns', {
          value: Array(10).fill('140px').join(' ')
        });

      return style;
    }
  );
  // Каждый сценарий начинает без предпочтения, сохранённого предыдущим тестом.
  window.localStorage.removeItem('file-library-view-mode');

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
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn((): string => 'blob:download-fixture')
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
    (): void => {}
  );
  api.getFile.mockImplementation(
    async (): Promise<Response> => new Response(new Blob(['file']))
  );
  api.headFile.mockResolvedValue(new Response(null, { status: 404 }));
  api.fetchFilesByParams.mockResolvedValue({
    rows: [fileDocument(1), fileDocument(2)],
    count: 2
  });
  api.fetchFileById.mockImplementation(
    async (id: number): Promise<ModelDocuments> => fileDocument(id)
  );
  api.bannedFiles.mockResolvedValue(fileDocument(2, true));
  api.createFolder.mockImplementation(
    async (
      name: string,
      accessUserIds: number[] = [],
      parentId?: number
    ): Promise<IFileFolder> =>
      folder(9, {
        name,
        parent_id: parentId ?? null,
        owner_id: 17,
        files_count: 0,
        access_user_ids: parentId === undefined ? accessUserIds : [],
        can_edit: true
      })
  );
  api.moveFileToFolder.mockResolvedValue({
    document_id: 1,
    folder_id: 2,
    previous_folder_id: null
  });
  api.moveFolder.mockImplementation(
    async (id: number, parentId: number | null): Promise<IFileFolder> =>
      folder(id, { parent_id: parentId })
  );
  api.fetchFolders.mockResolvedValue([]);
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
  query: LocationQueryRaw = {},
  breadcrumbs?: IPageBreadcrumbs
): Promise<{
  wrapper: ReturnType<typeof mount>;
  router: Router;
}> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { name: 'files', path: '/files', alias: '/filebase', component: BaseFile }
    ]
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
      provide: breadcrumbs ? { [PAGE_BREADCRUMBS_KEY]: breadcrumbs } : {},
      stubs: { teleport: !breadcrumbs }
    }
  });
  await flushPromises();

  return { wrapper, router };
}

/** Переключает страницу штатной кнопкой над сеткой файлов. */
async function loadNextPage(wrapper: ReturnType<typeof mount>): Promise<void> {
  await wrapper
    .get('[data-testid="BaseFile-FileWindow-PaginationTop-Next"]')
    .trigger('click');

  await flushPromises();
}

describe('Optimistic folder creation', (): void => {
  /** Открывает штатную форму и отправляет создание через её кнопку. */
  const submitFolder = async (
    wrapper: ReturnType<typeof mount>,
    name: string
  ): Promise<void> => {
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Name-Input"]')
      .setValue(name);
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Save"]')
      .trigger('click');
    await flushPromises();
  };

  it('appends a pending folder and replaces only that card after success without reloading', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1), folder(2)]);
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    const first = wrapper.get('[data-testid="FileFolderList-Card1"]').element;
    let complete!: (folder: IFileFolder) => void;
    api.createFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolder>(resolve => {
          complete = resolve;
        })
    );
    await submitFolder(wrapper, 'Новая папка');

    const list = wrapper.getComponent({ name: 'FileFolderList' });
    expect(list.props('folders').map(folder => folder.id)).toEqual([1, 2, -1]);
    const pending = wrapper.get('[data-testid="FileFolderList-Card-1"]');
    expect(pending.text()).toContain('Создание…');
    expect(pending.attributes('aria-busy')).toBe('true');
    expect(pending.attributes('draggable')).toBe('false');
    expect(
      pending
        .get('[data-testid="FileFolderList-Card-1-Open"]')
        .attributes('disabled')
    ).toBeDefined();
    expect(
      pending
        .get('[data-testid="FileFolderList-Card-1-MenuButton"]')
        .attributes('disabled')
    ).toBeDefined();
    expect(
      wrapper.find('[data-testid="FileFolderList-Skeleton"]').exists()
    ).toBe(false);
    expect(wrapper.get('[data-testid="FileFolderList-Card1"]').element).toBe(
      first
    );
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);

    complete(folder(9, { name: 'Новая папка', owner_id: 17, files_count: 0 }));
    await flushPromises();
    expect(list.props('folders').map(folder => folder.id)).toEqual([1, 2, 9]);
    expect(wrapper.find('[data-testid="FileFolderList-Card-1"]').exists()).toBe(
      false
    );
    expect(
      wrapper
        .get('[data-testid="FileFolderList-Card9-Open"]')
        .attributes('disabled')
    ).toBeUndefined();
    expect(wrapper.get('[data-testid="FileFolderList-Card1"]').element).toBe(
      first
    );
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
  });

  it('rolls back only the pending card, shows an error and preserves the form for retry', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1)]);
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    let fail!: (error: Error) => void;
    api.createFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolder>((_resolve, reject) => {
          fail = reject;
        })
    );
    await submitFolder(wrapper, 'Новая папка');
    expect(wrapper.find('[data-testid="FileFolderList-Card-1"]').exists()).toBe(
      true
    );
    setActivePinia(wrapper.vm.$pinia);
    fail(new Error('Offline'));
    await flushPromises();

    expect(
      wrapper
        .getComponent({ name: 'FileFolderList' })
        .props('folders')
        .map(folder => folder.id)
    ).toEqual([1]);
    expect(wrapper.find('[data-testid="FileFolderList-Card-1"]').exists()).toBe(
      false
    );
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-CreateFolder-Name-Input"]'
      ).element.value
    ).toBe('Новая папка');
    expect(
      useNotificationsStore(wrapper.vm.$pinia).getUserActionNotified
    ).toEqual([
      expect.objectContaining({
        type: 'e',
        message: expect.stringContaining('Не удалось создать папку')
      })
    ]);
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Save"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper
        .getComponent({ name: 'FileFolderList' })
        .props('folders')
        .map(folder => folder.id)
    ).toEqual([1, 9]);
    expect(api.createFolder).toHaveBeenCalledTimes(2);
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
  });

  it('removes the pending card on forbidden responses and leaves only the global notification', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    api.createFolder.mockImplementationOnce(async (): Promise<never> => {
      setActivePinia(wrapper.vm.$pinia);
      notifyForbiddenResponse();
      throw new ForbiddenError('Нет доступа');
    });
    await submitFolder(wrapper, 'Новая папка');

    expect(wrapper.find('[data-testid="FileFolderList-Card-1"]').exists()).toBe(
      false
    );
    expect(
      useNotificationsStore(wrapper.vm.$pinia).getUserActionNotified
    ).toHaveLength(1);
    expect(
      wrapper.get('[data-testid="BaseFile-CreateFolder-Error"]').text()
    ).toBe('Нет доступа');
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
  });

  it('retains a newly confirmed folder when an older folder list request completes', async (): Promise<void> => {
    let completeList!: (folders: IFileFolder[]) => void;
    api.fetchFolders.mockImplementationOnce(
      () =>
        new Promise<IFileFolder[]>(resolve => {
          completeList = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await submitFolder(wrapper, 'Новая папка');
    completeList([folder(1)]);
    await flushPromises();

    expect(
      wrapper
        .getComponent({ name: 'FileFolderList' })
        .props('folders')
        .map(folder => folder.id)
    ).toEqual([1, 9]);
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
  });

  it('keeps the original parent after navigating during creation and avoids duplicate cards', async (): Promise<void> => {
    api.fetchFolderById.mockImplementation(
      async (id: number): Promise<IFileFolder> => folder(id)
    );
    api.fetchFolders.mockResolvedValue([]);
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      folderId: '1',
      fileQ: ''
    });
    let complete!: (folder: IFileFolder) => void;
    api.createFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolder>(resolve => {
          complete = resolve;
        })
    );
    await submitFolder(wrapper, 'Новая папка');
    await router.push({
      query: { viewMode: 'grid', folderId: '2', fileQ: '' }
    });
    await flushPromises();
    const saved = folder(9, { name: 'Новая папка', parent_id: 1 });
    complete(saved);
    await flushPromises();
    expect(wrapper.find('[data-testid="FileFolderList-Card9"]').exists()).toBe(
      false
    );
    expect(api.fetchFolders).toHaveBeenCalledTimes(2);
    api.fetchFolders.mockResolvedValue([saved]);
    await router.push({
      query: { viewMode: 'grid', folderId: '1', fileQ: '' }
    });
    await flushPromises();

    expect(
      wrapper.findAll('[data-testid="FileFolderList-Card9"]')
    ).toHaveLength(1);
    expect(api.createFolder).toHaveBeenCalledWith('Новая папка', [], 1);
  });

  it('keeps folder moves available immediately after confirmation', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1)]);
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await submitFolder(wrapper, 'Новая папка');
    api.fetchFolders.mockResolvedValue([folder(1)]);
    await wrapper.get('[data-testid="FileFolderList-Card1"]').trigger('drop', {
      dataTransfer: fileTransfer(9, FOLDER_CARD_DRAG_TYPE)
    });
    await flushPromises();

    expect(api.moveFolder).toHaveBeenCalledWith(9, 1);
    expect(wrapper.find('[data-testid="FileFolderList-Card9"]').exists()).toBe(
      false
    );
  });
});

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
        expect(api.fetchFolders).toHaveBeenCalledTimes(1);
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

  it('follows browser history and reloads each scope without losing checked cards', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      fileQ: ''
    });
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
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(4);
  });

  it.each([
    { value: 'list', expected: 'list' },
    { value: undefined, expected: 'grid' }
  ])(
    'opens a folder in $expected mode when viewMode is $value',
    async ({ value, expected }): Promise<void> => {
      const { wrapper, router } = await page(undefined, {
        folderId: '1',
        fileQ: '',
        viewMode: value
      });

      expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe(expected);
      expect(router.currentRoute.value.query.folderId).toBe('1');
      if (expected === 'grid') {
        expect(api.fetchFolderById).toHaveBeenCalledWith(1);
        expect(api.fetchFolderFiles).toHaveBeenCalledTimes(1);
        expect(api.fetchFilesByParams).not.toHaveBeenCalled();
        await wrapper
          .get('[data-testid="BaseFile-FolderRoot"]')
          .trigger('click');
        await flushPromises();

        expect(router.currentRoute.value.query.folderId).toBeUndefined();
        expect(router.currentRoute.value.query.viewMode).toBe('grid');
        expect(wrapper.getComponent(FileWindow).props('viewMode')).toBe('grid');
      } else {
        expect(api.fetchFolderById).not.toHaveBeenCalled();
        expect(api.fetchFolderFiles).not.toHaveBeenCalled();
        expect(
          wrapper.getComponent(FileWindow).props('folderId')
        ).toBeUndefined();
        expect(api.fetchFilesByParams).toHaveBeenCalledWith(
          expect.not.objectContaining({ rootOnly: true })
        );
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
    const { wrapper } = await page(undefined, { fileQ: '' });

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    await flushPromises();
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
        new Promise<IFileFolder>(resolve => {
          resolveCreate = (): void => resolve(folder(9, { name: 'Чертежи' }));
        })
    );
    await save.trigger('click');
    await save.trigger('click');
    const close = wrapper.get('[data-testid="BaseFile-CreateFolder-Close"]');

    expect(close.attributes('disabled')).toBeDefined();
    await close.trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder"]')
      .trigger('cancel');
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      true
    );
    expect(api.createFolder).toHaveBeenCalledTimes(1);
    expect(api.createFolder).toHaveBeenCalledWith('Чертежи', []);
    expect(save.attributes('disabled')).toBeDefined();
    expect(
      wrapper.get('[data-testid="FileFolderList-Card-1"]').text()
    ).toContain('Чертежи');
    expect(
      wrapper.find('[data-testid="FileFolderList-Skeleton"]').exists()
    ).toBe(false);
    resolveCreate!();
    await flushPromises();
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card9"]').exists()).toBe(
      true
    );
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
  });

  it('keeps the folder name and selected users after a failed request and allows retrying', async (): Promise<void> => {
    const { wrapper } = await page();

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    await flushPromises();
    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="BaseFile-CreateFolder-Name-Input"]'
    );

    await input.setValue('Чертежи');
    const members = wrapper.getComponent({ name: 'BoardUserFilter' });
    members.vm.$emit('update:modelValue', ['2']);
    api.createFolder.mockRejectedValueOnce(new Error('Offline'));
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Save"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="BaseFile-CreateFolder-Error"]').text()
    ).toContain('Не удалось создать папку');
    expect(input.element.value).toBe('Чертежи');
    expect(members.props('modelValue')).toEqual(['2']);
    expect(api.createFolder).toHaveBeenLastCalledWith('Чертежи', [2]);
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Save"]')
      .trigger('click');
    await flushPromises();
    expect(api.createFolder).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      false
    );
  });

  it('creates a folder with selected users and leaves its creator outside the recipient list', async (): Promise<void> => {
    api.fetchGetAllUsers.mockResolvedValue([
      { id: 17, initial: 'Создатель', login: 'owner' },
      { id: 2, initial: 'Иванов', login: 'ivanov', tabel: '002' },
      { id: 3, initial: 'Петров', login: 'petrov', tabel: '003' }
    ]);
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    await flushPromises();
    const members = wrapper.getComponent({ name: 'BoardUserFilter' });
    expect(members.props('options').map(user => user.key)).toEqual(['2', '3']);
    expect(wrapper.text()).toContain('Доступ к папке:');
    expect(members.props('modelValue')).toEqual([]);
    members.vm.$emit('update:modelValue', ['2', '3']);
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Name-Input"]')
      .setValue('Общая');
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Save"]')
      .trigger('click');
    await flushPromises();

    expect(api.createFolder).toHaveBeenCalledWith('Общая', [2, 3]);
    expect(api.updateFolder).not.toHaveBeenCalled();
    expect(api.fetchGetAllUsers).toHaveBeenCalledWith({
      light: true,
      includeRole: false,
      checkedCache: false
    });
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      false
    );
  });

  it('waits for users before creating a private folder', async (): Promise<void> => {
    let complete!: (value: []) => void;
    api.fetchGetAllUsers.mockImplementationOnce(
      () =>
        new Promise<[]>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-Name-Input"]')
      .setValue('Личная');
    const save = wrapper.get('[data-testid="BaseFile-CreateFolder-Save"]');
    expect(save.attributes('disabled')).toBeDefined();
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder"] form')
      .trigger('submit');
    expect(api.createFolder).not.toHaveBeenCalled();
    complete([]);
    await flushPromises();
    expect(save.attributes('disabled')).toBeUndefined();
    await save.trigger('click');
    await flushPromises();
    expect(api.createFolder).toHaveBeenCalledWith('Личная', []);
  });

  it('retries loading users without losing the folder name or silently creating a private folder', async (): Promise<void> => {
    api.fetchGetAllUsers.mockRejectedValueOnce(new Error('offline'));
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
      .trigger('click');
    await flushPromises();
    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="BaseFile-CreateFolder-Name-Input"]'
    );
    await input.setValue('Черновик');
    expect(
      wrapper.get('[data-testid="BaseFile-CreateFolder-Error"]').text()
    ).toContain('Не удалось загрузить пользователей');
    expect(
      wrapper
        .get('[data-testid="BaseFile-CreateFolder-Save"]')
        .attributes('disabled')
    ).toBeDefined();
    expect(api.createFolder).not.toHaveBeenCalled();
    await wrapper
      .get('[data-testid="BaseFile-CreateFolder-RetryUsers"]')
      .trigger('click');
    await flushPromises();
    expect(input.element.value).toBe('Черновик');
    expect(api.fetchGetAllUsers).toHaveBeenCalledTimes(2);
    expect(
      wrapper
        .get('[data-testid="BaseFile-CreateFolder-Save"]')
        .attributes('disabled')
    ).toBeUndefined();
  });

  it('closes the action menu with Escape and cancels creation from the header without a request', async (): Promise<void> => {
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
      .get('[data-testid="BaseFile-CreateFolder-Close"]')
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

  it('reloads the file scope and unmounts the table only in grid mode', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, { fileQ: '' });
    const tableSelector = '[data-testid="BaseFile-FileWindow-Table-Wrapper"]';
    const initialTable = wrapper.get(tableSelector).element;
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Table-TableRow-0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('Принадлежность');

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.find(tableSelector).exists()).toBe(false);
    expect(wrapper.findAllComponents(FileImageList)).toHaveLength(1);
    expect(wrapper.text()).not.toContain('Принадлежность');
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.get(tableSelector).isVisible()).toBe(true);
    expect(wrapper.get(tableSelector).element).not.toBe(initialTable);
    expect(wrapper.text()).toContain('Принадлежность');
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.find(tableSelector).exists()).toBe(false);
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(4);
    expect(api.fetchFilesByParams).toHaveBeenCalledWith(
      expect.objectContaining({ searchString: '' })
    );
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ rootOnly: true })
    );
    expect(router.currentRoute.value.query.fileQ).toBe('');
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
      .get('[data-testid="BaseFile-FileWindow-Grid-Card2-MenuAssign"]')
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

  it('deduplicates pagination and ignores its old response after switching the scope', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 251
    });
    const { wrapper } = await page(undefined, { fileQ: '', viewMode: 'grid' });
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
    await loadNextPage(wrapper);
    await loadNextPage(wrapper);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(2);
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1), fileDocument(3)],
      count: 2
    });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    complete!({ rows: [fileDocument(2)], count: 251 });
    await flushPromises();
    const table = wrapper.get(
      '[data-testid="BaseFile-FileWindow-Table-Wrapper"]'
    );
    expect(table.text()).toContain('Изображение 3.jpg');
    expect(table.text()).not.toContain('Изображение 2.jpg');
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card2"]').exists()
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(4);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0 })
    );
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ rootOnly: true })
    );
    expect(wrapper.getComponent(FileImageList).props('hasMore')).toBe(false);
  });

  it('loads the next page requested by the grid', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 251
    });
    const { wrapper } = await page(undefined, { fileQ: '', viewMode: 'grid' });
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(2)],
      count: 251
    });
    await loadNextPage(wrapper);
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
      count: 251
    });
    const { wrapper } = await page(undefined, { fileQ: '', viewMode: 'grid' });
    api.fetchFilesByParams.mockRejectedValueOnce(new Error('Offline'));
    await loadNextPage(wrapper);
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(false);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-PaginationTop-Count"]')
        .text()
    ).toBe('2 из 2');
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Error"]').exists()
    ).toBe(true);
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(2)],
      count: 251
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
    ).toHaveLength(0);
    expect(
      wrapper.findAll('[data-testid="BaseFile-FileWindow-Grid-Card2"]')
    ).toHaveLength(1);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Error"]').exists()
    ).toBe(false);
  });

  it('keeps uploaded files in both views and uses the actual archived status from an initial URL', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { fileQ: '' });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    wrapper.getComponent(FileWindow).vm.addedDocument([fileDocument(3)]);
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card3"]').exists()
    ).toBe(true);
    // При смене области серверная выборка уже включает загруженный файл.
    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(1), fileDocument(2), fileDocument(3)],
      count: 3
    });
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
    const second = await page(FileCategory.ban, { fileQ: '' });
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

describe('File library search scope', (): void => {
  const row = '[data-testid^="BaseFile-FileWindow-Table-TableRow-"]';
  const input = '[data-testid="BaseFile-FileWindow-Search"] input';
  const files = [
    { ...fileDocument(1), folder_id: null },
    { ...fileDocument(2), folder_id: 7 },
    { ...fileDocument(3), folder_id: 8 }
  ];

  beforeEach((): void => {
    // Сеть повторяет серверную область выборки: корень, вся база или одна папка.
    api.fetchFilesByParams.mockImplementation(async query => {
      const rows = files.filter(
        file => !query.rootOnly || file.folder_id === null
      );

      return { rows, count: rows.length };
    });
    api.fetchFolderFiles.mockImplementation(async (id: number) => {
      const rows = files.filter(file => file.folder_id === id);

      return { rows, count: rows.length };
    });
  });

  it('searches files inside and outside folders in the table, preserving category and type', async (): Promise<void> => {
    const { wrapper } = await page(FileCategory.ban, {
      viewMode: 'list',
      fileQ: '',
      fileType: FileType.MD
    });
    expect(wrapper.findAll(row)).toHaveLength(3);
    await wrapper.get(input).setValue('Изображение');
    await wrapper.get(input).trigger('keydown', { key: 'Enter' });
    await flushPromises();

    expect(wrapper.findAll(row)).toHaveLength(3);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith({
      page: 0,
      searchString: 'Изображение',
      includeTies: true,
      filterOptions: { category: FileCategory.ban, typeFile: FileType.MD }
    });
  });

  it.each(['', 'Изображение'])(
    'ignores folder links and their changes in the table with search %s',
    async (fileQ): Promise<void> => {
      const { wrapper, router } = await page(undefined, {
        viewMode: 'list',
        folderId: '7',
        fileQ
      });
      expect(wrapper.findAll(row)).toHaveLength(3);
      expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
      expect(api.fetchFolderFiles).not.toHaveBeenCalled();
      expect(api.fetchFolderById).not.toHaveBeenCalled();
      expect(api.fetchFolders).not.toHaveBeenCalled();
      expect(router.currentRoute.value.query.folderId).toBe('7');
      expect(
        wrapper.getComponent(FileLoader).props('folderId')
      ).toBeUndefined();

      // Пока открыта таблица, изменение папочного параметра не меняет её выборку.
      await router.replace({
        query: { ...router.currentRoute.value.query, folderId: 'invalid' }
      });
      await flushPromises();
      expect(wrapper.findAll(row)).toHaveLength(3);
      expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
      expect(api.fetchFolderById).not.toHaveBeenCalled();
      expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    }
  );

  it.each([
    { folderId: undefined, fileQ: '' },
    { folderId: undefined, fileQ: 'Изображение' },
    { folderId: '7', fileQ: '' },
    { folderId: '7', fileQ: 'Изображение' }
  ])(
    'shows all root files or the selected folder in the grid (folder $folderId, search $fileQ)',
    async ({ folderId, fileQ }): Promise<void> => {
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        folderId,
        fileQ
      });

      expect(wrapper.findAllComponents(FileImageCard)).toHaveLength(
        folderId ? 1 : 3
      );
      if (folderId) {
        expect(api.fetchFolderFiles).toHaveBeenCalledWith(
          7,
          expect.objectContaining({ searchString: fileQ })
        );
        expect(api.fetchFilesByParams).not.toHaveBeenCalled();
      } else {
        expect(api.fetchFilesByParams).toHaveBeenCalledWith(
          expect.objectContaining({
            searchString: fileQ
          })
        );
        expect(api.fetchFilesByParams).toHaveBeenCalledWith(
          expect.not.objectContaining({ rootOnly: true })
        );
      }
    }
  );

  it('reloads the matching scope when switching between table and grid', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'list' });
    expect(wrapper.findAll(row)).toHaveLength(3);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.findAllComponents(FileImageCard)).toHaveLength(3);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0 })
    );
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ rootOnly: true })
    );
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.findAll(row)).toHaveLength(3);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ rootOnly: true })
    );
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(4);
  });

  it('shows all files without search and restores the saved grid folder with the same filters', async (): Promise<void> => {
    api.fetchFolderById.mockResolvedValue(folder(7));
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      folderId: '7',
      fileQ: '',
      fileType: FileType.MD
    });
    expect(wrapper.getComponent(FileImageList).props('files')).toEqual([
      files[1]
    ]);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.findAll(row)).toHaveLength(3);
    expect(wrapper.find('[data-testid="FileFolderList"]').exists()).toBe(false);
    expect(wrapper.getComponent(FileWindow).props('folderId')).toBeUndefined();

    // Фильтры таблицы не должны возобновлять запросы папок.
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Switch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
    expect(api.fetchFolderById).toHaveBeenCalledTimes(1);
    expect(api.fetchFolderFiles).toHaveBeenCalledTimes(1);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith({
      page: 0,
      searchString: '',
      includeTies: true,
      filterOptions: { category: FileCategory.ban, typeFile: FileType.MD }
    });
    expect(router.currentRoute.value.query.folderId).toBe('7');

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.getComponent(FileImageList).props('files')).toEqual([
      files[1]
    ]);
    expect(api.fetchFolderById).toHaveBeenCalledTimes(2);
    expect(api.fetchFolderFiles).toHaveBeenLastCalledWith(
      7,
      expect.objectContaining({
        page: 0,
        searchString: '',
        filterOptions: { category: FileCategory.ban, typeFile: FileType.MD }
      })
    );
  });

  it('ignores old folder responses after switching to the list and back to the same folder', async (): Promise<void> => {
    let rejectFolder!: (error: Error) => void;
    let completeFolders!: (value: IFileFolder[]) => void;
    api.fetchFolderById.mockImplementationOnce(
      () =>
        new Promise<IFileFolder>((_resolve, reject) => {
          rejectFolder = reject;
        })
    );
    api.fetchFolders.mockImplementationOnce(
      () =>
        new Promise<IFileFolder[]>(resolve => {
          completeFolders = resolve;
        })
    );
    const { wrapper } = await page(undefined, {
      viewMode: 'grid',
      folderId: '7',
      fileQ: ''
    });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.findAll(row)).toHaveLength(3);
    expect(wrapper.getComponent(FileLoader).props('folderId')).toBeUndefined();
    api.fetchFolderById.mockResolvedValue(folder(7));
    api.fetchFolders.mockResolvedValue([folder(8, { parent_id: 7 })]);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();

    // Ответы первого входа не должны перезаписать второй вход в ту же папку.
    rejectFolder(new Error('Устаревшая ошибка папки'));
    completeFolders([folder(9, { parent_id: 7 })]);
    await flushPromises();
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="FileFolderList-Card8"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card9"]').exists()).toBe(
      false
    );
    expect(wrapper.getComponent(FileImageList).props('files')).toEqual([
      files[1]
    ]);
  });

  it.each(['', 'Изображение'])(
    'paginates global table results without a root restriction with search %s',
    async (fileQ): Promise<void> => {
      api.fetchFilesByParams.mockResolvedValueOnce({
        rows: [files[0]],
        count: 3
      });
      const { wrapper } = await page(undefined, { viewMode: 'list', fileQ });
      api.fetchFilesByParams.mockResolvedValueOnce({
        rows: files.slice(1),
        count: 3
      });
      const scroll = wrapper.get(
        '[data-testid="BaseFile-FileWindow-Table-Wrapper"] .scroll-wrapper__slot'
      );
      Object.defineProperties(scroll.element, {
        scrollHeight: { value: 500, configurable: true },
        clientHeight: { value: 200, configurable: true },
        scrollTop: { value: 300, configurable: true, writable: true }
      });
      await scroll.trigger('scroll');
      await flushPromises();

      expect(api.fetchFilesByParams).toHaveBeenLastCalledWith({
        page: 1,
        searchString: fileQ,
        includeTies: true,
        filterOptions: { category: null, typeFile: null }
      });
      expect(wrapper.findAll(row)).toHaveLength(3);
    }
  );

  it.each([undefined, '7'])(
    'keeps all files after clearing table search (folder %s)',
    async (folderId): Promise<void> => {
      const { wrapper, router } = await page(undefined, {
        viewMode: 'list',
        folderId
      });
      expect(wrapper.findAll(row)).toHaveLength(3);
      await wrapper.get(input).setValue('');
      await wrapper.get(input).trigger('keydown', { key: 'Enter' });
      await flushPromises();

      expect(wrapper.findAll(row)).toHaveLength(3);
      expect(api.fetchFolderFiles).not.toHaveBeenCalled();
      expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
        expect.not.objectContaining({ rootOnly: true })
      );
      expect(router.currentRoute.value.query.fileQ).toBeUndefined();
    }
  );

  it('ignores an older search response and keeps loading the new view', async (): Promise<void> => {
    let complete!: (result: { rows: typeof files; count: number }) => void;
    api.fetchFilesByParams.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'list' });
    let completeGrid!: (result: { rows: typeof files; count: number }) => void;
    api.fetchFilesByParams.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          completeGrid = resolve;
        })
    );
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    complete({ rows: files, count: files.length });
    await flushPromises();
    expect(
      wrapper.findAll('[data-testid="BaseFile-FileWindow-Grid-Skeleton"]')
        .length
    ).toBeGreaterThan(0);

    completeGrid({ rows: [files[0]], count: 1 });
    await flushPromises();
    expect(wrapper.findAllComponents(FileImageCard)).toHaveLength(1);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card2"]').exists()
    ).toBe(false);
  });
});

/** Выбирает карточки через настоящие checkbox сетки. */
async function selectGridFiles(
  wrapper: ReturnType<typeof mount>,
  ids: readonly number[]
): Promise<void> {
  for (const id of ids) {
    await wrapper
      .get(`[data-testid="BaseFile-FileWindow-Grid-Card${id}-Checkbox"]`)
      .setValue(true);
  }
}

describe('Selected file actions', (): void => {
  const selection = '[data-testid="BaseFile-FileWindow-Selection"]';
  const download = '[data-testid="BaseFile-FileWindow-Selection-Download"]';
  const archive = '[data-testid="BaseFile-FileWindow-Selection-Archive"]';
  const confirm =
    '[data-testid="BaseFile-Selection-BanDialog-Content-Buttons-Yes"]';

  it('shows actions only with a selection and clears every checkbox with the cross', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    expect(wrapper.find(selection).exists()).toBe(false);

    await selectGridFiles(wrapper, [1]);
    expect(wrapper.get(selection).text()).toContain('Выбран 1 файл');
    expect(wrapper.get(download).text()).toBe('Скачать');
    expect(wrapper.get(archive).text()).toBe('Архив');
    await selectGridFiles(wrapper, [2]);
    expect(wrapper.get(selection).text()).toContain('Выбрано 2 файла');

    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Selection-Clear"]')
      .trigger('click');
    expect(wrapper.find(selection).exists()).toBe(false);
    for (const id of [1, 2]) {
      expect(
        wrapper.get<HTMLInputElement>(
          `[data-testid="BaseFile-FileWindow-Grid-Card${id}-Checkbox"]`
        ).element.checked
      ).toBe(false);
    }
    expect(api.getFile).not.toHaveBeenCalled();
    expect(api.bannedFiles).not.toHaveBeenCalled();
  });

  it.each([
    [5, 'Выбрано 5 файлов'],
    [11, 'Выбрано 11 файлов'],
    [21, 'Выбран 21 файл'],
    [22, 'Выбрано 22 файла']
  ])('counts a selection of %i files', async (count, label): Promise<void> => {
    const ids = Array.from({ length: Number(count) }, (_, index) => index + 1);
    api.fetchFilesByParams.mockResolvedValue({
      rows: ids.map(id => fileDocument(id)),
      count
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, ids);
    expect(wrapper.get(selection).text()).toContain(label);
  });

  it('downloads every selected file through the existing binary pipeline with its name', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1, 2]);
    await wrapper.get(download).trigger('click');
    await flushPromises();

    expect(api.getFile.mock.calls).toEqual([
      ['fixture/1.jpg'],
      ['fixture/2.jpg']
    ]);
    const click = vi.mocked(HTMLAnchorElement.prototype.click);
    expect(click.mock.instances.map(anchor => anchor.download)).toEqual([
      'Изображение 1.jpg',
      'Изображение 2.jpg'
    ]);
    expect(wrapper.get(selection).text()).toContain('Выбрано 2 файла');
    expect(api.bannedFiles).not.toHaveBeenCalled();
  });

  it('continues downloading after a failed file and reports the failure', async (): Promise<void> => {
    api.getFile.mockResolvedValueOnce(new Response(null, { status: 403 }));
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1, 2]);
    await wrapper.get(download).trigger('click');
    await flushPromises();

    expect(api.getFile).toHaveBeenCalledTimes(2);
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1);
    expect(
      useNotificationsStore(wrapper.vm.$pinia).getUserActionNotified.at(-1)
        ?.message
    ).toContain('Изображение 1.jpg');
    expect(
      useNotificationsStore(wrapper.vm.$pinia).getUserActionNotified.at(-1)
        ?.message
    ).toContain('403');
    expect(wrapper.get(selection).text()).toContain('Выбрано 2 файла');
  });

  it('blocks duplicate actions and uses a snapshot while downloads are pending', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [1, 2, 3].map(id => fileDocument(id)),
      count: 3
    });
    let complete!: (response: Response) => void;
    api.getFile.mockImplementationOnce(
      () =>
        new Promise<Response>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1, 2]);
    await wrapper.get(download).trigger('click');
    await flushPromises();
    expect(wrapper.get(download).attributes('disabled')).toBeDefined();
    expect(wrapper.get(archive).attributes('disabled')).toBeDefined();
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Selection-Clear"]')
        .attributes('disabled')
    ).toBeDefined();
    await wrapper.get(download).trigger('click');
    await selectGridFiles(wrapper, [3]);
    complete(new Response(new Blob(['one'])));
    await flushPromises();

    expect(api.getFile.mock.calls).toEqual([
      ['fixture/1.jpg'],
      ['fixture/2.jpg']
    ]);
    expect(wrapper.get(download).attributes('disabled')).toBeUndefined();
    expect(wrapper.get(selection).text()).toContain('Выбрано 3 файла');
  });

  it('archives all confirmed files and cancels without requests', async (): Promise<void> => {
    api.bannedFiles.mockImplementation(
      async ({ id }): Promise<ModelDocuments> => fileDocument(id, true)
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1, 2]);
    await wrapper.get(archive).trigger('click');
    await flushPromises();
    expect(api.bannedFiles).not.toHaveBeenCalled();
    expect(
      wrapper
        .get('[data-testid="BaseFile-Selection-BanDialog-Content-Text"]')
        .text()
    ).toContain('(2)');
    await wrapper
      .get('[data-testid="BaseFile-Selection-BanDialog-Content-Buttons-No"]')
      .trigger('click');
    expect(api.bannedFiles).not.toHaveBeenCalled();

    await wrapper.get(archive).trigger('click');
    await flushPromises();
    await wrapper.get(confirm).trigger('click');
    await flushPromises();
    expect(api.bannedFiles.mock.calls).toEqual([
      [{ id: 1, unpin: false, archived: true }],
      [{ id: 2, unpin: false, archived: true }]
    ]);
    expect(wrapper.find(selection).exists()).toBe(false);
    expect(wrapper.findAllComponents(FileImageCard)).toHaveLength(0);
    expect(wrapper.text()).toContain('Файлы не найдены');
  });

  it('keeps only failed files selected and retries them without repeating successes', async (): Promise<void> => {
    api.bannedFiles.mockImplementation(
      async ({ id }): Promise<ModelDocuments> => fileDocument(id, true)
    );
    api.bannedFiles.mockRejectedValueOnce(new Error('Нет доступа'));
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1, 2]);
    await wrapper.get(archive).trigger('click');
    await flushPromises();
    await wrapper.get(confirm).trigger('click');
    await flushPromises();

    expect(api.bannedFiles).toHaveBeenCalledTimes(2);
    expect(wrapper.get(selection).text()).toContain('Выбран 1 файл');
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card2"]').exists()
    ).toBe(false);
    expect(
      useNotificationsStore(wrapper.vm.$pinia).getUserActionNotified.at(-1)
        ?.message
    ).toContain('Нет доступа');
    await wrapper.get(archive).trigger('click');
    await flushPromises();
    await wrapper.get(confirm).trigger('click');
    await flushPromises();
    expect(api.bannedFiles).toHaveBeenCalledTimes(3);
    expect(api.bannedFiles).toHaveBeenLastCalledWith({
      id: 1,
      unpin: false,
      archived: true
    });
    expect(wrapper.find(selection).exists()).toBe(false);
  });

  it('preserves archive permissions for the panel and its handler', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    // Асинхронные действия других страниц могут сменить глобально активную Pinia.
    usePermissionsStore(wrapper.vm.$pinia).$patch({
      _permissionKeys: ['files.library:view']
    });
    await selectGridFiles(wrapper, [1]);
    expect(wrapper.get(archive).attributes('aria-disabled')).toBe('true');
    await wrapper.get(archive).trigger('click');
    wrapper
      .getComponent(FileWindow)
      .vm.$emit('archiveSelected', [fileDocument(1)]);
    await flushPromises();
    expect(wrapper.find(confirm).exists()).toBe(false);
    expect(api.bannedFiles).not.toHaveBeenCalled();
    expect(wrapper.get(download).attributes('disabled')).toBeUndefined();
  });

  it('archives the confirmed snapshot once and keeps new choices for the next action', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [1, 2, 3].map(id => fileDocument(id)),
      count: 3
    });
    let complete!: (file: ModelDocuments) => void;
    api.bannedFiles.mockImplementation(
      async ({ id }): Promise<ModelDocuments> => fileDocument(id, true)
    );
    api.bannedFiles.mockImplementationOnce(
      () =>
        new Promise<ModelDocuments>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1, 2]);
    await wrapper.get(archive).trigger('click');
    await flushPromises();
    await wrapper.get(confirm).trigger('click');
    await flushPromises();
    expect(wrapper.get(archive).attributes('disabled')).toBeDefined();
    await selectGridFiles(wrapper, [3]);
    wrapper
      .getComponent(FileWindow)
      .vm.$emit('archiveSelected', [fileDocument(3)]);
    complete(fileDocument(1, true));
    await flushPromises();

    expect(api.bannedFiles.mock.calls).toEqual([
      [{ id: 1, unpin: false, archived: true }],
      [{ id: 2, unpin: false, archived: true }]
    ]);
    expect(wrapper.get(selection).text()).toContain('Выбран 1 файл');
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card3-Checkbox"]'
      ).element.checked
    ).toBe(true);
    expect(wrapper.get(archive).attributes('disabled')).toBeUndefined();
  });

  it('keeps already archived files in the archive and never requests a restore', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(1, true), fileDocument(2, true)],
      count: 2
    });
    api.bannedFiles.mockImplementation(
      async ({ id }): Promise<ModelDocuments> => fileDocument(id, true)
    );
    const { wrapper } = await page(FileCategory.ban, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1, 2]);
    await wrapper.get(archive).trigger('click');
    await flushPromises();
    await wrapper.get(confirm).trigger('click');
    await flushPromises();
    expect(wrapper.findAllComponents(FileImageCard)).toHaveLength(2);
    expect(wrapper.find(selection).exists()).toBe(false);
    expect(
      api.bannedFiles.mock.calls.every(([data]) => data.archived === true)
    ).toBe(true);
  });

  it('keeps responses in the source list when navigation happens during archival', async (): Promise<void> => {
    let complete!: (file: ModelDocuments) => void;
    api.bannedFiles.mockImplementationOnce(
      () =>
        new Promise<ModelDocuments>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper, router } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1]);
    await wrapper.get(archive).trigger('click');
    await flushPromises();
    await wrapper.get(confirm).trigger('click');
    await flushPromises();
    api.fetchFolderFiles.mockResolvedValue({
      rows: [fileDocument(2)],
      count: 1
    });
    await router.push({ query: { viewMode: 'grid', folderId: '1' } });
    await flushPromises();
    await selectGridFiles(wrapper, [2]);
    complete(fileDocument(1, true));
    await flushPromises();
    expect(wrapper.get(selection).text()).toContain('Выбран 1 файл');
    expect(wrapper.findAllComponents(FileImageCard)).toHaveLength(1);
    expect(api.bannedFiles).toHaveBeenCalledTimes(1);
  });

  it('clears the selection when searching', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await selectGridFiles(wrapper, [1]);
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Search"] input')
      .setValue('Другой');
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Search"] input')
      .trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(wrapper.find(selection).exists()).toBe(false);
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
    total_files_count: 24,
    access_user_ids: [],
    can_edit: true,
    ...overrides
  };
}

describe('Root folders', () => {
  it('hides the empty block and displays only roots in the grid', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { fileQ: '' });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="FileFolderList"]').exists()).toBe(false);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    api.fetchFolders.mockResolvedValue([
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
    api.fetchFolders.mockResolvedValue([folder(1)]);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const { wrapper, router } = await page(undefined, { fileQ: '' });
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
    const { wrapper, router } = await page(undefined, { fileQ: '' });
    api.fetchFolderById.mockRejectedValue(new Error('denied'));
    await router.push('/files?folderId=5');
    await flushPromises();
    expect(wrapper.text()).toContain('Папка не найдена или недоступна');
    expect(wrapper.getComponent(FileWindow).isVisible()).toBe(false);
  });

  it('preserves the name and access draft on save failure, then saves an empty list as private', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1, { access_user_ids: [2] })]);
    const { wrapper } = await page(undefined, { fileQ: '' });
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
    api.fetchFolders.mockResolvedValue([folder(1)]);
    const { wrapper } = await page(undefined, { fileQ: '' });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');
    await flushPromises();
    expect(api.archiveFolder).not.toHaveBeenCalled();
    api.archiveFolder.mockRejectedValueOnce(new Error('offline'));
    await wrapper
      .get('[data-testid="BaseFile-ConfirmFolderArchive"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain(
      'Не удалось изменить архивный статус папки'
    );
    api.fetchFolders.mockResolvedValue([]);
    await wrapper
      .get('[data-testid="BaseFile-ConfirmFolderArchive"]')
      .trigger('click');
    await flushPromises();
    expect(api.archiveFolder).toHaveBeenLastCalledWith(1, true);
    expect(wrapper.find('[data-testid="FileFolderList"]').exists()).toBe(false);
  });

  it('warns about files in descendants even when the card has no direct files', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1, { files_count: 0 })]);
    api.fetchFolderById.mockResolvedValue(
      folder(1, { files_count: 0, total_files_count: 3 })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');
    await flushPromises();

    const warning = wrapper.get(
      '[data-testid="BaseFile-FolderArchive-FilesWarning"]'
    );
    expect(warning.text()).toContain('(3)');
    expect(warning.text()).toContain('вложенных папках');
    expect(warning.text()).toContain('откреплены');
    expect(api.archiveFolder).not.toHaveBeenCalled();
  });

  it('waits for the complete tree preview and omits the file warning for an empty tree', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1)]);
    let complete!: (value: IFileFolder) => void;
    api.fetchFolderById.mockImplementationOnce(
      () =>
        new Promise<IFileFolder>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');
    const confirm = wrapper.get(
      '[data-testid="BaseFile-ConfirmFolderArchive"]'
    );
    expect(confirm.attributes('disabled')).toBeDefined();
    expect(wrapper.get('[role="status"]').text()).toContain('Проверяем');
    await confirm.trigger('click');
    expect(api.archiveFolder).not.toHaveBeenCalled();

    complete(folder(1, { files_count: 0, total_files_count: 0 }));
    await flushPromises();
    expect(confirm.attributes('disabled')).toBeUndefined();
    expect(
      wrapper
        .find('[data-testid="BaseFile-FolderArchive-FilesWarning"]')
        .exists()
    ).toBe(false);
    expect(
      wrapper.get('[data-testid="BaseFile-FolderArchive"]').text()
    ).toContain('Все вложенные папки и файлы');
  });

  it('blocks confirmation after a preview failure and retries the preview', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1)]);
    api.fetchFolderById.mockRejectedValueOnce(new Error('offline'));
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');
    await flushPromises();
    const confirm = wrapper.get(
      '[data-testid="BaseFile-ConfirmFolderArchive"]'
    );
    expect(confirm.attributes('disabled')).toBeDefined();
    expect(wrapper.text()).toContain('Не удалось проверить содержимое папки');
    await confirm.trigger('click');
    expect(api.archiveFolder).not.toHaveBeenCalled();

    await wrapper
      .get('[data-testid="BaseFile-FolderArchive-Retry"]')
      .trigger('click');
    await flushPromises();
    expect(api.fetchFolderById).toHaveBeenCalledTimes(2);
    expect(confirm.attributes('disabled')).toBeUndefined();
    expect(
      wrapper
        .find('[data-testid="BaseFile-FolderArchive-FilesWarning"]')
        .exists()
    ).toBe(true);
  });

  it('keeps a cancelled preview closed when its response arrives', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1)]);
    let complete!: (value: IFileFolder) => void;
    api.fetchFolderById.mockImplementationOnce(
      () =>
        new Promise<IFileFolder>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-CancelFolderArchive"]')
      .trigger('click');
    complete(folder(1));
    await flushPromises();

    expect(
      wrapper.find('[data-testid="BaseFile-FolderArchive"]').exists()
    ).toBe(false);
    expect(api.archiveFolder).not.toHaveBeenCalled();
  });

  it('preserves the archive intent and refreshes files from the first page after success', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1)]);
    api.fetchFilesByParams
      .mockResolvedValueOnce({
        rows: [fileDocument(1), fileDocument(2)],
        count: 251
      })
      .mockResolvedValueOnce({ rows: [fileDocument(3)], count: 251 });
    // Другой запрос уже архивировал папку, но подтверждение не должно её восстанавливать.
    api.fetchFolderById.mockResolvedValue(folder(1, { ban: true }));
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await loadNextPage(wrapper);
    await flushPromises();
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1 })
    );
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');
    await flushPromises();
    api.fetchFilesByParams.mockResolvedValue({ rows: [], count: 0 });
    api.fetchFolders.mockResolvedValue([]);
    await wrapper
      .get('[data-testid="BaseFile-ConfirmFolderArchive"]')
      .trigger('click');
    await flushPromises();

    expect(api.archiveFolder).toHaveBeenCalledWith(1, true);
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0 })
    );
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(false);
    expect(
      wrapper.find('[data-testid="BaseFile-FolderArchive"]').exists()
    ).toBe(false);
  });

  it('restores a folder through the existing action without a cascade preview', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1, { ban: true })]);
    const { wrapper } = await page(FileCategory.ban, {
      viewMode: 'grid',
      fileQ: ''
    });
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Archive"]')
      .trigger('click');

    expect(api.fetchFolderById).not.toHaveBeenCalled();
    expect(
      wrapper
        .find('[data-testid="BaseFile-FolderArchive-FilesWarning"]')
        .exists()
    ).toBe(false);
    expect(
      wrapper.get('[data-testid="BaseFile-FolderArchive"]').text()
    ).toContain('из архива');
    await wrapper
      .get('[data-testid="BaseFile-ConfirmFolderArchive"]')
      .trigger('click');
    await flushPromises();
    expect(api.archiveFolder).toHaveBeenCalledWith(1, false);
  });

  it('hides owner actions on shared folder cards', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1, { can_edit: false })]);
    const { wrapper } = await page(undefined, { fileQ: '' });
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

describe('Folder name search', (): void => {
  const input = '[data-testid="BaseFile-FileWindow-Search"] input';

  beforeEach((): void => {
    api.fetchFolders.mockResolvedValue([
      folder(1, { name: 'Чертежи для сборки' }),
      folder(2, { name: 'Фото деталей', can_edit: false }),
      folder(3, { name: 'Чертежи вложенные', parent_id: 1 })
    ]);
  });

  it.each(['чертеж', 'ЧЕРТЕЖ', '  ЧеРтЕж  '])(
    'restores the folder name filter from query %s and keeps only accessible roots',
    async (fileQ): Promise<void> => {
      const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ });

      expect(
        wrapper.find('[data-testid="FileFolderList-Card1"]').exists()
      ).toBe(true);
      expect(
        wrapper.find('[data-testid="FileFolderList-Card2"]').exists()
      ).toBe(false);
      expect(
        wrapper.find('[data-testid="FileFolderList-Card3"]').exists()
      ).toBe(false);
      expect(api.fetchFilesByParams).toHaveBeenCalledWith(
        expect.objectContaining({ searchString: fileQ })
      );
      expect(api.fetchFilesByParams).toHaveBeenCalledWith(
        expect.not.objectContaining({ rootOnly: true })
      );
      expect(api.fetchFolders).toHaveBeenCalledOnce();
    }
  );

  it('applies one submitted search to files and folders, then restores the folder list when cleared', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      fileQ: ''
    });
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card2"]').exists()).toBe(
      true
    );
    await wrapper.get(input).setValue('фОТо');
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      true
    );
    await wrapper.get(input).trigger('keydown', { key: 'Enter' });
    await flushPromises();

    expect(router.currentRoute.value.query.fileQ).toBe('фОТо');
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card2"]').exists()).toBe(
      true
    );
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ searchString: 'фОТо' })
    );
    await wrapper.get(input).setValue('Нет совпадений');
    await wrapper.get(input).trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(wrapper.find('[data-testid="FileFolderList"]').exists()).toBe(false);
    expect(
      wrapper.getComponent(FileWindow).attributes('style') ?? ''
    ).not.toContain('--file-image-list-max-height');

    await wrapper.get(input).setValue('');
    await wrapper.get(input).trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(router.currentRoute.value.query.fileQ).toBeUndefined();
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card2"]').exists()).toBe(
      true
    );
    expect(api.fetchFolders).toHaveBeenCalledOnce();
  });

  it('keeps the name filter for archived folders and preserves file category and type', async (): Promise<void> => {
    api.fetchFolders.mockImplementation(async (archived: boolean) => [
      folder(1, { name: 'Чертежи', ban: archived }),
      folder(2, { name: 'Фото', ban: archived })
    ]);
    const { wrapper } = await page(FileCategory.ban, {
      viewMode: 'grid',
      fileQ: 'фото',
      fileType: FileType.MD
    });
    expect(api.fetchFolders).toHaveBeenLastCalledWith(true);
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      false
    );
    expect(
      wrapper.get('[data-testid="FileFolderList-Card2"]').text()
    ).toContain('Фото');
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filterOptions: { category: FileCategory.ban, typeFile: FileType.MD }
      })
    );
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Switch-Item0"]')
      .trigger('click');
    await flushPromises();

    expect(api.fetchFolders).toHaveBeenLastCalledWith(false);
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card2"]').exists()).toBe(
      true
    );
  });

  it('restores the same folder filter when switching from the table to the grid inside a folder', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([
      folder(2, { name: 'Фото', parent_id: 1 }),
      folder(3, { name: 'Чертежи', parent_id: 1 })
    ]);
    const { wrapper } = await page(undefined, {
      viewMode: 'list',
      fileQ: 'фото',
      folderId: '1'
    });
    expect(wrapper.find('[data-testid="FileFolderList"]').exists()).toBe(false);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card2"]').exists()).toBe(
      true
    );
    expect(api.fetchFolderFiles).toHaveBeenLastCalledWith(
      1,
      expect.objectContaining({ searchString: 'фото' })
    );
  });
});

describe('File card quick share', (): void => {
  const writeText = vi.fn();

  beforeEach((): void => {
    // Проверяем действие карточки через настоящий обработчик копирования.
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
  });

  it('shares every file regardless of its links without opening a modal', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [
        { ...fileDocument(1), has_ties: true },
        { ...fileDocument(2), has_ties: false },
        fileDocument(3)
      ],
      count: 3
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid' });

    expect(api.fetchFilesByParams).toHaveBeenCalledWith(
      expect.objectContaining({ includeTies: true })
    );

    for (const id of [1, 2, 3]) {
      const share = wrapper.get(
        `[data-testid="BaseFile-FileWindow-Grid-Card${id}-QuickShare"]`
      );

      expect(share.attributes('aria-label')).toBe('Поделиться файлом');
      expect(share.attributes('title')).toBe('Поделиться');
      expect(share.attributes('disabled')).toBeUndefined();
      await share.trigger('click');
      await flushPromises();

      expect(writeText).toHaveBeenLastCalledWith(
        `${window.location.origin}/filebase?fileId=${id}`
      );
      expect(
        wrapper
          .find(
            `[data-testid="BaseFile-FileWindow-Grid-Card${id}-Accessories"]`
          )
          .exists()
      ).toBe(false);
    }

    expect(writeText).toHaveBeenCalledTimes(3);
    expect(api.fetchFileById).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testid="BaseFile-Accessories"]').exists()).toBe(
      false
    );
    expect(wrapper.findComponent({ name: 'Assign' }).exists()).toBe(false);
    expect(
      wrapper
        .get('[data-testid="BaseFile-ModalOpenFile"]')
        .attributes('data-open')
    ).toBe('false');
  });

  it('keeps sharing available before and after saving an assignment', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    const share = '[data-testid="BaseFile-FileWindow-Grid-Card2-QuickShare"]';

    await wrapper.get(share).trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card2-MenuAssign"]')
      .trigger('click');
    await flushPromises();
    const assign = wrapper.getComponent({ name: 'Assign' });

    expect(wrapper.find(share).exists()).toBe(true);
    assign.vm.$emit('attached', 2);
    assign.vm.$emit('close', false);
    await flushPromises();
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card2"]')
        .getComponent(FileImageCard)
        .props('file').has_ties
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
    expect(api.fetchFileById).toHaveBeenCalledTimes(1);
    await wrapper.get(share).trigger('click');
    await flushPromises();

    expect(writeText).toHaveBeenCalledTimes(2);
    expect(writeText).toHaveBeenNthCalledWith(
      1,
      `${window.location.origin}/filebase?fileId=2`
    );
    expect(writeText).toHaveBeenLastCalledWith(
      `${window.location.origin}/filebase?fileId=2`
    );
    expect(api.fetchFileById).toHaveBeenCalledTimes(1);
    expect(wrapper.findComponent({ name: 'Assign' }).exists()).toBe(false);
    expect(
      wrapper
        .get('[data-testid="BaseFile-ModalOpenFile"]')
        .attributes('data-open')
    ).toBe('false');
    expect(wrapper.find('[data-testid="BaseFile-Accessories"]').exists()).toBe(
      false
    );
  });

  it('keeps sharing available after cancelling the assign form', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid' });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-MenuAssign"]')
      .trigger('click');
    await flushPromises();
    wrapper.getComponent({ name: 'Assign' }).vm.$emit('close', false);
    await flushPromises();

    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-QuickShare"]')
      .trigger('click');
    await flushPromises();

    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/filebase?fileId=1`
    );
    expect(api.fetchFileById).toHaveBeenCalledTimes(1);
  });

  it('copies the same file link inside a folder without changing its filters', async (): Promise<void> => {
    api.fetchFolderFiles.mockResolvedValue({
      rows: [{ ...fileDocument(1), has_ties: true }],
      count: 1
    });
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      folderId: '5',
      fileType: FileType.MD
    });
    const query = { ...router.currentRoute.value.query };
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-QuickShare"]')
      .trigger('click');
    await flushPromises();

    expect(api.fetchFolderFiles).toHaveBeenCalledWith(
      5,
      expect.objectContaining({ includeTies: true })
    );
    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/filebase?fileId=1`
    );
    expect(router.currentRoute.value.query).toEqual(query);
    expect(api.fetchFileById).not.toHaveBeenCalled();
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

  it('uploads into a shared folder without granting owner actions', async (): Promise<void> => {
    api.fetchFolderById.mockResolvedValue(
      folder(1, { owner_id: 2, can_edit: false, access_user_ids: [17] })
    );
    const { wrapper } = await page(undefined, {
      folderId: '1',
      viewMode: 'grid'
    });
    await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
    expect(
      wrapper
        .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
        .attributes('disabled')
    ).toBeUndefined();
    const upload = wrapper.get('[data-testid="BaseFile-AddFile-Upload"]');
    expect(upload.attributes('disabled')).toBeUndefined();
    await upload.trigger('click');
    await selectImage(wrapper);
    expect(wrapper.getComponent(ModalAddFile).props('folderId')).toBe(1);

    api.pushDocuments.mockResolvedValue([{ ...fileDocument(7), folder_id: 1 }]);
    api.fetchFolderFiles.mockResolvedValue({
      rows: [{ ...fileDocument(7), folder_id: 1 }],
      count: 1
    });
    await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
    await flushPromises();

    expect(api.pushDocuments.mock.calls[0][0].get('folder_id')).toBe('1');
    expect(wrapper.findComponent(ModalAddFile).exists()).toBe(false);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card7"]').exists()
    ).toBe(true);
  });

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
    expect(api.fetchFolders).toHaveBeenCalledTimes(2);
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
      ).toBe(nextFolder === undefined);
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

  it('shows a folder upload completed in the global list while preserving its original destination', async (): Promise<void> => {
    const { wrapper } = await page(undefined, {
      folderId: '1',
      viewMode: 'grid',
      fileQ: ''
    });
    await selectImage(wrapper);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.getComponent(FileLoader).props('folderId')).toBeUndefined();
    expect(wrapper.getComponent(ModalAddFile).props('folderId')).toBe(1);
    api.pushDocuments.mockResolvedValue([{ ...fileDocument(7), folder_id: 1 }]);
    await wrapper.get('[data-testid$="-Button-Upload"]').trigger('click');
    await flushPromises();

    expect(api.pushDocuments.mock.calls[0][0].get('folder_id')).toBe('1');
    expect(wrapper.getComponent(FileWindow).text()).toContain(
      'Изображение 7.jpg'
    );
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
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

describe('Nested folder navigation and dragging', (): void => {
  let tree: IFileFolder[];

  beforeEach((): void => {
    tree = [
      folder(1),
      folder(2),
      folder(3, { parent_id: 1 }),
      folder(4, { parent_id: 1 }),
      folder(5, { parent_id: 3 })
    ];
    api.fetchFolders.mockImplementation(
      async (archived: boolean, parentId?: number) =>
        tree.filter(
          folder =>
            folder.parent_id === (parentId ?? null) && folder.ban === archived
        )
    );
    api.fetchFolderById.mockImplementation(async (id: number) =>
      tree.find(folder => folder.id === id)
    );
    api.moveFolder.mockImplementation(
      async (id: number, parentId: number | null) => {
        const moved = tree.find(folder => folder.id === id);
        if (!moved) throw new Error('Missing fixture');
        moved.parent_id = parentId;
        return { ...moved };
      }
    );
  });

  it('keeps the library page title at the root and removes the old grid heading', async (): Promise<void> => {
    const { wrapper } = await page(undefined, {
      viewMode: 'grid',
      fileQ: ''
    });

    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'База файлов'
    );
    expect(wrapper.get('.base-title__title').text()).toBe('База файлов');
    expect(
      wrapper
        .get('[data-testid="BaseFile-Section"]')
        .find('[data-testid="BaseFile-FolderNavigation"]')
        .exists()
    ).toBe(false);
    expect(wrapper.find('.file-folder-navigation__heading').exists()).toBe(
      false
    );
    expect(
      wrapper
        .get('[data-testid="BaseFile-FolderRoot"]')
        .attributes('aria-current')
    ).toBe('page');
    expect(wrapper.find('[data-testid="BaseFile-ParentFolder"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="BaseFile-AllFiles"]').exists()).toBe(
      false
    );
    expect(api.fetchFolderById).not.toHaveBeenCalled();
  });

  it('places the folder path in the layout and releases it when leaving the grid', async (): Promise<void> => {
    tree.push(folder(6, { parent_id: 5 }));
    const target = document.createElement('div');
    document.body.append(target);
    const breadcrumbs: IPageBreadcrumbs = {
      target: ref(target),
      isOverridden: ref(false)
    };

    try {
      const { wrapper, router } = await page(
        undefined,
        { viewMode: 'grid', folderId: '5', fileQ: '' },
        breadcrumbs
      );

      expect(breadcrumbs.isOverridden.value).toBe(true);
      expect(target.querySelector('nav')?.textContent).toContain('База файлов');
      expect(target.querySelector('[aria-current="page"]')?.textContent).toBe(
        'Папка 5'
      );
      expect(wrapper.get('.base-title__title').text()).toBe('Папка 5');
      expect(wrapper.find('.file-folder-navigation').exists()).toBe(false);

      // Настоящий Teleport сохраняет подсветку переноса в верхней области layout.
      const ancestor = target.querySelector(
        '[data-testid="BaseFile-FolderCrumb1"]'
      )!;
      const dragEvent = new Event('dragover', {
        bubbles: true,
        cancelable: true
      });
      Object.defineProperty(dragEvent, 'dataTransfer', {
        value: fileTransfer(6, FOLDER_CARD_DRAG_TYPE)
      });
      ancestor.dispatchEvent(dragEvent);
      await flushPromises();

      expect(
        ancestor.classList.contains('file-folder-navigation__drop-target')
      ).toBe(true);

      await router.push({ query: { viewMode: 'list', folderId: '5' } });
      await flushPromises();

      expect(breadcrumbs.isOverridden.value).toBe(false);
      expect(target.querySelector('nav')).toBeNull();
      expect(wrapper.get('.base-title__title').text()).toBe('База файлов');

      await router.push({ query: { viewMode: 'grid', folderId: '5' } });
      await flushPromises();
      expect(breadcrumbs.isOverridden.value).toBe(true);

      wrapper.unmount();

      expect(breadcrumbs.isOverridden.value).toBe(false);
      expect(target.querySelector('nav')).toBeNull();
    } finally {
      target.remove();
    }
  });

  it('restores every ancestor from a direct URL and navigates with filters and history intact', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      folderId: '5',
      fileQ: 'чертёж',
      fileType: FileType.MD
    });

    expect(
      wrapper
        .get('[data-testid="BaseFile-FolderNavigation"]')
        .findAll('li')
        .map(item => item.text())
    ).toEqual(['Главная', 'База файлов', 'Папка 1', 'Папка 3', 'Папка 5']);
    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'Папка 5'
    );
    expect(
      wrapper
        .get('[data-testid="BaseFile-FolderCurrent"]')
        .attributes('aria-current')
    ).toBe('page');
    expect(
      wrapper
        .get('[data-testid="BaseFile-FolderNavigation"]')
        .findAll('[aria-current="page"]')
        .map(item => item.text())
    ).toEqual(['Папка 5']);

    await wrapper.get('[data-testid="BaseFile-FolderCrumb1"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query).toMatchObject({
      viewMode: 'grid',
      folderId: '1',
      fileQ: 'чертёж',
      fileType: FileType.MD
    });
    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'Папка 1'
    );
    router.back();
    await flushPromises();
    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'Папка 5'
    );
    await wrapper.get('[data-testid="BaseFile-FolderCrumb3"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.folderId).toBe('3');
    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'Папка 3'
    );

    await wrapper.get('[data-testid="BaseFile-FolderCrumb1"]').trigger('click');
    await flushPromises();
    await wrapper.get('[data-testid="BaseFile-FolderRoot"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query).toMatchObject({
      viewMode: 'grid',
      fileQ: 'чертёж',
      fileType: FileType.MD
    });
    expect(router.currentRoute.value.query.folderId).toBeUndefined();
    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'База файлов'
    );
    expect(wrapper.find('[data-testid="BaseFile-ParentFolder"]').exists()).toBe(
      false
    );
  });

  it.each(['grid', 'list'])(
    'ignores a late ancestor after switching to another scope in %s mode',
    async (viewMode): Promise<void> => {
      let complete!: (value: IFileFolder) => void;
      api.fetchFolderById.mockImplementation(
        async (id: number): Promise<IFileFolder> => {
          if (id === 3)
            return new Promise(resolve => {
              complete = resolve;
            });

          const found = tree.find(folder => folder.id === id);
          if (!found) throw new Error('Missing fixture');

          return found;
        }
      );
      const { wrapper, router } = await page(undefined, {
        viewMode: 'grid',
        folderId: '5',
        fileQ: ''
      });
      expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
        'Папка 5'
      );

      await router.push({ query: { viewMode, folderId: '2', fileQ: '' } });
      await flushPromises();
      complete(folder(3, { parent_id: 1 }));
      await flushPromises();

      expect(api.fetchFolderById).not.toHaveBeenCalledWith(1);
      expect(
        wrapper.find('[data-testid="BaseFile-FolderCrumb3"]').exists()
      ).toBe(false);
      if (viewMode === 'list') {
        expect(
          wrapper.find('[data-testid="BaseFile-FolderNavigation"]').exists()
        ).toBe(false);
      } else {
        expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
          'Папка 2'
        );
      }
    }
  );

  it('keeps an accessible child open when its parent is private and allows returning to root', async (): Promise<void> => {
    api.fetchFolderById.mockImplementation(
      async (id: number): Promise<IFileFolder> => {
        if (id !== 5) throw new Error('Папка недоступна');

        return folder(5, { parent_id: 3, can_edit: false });
      }
    );
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      folderId: '5',
      fileQ: ''
    });

    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'Папка 5'
    );
    expect(wrapper.find('[data-testid="BaseFile-FolderCrumb3"]').exists()).toBe(
      false
    );
    expect(wrapper.getComponent(FileWindow).isVisible()).toBe(true);
    await wrapper.get('[data-testid="BaseFile-FolderRoot"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.folderId).toBeUndefined();
    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'База файлов'
    );
  });

  it('provides the root breadcrumb when the current folder cannot be opened', async (): Promise<void> => {
    api.fetchFolderById.mockRejectedValue(new Error('Папка недоступна'));
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      folderId: '5',
      fileQ: ''
    });

    expect(wrapper.getComponent(FileWindow).isVisible()).toBe(false);
    await wrapper
      .findAll('[data-testid="BaseFile-FolderRoot"]')
      .find(item => item.isVisible())!
      .trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.folderId).toBeUndefined();
    expect(wrapper.getComponent(FileWindow).isVisible()).toBe(true);
  });

  it('moves a folder to a distant ancestor through its breadcrumb', async (): Promise<void> => {
    tree.push(folder(6, { parent_id: 5 }));
    const { wrapper } = await page(undefined, {
      viewMode: 'grid',
      folderId: '5',
      fileQ: ''
    });
    const target = wrapper.get('[data-testid="BaseFile-FolderCrumb1"]');

    await target.trigger('dragover', {
      dataTransfer: fileTransfer(6, FOLDER_CARD_DRAG_TYPE)
    });
    // Заглушка Teleport обновляет свои DOM-узлы при изменении props.
    const highlightedTarget = wrapper.get(
      '[data-testid="BaseFile-FolderCrumb1"]'
    );
    expect(highlightedTarget.classes()).toContain(
      'file-folder-navigation__drop-target'
    );
    await highlightedTarget.trigger('drop', {
      dataTransfer: fileTransfer(6, FOLDER_CARD_DRAG_TYPE)
    });
    await flushPromises();

    expect(api.moveFolder).toHaveBeenCalledWith(6, 1);
    expect(wrapper.find('[data-testid="FileFolderList-Card6"]').exists()).toBe(
      false
    );
  });

  it('shows only direct children at each level and navigates back with filters intact', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      fileQ: ''
    });
    expect(wrapper.find('[data-testid="FileFolderList-Card3"]').exists()).toBe(
      false
    );
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Open"]')
      .trigger('click');
    await flushPromises();
    expect(api.fetchFolders).toHaveBeenLastCalledWith(false, 1);
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card3"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card4"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card5"]').exists()).toBe(
      false
    );
    await wrapper
      .get('[data-testid="FileFolderList-Card3-Open"]')
      .trigger('click');
    await flushPromises();
    expect(api.fetchFolders).toHaveBeenLastCalledWith(false, 3);
    expect(wrapper.find('[data-testid="FileFolderList-Card5"]').exists()).toBe(
      true
    );
    await wrapper.get('[data-testid="BaseFile-FolderCrumb1"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query).toMatchObject({
      viewMode: 'grid',
      folderId: '1',
      fileQ: ''
    });
    await wrapper.get('[data-testid="BaseFile-FolderRoot"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.folderId).toBeUndefined();
    expect(wrapper.find('[data-testid="FileFolderList-Card2"]').exists()).toBe(
      true
    );
  });

  it.each([true, false])(
    'creates inside the selected folder after navigation (owner: %s)',
    async (canEdit): Promise<void> => {
      tree[0] = { ...tree[0], can_edit: canEdit };
      const { wrapper, router } = await page(undefined, {
        viewMode: 'grid',
        folderId: '1',
        fileQ: ''
      });
      await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
      await wrapper
        .get('[data-testid="BaseFile-AddFile-CreateFolder"]')
        .trigger('click');
      await flushPromises();
      expect(
        wrapper.find('[data-testid="BaseFile-CreateFolder-Members"]').exists()
      ).toBe(false);
      expect(api.fetchGetAllUsers).not.toHaveBeenCalled();
      await wrapper
        .get('[data-testid="BaseFile-CreateFolder-Name-Input"]')
        .setValue('Новая папка');
      await router.push({
        query: { viewMode: 'grid', folderId: '2', fileQ: '' }
      });
      await flushPromises();
      await wrapper
        .get('[data-testid="BaseFile-CreateFolder-Save"]')
        .trigger('click');
      await flushPromises();
      expect(api.createFolder).toHaveBeenCalledWith('Новая папка', [], 1);
      expect(api.fetchFolders).toHaveBeenLastCalledWith(false, 2);
    }
  );

  it('moves folder cards with a distinct payload and reveals the branch only inside its new parent', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    const source = wrapper.get('[data-testid="FileFolderList-Card1"]');
    const transfer = fileTransfer(null);
    await source.trigger('dragstart', {
      dataTransfer: transfer,
      clientX: 12,
      clientY: 16
    });
    expect(transfer.getData(FOLDER_CARD_DRAG_TYPE)).toBe('1');
    expect(transfer.getData(FILE_CARD_DRAG_TYPE)).toBe('');
    expect(transfer.setDragImage).toHaveBeenCalledWith(source.element, 12, 16);
    await source.trigger('dragover', { dataTransfer: transfer });
    expect(source.classes()).not.toContain('file-folder-card_drop-target');
    await source.trigger('drop', { dataTransfer: transfer });
    expect(api.moveFolder).not.toHaveBeenCalled();
    const target = wrapper.get('[data-testid="FileFolderList-Card2"]');
    await target.trigger('dragover', { dataTransfer: transfer });
    expect(target.classes()).toContain('file-folder-card_drop-target');
    await target.trigger('drop', { dataTransfer: transfer });
    await flushPromises();
    expect(api.moveFolder).toHaveBeenCalledTimes(1);
    expect(api.moveFolder).toHaveBeenCalledWith(1, 2);
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      false
    );
    await wrapper
      .get('[data-testid="FileFolderList-Card2-Open"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card3"]').exists()).toBe(
      false
    );
  });

  it('edits a nested folder name without a separate user picker or user request', async (): Promise<void> => {
    const { wrapper } = await page(undefined, {
      viewMode: 'grid',
      folderId: '1',
      fileQ: ''
    });
    await wrapper
      .get('[data-testid="FileFolderList-Card3-Edit"]')
      .trigger('click');
    await flushPromises();
    const form = wrapper.getComponent(FileFolderEdit);

    expect(form.findComponent({ name: 'BoardUserFilter' }).exists()).toBe(
      false
    );
    expect(api.fetchGetAllUsers).not.toHaveBeenCalled();
    await form
      .get('[data-testid="FileFolderEdit-Name-Input"]')
      .setValue('Новое название');
    await form.get('[data-testid="FileFolderEdit-Save"]').trigger('click');
    await flushPromises();

    expect(api.updateFolder).toHaveBeenCalledWith(3, {
      name: 'Новое название',
      access_user_ids: []
    });
    expect(wrapper.findComponent(FileFolderEdit).exists()).toBe(false);
  });

  it.each(['BaseFile-FolderCrumb1', 'BaseFile-FolderRoot'])(
    'moves folders out of a branch using %s',
    async (target): Promise<void> => {
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        folderId: '3',
        fileQ: ''
      });
      await wrapper.get(`[data-testid="${target}"]`).trigger('drop', {
        dataTransfer: fileTransfer(5, FOLDER_CARD_DRAG_TYPE)
      });
      await flushPromises();
      expect(api.moveFolder).toHaveBeenCalledWith(
        5,
        target === 'BaseFile-FolderRoot' ? null : 1
      );
      expect(
        wrapper.find('[data-testid="FileFolderList-Card5"]').exists()
      ).toBe(false);
    }
  );

  it('keeps the original card after an error and prevents duplicate moves while pending', async (): Promise<void> => {
    let reject!: (reason: Error) => void;
    api.moveFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolder>((_resolve, rejectMove) => {
          reject = rejectMove;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    const target = wrapper.get('[data-testid="FileFolderList-Card2"]');
    await target.trigger('drop', {
      dataTransfer: fileTransfer(1, FOLDER_CARD_DRAG_TYPE)
    });
    await target.trigger('drop', {
      dataTransfer: fileTransfer(1, FOLDER_CARD_DRAG_TYPE)
    });
    expect(api.moveFolder).toHaveBeenCalledTimes(1);
    reject(new Error('Unavailable'));
    await flushPromises();
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      true
    );
    await target.trigger('drop', {
      dataTransfer: fileTransfer(1, FOLDER_CARD_DRAG_TYPE)
    });
    await flushPromises();
    expect(api.moveFolder).toHaveBeenCalledTimes(2);
  });

  it.each([{ can_edit: false }, { ban: true }])(
    'allows shared nested creation while preserving archive and folder drag restrictions: %j',
    async (changes): Promise<void> => {
      tree[0] = { ...tree[0], ...changes };
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        folderId: '1',
        fileQ: ''
      });
      await wrapper.get('[data-testid="BaseFile-AddFile"]').trigger('click');
      const action = wrapper.get(
        '[data-testid="BaseFile-AddFile-CreateFolder"]'
      );
      expect(action.attributes('disabled') !== undefined).toBe(
        Boolean(changes.ban)
      );
      expect(
        wrapper
          .get('[data-testid="FileFolderList-Card3"]')
          .attributes('draggable')
      ).toBe('false');
      await wrapper
        .get('[data-testid="FileFolderList-Card4"]')
        .trigger('drop', {
          dataTransfer: fileTransfer(3, FOLDER_CARD_DRAG_TYPE)
        });
      expect(api.moveFolder).not.toHaveBeenCalled();
    }
  );
});

describe('File grid page query', (): void => {
  it.each([undefined, '1'])(
    'restores the requested page on reload in folder %s without loading earlier pages',
    async (folderId): Promise<void> => {
      const response = { rows: [fileDocument(501)], count: 751 };
      api.fetchFilesByParams.mockResolvedValue(response);
      api.fetchFolderFiles.mockResolvedValue(response);
      const first = await page(FileCategory.noTies, {
        viewMode: 'grid',
        filePage: '3',
        fileType: FileType.MD,
        folderId,
        custom: 'keep'
      });
      const savedQuery = { ...first.router.currentRoute.value.query };
      first.wrapper.unmount();
      api.fetchFilesByParams.mockClear();
      api.fetchFolderFiles.mockClear();

      // Новое монтирование с тем же URL воспроизводит обновление страницы браузера.
      const { wrapper, router } = await page(undefined, savedQuery);
      const query = expect.objectContaining({
        page: 2,
        searchString: 'Изображение',
        filterOptions: { category: FileCategory.noTies, typeFile: FileType.MD }
      });

      if (folderId) {
        expect(api.fetchFolderFiles).toHaveBeenCalledTimes(1);
        expect(api.fetchFolderFiles).toHaveBeenCalledWith(1, query);
        expect(api.fetchFilesByParams).not.toHaveBeenCalled();
      } else {
        expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
        expect(api.fetchFilesByParams).toHaveBeenCalledWith(query);
        expect(api.fetchFolderFiles).not.toHaveBeenCalled();
      }

      expect(router.currentRoute.value.query).toEqual(savedQuery);
      expect(wrapper.getComponent(FileImageList).props('files')[0].id).toBe(
        501
      );
      for (const position of ['Top', 'Bottom']) {
        expect(
          wrapper
            .get(
              `[data-testid="BaseFile-FileWindow-Pagination${position}-Count"]`
            )
            .text()
        ).toBe('3 из 4');
      }
    }
  );

  it.each(
    [
      '0',
      '-1',
      '1.5',
      'abc',
      'Infinity',
      '9007199254740992',
      ['2', '3'],
      null
    ].map(filePage => ({ filePage }))
  )(
    'uses the first page for an invalid filePage $filePage',
    async ({ filePage }): Promise<void> => {
      const { router } = await page(undefined, { viewMode: 'grid', filePage });

      expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
      expect(api.fetchFilesByParams).toHaveBeenCalledWith(
        expect.objectContaining({ page: 0 })
      );
      expect(router.currentRoute.value.query.filePage).toBeUndefined();
    }
  );

  it('corrects an outdated page number to the last existing page', async (): Promise<void> => {
    api.fetchFilesByParams
      .mockResolvedValueOnce({ rows: [], count: 251 })
      .mockResolvedValueOnce({ rows: [fileDocument(251)], count: 251 });
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      filePage: '9'
    });

    expect(
      api.fetchFilesByParams.mock.calls.map(([query]) => query.page)
    ).toEqual([8, 1]);
    expect(router.currentRoute.value.query.filePage).toBe('2');
    expect(wrapper.getComponent(FileImageList).props('files')[0].id).toBe(251);
  });

  it('follows query navigation during loading and ignores the older response', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(1)],
      count: 751
    });
    const { wrapper, router } = await page(undefined, { viewMode: 'grid' });
    let complete!: (value: { rows: ModelDocuments[]; count: number }) => void;
    api.fetchFilesByParams.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    await loadNextPage(wrapper);
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(501)],
      count: 751
    });
    await router.push({
      query: { ...router.currentRoute.value.query, filePage: '3' }
    });
    await flushPromises();

    complete({ rows: [fileDocument(251)], count: 751 });
    await flushPromises();

    expect(
      api.fetchFilesByParams.mock.calls.map(([query]) => query.page)
    ).toEqual([0, 1, 2]);
    expect(router.currentRoute.value.query.filePage).toBe('3');
    expect(wrapper.getComponent(FileImageList).props('files')[0].id).toBe(501);
  });

  it('restores the grid page from browser history without duplicate requests', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(251)],
      count: 501
    });
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      filePage: '2'
    });
    await router.push({
      query: { ...router.currentRoute.value.query, viewMode: 'list' }
    });
    await flushPromises();
    router.back();
    await flushPromises();

    expect(
      api.fetchFilesByParams.mock.calls.map(([query]) => query.page)
    ).toEqual([1, 0, 1]);
    expect(router.currentRoute.value.query.filePage).toBe('2');
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-PaginationTop-Count"]')
        .text()
    ).toBe('2 из 3');
  });

  it('resets folder links and prevents an old folder response from changing the URL', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(1)]);
    api.fetchFilesByParams.mockResolvedValue({
      rows: [fileDocument(251)],
      count: 751
    });
    api.fetchFolderFiles.mockResolvedValue({
      rows: [fileDocument(1)],
      count: 251
    });
    const { wrapper, router } = await page(undefined, {
      viewMode: 'grid',
      filePage: '2',
      fileQ: ''
    });
    let complete!: (value: { rows: ModelDocuments[]; count: number }) => void;
    api.fetchFilesByParams.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    await loadNextPage(wrapper);
    await wrapper
      .get('[data-testid="FileFolderList-Card1-Open"]')
      .trigger('click');
    await flushPromises();
    complete({ rows: [fileDocument(501)], count: 751 });
    await flushPromises();

    expect(router.currentRoute.value.query.filePage).toBeUndefined();
    expect(api.fetchFolderFiles).toHaveBeenCalledTimes(1);
    expect(api.fetchFolderFiles).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ page: 0 })
    );
    await loadNextPage(wrapper);
    expect(router.currentRoute.value.query.filePage).toBe('2');
    await wrapper.get('[data-testid="BaseFile-FolderRoot"]').trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.query.filePage).toBeUndefined();
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0 })
    );
  });

  it.each(['search', 'category', 'type', 'view'])(
    'clears the saved page after changing %s',
    async (action): Promise<void> => {
      api.fetchFilesByParams.mockResolvedValue({
        rows: [fileDocument(251)],
        count: 501
      });
      const { wrapper, router } = await page(undefined, {
        viewMode: 'grid',
        filePage: '2'
      });

      if (action === 'search') {
        const input = wrapper.get(
          '[data-testid="BaseFile-FileWindow-Search"] input'
        );
        await input.setValue('Другой');
        await input.trigger('keydown', { key: 'Enter' });
      } else if (action === 'type') {
        wrapper
          .getComponent('[data-testid="BaseFile-FileWindow-Dropdown"]')
          .vm.$emit('change', 'Медиа (тип МД)');
      } else {
        await wrapper
          .get(
            action === 'category'
              ? '[data-testid="BaseFile-FileWindow-Switch-Item1"]'
              : '[data-testid="BaseFile-ViewSwitch-Item1"]'
          )
          .trigger('click');
      }
      await flushPromises();

      expect(router.currentRoute.value.query.filePage).toBeUndefined();
      expect(api.fetchFilesByParams).toHaveBeenCalledTimes(2);
      expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 0 })
      );
    }
  );

  it('ignores the grid page in the table and modal picker', async (): Promise<void> => {
    const { router } = await page(undefined, {
      viewMode: 'list',
      filePage: '3'
    });
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
    expect(api.fetchFilesByParams).toHaveBeenCalledWith(
      expect.objectContaining({ page: 0 })
    );
    api.fetchFilesByParams.mockClear();
    mount(FileWindow, {
      props: { inModal: true, viewMode: 'grid', saveFiltersToQuery: true },
      global: {
        plugins: [permissions(), router],
        directives: { permissionDisabled: vPermissionDisabled },
        mocks: { $tt: (key: string): string => key },
        stubs: { teleport: true }
      }
    });
    await flushPromises();

    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
    expect(api.fetchFilesByParams).toHaveBeenCalledWith(
      expect.objectContaining({ page: 0 })
    );
    expect(router.currentRoute.value.query.filePage).toBe('3');
  });
});

describe('File grid page navigation', (): void => {
  it.each(['Top', 'Bottom'])(
    'immediately switches the page and shows skeletons from the %s control',
    async (position): Promise<void> => {
      api.fetchFilesByParams.mockResolvedValueOnce({
        rows: [fileDocument(1)],
        count: 501
      });
      // Настоящий Teleport сохраняет ref панели, к которой возвращается прокрутка.
      const { wrapper, router } = await page(
        undefined,
        { viewMode: 'grid', fileQ: '' },
        {
          target: ref(document.createElement('div')),
          isOverridden: ref(false)
        }
      );
      await wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
        .setValue(true);
      const scrollToStart = vi.fn();
      Object.defineProperty(
        wrapper.get('.file-window__toolbar').element,
        'scrollIntoView',
        { value: scrollToStart, configurable: true }
      );
      let complete: (value: { rows: ModelDocuments[]; count: number }) => void;
      api.fetchFilesByParams.mockImplementationOnce(
        () =>
          new Promise(resolve => {
            complete = resolve;
          })
      );

      await wrapper
        .get(`[data-testid="BaseFile-FileWindow-Pagination${position}-Next"]`)
        .trigger('click');
      await flushPromises();

      expect(router.currentRoute.value.query.filePage).toBe('2');
      expect(wrapper.findAll('.file-image-card')).toHaveLength(0);
      expect(
        wrapper.findAll('[data-testid="BaseFile-FileWindow-Grid-Skeleton"]')
          .length
      ).toBeGreaterThan(0);
      for (const panel of ['Top', 'Bottom']) {
        expect(
          wrapper
            .get(`[data-testid="BaseFile-FileWindow-Pagination${panel}-Count"]`)
            .text()
        ).toBe('2 из 3');
        for (const direction of ['Previous', 'Next']) {
          expect(
            wrapper
              .get(
                `[data-testid="BaseFile-FileWindow-Pagination${panel}-${direction}"]`
              )
              .attributes('disabled')
          ).toBeDefined();
        }
      }
      expect(scrollToStart).toHaveBeenCalledWith({ block: 'start' });
      expect(
        wrapper
          .get('[data-testid="BaseFile-FileWindow-Selection-Count"]')
          .text()
      ).toBe('Выбран 1 файл');

      complete!({ rows: [fileDocument(251)], count: 501 });
      await flushPromises();

      expect(
        wrapper
          .find('[data-testid="BaseFile-FileWindow-Grid-Skeleton"]')
          .exists()
      ).toBe(false);
      expect(
        wrapper
          .find('[data-testid="BaseFile-FileWindow-Grid-Card251"]')
          .exists()
      ).toBe(true);
      expect(
        wrapper
          .get('[data-testid="BaseFile-FileWindow-PaginationTop-Next"]')
          .attributes('disabled')
      ).toBeUndefined();
      expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1 })
      );
    }
  );

  it('replaces at most 250 cards and synchronizes the top and bottom controls', async (): Promise<void> => {
    const documents = Array.from({ length: 501 }, (_, index) =>
      fileDocument(index + 1)
    );
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: documents.slice(0, 250),
      count: 501
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    const top = '[data-testid="BaseFile-FileWindow-PaginationTop';
    const bottom = '[data-testid="BaseFile-FileWindow-PaginationBottom';

    expect(wrapper.findAll('.file-image-card')).toHaveLength(250);
    expect(wrapper.get(`${top}-Count"]`).text()).toBe('1 из 3');
    expect(wrapper.get(`${bottom}-Count"]`).text()).toBe('1 из 3');
    expect(
      wrapper.get(`${top}-Previous"]`).attributes('disabled')
    ).toBeDefined();
    expect(
      wrapper.get(`${bottom}-Previous"]`).attributes('disabled')
    ).toBeDefined();
    expect(wrapper.getComponent(FileImageList).props('hasMore')).toBe(false);

    // Прокрутка больше не запрашивает следующую страницу библиотеки.
    wrapper.getComponent(FileImageList).vm.$emit('loadMore');
    await flushPromises();
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);

    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: documents.slice(250, 500),
      count: 501
    });
    await wrapper.get(`${bottom}-Next"]`).trigger('click');
    await flushPromises();
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1 })
    );
    expect(wrapper.findAll('.file-image-card')).toHaveLength(250);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(false);
    expect(wrapper.get(`${top}-Count"]`).text()).toBe('2 из 3');
    expect(wrapper.get(`${bottom}-Count"]`).text()).toBe('2 из 3');

    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: documents.slice(500),
      count: 501
    });
    await loadNextPage(wrapper);
    expect(wrapper.findAll('.file-image-card')).toHaveLength(1);
    expect(wrapper.get(`${top}-Count"]`).text()).toBe('3 из 3');
    expect(wrapper.get(`${top}-Next"]`).attributes('disabled')).toBeDefined();
    expect(
      wrapper.get(`${bottom}-Next"]`).attributes('disabled')
    ).toBeDefined();

    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: documents.slice(250, 500),
      count: 501
    });
    await wrapper.get(`${bottom}-Previous"]`).trigger('click');
    await flushPromises();
    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1 })
    );
    expect(wrapper.findAll('.file-image-card')).toHaveLength(250);
    expect(wrapper.get(`${top}-Count"]`).text()).toBe('2 из 3');
  });

  it.each([0, 1, 249, 250, 251])(
    'calculates the page boundary for %s files',
    async (count): Promise<void> => {
      api.fetchFilesByParams.mockResolvedValueOnce({
        rows: count ? [fileDocument(1)] : [],
        count
      });
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        fileQ: ''
      });

      expect(
        wrapper
          .get('[data-testid="BaseFile-FileWindow-PaginationTop-Count"]')
          .text()
      ).toBe(`1 из ${Math.max(1, Math.ceil(count / 250))}`);
      expect(
        wrapper.get<HTMLButtonElement>(
          '[data-testid="BaseFile-FileWindow-PaginationBottom-Next"]'
        ).element.disabled
      ).toBe(count <= 250);
      await wrapper
        .get('[data-testid="BaseFile-FileWindow-PaginationTop-Previous"]')
        .trigger('click');
      expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
    }
  );

  it('keeps the folder and active search when requesting its next page', async (): Promise<void> => {
    api.fetchFolderFiles.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 251
    });
    const { wrapper } = await page(FileCategory.noTies, {
      viewMode: 'grid',
      folderId: '1'
    });
    api.fetchFolderFiles.mockResolvedValueOnce({
      rows: [fileDocument(251)],
      count: 251
    });
    await loadNextPage(wrapper);

    expect(api.fetchFolderFiles).toHaveBeenLastCalledWith(
      1,
      expect.objectContaining({
        page: 1,
        searchString: 'Изображение',
        filterOptions: { category: FileCategory.noTies, typeFile: null }
      })
    );
    expect(api.fetchFilesByParams).not.toHaveBeenCalled();
    expect(
      wrapper
        .getComponent(FileImageList)
        .props('files')
        .map(file => file.id)
    ).toEqual([251]);
  });

  it('resets the page after changing the category filter', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 251
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(251)],
      count: 251
    });
    await loadNextPage(wrapper);
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(3, true)],
      count: 1
    });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Switch-Item1"]')
      .trigger('click');
    await flushPromises();

    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 0,
        filterOptions: { category: FileCategory.ban, typeFile: null }
      })
    );
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-PaginationBottom-Count"]')
        .text()
    ).toBe('1 из 1');
    expect(
      wrapper
        .getComponent(FileImageList)
        .props('files')
        .map(file => file.id)
    ).toEqual([3]);
  });

  it('preserves selected files and group actions across page changes', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 251
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(251)],
      count: 251
    });
    await loadNextPage(wrapper);
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card251-Checkbox"]')
      .setValue(true);

    expect(
      wrapper.get('[data-testid="BaseFile-FileWindow-Selection-Count"]').text()
    ).toBe('Выбрано 2 файла');
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Selection-Download"]')
      .trigger('click');
    const selected = wrapper
      .getComponent(FileWindow)
      .emitted<[ModelDocuments[]]>('downloadSelected')![0][0];
    expect(selected.map(file => file.id)).toEqual([1, 251]);
    await flushPromises();

    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 251
    });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-PaginationTop-Previous"]')
      .trigger('click');
    await flushPromises();
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Selection-Clear"]')
      .trigger('click');
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Selection"]').exists()
    ).toBe(false);
  });

  it('returns to an existing page when the last file on the final page is removed', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 251
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(251)],
      count: 251
    });
    await loadNextPage(wrapper);
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(1)],
      count: 250
    });
    wrapper.getComponent(FileWindow).vm.deleteDocument(251);
    await flushPromises();

    expect(api.fetchFilesByParams).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0 })
    );
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-PaginationTop-Count"]')
        .text()
    ).toBe('1 из 1');
    expect(
      wrapper
        .getComponent(FileImageList)
        .props('files')
        .map(file => file.id)
    ).toEqual([1]);
  });

  it('refreshes a full page after upload without adding a 251st card', async (): Promise<void> => {
    const documents = Array.from({ length: 250 }, (_, index) =>
      fileDocument(index + 1)
    );
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: documents,
      count: 250
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    api.fetchFilesByParams.mockResolvedValueOnce({
      rows: [fileDocument(251), ...documents.slice(0, 249)],
      count: 251
    });
    wrapper.getComponent(FileWindow).vm.addedDocument([fileDocument(251)]);
    await flushPromises();

    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(2);
    expect(wrapper.findAll('.file-image-card')).toHaveLength(250);
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card251"]').exists()
    ).toBe(true);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-PaginationBottom-Count"]')
        .text()
    ).toBe('1 из 2');
  });
});

describe('File library card menus', (): void => {
  const file1 = '[data-testid="BaseFile-FileWindow-Grid-Card1-MenuButton"]';
  const file2 = '[data-testid="BaseFile-FileWindow-Grid-Card2-MenuButton"]';
  const folder1 = '[data-testid="FileFolderList-Card1-MenuButton"]';
  const folder2 = '[data-testid="FileFolderList-Card2-MenuButton"]';

  beforeEach((): void => {
    api.fetchFolders.mockResolvedValue([folder(1), folder(2)]);
  });

  it('closes the previous file menu when another file menu opens and toggles the current menu', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(file1).trigger('click');
    expect(wrapper.get(file1).attributes('aria-expanded')).toBe('true');
    await wrapper.get(file2).trigger('click');

    expect(wrapper.get(file1).attributes('aria-expanded')).toBe('false');
    expect(wrapper.get(file2).attributes('aria-expanded')).toBe('true');
    expect(
      wrapper.findAll('button[aria-haspopup="menu"][aria-expanded="true"]')
    ).toHaveLength(1);
    await wrapper.get(file2).trigger('click');

    expect(wrapper.get(file2).attributes('aria-expanded')).toBe('false');
    await wrapper.get(file1).trigger('click');
    expect(wrapper.get(file1).attributes('aria-expanded')).toBe('true');
  });

  it('closes the previous folder menu when another folder menu opens', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(folder1).trigger('click');
    await wrapper.get(folder2).trigger('click');

    expect(wrapper.get(folder1).attributes('aria-expanded')).toBe('false');
    expect(wrapper.get(folder2).attributes('aria-expanded')).toBe('true');
    expect(
      wrapper.findAll('button[aria-haspopup="menu"][aria-expanded="true"]')
    ).toHaveLength(1);
  });

  it('shares one open menu across files and folders even when their IDs match', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(file1).trigger('click');
    await wrapper.get(folder1).trigger('click');

    expect(wrapper.get(file1).attributes('aria-expanded')).toBe('false');
    expect(wrapper.get(folder1).attributes('aria-expanded')).toBe('true');
    await wrapper.get(file2).trigger('click');

    expect(wrapper.get(folder1).attributes('aria-expanded')).toBe('false');
    expect(wrapper.get(file2).attributes('aria-expanded')).toBe('true');
    expect(
      wrapper.findAll('button[aria-haspopup="menu"][aria-expanded="true"]')
    ).toHaveLength(1);
  });

  it('preserves Escape and focus behavior when switching from a file menu to a folder menu', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(file1).trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Menu"]')
      .trigger('keydown', { key: 'Escape' });

    expect(wrapper.get(file1).attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(wrapper.get(file1).element);
    await wrapper.get(folder1).trigger('click');
    await flushPromises();
    expect(document.activeElement).toBe(
      wrapper.get('[data-testid="FileFolderList-Card1-Share"]').element
    );
    await wrapper.get(folder1).trigger('keydown', { key: 'Escape' });

    expect(wrapper.get(folder1).attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(wrapper.get(folder1).element);
  });

  it('keeps focus in the latest menu when two triggers are clicked before the render finishes', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    wrapper
      .get(file1)
      .element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    wrapper
      .get(folder1)
      .element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();

    expect(wrapper.get(file1).attributes('aria-expanded')).toBe('false');
    expect(wrapper.get(folder1).attributes('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(
      wrapper.get('[data-testid="FileFolderList-Card1-Share"]').element
    );
  });

  it('starts with closed menus when grid cards remount after changing view mode', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(file1).trigger('click');
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();

    expect(wrapper.get(file1).attributes('aria-expanded')).toBe('false');
    expect(wrapper.get(folder1).attributes('aria-expanded')).toBe('false');
    await wrapper.get(file2).trigger('click');
    expect(wrapper.get(file2).attributes('aria-expanded')).toBe('true');
    expect(
      wrapper.findAll('button[aria-haspopup="menu"][aria-expanded="true"]')
    ).toHaveLength(1);
  });
});

describe('Removing files from folders through the card menu', (): void => {
  const card = '[data-testid="BaseFile-FileWindow-Grid-Card1"]';
  const remove =
    '[data-testid="BaseFile-FileWindow-Grid-Card1-RemoveFromFolder"]';
  const dialog = '[data-testid="BaseFile-RemoveFromFolder"]';
  const confirm = '[data-testid="BaseFile-RemoveFromFolder-Confirm"]';
  const cancel = '[data-testid="BaseFile-RemoveFromFolder-Cancel"]';

  beforeEach((): void => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [
        { ...fileDocument(1), folder_id: 1, has_ties: true },
        { ...fileDocument(2), folder_id: null }
      ],
      count: 2
    });
    api.fetchFolderFiles.mockResolvedValue({
      rows: [{ ...fileDocument(1), folder_id: 1, has_ties: true }],
      count: 1
    });
    api.fetchFolders.mockResolvedValue([folder(1, { files_count: 1 })]);
    api.removeFileFromFolder.mockResolvedValue({
      document_id: 1,
      folder_id: null,
      previous_folder_id: 1
    });
  });

  it.each([null, undefined, 0])(
    'hides removal for folder_id=%s and confirms removal only for a file in a folder',
    async (folderId): Promise<void> => {
      api.fetchFilesByParams.mockResolvedValue({
        rows: [
          { ...fileDocument(1), folder_id: 1 },
          { ...fileDocument(2), folder_id: folderId }
        ],
        count: 2
      });
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        fileQ: ''
      });

      expect(wrapper.find(remove).exists()).toBe(true);
      expect(
        wrapper
          .find(
            '[data-testid="BaseFile-FileWindow-Grid-Card2-RemoveFromFolder"]'
          )
          .exists()
      ).toBe(false);
      wrapper
        .getComponent(FileImageList)
        .vm.$emit('action', 'removeFromFolder', {
          ...fileDocument(2),
          folder_id: folderId
        });
      await flushPromises();
      expect(wrapper.find(dialog).exists()).toBe(false);
      await wrapper.get(remove).trigger('click');

      expect(wrapper.get(dialog).text()).toContain('Изображение 1.jpg');
      expect(wrapper.get(dialog).text()).toContain(
        'Файл останется в общих файлах'
      );
      expect(api.removeFileFromFolder).not.toHaveBeenCalled();
      await wrapper.get(cancel).trigger('click');

      expect(wrapper.find(dialog).exists()).toBe(false);
      expect(
        wrapper.get(card).getComponent(FileImageCard).props('file').folder_id
      ).toBe(1);
      expect(api.removeFileFromFolder).not.toHaveBeenCalled();
      expect(api.bannedFiles).not.toHaveBeenCalled();
    }
  );

  it('keeps the root card and its links, resets its membership and updates folder counts after confirmation', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(remove).trigger('click');
    api.fetchFolders.mockResolvedValue([folder(1, { files_count: 0 })]);
    await wrapper.get(confirm).trigger('click');
    await flushPromises();

    expect(api.removeFileFromFolder).toHaveBeenCalledOnce();
    expect(api.removeFileFromFolder).toHaveBeenCalledWith(1, 1);
    expect(wrapper.find(dialog).exists()).toBe(false);
    expect(
      wrapper.get(card).getComponent(FileImageCard).props('file')
    ).toMatchObject({ folder_id: null, has_ties: true });
    expect(wrapper.find(remove).exists()).toBe(false);
    expect(
      wrapper
        .find('[data-testid="BaseFile-FileWindow-Grid-Card1-QuickShare"]')
        .exists()
    ).toBe(true);
    expect(
      wrapper.get('[data-testid="FileFolderList-Card1"]').text()
    ).toContain('0 файлов');
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
    expect(api.bannedFiles).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    'removes a file from an open accessible folder (owner: %s)',
    async (canEdit): Promise<void> => {
      api.fetchFolderById.mockResolvedValue(folder(1, { can_edit: canEdit }));
      const { wrapper } = await page(undefined, { folderId: '1', fileQ: '' });
      await wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
        .setValue(true);
      await wrapper.get(remove).trigger('click');
      await wrapper.get(confirm).trigger('click');
      await flushPromises();

      expect(api.removeFileFromFolder).toHaveBeenCalledWith(1, 1);
      expect(wrapper.find(dialog).exists()).toBe(false);
      expect(wrapper.find(card).exists()).toBe(false);
      expect(
        wrapper.getComponent(FileImageList).props('modelValue').has(1)
      ).toBe(false);
    }
  );

  it('blocks duplicate confirmations and closing while the confirmed removal is pending', async (): Promise<void> => {
    let complete!: (result: IFileFolderMoveResult) => void;
    api.removeFileFromFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolderMoveResult>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(remove).trigger('click');
    await wrapper.get(confirm).trigger('click');
    await wrapper.get(confirm).trigger('click');
    await wrapper.get(cancel).trigger('click');
    await wrapper.get(dialog).trigger('cancel');

    expect(wrapper.find(dialog).exists()).toBe(true);
    expect(wrapper.get(confirm).attributes('disabled')).toBeDefined();
    expect(wrapper.get(cancel).attributes('disabled')).toBeDefined();
    expect(api.removeFileFromFolder).toHaveBeenCalledOnce();
    complete({ document_id: 1, folder_id: null, previous_folder_id: 1 });
    await flushPromises();

    expect(wrapper.find(dialog).exists()).toBe(false);
  });

  it('keeps the dialog, source file and selection on failure and allows retrying', async (): Promise<void> => {
    api.removeFileFromFolder.mockRejectedValueOnce(new Error('offline'));
    const { wrapper } = await page(undefined, { folderId: '1', fileQ: '' });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
      .setValue(true);
    await wrapper.get(remove).trigger('click');
    await wrapper.get(confirm).trigger('click');
    await flushPromises();

    expect(
      wrapper.get('[data-testid="BaseFile-RemoveFromFolder-Error"]').text()
    ).toContain('Не удалось убрать файл из папки');
    expect(
      wrapper.get(card).getComponent(FileImageCard).props('file').folder_id
    ).toBe(1);
    expect(wrapper.getComponent(FileImageList).props('modelValue').has(1)).toBe(
      true
    );
    await wrapper.get(confirm).trigger('click');
    await flushPromises();

    expect(api.removeFileFromFolder).toHaveBeenCalledTimes(2);
    expect(wrapper.find(dialog).exists()).toBe(false);
    expect(wrapper.find(card).exists()).toBe(false);
  });

  it('keeps a late response in its original window when the user navigates during removal', async (): Promise<void> => {
    let complete!: (result: IFileFolderMoveResult) => void;
    api.removeFileFromFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolderMoveResult>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper, router } = await page(undefined, {
      folderId: '1',
      fileQ: ''
    });
    await wrapper.get(remove).trigger('click');
    await wrapper.get(confirm).trigger('click');
    api.fetchFolderFiles.mockResolvedValue({
      rows: [{ ...fileDocument(2), folder_id: 2 }],
      count: 1
    });
    api.fetchFolderById.mockResolvedValue(folder(2));
    await router.push('/files?folderId=2&viewMode=grid');
    await flushPromises();
    complete({ document_id: 1, folder_id: null, previous_folder_id: 1 });
    await flushPromises();

    expect(wrapper.find(dialog).exists()).toBe(false);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card2"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBe(2);
    expect(wrapper.find(card).exists()).toBe(false);
  });

  it.each(['archived file', 'no update permission', 'archived source'])(
    'preserves removal restrictions for %s',
    async (restriction): Promise<void> => {
      const file = {
        ...fileDocument(1, restriction === 'archived file'),
        folder_id: 1
      };
      api.fetchFilesByParams.mockResolvedValue({ rows: [file], count: 1 });
      api.fetchFolderFiles.mockResolvedValue({ rows: [file], count: 1 });
      api.fetchFolderById.mockResolvedValue(
        folder(1, {
          ban: restriction === 'archived source'
        })
      );
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        fileQ: '',
        ...(restriction.endsWith('source') ? { folderId: '1' } : {})
      });
      if (restriction === 'no update permission') {
        usePermissionsStore(wrapper.vm.$pinia).$patch({
          _permissionKeys: ['files.library:view']
        });
        await flushPromises();
        expect(wrapper.get(remove).attributes('aria-disabled')).toBe('true');
      } else expect(wrapper.get(remove).attributes('disabled')).toBeDefined();
      wrapper
        .getComponent(FileImageList)
        .vm.$emit('action', 'removeFromFolder', file);
      await flushPromises();

      expect(wrapper.find(dialog).exists()).toBe(false);
      expect(api.removeFileFromFolder).not.toHaveBeenCalled();
    }
  );

  it('rechecks update permission when confirming a previously opened dialog', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(remove).trigger('click');
    usePermissionsStore().$patch({ _permissionKeys: ['files.library:view'] });
    await flushPromises();
    await wrapper.get(confirm).trigger('click');

    expect(wrapper.find(dialog).exists()).toBe(true);
    expect(api.removeFileFromFolder).not.toHaveBeenCalled();
  });
});

describe('Moving files through the card menu', (): void => {
  const dialog = '[data-testid="BaseFile-MoveFile"]';
  const submit = '[data-testid="BaseFile-MoveFile-Submit"]';
  const move = '[data-testid="BaseFile-FileWindow-Grid-Card1-Move"]';
  const search = '[data-testid="BaseFile-MoveFile-Search-Dropdown-Input"]';

  beforeEach((): void => {
    api.fetchFolders.mockImplementation(
      async (
        _archived: boolean,
        _parent?: number,
        includeNested = false
      ): Promise<IFileFolder[]> =>
        includeNested
          ? [folder(2), folder(3, { parent_id: 2, name: 'Фото деталей' })]
          : [folder(2)]
    );
  });

  it('opens the picker without moving and selects just one active writable destination across all levels', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [{ ...fileDocument(1), folder_id: 1 }],
      count: 1
    });
    api.fetchFolders.mockResolvedValue([
      folder(1),
      folder(2),
      folder(3, { parent_id: 2 }),
      folder(4, { can_edit: false }),
      folder(5, { ban: true })
    ]);
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(move).trigger('click');
    await flushPromises();

    expect(wrapper.find(dialog).exists()).toBe(true);
    expect(api.fetchFolders).toHaveBeenLastCalledWith(false, undefined, true);
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    expect(
      wrapper
        .findAll(`${dialog} input[type="radio"]`)
        .map(row => row.attributes('aria-label'))
    ).toEqual(['Папка 1', 'Папка 2', 'Папка 3', 'Папка 4']);
    expect(
      wrapper.get<HTMLInputElement>('[data-testid="BaseFile-MoveFile-Select1"]')
        .element.checked
    ).toBe(true);
    await wrapper.get(`${dialog} form`).trigger('submit');
    await flushPromises();
    expect(api.moveFileToFolder).not.toHaveBeenCalled();

    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select2"]')
      .setValue(true);
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select3"]')
      .setValue(true);

    expect(wrapper.findAll(`${dialog} input:checked`)).toHaveLength(1);
    expect(
      wrapper.get<HTMLInputElement>('[data-testid="BaseFile-MoveFile-Select3"]')
        .element.checked
    ).toBe(true);
    expect(wrapper.get(submit).attributes('disabled')).toBeUndefined();
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Close"]')
      .trigger('click');

    expect(wrapper.find(dialog).exists()).toBe(false);
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
  });

  it('preselects a nested current folder and restores its check after clearing search', async (): Promise<void> => {
    api.fetchFilesByParams.mockResolvedValue({
      rows: [{ ...fileDocument(1), folder_id: 3 }],
      count: 1
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(move).trigger('click');
    await flushPromises();

    expect(
      wrapper.get<HTMLInputElement>('[data-testid="BaseFile-MoveFile-Select3"]')
        .element.checked
    ).toBe(true);
    expect(wrapper.findAll(`${dialog} input:checked`)).toHaveLength(1);
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    await wrapper.get(search).setValue('Папка 2');
    expect(wrapper.findAll(`${dialog} input:checked`)).toHaveLength(0);
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    await wrapper.get(search).setValue('');
    expect(
      wrapper.get<HTMLInputElement>('[data-testid="BaseFile-MoveFile-Select3"]')
        .element.checked
    ).toBe(true);

    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select2"]')
      .setValue(true);
    expect(wrapper.findAll(`${dialog} input:checked`)).toHaveLength(1);
    expect(wrapper.get(submit).attributes('disabled')).toBeUndefined();
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select3"]')
      .setValue(true);
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
  });

  it('moves a root file into a shared folder using the picker', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([
      folder(2, { can_edit: false, owner_id: 2 })
    ]);
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(move).trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select2"]')
      .setValue(true);
    await wrapper.get(submit).trigger('click');
    await flushPromises();

    expect(api.moveFileToFolder).toHaveBeenCalledWith(2, 1);
    expect(wrapper.find(dialog).exists()).toBe(false);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBe(2);
  });

  it.each([null, undefined])(
    'opens without a selected folder for a root file with folder_id=%s',
    async (folderId): Promise<void> => {
      api.fetchFilesByParams.mockResolvedValue({
        rows: [{ ...fileDocument(1), folder_id: folderId }],
        count: 1
      });
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        fileQ: ''
      });
      await wrapper.get(move).trigger('click');
      await flushPromises();

      expect(wrapper.findAll(`${dialog} input:checked`)).toHaveLength(0);
      expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
      expect(api.moveFileToFolder).not.toHaveBeenCalled();
    }
  );

  it('searches by folder name without case sensitivity and disables choices hidden by search', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(move).trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select2"]')
      .setValue(true);
    await wrapper.get(search).setValue('  фОТО  ');

    expect(wrapper.findAll(`${dialog} input[type="radio"]`)).toHaveLength(1);
    expect(
      wrapper.get('[data-testid="BaseFile-MoveFile-Folder3"]').text()
    ).toContain('Папка 2');
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    await wrapper.get(search).setValue('Нет такого названия');
    expect(wrapper.get(dialog).text()).toContain('Папки не найдены');
    await wrapper.get(search).setValue('');
    expect(wrapper.get(submit).attributes('disabled')).toBeUndefined();
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
  });

  it('moves through the existing handler once, blocks closing during save and keeps the root card', async (): Promise<void> => {
    let complete!: (result: IFileFolderMoveResult) => void;
    api.moveFileToFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolderMoveResult>(resolve => {
          complete = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(move).trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select3"]')
      .setValue(true);
    await wrapper.get(submit).trigger('click');
    await wrapper.get(`${dialog} form`).trigger('submit');
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Close"]')
      .trigger('click');
    await wrapper.get(dialog).trigger('cancel');

    expect(api.moveFileToFolder).toHaveBeenCalledOnce();
    expect(api.moveFileToFolder).toHaveBeenCalledWith(3, 1);
    expect(wrapper.find(dialog).exists()).toBe(true);
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    expect(
      wrapper.get(`${dialog} fieldset`).attributes('disabled')
    ).toBeDefined();
    complete({ document_id: 1, folder_id: 3, previous_folder_id: null });
    await flushPromises();

    expect(wrapper.find(dialog).exists()).toBe(false);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBe(3);
    expect(api.fetchFolders).toHaveBeenLastCalledWith(false);
  });

  it('keeps the file and selection on failure and allows retrying the same destination', async (): Promise<void> => {
    api.moveFileToFolder.mockRejectedValueOnce(new Error('offline'));
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get(move).trigger('click');
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Select2"]')
      .setValue(true);
    await wrapper.get(submit).trigger('click');
    await flushPromises();

    expect(
      wrapper.get('[data-testid="BaseFile-MoveFile-Error"]').text()
    ).toContain('Не удалось переместить');
    expect(
      wrapper.get<HTMLInputElement>('[data-testid="BaseFile-MoveFile-Select2"]')
        .element.checked
    ).toBe(true);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBeUndefined();
    await wrapper.get(submit).trigger('click');
    await flushPromises();

    expect(api.moveFileToFolder).toHaveBeenCalledTimes(2);
    expect(wrapper.find(dialog).exists()).toBe(false);
  });

  it.each([true, false])(
    'moves a file from an open accessible folder through the menu (owner: %s)',
    async (canEdit): Promise<void> => {
      api.fetchFolderById.mockResolvedValue(folder(1, { can_edit: canEdit }));
      api.fetchFolderFiles.mockResolvedValue({
        rows: [{ ...fileDocument(1), folder_id: 1 }],
        count: 1
      });
      api.moveFileToFolder.mockResolvedValue({
        document_id: 1,
        folder_id: 3,
        previous_folder_id: 1
      });
      const { wrapper } = await page(undefined, { folderId: '1', fileQ: '' });
      await wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
        .setValue(true);
      await wrapper.get(move).trigger('click');
      await flushPromises();
      await wrapper
        .get('[data-testid="BaseFile-MoveFile-Select3"]')
        .setValue(true);
      await wrapper.get(submit).trigger('click');
      await flushPromises();

      expect(api.moveFileToFolder).toHaveBeenCalledOnce();
      expect(api.moveFileToFolder).toHaveBeenCalledWith(3, 1);
      expect(wrapper.find(dialog).exists()).toBe(false);
      expect(
        wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
      ).toBe(false);
      expect(
        wrapper.getComponent(FileImageList).props('modelValue').has(1)
      ).toBe(false);
    }
  );

  it('shows a folder loading failure and retries without moving the file', async (): Promise<void> => {
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    api.fetchFolders.mockRejectedValueOnce(new Error('offline'));
    await wrapper.get(move).trigger('click');
    await flushPromises();

    expect(wrapper.get(dialog).text()).toContain('Не удалось загрузить папки');
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    api.fetchFolders.mockResolvedValueOnce([]);
    await wrapper
      .get('[data-testid="BaseFile-MoveFile-Retry"]')
      .trigger('click');
    await flushPromises();

    expect(wrapper.get(dialog).text()).toContain(
      'Нет доступных папок для перемещения'
    );
    expect(wrapper.get(submit).attributes('disabled')).toBeDefined();
    expect(api.moveFileToFolder).not.toHaveBeenCalled();
  });

  it.each(['archived', 'no update permission'])(
    'preserves the move restrictions for %s',
    async (restriction): Promise<void> => {
      if (restriction === 'archived')
        api.fetchFilesByParams.mockResolvedValue({
          rows: [fileDocument(1, true)],
          count: 1
        });
      const { wrapper } = await page(undefined, {
        viewMode: 'grid',
        fileQ: ''
      });
      if (restriction === 'no update permission') {
        usePermissionsStore().$patch({
          _permissionKeys: ['files.library:view']
        });
        await flushPromises();
      }

      if (restriction === 'no update permission') {
        expect(wrapper.get(move).attributes('aria-disabled')).toBe('true');
      } else {
        expect(wrapper.get(move).attributes('disabled')).toBeDefined();
      }
      wrapper
        .getComponent(FileImageList)
        .vm.$emit(
          'action',
          'move',
          fileDocument(1, restriction === 'archived')
        );
      await flushPromises();

      expect(wrapper.find(dialog).exists()).toBe(false);
      expect(api.moveFileToFolder).not.toHaveBeenCalled();
    }
  );
});

describe('Dragging files into folders', (): void => {
  it('shows one message when the file is already in an inaccessible folder and keeps it there', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(2)]);
    api.fetchFilesByParams.mockResolvedValue({
      rows: [{ ...fileDocument(1), folder_id: 1 }],
      count: 1
    });
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    api.moveFileToFolder.mockImplementationOnce(async (): Promise<never> => {
      // Ответ относится к этой странице, даже если другой тест менял активную Pinia.
      setActivePinia(wrapper.vm.$pinia);
      throw new ConflictError('Файл уже находится в другой папке');
    });

    await wrapper.get('[data-testid="FileFolderList-Card2"]').trigger('drop', {
      dataTransfer: fileTransfer(1)
    });
    await flushPromises();

    expect(api.moveFileToFolder).toHaveBeenCalledWith(2, 1);
    const notifications = useNotificationsStore(
      wrapper.vm.$pinia
    ).getUserActionNotified;
    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      message: 'Файл уже находится в другой папке',
      type: 'e'
    });
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBe(1);
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
  });

  it('shows only the global notification on a forbidden move and permits retrying', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(2)]);
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    api.moveFileToFolder.mockImplementationOnce(async (): Promise<never> => {
      // Как настоящий API-клиент, уведомляет об отказе до передачи ошибки странице.
      setActivePinia(wrapper.vm.$pinia);
      notifyForbiddenResponse();
      throw new ForbiddenError('Нет доступа');
    });
    // Уведомления 403 объединяются на секунду даже между разными страницами.
    await new Promise<void>(resolve => setTimeout(resolve, 1005));
    await wrapper.get('[data-testid="FileFolderList-Card2"]').trigger('drop', {
      dataTransfer: fileTransfer(1)
    });
    await flushPromises();

    expect(api.moveFileToFolder).toHaveBeenCalledOnce();
    const notifications = useNotificationsStore(
      wrapper.vm.$pinia
    ).getUserActionNotified;
    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      title: 'Ограничение доступа',
      type: 'e'
    });
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBeUndefined();

    await wrapper.get('[data-testid="FileFolderList-Card2"]').trigger('drop', {
      dataTransfer: fileTransfer(1)
    });
    await flushPromises();
    expect(api.moveFileToFolder).toHaveBeenCalledTimes(2);
  });

  it('accepts root files in shared folders without allowing folder moves or owner actions', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([
      folder(2, { can_edit: false, owner_id: 2 })
    ]);
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    const target = wrapper.get('[data-testid="FileFolderList-Card2"]');

    expect(target.attributes('draggable')).toBe('false');
    await target.trigger('dragover', {
      dataTransfer: fileTransfer(1, FOLDER_CARD_DRAG_TYPE)
    });
    expect(target.classes()).not.toContain('file-folder-card_drop-target');
    await target.trigger('drop', {
      dataTransfer: fileTransfer(1, FOLDER_CARD_DRAG_TYPE)
    });
    expect(api.moveFolder).not.toHaveBeenCalled();

    await target.trigger('dragover', { dataTransfer: fileTransfer(1) });
    expect(target.classes()).toContain('file-folder-card_drop-target');
    await target.trigger('drop', { dataTransfer: fileTransfer(1) });
    await flushPromises();

    expect(api.moveFileToFolder).toHaveBeenCalledWith(2, 1);
    expect(
      wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1"]')
        .getComponent(FileImageCard)
        .props('file').folder_id
    ).toBe(2);
  });

  it('keeps a file in the global list when its move finishes after switching from the grid', async (): Promise<void> => {
    let completeMove!: (result: IFileFolderMoveResult) => void;
    api.fetchFolders.mockResolvedValue([folder(2)]);
    api.moveFileToFolder.mockImplementationOnce(
      () =>
        new Promise<IFileFolderMoveResult>(resolve => {
          completeMove = resolve;
        })
    );
    const { wrapper } = await page(undefined, { viewMode: 'grid', fileQ: '' });
    await wrapper.get('[data-testid="FileFolderList-Card2"]').trigger('drop', {
      dataTransfer: fileTransfer(1)
    });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    completeMove({ document_id: 1, folder_id: 2, previous_folder_id: null });
    await flushPromises();

    expect(
      wrapper.get('[data-testid="BaseFile-FileWindow-Table-Wrapper"]').text()
    ).toContain('Изображение 1.jpg');
    expect(api.fetchFolders).toHaveBeenCalledTimes(1);
    expect(api.moveFileToFolder).toHaveBeenCalledOnce();
  });

  it('keeps the dragged ERP card in the root and updates its folder and count', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([folder(2, { files_count: 0 })]);
    const { wrapper, router } = await page(undefined, { fileQ: '' });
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
    // До появления на экране изображение представлено тем же неперетаскиваемым превью.
    expect(card.get('[data-testid$="-Image"]').attributes('draggable')).toBe(
      'false'
    );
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
    api.fetchFolders.mockResolvedValue([folder(2, { files_count: 1 })]);
    await target.trigger('drop', { dataTransfer });
    await flushPromises();
    expect(api.moveFileToFolder).toHaveBeenCalledWith(2, 1);
    // После загрузки папок skeleton заменяется новой карточкой со свежим счётчиком.
    expect(
      wrapper.get('[data-testid="FileFolderList-Card2"]').text()
    ).toContain('1 файл');
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
    ).toBe(true);
    expect(wrapper.getComponent(FileImageList).props('modelValue').has(1)).toBe(
      true
    );
    expect(card.getComponent(FileImageCard).props('file').folder_id).toBe(2);
    expect(wrapper.getComponent(FileImageList).props('hasMore')).toBe(false);
    expect(wrapper.find('.drag-overlay').exists()).toBe(false);

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
    await flushPromises();
    const table = wrapper.get(
      '[data-testid="BaseFile-FileWindow-Table-Wrapper"]'
    );
    expect(table.text()).toContain('Изображение 1.jpg');
    expect(table.text()).toContain('Изображение 2.jpg');
    expect(
      wrapper
        .get('[data-testid="BaseFile-Buttons-Edit"]')
        .attributes('disabled')
    ).toBeUndefined();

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
    api.fetchFolders.mockResolvedValue([folder(2, { files_count: 0 })]);
    const { wrapper } = await page(undefined, { fileQ: '' });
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

  it.each([true, false])(
    'drags files from open accessible folders (owner: %s)',
    async (canEdit): Promise<void> => {
      api.fetchFolderById.mockResolvedValue(folder(1, { can_edit: canEdit }));
      api.fetchFolders.mockResolvedValue([
        folder(1, { files_count: 1 }),
        folder(2, { files_count: 0, parent_id: 1, can_edit: canEdit })
      ]);
      api.fetchFolderFiles.mockResolvedValue({
        rows: [{ ...fileDocument(1), folder_id: 1 }],
        count: 1
      });
      api.moveFileToFolder.mockResolvedValue({
        document_id: 1,
        folder_id: 2,
        previous_folder_id: 1
      });
      const { wrapper, router } = await page(undefined, { fileQ: '' });
      await router.push('/files?folderId=1');
      await flushPromises();
      await wrapper
        .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]')
        .setValue(true);
      api.fetchFolders.mockResolvedValue([
        folder(1, { files_count: 0 }),
        folder(2, { files_count: 1, parent_id: 1, can_edit: canEdit })
      ]);
      await wrapper
        .get('[data-testid="FileFolderList-Card2"]')
        .trigger('drop', { dataTransfer: fileTransfer(1) });
      await flushPromises();
      expect(
        wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card1"]').exists()
      ).toBe(false);
      expect(
        wrapper.find('[data-testid="FileFolderList-Card1"]').exists()
      ).toBe(false);
      expect(
        wrapper.get('[data-testid="FileFolderList-Card2"]').text()
      ).toContain('1 файл');
      expect(
        wrapper.getComponent(FileImageList).props('modelValue').has(1)
      ).toBe(false);
    }
  );

  it('ignores archived targets, external files, invalid payloads and cancelled drags', async (): Promise<void> => {
    api.fetchFolders.mockResolvedValue([
      folder(2, { can_edit: false }),
      folder(3, { ban: true }),
      folder(4)
    ]);
    const { wrapper } = await page(undefined, { fileQ: '' });
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    await flushPromises();
    for (const id of [3]) {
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
    api.fetchFolders.mockResolvedValue([folder(2)]);
    const { wrapper } = await page(undefined, { fileQ: '' });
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

describe('Shared file links', (): void => {
  const modal = '[data-testid="BaseFile-ModalOpenFile"]';

  it('copies an ERP link and opens its file over the library', async (): Promise<void> => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText }
    });
    const { wrapper, router } = await page(undefined, { viewMode: 'grid' });
    await wrapper
      .get('[data-testid="BaseFile-FileWindow-Grid-Card1-Share"]')
      .trigger('click');
    await flushPromises();

    expect(writeText).toHaveBeenCalledTimes(1);
    const url = new URL(writeText.mock.calls[0][0]);
    expect(url.origin).toBe(window.location.origin);
    expect(url.pathname).toBe('/filebase');
    expect([...url.searchParams]).toEqual([['fileId', '1']]);

    await router.push(`${url.pathname}${url.search}`);
    await flushPromises();

    expect(wrapper.get(modal).attributes('data-open')).toBe('true');
    expect(wrapper.get(modal).attributes('data-file-id')).toBe('1');
    expect(wrapper.get('[data-testid="BaseFile-FolderTitle"]').text()).toBe(
      'База файлов'
    );
  });

  it.each(['grid', 'list'])(
    'opens a file outside the loaded %s results from a fresh URL and cleans up on close',
    async (viewMode): Promise<void> => {
      const { wrapper, router } = await page(undefined, {
        viewMode,
        fileId: '77',
        fileQ: 'Другой файл',
        custom: 'keep'
      });

      expect(api.fetchFileById).toHaveBeenCalledWith(77);
      expect(wrapper.get(modal).attributes('data-open')).toBe('true');
      expect(wrapper.get(modal).attributes('data-file-id')).toBe('77');
      expect(wrapper.find('[data-testid$="-Grid-Card77"]').exists()).toBe(
        false
      );

      wrapper
        .findComponent({ name: 'ModalOpenFile' })
        .vm.$emit('unmount-close');
      await flushPromises();

      expect(wrapper.get(modal).attributes('data-open')).toBe('false');
      expect(router.currentRoute.value.query.fileId).toBeUndefined();
      expect(router.currentRoute.value.query).toMatchObject({
        viewMode,
        fileQ: 'Другой файл',
        custom: 'keep'
      });
    }
  );

  it.each([
    { fileId: null },
    { fileId: '0' },
    { fileId: '-1' },
    { fileId: '1.5' },
    { fileId: 'bad' },
    { fileId: '9007199254740992' },
    { fileId: ['1', '2'] }
  ])(
    'rejects an invalid shared file ID $fileId without loading a document',
    async ({ fileId }): Promise<void> => {
      const { wrapper } = await page(undefined, { fileId, viewMode: 'grid' });

      expect(api.fetchFileById).not.toHaveBeenCalled();
      expect(wrapper.get(modal).attributes('data-open')).toBe('false');
      expect(wrapper.getComponent(FileWindow).isVisible()).toBe(true);
    }
  );

  it.each(['missing', 'forbidden'])(
    'leaves the library usable when the shared file is %s',
    async (failure): Promise<void> => {
      if (failure === 'missing') api.fetchFileById.mockResolvedValue(null);
      else
        api.fetchFileById.mockRejectedValue(
          new ForbiddenError('Файл недоступен')
        );
      const { wrapper } = await page(undefined, {
        fileId: '77',
        viewMode: 'grid'
      });

      expect(wrapper.get(modal).attributes('data-open')).toBe('false');
      expect(wrapper.getComponent(FileWindow).isVisible()).toBe(true);
      expect(wrapper.find('.file-image-card').exists()).toBe(true);
    }
  );

  it('ignores a late document after navigating to another file', async (): Promise<void> => {
    let complete!: (document: ModelDocuments) => void;
    api.fetchFileById.mockImplementationOnce(
      (): Promise<ModelDocuments> =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    const { wrapper, router } = await page(undefined, { fileId: '77' });
    await router.push({ query: { fileId: '78' } });
    await flushPromises();
    complete(fileDocument(77));
    await flushPromises();

    expect(wrapper.get(modal).attributes('data-open')).toBe('true');
    expect(wrapper.get(modal).attributes('data-file-id')).toBe('78');
  });

  it('does not reopen after the link is removed while the document is loading', async (): Promise<void> => {
    let complete!: (document: ModelDocuments) => void;
    api.fetchFileById.mockImplementationOnce(
      (): Promise<ModelDocuments> =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    const { wrapper, router } = await page(undefined, { fileId: '77' });
    await router.push({ query: {} });
    complete(fileDocument(77));
    await flushPromises();

    expect(wrapper.get(modal).attributes('data-open')).toBe('false');
  });

  it('restores the shared file with browser back and closes it when leaving the link', async (): Promise<void> => {
    const { wrapper, router } = await page(undefined, { fileId: '77' });
    await router.push({ query: { fileId: '78' } });
    await flushPromises();
    router.back();
    await flushPromises();

    expect(wrapper.get(modal).attributes('data-file-id')).toBe('77');
    expect(wrapper.get(modal).attributes('data-open')).toBe('true');
    await router.push({ query: {} });
    await flushPromises();
    expect(wrapper.get(modal).attributes('data-open')).toBe('false');
  });
});
