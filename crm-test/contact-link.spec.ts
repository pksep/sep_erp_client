import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { usePermissionsStore } from '@/stores/permissions';
import CrmContactLink from '@/views/CRM/CrmContactLink.vue';
import ModalContact from '@/components/Contact/ModalContact.vue';
import { fixture, permissions } from './native-fixture';

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('CRM reuses the existing ERP contact modal', (): void => {
  it('opens a contact for viewing without opening or changing a deal', async (): Promise<void> => {
    const pinia = permissions();
    usePermissionsStore().$patch({
      _permissionKeys: ['catalog.contacts:view']
    });
    const state = fixture();
    const wrapper = mount(CrmContactLink, {
      props: { contact: { id: 100, label: 'Контакт 100' } },
      global: { plugins: [pinia] }
    });

    await wrapper.get('button').trigger('click');
    await flushPromises();

    const modal = wrapper.getComponent(ModalContact);
    expect(modal.props('id')).toBe(100);
    expect(modal.props('open')).toBe(true);
    expect(state.requests).toContainEqual({
      path: '/api/contacts/100',
      method: 'GET',
      body: null
    });
    expect(
      state.requests.every(
        request =>
          request.method === 'GET' || request.path === '/api/contacts/include'
      )
    ).toBe(true);
    expect(document.body.textContent).toContain('Контакт 100');
    expect(
      document.querySelector<HTMLButtonElement>(
        '[data-tour-id="ModalContact-Button-Redaktirovat-2"]'
      )?.disabled
    ).toBe(true);

    modal.vm.$emit('update', { id: 100 });
    expect(wrapper.emitted('updated')).toHaveLength(1);
    modal.vm.$emit('close');
    await flushPromises();
    expect(wrapper.findComponent(ModalContact).exists()).toBe(false);
  });

  it('does not expand contact permissions through CRM', async (): Promise<void> => {
    const pinia = permissions(false);
    const state = fixture();
    const wrapper = mount(CrmContactLink, {
      props: { contact: { id: 100, label: 'Контакт 100' } },
      global: { plugins: [pinia] }
    });

    await wrapper.get('button').trigger('click');
    await flushPromises();

    expect(wrapper.findComponent(ModalContact).exists()).toBe(false);
    expect(state.requests).toHaveLength(0);
  });
});
