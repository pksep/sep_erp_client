import { createPinia, setActivePinia } from 'pinia';
import { mount } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import { useNotificationSettingsStore } from '@/stores/notification-settings';
import type { INotificationDomainSettings } from '@/types/notification';
import NotificationCell from '@/components/Notification/NotificationCell.vue';

const api = vi.hoisted(() => ({
  fetchUserSettings: vi.fn(),
  updateUserSettings: vi.fn()
}));

vi.mock('@/api/notification-api', () => ({ default: (): typeof api => api }));

it('сохраняет отдельный выбор для доски и загружает его повторно вместе с прежними настройками', async (): Promise<void> => {
  const pinia = createPinia();
  setActivePinia(pinia);
  const store = useNotificationSettingsStore();
  const record = {
    uuid: 'settings-17',
    settings: { erp: { user: { create: { status: true } } } }
  };
  api.fetchUserSettings.mockResolvedValueOnce(record);
  api.updateUserSettings.mockImplementation(
    async (_id: number, data: { settings: INotificationDomainSettings }) => ({
      ...record,
      settings: data.settings
    })
  );
  await store.fetchUserSettingsByUserId(17);
  const wrapper = mount(NotificationCell, {
    props: {
      domain: 'erp',
      entity: 'board',
      events: ['assigned', 'moved', 'commented']
    },
    global: {
      plugins: [pinia],
      mocks: { $tt: (key: string): string => key },
      stubs: {
        YToggle: {
          props: ['modelValue', 'disabled'],
          emits: ['update:modelValue'],
          template: `<button :disabled="disabled" :aria-pressed="modelValue" @click="$emit('update:modelValue', !modelValue)" />`
        }
      }
    }
  });
  expect(
    wrapper.findAll('button').map(button => button.attributes('aria-pressed'))
  ).toEqual(['false', 'false', 'false']);
  await wrapper
    .get('[data-testid="NotificationCell-Event-commented-Toggle"]')
    .trigger('click');
  expect(await store.saveSettings(17)).toBe(true);
  expect(api.updateUserSettings).toHaveBeenCalledWith(17, {
    settings: {
      erp: {
        user: { create: expect.objectContaining({ status: true }) },
        board: { commented: expect.objectContaining({ status: true }) }
      }
    }
  });
  api.fetchUserSettings.mockResolvedValueOnce(store.currentUserSettings);
  await store.fetchUserSettingsByUserId(17);
  expect(
    wrapper.findAll('button').map(button => button.attributes('aria-pressed'))
  ).toEqual(['false', 'false', 'true']);
  await wrapper.setProps({ disabled: true });
  expect(
    wrapper.findAll('button').every(button => button.element.disabled)
  ).toBe(true);
});
