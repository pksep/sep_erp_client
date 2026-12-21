import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { ClientError } from '@pksep/reqi';
import {
  DocumentsSchema,
  ModuleIncludeForDocumentEnum
} from '@pksep/zod-shared';
import Assign from '@/components/FileBase/Assign.vue';
import { usePermissionsStore } from '@/stores/permissions';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { permissions } from './native-fixture';

const attachFileByIdToEntity = vi.hoisted(() => vi.fn());

vi.mock('@/api/documents', () => ({
  default: () => ({ attachFileByIdToEntity })
}));

enableAutoUnmount(afterEach);

beforeEach((): void => {
  attachFileByIdToEntity.mockReset();
});

/** Монтирует настоящее присвоение с заменой только экранов выбора сущностей. */
function assign(): ReturnType<typeof mount> {
  const pinia = permissions();
  usePermissionsStore(pinia).$patch({
    _permissionKeys: ['product', 'material', 'user', 'detal', 'cbed'].map(
      type => `files.attachments.${type}:attach`
    )
  });

  return mount(Assign, {
    props: {
      open: true,
      modelValue: {
        ...DocumentsSchema.parse({
          id: 7,
          name: 'Image.jpg',
          path: 'image.jpg',
          responsible_user_id: null
        }),
        detals: [],
        cbeds: [],
        products: [],
        materials: [],
        users: []
      }
    },
    global: {
      plugins: [pinia],
      directives: { permissionDisabled: vPermissionDisabled },
      stubs: {
        teleport: true,
        ModalBaseDetal: {
          name: 'ModalBaseDetal',
          props: ['open'],
          template: '<div />'
        },
        ModalBaseCbed: {
          name: 'ModalBaseCbed',
          props: ['open'],
          template: '<div />'
        },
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
}

describe('Confirmed document assignment', (): void => {
  it('opens only the requested parts or assemblies picker and resets it on cancel', async (): Promise<void> => {
    const wrapper = assign();
    await flushPromises();
    const detal = wrapper.getComponent({ name: 'ModalBaseDetal' });
    const cbed = wrapper.getComponent({ name: 'ModalBaseCbed' });

    expect(detal.props('open')).toBe(false);
    expect(cbed.props('open')).toBe(false);

    for (const [action, picker, otherPicker] of [
      ['Detal', detal, cbed],
      ['Cbed', cbed, detal],
      ['Detal', detal, cbed]
    ] as const) {
      await wrapper
        .get(`[data-testid="Assign-Button-addingFileTo${action}"]`)
        .trigger('click');
      expect(picker.props('open')).toBe(true);
      expect(otherPicker.props('open')).toBe(false);

      picker.vm.$emit('unmount-close');
      await flushPromises();
      expect(picker.props('open')).toBe(false);
    }

    expect(wrapper.emitted('close')).toBeUndefined();
    expect(attachFileByIdToEntity).not.toHaveBeenCalled();
  });

  it.each([
    {
      action: 'Detal',
      modal: 'ModalBaseDetal',
      event: 'unmount-response-detal',
      type: ModuleIncludeForDocumentEnum.detal,
      selection: [{ id: 15, name: 'Деталь' }]
    },
    {
      action: 'Cbed',
      modal: 'ModalBaseCbed',
      event: 'respons-cbed',
      type: ModuleIncludeForDocumentEnum.cbed,
      selection: [{ id: 15, name: 'Сборочная единица' }]
    },
    {
      action: 'Product',
      modal: 'ModalAllProduct',
      event: 'unmount',
      type: ModuleIncludeForDocumentEnum.product,
      selection: { id: 15, name: 'Изделие' }
    },
    {
      action: 'Material',
      modal: 'ModalBaseMaterial',
      event: 'respons-material',
      type: ModuleIncludeForDocumentEnum.material,
      selection: [{ id: 15, name: 'Материал' }]
    },
    {
      action: 'User',
      modal: 'ModalUsersList',
      event: 'unmount',
      type: ModuleIncludeForDocumentEnum.user,
      selection: [{ id: 15, initial: 'Иванов' }]
    }
  ])(
    'signals attachment after the $action request finishes',
    async ({ action, modal, event, type, selection }): Promise<void> => {
      let finish: (value: { id: number }[]) => void = (): void => {};
      attachFileByIdToEntity.mockImplementation(
        () =>
          new Promise(resolve => {
            finish = resolve;
          })
      );
      const wrapper = assign();
      await flushPromises();
      await wrapper
        .get(`[data-testid="Assign-Button-addingFileTo${action}"]`)
        .trigger('click');
      wrapper.getComponent({ name: modal }).vm.$emit(event, selection);
      await flushPromises();

      expect(attachFileByIdToEntity).toHaveBeenCalledWith({
        idDocument: 7,
        idEntity: 15,
        typeEntity: type
      });
      expect(wrapper.emitted('attached')).toBeUndefined();
      expect(wrapper.emitted('close')).toBeUndefined();
      finish([{ id: 7 }]);
      await flushPromises();

      expect(wrapper.emitted('attached')).toEqual([[7]]);
      expect(wrapper.emitted('close')).toEqual([[false]]);
    }
  );

  it('does not mark the card as linked after a rejected assignment', async (): Promise<void> => {
    attachFileByIdToEntity.mockRejectedValue(
      new ClientError(403, 'Нет доступа')
    );
    const wrapper = assign();
    await flushPromises();
    await wrapper
      .get('[data-testid="Assign-Button-addingFileToProduct"]')
      .trigger('click');
    wrapper
      .getComponent({ name: 'ModalAllProduct' })
      .vm.$emit('unmount', { id: 15, name: 'Изделие' });
    await flushPromises();

    expect(wrapper.emitted('attached')).toBeUndefined();
    expect(wrapper.emitted('close')).toBeUndefined();
  });
});
