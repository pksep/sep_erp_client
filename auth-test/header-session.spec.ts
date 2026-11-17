import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shallowMount, flushPromises } from '@vue/test-utils';
import { reactive } from 'vue';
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
vi.mock('@/stores/task-activity', () => ({
  useTaskActivityStore: () => ({ pushNotifications: [] })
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
const qrCode = 'A'.repeat(22);

/** Возвращает ответ штатного endpoint выдачи короткого QR. */
function qrResponse(code = qrCode): Response {
  return new Response(
    JSON.stringify({
      code,
      expires_at: new Date(Date.now() + 90_000).toISOString()
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

beforeEach((): void => {
  vi.clearAllMocks();
  fixture.auth = reactive(fixture.auth);
  fixture.auth._sessionRevision = 1;
  fixture.auth.getAuth = {
    id: 42,
    token: 'synthetic',
    role: { id: 2 },
    login: 'Test'
  };
  fixture.auth.refreshAuth.mockResolvedValue(undefined);
  vi.stubEnv('VITE_CHAT_URL', 'https://chat.example.test');
  vi.stubEnv('VITE_CHAT_SERVER_URL', 'https://chat-api.example.test/api');
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(async (): Promise<Response> => qrResponse())
  );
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
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('короткий QR профиля', (): void => {
  it('передаёт только одноразовый код, сохраняя обычный переход в чат', async (): Promise<void> => {
    await act('qr');
    const qr = wrapper.findComponent({ name: 'QrAuth' });

    expect(qr.props('open')).toBe(true);
    expect(qr.props('value')).toBe(
      'https://chat-api.example.test/api/v2/q#qr=' + qrCode
    );
    expect(qr.props('value')).not.toContain('synthetic');
    expect(fetch).toHaveBeenCalledWith(
      'https://chat-api.example.test/api/v2/auth/qr',
      expect.objectContaining({
        method: 'POST',
        headers: { Authorization: 'Bearer synthetic' }
      })
    );

    await act('chat');
    expect(window.open).toHaveBeenCalledWith(
      expect.stringContaining('token=synthetic'),
      '_blank'
    );
  });

  it('ошибка выдачи кода сохраняет действующую ERP-сессию', async (): Promise<void> => {
    vi.mocked(fetch).mockResolvedValue(new Response('', { status: 503 }));
    await act('qr');
    expect(wrapper.findComponent({ name: 'QrAuth' }).props('open')).toBe(false);
    expect(fixture.auth.unAuth).not.toHaveBeenCalled();
    expect(fixture.showMessage).toHaveBeenCalled();
  });

  it('не показывает поздний код после смены аккаунта', async (): Promise<void> => {
    let finish!: (response: Response) => void;
    vi.mocked(fetch).mockImplementation(
      (): Promise<Response> =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    await act('qr');
    fixture.auth._sessionRevision += 1;
    finish(qrResponse());
    await flushPromises();
    expect(wrapper.findComponent({ name: 'QrAuth' }).props('open')).toBe(false);
    expect(fixture.auth.unAuth).not.toHaveBeenCalled();
  });

  it('обновляет QR перед истечением и останавливает таймер после закрытия', async (): Promise<void> => {
    vi.useFakeTimers();
    vi.mocked(fetch).mockImplementationOnce(
      async (): Promise<Response> => qrResponse()
    );
    vi.mocked(fetch).mockImplementationOnce(
      async (): Promise<Response> => qrResponse('B'.repeat(22))
    );
    await act('qr');
    await vi.advanceTimersByTimeAsync(80_000);
    await flushPromises();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(wrapper.findComponent({ name: 'QrAuth' }).props('value')).toContain(
      'B'.repeat(22)
    );

    wrapper.findComponent({ name: 'QrAuth' }).vm.$emit('unmount-close');
    await flushPromises();
    await vi.advanceTimersByTimeAsync(100_000);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('смена аккаунта убирает открытый QR и останавливает его обновление', async (): Promise<void> => {
    vi.useFakeTimers();
    await act('qr');
    fixture.auth._sessionRevision += 1;
    await flushPromises();
    expect(wrapper.findComponent({ name: 'QrAuth' }).props('open')).toBe(false);
    expect(wrapper.findComponent({ name: 'QrAuth' }).props('value')).toBe('');
    await vi.advanceTimersByTimeAsync(100_000);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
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
