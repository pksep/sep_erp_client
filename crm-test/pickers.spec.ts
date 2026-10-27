import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';
import ModalListContact from '@/components/Contact/ModalListContact.vue';
import SelectCompanyTable from '@/components/Company/SelectCompanyTable.vue';
import SelectContactTable from '@/components/Contact/SelectContactTable.vue';
import { companies, contacts, fixture, permissions } from './native-fixture';

enableAutoUnmount(afterEach);

beforeEach((): void => {
  fixture();
});

describe('ERP pickers used by CRM', () => {
  it('selects one existing company through the native table and confirmation', async (): Promise<void> => {
    const wrapper = mount(ModalListCompany, {
      props: { single: true },
      global: { plugins: [permissions()], stubs: { teleport: true } }
    });
    await flushPromises();
    const table = wrapper.getComponent(SelectCompanyTable);
    const row = table
      .findAll('tr')
      .find(item => item.text().includes('Компания 400'));
    expect(row).toBeDefined();
    await row?.trigger('click');
    await table.get('button.add_button').trigger('click');
    await wrapper
      .get('[data-testid="ModalListCompany-Button-Add"]')
      .trigger('click');
    expect(wrapper.emitted('change')).toEqual([[[companies[0]]]]);
  });

  it.each([
    { component: ModalListCompany, rows: companies, id: 'ModalListCompany' },
    { component: ModalListContact, rows: contacts, id: 'ModalListContact' }
  ])(
    'refuses multiple selections for CRM in $id',
    async ({ component, rows, id }): Promise<void> => {
      const wrapper = mount(component, {
        props: {
          single: true,
          ...(id === 'ModalListCompany'
            ? { defaultCompanies: rows }
            : { defaultContacts: rows })
        },
        global: {
          plugins: [permissions()],
          stubs: { teleport: true }
        }
      });
      await flushPromises();
      expect(
        wrapper.get(`[data-testid="${id}-Button-Add"]`).attributes('disabled')
      ).toBeDefined();
      await wrapper.get(`[data-testid="${id}-Button-Add"]`).trigger('click');
      expect(wrapper.emitted('change')).toBeUndefined();
      expect(wrapper.get('[role="alert"]').text()).toContain('Выберите');
    }
  );

  it('preserves the existing multiple-company mode', async (): Promise<void> => {
    const wrapper = mount(ModalListCompany, {
      props: { defaultCompanies: companies },
      global: { plugins: [permissions()], stubs: { teleport: true } }
    });
    await flushPromises();
    await wrapper
      .get('[data-testid="ModalListCompany-Button-Add"]')
      .trigger('click');
    expect(wrapper.emitted('change')).toEqual([[companies]]);
  });

  it('cancels native contact selection without changing the CRM draft', async (): Promise<void> => {
    const wrapper = mount(ModalListContact, {
      props: { single: true, defaultContacts: [contacts[0]] },
      global: { plugins: [permissions()], stubs: { teleport: true } }
    });
    await flushPromises();
    expect(wrapper.getComponent(SelectContactTable).exists()).toBe(true);
    await wrapper
      .get('[data-testid="ModalListContact-Button-Cancel"]')
      .trigger('click');
    expect(wrapper.emitted('change')).toBeUndefined();
    expect(wrapper.emitted('unmount')).toHaveLength(1);
  });
});
