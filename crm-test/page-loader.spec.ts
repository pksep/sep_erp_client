import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { defineComponent, h, nextTick, onMounted } from 'vue';
import type { VNode } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import type { Router, RouteRecordRaw } from 'vue-router';
import Loader from '@/UI/Loader.vue';
import usePageLoader, {
  installPageLoader,
  startPageRequest
} from '@/extensions/loader/use-page-loader';
import serverApi from '@/utils/api/server-api';
import boardApi from '@/utils/api/board-api';
import calendarApi from '@/utils/api/calendar-api';
import knowledgeBaseApi from '@/utils/api/knowledge-base-api';
import { crmApi } from '@/views/CRM/api/crm-api';
import { loadCrmSession } from '@/views/CRM/api/load-crm-session';

// Проверяем настоящий транспорт; правила доступа покрываются отдельными тестами.
vi.mock('@/utils/permissions/permission-request-guard', () => ({
  guardPermissionRequest: (): null => null
}));

vi.mock('@/utils/development-services', () => ({
  IS_BOARD_SERVICE_ENABLED: true,
  IS_CALENDAR_SERVICE_ENABLED: true,
  IS_KNOWLEDGE_BASE_SERVICE_ENABLED: true
}));

const { isLoading, isLoaded } = usePageLoader();
let dispose: (() => void) | undefined;
let wrapper: VueWrapper | undefined;

const EmptyPage = defineComponent({
  /** Страница без запросов проверяет завершение обычного перехода. */
  render(): VNode {
    return h('div');
  }
});

/** Создаёт настоящий router с контролируемыми страницами без рабочих сервисов. */
function createTestRouter(routes: RouteRecordRaw[] = []): Router {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: EmptyPage },
      { path: '/next', component: EmptyPage },
      ...routes
    ]
  });

  dispose = installPageLoader(router);

  return router;
}

/** Пропускает Vue-render и одну задачу завершения загрузки. */
async function settlePage(): Promise<void> {
  await nextTick();
  await vi.advanceTimersByTimeAsync(0);
  await nextTick();
}

beforeEach((): void => {
  vi.useFakeTimers();
});

afterEach((): void => {
  wrapper?.unmount();
  wrapper = undefined;
  dispose?.();
  dispose = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('общая загрузка страниц', () => {
  it('показывает Loader при прямом открытии до готовности компонента', async (): Promise<void> => {
    const component = Promise.withResolvers<typeof EmptyPage>();
    const router = createTestRouter([
      { path: '/lazy', component: () => component.promise }
    ]);
    const navigation = router.push('/lazy');

    expect(isLoading.value).toBe(true);

    component.resolve(EmptyPage);
    await navigation;
    await settlePage();

    expect(isLoading.value).toBe(false);
  });

  it('ждёт запрос из mounted и продолжение последовательной загрузки', async (): Promise<void> => {
    let finishFirst: (() => void) | undefined;
    const router = createTestRouter([
      {
        path: '/mounted',
        component: defineComponent({
          setup() {
            onMounted((): void => {
              finishFirst = startPageRequest();
            });

            return (): VNode => h('div');
          }
        })
      }
    ]);

    await router.push('/mounted');
    wrapper = mount(RouterView, { global: { plugins: [router] } });
    await settlePage();

    expect(finishFirst).toBeTypeOf('function');
    expect(isLoading.value).toBe(true);

    finishFirst?.();
    await Promise.resolve();
    const finishSecond = startPageRequest();
    await settlePage();

    expect(isLoading.value).toBe(true);

    finishSecond();
    await settlePage();

    expect(isLoading.value).toBe(false);
  });

  it('ждёт все параллельные запросы и игнорирует повторное завершение', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    const finishFirst = startPageRequest();
    const finishSecond = startPageRequest();

    finishFirst();
    finishFirst();
    await settlePage();
    expect(isLoading.value).toBe(true);

    finishSecond();
    await settlePage();
    expect(isLoading.value).toBe(false);
  });

  it('не позволяет ответу предыдущей страницы скрыть новый Loader', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    const finishOld = startPageRequest();
    await router.push('/next');
    const finishCurrent = startPageRequest();

    finishOld();
    await settlePage();
    expect(isLoading.value).toBe(true);

    finishCurrent();
    await settlePage();
    expect(isLoading.value).toBe(false);
  });

  it('не ждёт незавершённый старый запрос на новой готовой странице', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    const finishOld = startPageRequest();
    await router.push('/next');
    await settlePage();

    expect(isLoading.value).toBe(false);

    finishOld();
    await settlePage();
    expect(isLoading.value).toBe(false);
  });

  it('сохраняет локальные состояния для query, hash и фоновых запросов', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    await settlePage();
    await router.push('/?q=filter#table');
    const finishBackground = startPageRequest();

    expect(isLoading.value).toBe(false);

    finishBackground();
    await settlePage();
    expect(isLoading.value).toBe(false);
  });

  it('не скрывает Loader при повторном push текущего URL', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    const finishRequest = startPageRequest();
    await router.push('/');
    await settlePage();

    expect(isLoading.value).toBe(true);

    finishRequest();
    await settlePage();
    expect(isLoading.value).toBe(false);
  });

  it('снимает Loader при запрете перехода', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    await settlePage();
    router.beforeEach(() => false);
    await router.push('/next');

    expect(isLoading.value).toBe(false);
  });

  it('сохраняет загрузку нового маршрута после отмены предыдущего перехода', async (): Promise<void> => {
    const router = createTestRouter([{ path: '/slow', component: EmptyPage }]);
    await router.push('/');
    await settlePage();
    const entered = Promise.withResolvers<void>();
    const release = Promise.withResolvers<void>();
    router.beforeEach(async to => {
      if (to.path !== '/slow') return;

      entered.resolve();
      await release.promise;
    });
    const previousNavigation = router.push('/slow');
    await entered.promise;
    await router.push('/next');
    const finishCurrent = startPageRequest();
    release.resolve();
    await previousNavigation;
    await settlePage();

    expect(isLoading.value).toBe(true);

    finishCurrent();
    await settlePage();
    expect(isLoading.value).toBe(false);
  });

  it('дожидается данных целевой страницы после перенаправления', async (): Promise<void> => {
    const router = createTestRouter([
      { path: '/redirect', component: EmptyPage }
    ]);
    router.beforeEach(to => {
      if (to.path === '/redirect') return '/next';
    });
    await router.push('/redirect');
    const finishRequest = startPageRequest();
    await settlePage();

    expect(router.currentRoute.value.path).toBe('/next');
    expect(isLoading.value).toBe(true);

    finishRequest();
    await settlePage();
    expect(isLoading.value).toBe(false);
  });

  it('снимает Loader при ошибке загрузки компонента', async (): Promise<void> => {
    const failure = new Error('Chunk unavailable');
    const router = createTestRouter([
      { path: '/broken', component: () => Promise.reject(failure) }
    ]);

    await expect(router.push('/broken')).rejects.toBe(failure);
    expect(isLoading.value).toBe(false);
  });

  it('сохраняет завершающую анимацию полосы и сбрасывает её при новом переходе', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    const finishRequest = startPageRequest();
    await vi.advanceTimersByTimeAsync(600);
    finishRequest();
    await settlePage();

    expect(isLoading.value).toBe(false);
    expect(isLoaded.value).toBe(true);

    await router.push('/next');
    const finishNextRequest = startPageRequest();
    await vi.advanceTimersByTimeAsync(500);

    expect(isLoaded.value).toBe(false);
    expect(isLoading.value).toBe(true);

    finishNextRequest();
    await settlePage();
    await vi.advanceTimersByTimeAsync(500);
    expect(isLoaded.value).toBe(false);
  });

  it('показывает один общий диалог, затем возвращает локальный Loader', async (): Promise<void> => {
    const router = createTestRouter();
    await router.push('/');
    const finishRequest = startPageRequest();
    wrapper = mount({
      /** Воспроизводит общий Loader приложения и уже существующий Loader страницы. */
      render(): VNode {
        return h('div', [
          isLoading.value ? h(Loader, { page: true }) : null,
          h(Loader)
        ]);
      }
    });

    expect(wrapper.findAll('dialog[open]')).toHaveLength(1);

    finishRequest();
    await settlePage();

    expect(wrapper.findAll('dialog[open]')).toHaveLength(1);
    expect(wrapper.findAllComponents(Loader)).toHaveLength(1);
  });
});

describe('начальные запросы API', () => {
  const clients = [
    {
      name: 'ERP',
      request: (): Promise<unknown> => serverApi.get('/test', { parsed: true }),
      payload: [],
      expected: []
    },
    {
      name: 'проекты',
      request: (): Promise<unknown> => boardApi.get('/test'),
      payload: [],
      expected: { ok: true, status: 200, data: [] }
    },
    {
      name: 'календарь',
      request: (): Promise<unknown> => calendarApi.get('/test'),
      payload: [],
      expected: { ok: true, status: 200, data: [] }
    },
    {
      name: 'база знаний',
      request: (): Promise<unknown> => knowledgeBaseApi.getDocuments(),
      payload: [],
      expected: { ok: true, status: 200, data: [] }
    },
    {
      name: 'CRM',
      request: (): Promise<unknown> => crmApi.history(1),
      payload: [],
      expected: []
    },
    {
      name: 'сессия CRM',
      request: (): Promise<unknown> => loadCrmSession(),
      payload: { user: { id: 17, login: 'test' } },
      expected: { user: { id: 17, login: 'test' } }
    }
  ];

  it.each(clients)(
    'ждёт разбора тела ответа: $name',
    async ({ request, payload, expected }): Promise<void> => {
      const router = createTestRouter();
      await router.push('/');
      const body = Promise.withResolvers<unknown>();
      const response = new Response('{}', {
        headers: { 'Content-Type': 'application/json' }
      });
      vi.spyOn(response, 'json').mockReturnValue(body.promise);
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
      // Проверяем также сохранение прежнего контракта результата каждого клиента.
      const pending = request();
      await settlePage();

      expect(isLoading.value).toBe(true);

      body.resolve(payload);
      await expect(pending).resolves.toEqual(expected);
      await settlePage();

      expect(isLoading.value).toBe(false);
    }
  );

  it.each(clients)(
    'завершает ожидание при сетевой ошибке: $name',
    async ({ request }): Promise<void> => {
      const router = createTestRouter();
      await router.push('/');
      vi.stubGlobal(
        'fetch',
        vi.fn().mockRejectedValue(new TypeError('Offline'))
      );

      await request().catch(() => undefined);
      await settlePage();

      expect(isLoading.value).toBe(false);
    }
  );
});
