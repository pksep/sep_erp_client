import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { DocumentsSchema } from '@pksep/zod-shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Assign from '@/components/FileBase/Assign.vue';
import FileFolderCreate from '@/components/FileBase/FileFolderCreate.vue';
import FileFolderEdit from '@/components/FileBase/FileFolderEdit.vue';
import FileMove from '@/components/FileBase/FileMove.vue';
import type { IFileFolder } from '@/components/FileBase/interfaces/file-folder';
import { useOnboardingStore } from '@/stores/onboarding';

vi.unmock('@/extensions/use-tour');

const folder: IFileFolder = {
  id: 7,
  name: 'Чертежи',
  ban: false,
  parent_id: null,
  owner_id: 17,
  files_count: 2,
  access_user_ids: [],
  can_edit: true
};

vi.mock('@/api/users', () => ({
  default: () => ({ fetchGetAllUsers: async () => [] })
}));
vi.mock('@/api/documents', () => ({
  default: () => ({ fetchFolders: async () => [folder] })
}));

enableAutoUnmount(afterEach);

const mountOptions = {
  attachTo: document.body,
  global: { directives: { permissionDisabled: (): void => {} } }
};

/** Нажимает штатный значок помощи и сверяет подсвечиваемые элементы. */
async function expectTour(helpId: string, ids: string[]): Promise<void> {
  await flushPromises();
  const support = document.querySelector(`[data-testid="${helpId}-Icon"]`);
  expect(support).not.toBeNull();
  support?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  const store = useOnboardingStore();
  expect(store.isTourRunning).toBe(true);
  expect(store.activeTour[0]?.content.description).toMatch(/^В карточке/);
  expect(store.activeTour.map(step => step.attachTo.element)).toEqual(
    ids.map(id => `[data-tour-id="${id}"]`)
  );
}

describe('Туры окон базы файлов', (): void => {
  it('покрывает настройку доступа при создании корневой папки', async (): Promise<void> => {
    mount(FileFolderCreate, mountOptions);
    await expectTour('FileFolderCreate-Title', [
      'FileFolderCreate-Main',
      'FileFolderCreate-Name',
      'FileFolderCreate-Access',
      'FileFolderCreate-Save'
    ]);
  });

  it('пропускает настройку доступа при создании вложенной папки', async (): Promise<void> => {
    mount(FileFolderCreate, {
      ...mountOptions,
      props: { parentId: folder.id }
    });
    await expectTour('FileFolderCreate-Title', [
      'FileFolderCreate-Main',
      'FileFolderCreate-Name',
      'FileFolderCreate-Save'
    ]);
  });

  it('запускает тур редактирования названия и доступа', async (): Promise<void> => {
    mount(FileFolderEdit, { ...mountOptions, props: { folder } });
    await expectTour('FileFolderEdit-Title', [
      'FileFolderEdit-Main',
      'FileFolderEdit-Name',
      'FileFolderEdit-Access',
      'FileFolderEdit-Save'
    ]);
  });

  it('покрывает поиск, выбор папки и подтверждение переноса', async (): Promise<void> => {
    mount(FileMove, {
      ...mountOptions,
      props: {
        file: { id: 1, name: 'Схема.pdf', path: 'scheme.pdf', size: 12 },
        moveFile: async (): Promise<boolean> => true
      }
    });
    await expectTour('FileMove-Title', [
      'FileMove-Main',
      'FileMove-Search',
      'FileMove-Folders',
      'FileMove-Submit'
    ]);
  });

  it('запускает тур выбора объекта в открытом окне присвоения', async (): Promise<void> => {
    mount(Assign, {
      ...mountOptions,
      props: {
        open: true,
        modelValue: {
          ...DocumentsSchema.parse({
            id: 1,
            name: 'Схема.pdf',
            path: 'scheme.pdf',
            responsible_user_id: null
          }),
          companies: [],
          users: []
        }
      },
      global: {
        ...mountOptions.global,
        stubs: {
          ModalBaseDetal: true,
          ModalBaseCbed: true,
          ModalAllProduct: true,
          ModalBaseEquipment: true,
          ModalBaseTools: true,
          ModalBaseMaterial: true,
          ModalListCompany: true,
          ModalBaseInventary: true,
          ModalUsersList: true
        }
      }
    });
    await expectTour('Assign-Cross-Span', [
      'FileAssign-Main',
      'FileAssign-ObjectTypes'
    ]);
  });
});
