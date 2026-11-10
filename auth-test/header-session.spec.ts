import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shallowMount, flushPromises } from '@vue/test-utils';
import { HttpError } from '@pksep/reqi';
import HeaderNav from '@/UI/HeaderNav.vue';

const fixture = vi.hoisted(() => ({
  auth: {
    getAuth: { id: 42, token: 'synthetic', role: { id: 2 }, login: 'Test' },
    _sessionRevision: 1,
    refreshAuth: vi.fn<() => Promise<void>>(),
    unAuth: vi.fn()
  },
  showMessage: vi.fn(),
  cleanup: vi.fn()
}));

vi.mock('@/stores/auth', () => ({ useAuthStore: () => fixture.auth }));
vi.mock('@/utils', () => ({ showMessage: fixture.showMessage }));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: () => true })
}));
vi.mock('@/stores/erp-notifications', () => ({
  useNotificationStore: () => ({
    getUnreadCount: 0,
    getPushNotifications: [],
    getPushNotificationsKey: 0,
    cleanupWebSockets: fixture.cleanup,
    clearPushNotifications: vi.fn(),
    initCrossTabSync: vi.fn()
  })
}));
vi.mock('@/stores/theme', () => ({
  useThemeStore: () => ({ isDarkTheme: false })
}));
vi.mock('@/stores/excel-downloads', () => ({
  useExcelDownloadsStore: () => ({ setUser: vi.fn(), unreadCount: 0 })
}));
vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/langs/config', () => ({
  default: { global: { locale: { value: 'ru' } } }
}));
vi.mock('@/utils/translate', () => ({ $tt: (key: string): string => key }));
vi.mock('@/utils/path', () => ({ DEFAULT_AVATAR: '/synthetic-avatar.svg' }));
vi.mock('@/utils/notification-service', () => ({
  IS_NOTIFICATION_SERVICE_ENABLED: false
}));
vi.mock('@/extensions/file/use-file', () => ({
  default: () => ({ getLoadFile: vi.fn() })
}));
vi.mock('@pksep/yui', () => ({
  MenuTypeEnum: {
    profile: 'profile',
    qrAuth: 'qrAuth',
    downloadChat: 'downloadChat',
    theme: 'theme',
    options: 'options',
    help: 'help',
    exit: 'exit'
  }
}));
vi.mock('@/components/Notification/NotificationModal.vue', () => ({
  default: {}
}));
vi.mock('@/components/Notification/NotificationPushMessage.vue', () => ({
  default: {}
}));
vi.mock('@/components/Downloads/DownloadsPanel.vue', () => ({ default: {} }));
vi.mock('@/components/Downloads/DownloadProgress.vue', () => ({ default: {} }));
vi.mock('@/UI/DownloadChat/DownloadChat.vue', () => ({ default: {} }));
vi.mock('@/UI/QrAuth/QrAuth.vue', () => ({
  default: { name: 'QrAuth', props: ['open', 'value'] }
}));

let wrapper: ReturnType<typeof shallowMount>;

beforeEach((): void => {
  vi.clearAllMocks();
  fixture.auth._sessionRevision = 1;
  fixture.auth.getAuth = {
    id: 42,
    token: 'synthetic',
    role: { id: 2 },
    login: 'Test'
  };
  fixture.auth.refreshAuth.mockResolvedValue(undefined);
  vi.stubEnv('VITE_CHAT_URL', 'https://chat.example.test');
  vi.spyOn(window, 'open').mockImplementation(() => null);
  wrapper = shallowMount(HeaderNav, {
    global: {
      stubs: {
        YIcon: true,
        YUserMenu: {
          name: 'YUserMenu',
          emits: ['unmount-qr-auth'],
          template: '<div />'
        },
        teleport: true
      }
    }
  });
});

afterEach((): void => {
  wrapper.unmount();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

/** Exercises the actual click handlers through their public component events. */
async function act(action: string): Promise<void> {
  if (action === 'chat') {
    await wrapper
      .get('[data-testid="Header-UserMenu-Message"]')
      .trigger('click');
  } else {
    wrapper.findComponent({ name: 'YUserMenu' }).vm.$emit('unmount-qr-auth');
  }

  await flushPromises();
}

describe.each(['chat', 'qr'])('%s session actions', action => {
  it.each([
    new TypeError('synthetic offline'),
    new HttpError(503, 'synthetic outage')
  ])(
    'preserves the ERP account on temporary failure: %s',
    async (error): Promise<void> => {
      fixture.auth.refreshAuth.mockRejectedValue(error);
      await act(action);
      expect(fixture.auth.unAuth).not.toHaveBeenCalled();
      expect(fixture.auth.getAuth.id).toBe(42);
      expect(fixture.showMessage).toHaveBeenCalled();
      expect(fixture.showMessage.mock.calls[0][1]).not.toContain('сеанса');
      expect(window.open).not.toHaveBeenCalled();
      expect(wrapper.findComponent({ name: 'QrAuth' }).props('open')).toBe(
        false
      );
    }
  );

  it('does not open another account after a delayed refresh', async (): Promise<void> => {
    let finish!: () => void;
    fixture.auth.refreshAuth.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    await act(action);
    fixture.auth._sessionRevision += 1;
    fixture.auth.getAuth = {
      id: 43,
      token: 'other',
      role: { id: 2 },
      login: 'Other'
    };
    finish();
    await flushPromises();
    expect(window.open).not.toHaveBeenCalled();
    expect(wrapper.findComponent({ name: 'QrAuth' }).props('open')).toBe(false);
    expect(fixture.auth.unAuth).not.toHaveBeenCalled();
  });

  it('opens normally after successful session recovery', async (): Promise<void> => {
    await act(action);
    if (action === 'chat') {
      expect(window.open).toHaveBeenCalledWith(
        expect.stringContaining('token=synthetic'),
        '_blank'
      );
    } else {
      expect(wrapper.findComponent({ name: 'QrAuth' }).props('open')).toBe(
        true
      );
    }
  });
});
