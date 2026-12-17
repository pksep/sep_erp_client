import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';

vi.mock('@/stores/edizm', () => ({
  useEdizmStore: () => ({
    getAllTypeEdizm: vi.fn().mockResolvedValue([
      {
        name: 'Quantitative units',
        edizm: [
          { id: 1, name: 'Штука', short_name: 'шт' },
          { id: 3, name: 'Килограмм', short_name: 'кг' }
        ]
      }
    ])
  })
}));

vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: () => true })
}));

vi.mock('@/stores/material', () => ({
  useMaterialStore: () => ({
    getMaterialAliases: [{ id: -1, alias: 'Пробный материал', default: true }],
    checkNameUniq: vi.fn().mockResolvedValue(0),
    fetchMaterialAliases: vi.fn().mockResolvedValue([]),
    setMaterialAliases: vi.fn()
  })
}));

vi.mock('@/extensions/use-translate', () => ({
  default: () => ({ $tt: (key: string) => key })
}));

enableAutoUnmount(afterEach);

describe('Стоимость в редакторе материала', () => {
  it.each([ActionsEnum.create, ActionsEnum.update])(
    'использует себестоимость и сохраняет ручную цену в режиме %s',
    async (action): Promise<void> => {
      const updating = action === ActionsEnum.update;
      const entity = reactive({
        id: updating ? 17 : null,
        name: 'Пробный материал',
        parentId: 2,
        rootParentId: 1,
        costPrice: updating ? 8.5 : 0,
        description: '',
        deliveryTime: 0,
        documents: [],
        unitsMeasurement: [
          { unitTypeId: 1, convertRate: 1, isBase: true },
          { unitTypeId: 3, convertRate: 1, isBase: false }
        ],
        providers: [
          { id: 21, name: 'Первый поставщик' },
          { id: 22, name: 'Второй поставщик', unitPrice: 0, savedUnitPrice: 0 }
        ]
      });
      const wrapper = mount(CreatorMaterial, {
        props: {
          action,
          is: ActionEntityTypes.material,
          modelValue: entity,
          title: 'Материал'
        },
        global: {
          directives: { 'permission-disabled': () => {} },
          stubs: {
            BasePage: { template: '<main><slot /></main>' },
            ButtonSaveAndCancel: {
              template:
                '<button id="save" @click="$emit(\'save\')">Сохранить</button>'
            },
            SelectMaterialTypeTable: true,
            MaterialAliasesTable: true,
            ModalHistoryAction: true,
            ModalListProvider: {
              template: `<button id="select-providers" @click="$emit('change', [
                { id: 21, name: 'Первый поставщик' },
                { id: 22, name: 'Второй поставщик' }
              ])">Выбрать</button>`
            },
            AttachFileComponent: true,
            NodeTable: true
          }
        }
      });

      await flushPromises();

      expect(
        wrapper.get('[data-testid="CreatorMaterial-CostPriceLabel"]').text()
      ).toBe('Себестоимость, ₽/шт.');
      expect(
        wrapper.get('[data-testid="CreatorMaterial-CostPrice"]').classes()
      ).toContain('secondary');

      const cost = wrapper.get<HTMLInputElement>(
        '[data-testid="CreatorMaterial-CostPrice-Input"]'
      );
      const defaultPrice = wrapper.get<HTMLInputElement>(
        '[data-testid="CreatorMaterial-ProviderPrice-21-Input"]'
      );
      const customPrice = wrapper.get<HTMLInputElement>(
        '[data-testid="CreatorMaterial-ProviderPrice-22-Input"]'
      );

      expect(defaultPrice.element.value).toBe(updating ? '8.5' : '0');
      await cost.setValue('12,75');
      expect(defaultPrice.element.value).toBe('12.75');
      expect(customPrice.element.value).toBe('0');

      await customPrice.setValue('15,25');
      await wrapper
        .get('[data-testid="CreatorMaterial-Layout-Left-Providers-Add-Button"]')
        .trigger('click');
      await wrapper.get('#select-providers').trigger('click');
      await cost.setValue('14.5');
      expect(defaultPrice.element.value).toBe('14.5');
      expect(customPrice.element.value).toBe('15.25');

      await wrapper.get('#save').trigger('click');
      await flushPromises();
      const [formData, confirmCompanyPrices] = wrapper.emitted('save')?.[0] as [
        FormData,
        () => void
      ];
      expect(formData.get('costPrice')).toBe('14.5');
      expect(formData.get('companyPrices')).toBe(
        '[{"companyId":22,"unitPrice":15.25}]'
      );

      confirmCompanyPrices();
      await wrapper
        .get('[aria-label="Использовать себестоимость"]')
        .trigger('click');
      expect(customPrice.element.value).toBe('14.5');
      await cost.setValue('17');
      expect(defaultPrice.element.value).toBe('17');
      expect(customPrice.element.value).toBe('17');

      await wrapper.get('#save').trigger('click');
      await flushPromises();
      const [updatedForm] = wrapper.emitted('save')?.[1] as [FormData];
      expect(updatedForm.get('companyPrices')).toBe(
        updating ? '[{"companyId":22,"unitPrice":null}]' : '[]'
      );
    }
  );
});
