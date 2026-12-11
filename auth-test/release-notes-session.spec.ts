import { afterEach, expect, it, vi } from 'vitest';
import { flushPromises, shallowMount } from '@vue/test-utils';
import { reactive, ref } from 'vue';
import MainLayout from '@/layouts/MainLayout.vue';
import ReleaseNotesDialog from '@/components/ReleaseNotes/ReleaseNotesDialog.vue';

const session = reactive({ hasProfile: false, confirmed: false, revision: 0 });
const FIRST_LAUNCH_KEY = 'erp_release_first_launch_version';
const CURRENT_VERSION_KEY = 'erp_release_current_version';

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({
    get getAuth() {
      return session.hasProfile ? { id: 42, token: 'test-token' } : null;
    },
    get _sessionRevision() {
      return session.revision;
    }
  })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({
    get isLoaded() {
      return session.confirmed;
    }
  })
}));
vi.mock('@/stores/global', () => ({ useGlobalStore: () => ({}) }));
vi.mock('@/stores/onboarding', () => ({
  useOnboardingStore: () => ({ isTourRunning: false })
}));
vi.mock('@/stores/task-board-projects', () => ({
  useTaskBoardProjectsStore: () => ({ projects: [] })
}));
vi.mock('@/extensions/use-central-session-heartbeat', () => ({
  useCentralSessionHeartbeat: vi.fn()
}));
vi.mock('@/extensions/use-user-activity', () => ({ useUserActivity: vi.fn() }));
vi.mock('@/extensions/use-production-recalculation-notification', () => ({
  useProductionRecalculationNotification: vi.fn()
}));
vi.mock('@/extensions/loader/use-page-loader', () => ({
  default: () => ({ isLoaded: ref(true), isLoading: ref(false) })
}));
vi.mock('@/UI/HeaderNav.vue', () => ({ default: {} }));
vi.mock('@/UI/NotificationPortal.vue', () => ({ default: {} }));
vi.mock('@/components/MenuLeft.vue', () => ({ default: {} }));
vi.mock('@/views/Authorization', () => ({
  default: { name: 'Authorization' }
}));
vi.mock('vue-router', () => ({
  useRoute: () => ({ name: 'main', path: '/', matched: [] }),
  useRouter: () => ({})
}));
vi.mock('../RELEASE_NOTES.md?raw', () => ({
  default: '## v1.44.0\n\n- Появился поиск на доске.'
}));

afterEach(() => {
  Object.assign(session, { hasProfile: false, confirmed: false, revision: 0 });
  localStorage.removeItem(FIRST_LAUNCH_KEY);
  localStorage.removeItem(CURRENT_VERSION_KEY);
});

it('показывает сводку только после подтверждения сессии и закрывает при выходе', async () => {
  localStorage.setItem(FIRST_LAUNCH_KEY, 'v1.43.0');
  localStorage.setItem(CURRENT_VERSION_KEY, 'v1.43.0');

  // JSDOM не открывает нативный диалог в верхнем слое браузера.
  const showModal = vi.fn();
  const originalShowModal = Object.getOwnPropertyDescriptor(
    HTMLDialogElement.prototype,
    'showModal'
  );
  const wrapper = shallowMount(MainLayout, {
    global: {
      stubs: {
        ReleaseNotesDialog: false,
        RouterView: true,
        YBreadCrumbs: true,
        YIcon: true
      },
      components: { YButton: { template: '<button><slot /></button>' } }
    }
  });

  try {
    expect(wrapper.findComponent(ReleaseNotesDialog).exists()).toBe(false);
    expect(localStorage.getItem(CURRENT_VERSION_KEY)).toBe('v1.43.0');

    session.hasProfile = true;
    await flushPromises();
    expect(wrapper.find('dialog').exists()).toBe(false);
    expect(localStorage.getItem(CURRENT_VERSION_KEY)).toBe('v1.43.0');

    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value: showModal
    });
    session.confirmed = true;
    await flushPromises();
    expect(showModal).toHaveBeenCalledOnce();
    expect(wrapper.find('dialog').text()).toContain('Появился поиск на доске.');
    expect(localStorage.getItem(CURRENT_VERSION_KEY)).toBe('v1.44.0');

    Object.assign(session, {
      hasProfile: false,
      confirmed: false,
      revision: 1
    });
    await flushPromises();
    expect(wrapper.findComponent(ReleaseNotesDialog).exists()).toBe(false);
    expect(wrapper.find('authorization-stub').exists()).toBe(true);
  } finally {
    wrapper.unmount();
    if (originalShowModal) {
      Object.defineProperty(
        HTMLDialogElement.prototype,
        'showModal',
        originalShowModal
      );
    } else {
      Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    }
  }
});
