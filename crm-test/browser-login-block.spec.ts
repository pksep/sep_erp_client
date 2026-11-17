import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import {
  ForbiddenError,
  TooManyRequestsError,
  UnauthorizedError
} from '@pksep/reqi';
import {
  BROWSER_LOGIN_ATTEMPTS_KEY,
  syncBrowserLoginBlock,
  withBrowserLoginAttempts
} from '@/utils/api/browser-login-attempts';
import { useBrowserLoginBlock } from '@/extensions/use-browser-login-block';
import LoginForm from '@/components/Authorization/LoginForm.vue';
import Authorization from '@/views/Authorization.vue';

const fixtures = vi.hoisted(() => ({
  login: vi.fn(),
  message: vi.fn(),
  sessions: [] as { id: number; tabel: string; login: string }[]
}));

vi.mock('@/utils', () => ({ showMessage: fixtures.message }));
vi.mock('@/utils/', () => ({ showMessage: fixtures.message }));
vi.mock('@/stores/auth', () => ({
  useAuthStore: (): object => ({
    getAuth: null,
    loginAuth: fixtures.login,
    getSessions: (): typeof fixtures.sessions => fixtures.sessions,
    removeSession: vi.fn()
  })
}));
vi.mock('@/stores/users', () => ({
  useUsersStore: (): object => ({
    getAllUsersList: async (): Promise<object[]> => [
      { id: 1, tabel: '001', login: 'Первый' },
      { id: 2, tabel: '002', login: 'Второй' }
    ]
  })
}));
vi.mock('vue-router', () => ({
  useRouter: (): object => ({ replace: vi.fn(), push: vi.fn() })
}));

enableAutoUnmount(afterEach);

const Probe = defineComponent({
  setup() {
    const blocked = useBrowserLoginBlock();

    return () => h('button', { disabled: blocked.value }, 'Войти');
  }
});

beforeEach((): void => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-03T12:00:00Z'));
  localStorage.clear();
  syncBrowserLoginBlock();
  fixtures.sessions = [];
  fixtures.login.mockReset();
  fixtures.message.mockReset();
});

afterEach((): void => {
  vi.useRealTimers();
});

describe('ERP-715 browser-wide login block', () => {
  it('combines failures from different accounts, persists the block and expires at one minute', async (): Promise<void> => {
    const requests = vi.fn(async (account: string): Promise<void> => {
      throw new UnauthorizedError(account);
    });

    for (const account of ['001', '002']) {
      await expect(
        withBrowserLoginAttempts(() => requests(account))
      ).rejects.toBeInstanceOf(UnauthorizedError);
    }
    await expect(
      withBrowserLoginAttempts(() => requests('003'))
    ).rejects.toBeInstanceOf(TooManyRequestsError);
    const persisted = localStorage.getItem(BROWSER_LOGIN_ATTEMPTS_KEY);
    const success = vi.fn(async (): Promise<string> => 'signed-in');
    await expect(withBrowserLoginAttempts(success)).rejects.toBeInstanceOf(
      TooManyRequestsError
    );
    expect(success).not.toHaveBeenCalled();

    // A newly mounted page reads the persisted block, as after a reload.
    const first = mount(Probe);
    expect(first.get('button').attributes('disabled')).toBeDefined();
    await vi.advanceTimersByTimeAsync(59999);
    expect(first.get('button').attributes('disabled')).toBeDefined();
    expect(localStorage.getItem(BROWSER_LOGIN_ATTEMPTS_KEY)).toBe(persisted);
    await vi.advanceTimersByTimeAsync(1);
    expect(first.get('button').attributes('disabled')).toBeUndefined();
    await expect(withBrowserLoginAttempts(success)).resolves.toBe('signed-in');
    expect(localStorage.getItem(BROWSER_LOGIN_ATTEMPTS_KEY)).toBeNull();
  });

  it('synchronizes another tab and removes an expired block without a request', async (): Promise<void> => {
    const probe = mount(Probe);
    localStorage.setItem(
      BROWSER_LOGIN_ATTEMPTS_KEY,
      JSON.stringify({ failures: 3, blockedUntil: Date.now() + 60000 })
    );
    window.dispatchEvent(
      new StorageEvent('storage', { key: BROWSER_LOGIN_ATTEMPTS_KEY })
    );
    await nextTick();
    expect(probe.get('button').attributes('disabled')).toBeDefined();
    await vi.advanceTimersByTimeAsync(60000);
    expect(probe.get('button').attributes('disabled')).toBeUndefined();
  });

  it('serializes simultaneous failures and sends only three attempts', async (): Promise<void> => {
    const request = vi.fn(async (): Promise<void> => {
      throw new UnauthorizedError();
    });
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, () => withBrowserLoginAttempts(request))
    );
    expect(request).toHaveBeenCalledTimes(3);
    expect(
      results.filter(
        result =>
          result.status === 'rejected' &&
          result.reason instanceof TooManyRequestsError
      )
    ).toHaveLength(6);
  });

  it('does not count network or permission failures and resets on successful login', async (): Promise<void> => {
    for (const error of [new TypeError('network'), new ForbiddenError()]) {
      await expect(
        withBrowserLoginAttempts(async (): Promise<void> => {
          throw error;
        })
      ).rejects.toBe(error);
    }
    expect(localStorage.getItem(BROWSER_LOGIN_ATTEMPTS_KEY)).toBeNull();
    await expect(
      withBrowserLoginAttempts(async (): Promise<void> => {
        throw new UnauthorizedError();
      })
    ).rejects.toBeInstanceOf(UnauthorizedError);
    await withBrowserLoginAttempts(async (): Promise<string> => 'ok');
    expect(localStorage.getItem(BROWSER_LOGIN_ATTEMPTS_KEY)).toBeNull();
  });

  it('disables the ordinary form and prevents Enter until the block is lifted', async (): Promise<void> => {
    const form = mount(LoginForm, {
      props: {
        loginBlocked: true,
        modelValue: {
          tabel: '001',
          login: 'Первый',
          password: 'test-password',
          tabels: ['001'],
          logins: ['Первый'],
          profiles: [{ id: 1, tabel: '001', login: 'Первый' }]
        }
      }
    });
    await nextTick();
    const button = form.get('[data-testid="LoginForm-Login-Button"]');
    expect(button.attributes('disabled')).toBeDefined();
    const password = form.get('input[type="password"]');
    await password.trigger('keyup.enter');
    expect(form.emitted('unmount')).toBeUndefined();
    await form.setProps({ loginBlocked: false });
    await password.trigger('keyup.enter');
    expect(form.emitted('unmount')).toHaveLength(1);
  });

  it('shows the required Russian message and passes the block into the ordinary form', async (): Promise<void> => {
    fixtures.login.mockImplementation(() =>
      withBrowserLoginAttempts(async (): Promise<void> => {
        throw new TooManyRequestsError();
      })
    );
    const page = mount(Authorization, {
      global: { stubs: { NewYearLights: true } }
    });
    await flushPromises();
    page.getComponent(LoginForm).vm.$emit('unmount', {
      tabel: '001',
      password: 'wrong',
      saveSession: true
    });
    await flushPromises();
    expect(fixtures.message).toHaveBeenCalledWith(
      '',
      'Слишком много попыток входа, повторите через 1 минуту',
      'e'
    );
    expect(page.getComponent(LoginForm).props('loginBlocked')).toBe(true);
  });

  it('blocks the saved-account button and its Enter path across account changes', async (): Promise<void> => {
    fixtures.sessions = [
      { id: 1, tabel: '001', login: 'Первый' },
      { id: 2, tabel: '002', login: 'Второй' }
    ];
    localStorage.setItem(
      BROWSER_LOGIN_ATTEMPTS_KEY,
      JSON.stringify({ failures: 3, blockedUntil: Date.now() + 60000 })
    );
    const page = mount(Authorization, {
      global: {
        stubs: {
          NewYearLights: true,
          YSelectList: {
            template:
              '<section><slot name="header"/><slot name="options"/></section>'
          }
        }
      }
    });
    await flushPromises();
    const buttons = page.findAll(
      '[data-testid="Authorization-SelectList-Login"]'
    );
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button.attributes('disabled')).toBeDefined();
    }
    const passwords = page.findAllComponents({ name: 'Password' });
    expect(passwords).toHaveLength(2);
    for (const password of passwords) {
      await password.trigger('keyup.enter');
    }
    expect(fixtures.login).not.toHaveBeenCalled();
  });
});
