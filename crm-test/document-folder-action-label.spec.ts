import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { ActionEntityTypes, ActionsSchema } from '@pksep/zod-shared';
import FilterActionType from '@/UI/Filters/FilterActionType.vue';
import TableAction from '@/components/Actions/TableAction.vue';
import i18n from '@/langs/config';
import { $tt } from '@/utils/translate';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import type { IOption } from '@/components/interface';

enableAutoUnmount(afterEach);

afterEach((): void => {
  i18n.global.locale.value = 'ru';
});

describe('Document folder labels in action history', (): void => {
  it.each([
    { locale: 'ru' as const, label: 'Папка' },
    { locale: 'en' as const, label: 'Folder' }
  ])(
    'translates the server entity type and filters with its actual value in $locale',
    ({ locale, label }): void => {
      i18n.global.locale.value = locale;
      const wrapper = mount(FilterActionType);
      const options: IOption<ActionEntityTypes>[] = wrapper
        .getComponent({ name: 'BaseFilter' })
        .props('options');

      expect($tt('entityNames', 'document_folder')).toBe(label);
      expect(options).toContainEqual({ key: 'document_folder', value: label });
      expect(options.every(option => typeof option.key === 'string')).toBe(
        true
      );

      wrapper
        .getComponent({ name: 'BaseFilter' })
        .vm.$emit('update:modelValue', 'document_folder');

      expect(wrapper.emitted('update:modelValue')).toEqual([
        ['document_folder']
      ]);
      expect(ActionEntityTypes.document_folder).toBe('document_folder');
    }
  );

  it('shows Папка in the actual table for an existing folder event', (): void => {
    const wrapper = mount(TableAction, {
      props: {
        actions: [
          {
            ...ActionsSchema.parse({
              id: 1,
              type_object: 'document_folder',
              action: []
            }),
            parsedActionsText: ['Убрал из папки файл «Фото.jpg»'],
            nameEntity: 'Моя папка',
            relatedEntityName: null,
            entityId: 7
          }
        ]
      },
      global: {
        directives: { permissionDisabled: vPermissionDisabled },
        mocks: { $tt },
        stubs: {
          teleport: true,
          ModalOpenFile: true,
          ModalChain: true,
          ModalCbed: true,
          ModalDetal: true,
          ModalProduct: true,
          ModalTechProcess: true,
          ModalShipments: true,
          ModalUpComing: true,
          ModalShComlitUpdate: true,
          ModalMark: true,
          ModalUserInfo: true,
          ModalInformationEquipment: true,
          ModalMaterialInformation: true,
          ModalInformationInventary: true,
          ModalInstrumentInformation: true
        }
      }
    });

    expect(wrapper.get('[data-testid$="-row-0-cell-4"]').text()).toBe('Папка');
    expect(wrapper.text()).toContain('Моя папка');
    expect(wrapper.text()).not.toContain('document_folder');
  });
});
