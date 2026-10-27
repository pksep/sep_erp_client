import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils';
import CrmDocuments from '@/views/CRM/CrmDocuments.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { fixture, permissions } from './native-fixture';
import type { NativeFixture } from './interface/native-fixture';

vi.mock('@/components/FileBase/ModalOpenFile.vue', () => ({
  default: { template: '<div />' }
}));

enableAutoUnmount(afterEach);

let api: NativeFixture;

beforeEach((): void => {
  api = fixture();
});

/** Настоящие адаптер и таблица используют штатную директиву разрешений. */
function documents(editable: boolean = true): ReturnType<typeof mount> {
  return mount(CrmDocuments, {
    props: {
      modelValue: [300, 301],
      editable,
      access: {
        view: true,
        create: true,
        update: editable,
        attach: editable,
        detach: editable,
        scope: 'all'
      }
    },
    global: {
      plugins: [permissions()],
      directives: { permissionDisabled: vPermissionDisabled },
      stubs: { teleport: true, FileWindow: true }
    }
  });
}

describe('Native ERP documents in CRM', () => {
  it('detaches the selected link in the draft without deleting or archiving the file', async (): Promise<void> => {
    const wrapper = documents();
    await flushPromises();
    const table = wrapper.getComponent(TableDocument);
    await table.get('[data-testid$="-Checkbox300"] input').setValue(true);
    await table.get('[data-testid$="-Buttons-DeleteDoc"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[[301]]]);
    expect(api.requests.every(request => request.method === 'GET')).toBe(true);
    expect(table.text()).toContain('Открепить');
  });

  it('preserves an unavailable document when another visible link is removed', async (): Promise<void> => {
    api.missingDocumentIds.add(301);
    const wrapper = documents();
    await flushPromises();
    await wrapper.get('[data-testid$="-Checkbox300"] input').setValue(true);
    await wrapper.get('[data-testid$="-Buttons-DeleteDoc"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[[301]]]);
  });

  it('cancels the native file picker without committing a selection', async (): Promise<void> => {
    const wrapper = documents();
    await flushPromises();
    const button = wrapper
      .findAll('button')
      .find(item => item.text().includes('Добавить из базы'));
    await button?.trigger('click');
    await flushPromises();
    const picker = wrapper.getComponent(ModalBaseFiles);
    picker.getComponent(FileWindow).vm.$emit('setFiles', []);
    await flushPromises();
    const cancel = picker
      .findAll('button')
      .find(item => item.text().includes('Отменить'));
    expect(cancel).toBeDefined();
    await cancel?.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('hides attaching and detaching controls without CRM update permission', async (): Promise<void> => {
    const wrapper = documents(false);
    await flushPromises();
    expect(wrapper.find('[data-testid$="-Buttons-DeleteDoc"]').exists()).toBe(
      false
    );
    expect(wrapper.text()).not.toContain('Добавить из базы документов');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
