import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
  DocumentsSchema,
  FileCategory,
  type ModelDocuments
} from '@pksep/zod-shared';
import type { Router } from 'vue-router';
import BaseFile from '@/views/File/BaseFile.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import FileImageList from '@/components/FileBase/FileImageList.vue';
import { usePermissionsStore } from '@/stores/permissions';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { permissions } from './native-fixture';

const api = vi.hoisted(() => ({
  fetchFilesByParams: vi.fn(),
  fetchFileById: vi.fn(),
  bannedFiles: vi.fn(),
  createFolder: vi.fn()
}));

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
});

/** Монтирует настоящую страницу с router, правами и API на границе сети. */
async function page(category?: FileCategory): Promise<{
  wrapper: ReturnType<typeof mount>;
  router: Router;
}> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ name: 'files', path: '/files', component: BaseFile }]
  });
  await router.push({
    name: 'files',
    query: { fileQ: 'Изображение', fileCategory: category }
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
    resolveCreate!();
    await flushPromises();
    expect(wrapper.find('[data-testid="BaseFile-CreateFolder"]').exists()).toBe(
      false
    );
  });

  it('keeps the folder name after a failed request and allows retrying', async (): Promise<void> => {
    const { wrapper } = await page();

    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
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
    expect(table.isVisible()).toBe(true);
    expect(wrapper.text()).toContain('Принадлежность');
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="BaseFile-FileWindow-Grid-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    expect(api.fetchFilesByParams).toHaveBeenCalledTimes(1);
    expect(api.fetchFilesByParams).toHaveBeenCalledWith(
      expect.objectContaining({ searchString: 'Изображение' })
    );
    expect(router.currentRoute.value.query.fileQ).toBe('Изображение');
  });

  it('opens and assigns the clicked file, then archives only after the existing confirmation', async (): Promise<void> => {
    const { wrapper } = await page();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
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
    complete!({ rows: [fileDocument(2)], count: 2 });
    await flushPromises();
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item0"]')
      .trigger('click');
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
    wrapper.getComponent(FileWindow).vm.addedDocument([fileDocument(3)]);
    await flushPromises();
    expect(
      wrapper.find('[data-testid="BaseFile-FileWindow-Grid-Card3"]').exists()
    ).toBe(true);
    await wrapper
      .get('[data-testid="BaseFile-ViewSwitch-Item1"]')
      .trigger('click');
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
  });
});
