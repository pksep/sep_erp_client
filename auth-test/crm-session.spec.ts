import { afterEach, describe, expect, it, vi } from 'vitest';
import { shallowMount, flushPromises } from '@vue/test-utils';
import CrmHost from '@/views/CRM/CrmHost.vue';
import type { CrmWorkspaceHost } from '@/views/CRM/interface/crm-workspace';

const fixture = vi.hoisted(() => ({
  auth: {
    getAuth: { id: 42 },
    handleUnauthorized: vi.fn(),
    refreshAuth: vi.fn<() => Promise<void>>()
  }
}));

vi.mock('@/stores/auth', () => ({ useAuthStore: () => fixture.auth }));
vi.mock('@/utils/copy-to-clipboard', () => ({ copyToClipboard: vi.fn() }));
vi.mock('@/extensions/use-tour', () => ({
  useTour: () => ({ startThisTour: vi.fn() })
}));
vi.mock('@/views/CRM/crm-host.tour', () => ({ crmHostTour: {} }));
vi.mock('@/components/Contact/ModalListContact.vue', () => ({ default: {} }));
vi.mock('@/components/Company/ModalListCompany.vue', () => ({ default: {} }));
vi.mock('@/components/BaseProduct/ModalListProduct.vue', () => ({
  default: {}
}));
vi.mock('@/views/CRM/components/CrmWorkspace.vue', () => ({
  default: { name: 'CrmWorkspace', props: ['host'] }
}));

afterEach((): void => {
  vi.clearAllMocks();
});

describe('CRM session recovery', () => {
  it.each([undefined, new TypeError('synthetic offline')])(
    'confirms a CRM 401 through shared refresh instead of logging out ERP: %s',
    async (error): Promise<void> => {
      if (error) fixture.auth.refreshAuth.mockRejectedValue(error);
      else fixture.auth.refreshAuth.mockResolvedValue(undefined);
      const wrapper = shallowMount(CrmHost);
      const host: CrmWorkspaceHost = wrapper
        .findComponent({ name: 'CrmWorkspace' })
        .props('host');

      host.onUnauthorized?.();
      await flushPromises();
      expect(fixture.auth.refreshAuth).toHaveBeenCalledTimes(1);
      expect(fixture.auth.handleUnauthorized).not.toHaveBeenCalled();
      wrapper.unmount();
    }
  );
});
