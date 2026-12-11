import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import { reactive, nextTick } from 'vue';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ReleaseNotes from '@/components/ReleaseNotes/ReleaseNotes.vue';
import {
  compareVersions,
  parseRelease
} from '@/components/ReleaseNotes/release';

const auth = reactive({ getAuth: { id: 39 } });
const api = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }));

vi.mock('@/stores/auth', () => ({ useAuthStore: () => auth }));
vi.mock('@/utils/api/server-api', () => ({ default: api }));

let wrapper: VueWrapper;
let release = { version: '2.10.0', notes: ['Перенос задачи.'] };

async function open(version: string): Promise<void> {
  const meta = document.createElement('meta');
  meta.name = 'erp-release';
  meta.content = version;
  document.head.appendChild(meta);
  wrapper = mount(ReleaseNotes, {
    global: {
      stubs: {
        YModal: { template: '<div><slot /></div>' },
        YButton: { template: '<button><slot /></button>' }
      }
    }
  });
  await flushPromises();
}

beforeEach(() => {
  auth.getAuth.id = 39;
  const receipts = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string): string | null => receipts.get(key) ?? null,
    setItem: (key: string, value: string): void => {
      receipts.set(key, value);
    },
    removeItem: (key: string): void => {
      receipts.delete(key);
    }
  });
  release = { version: '2.10.0', notes: ['Перенос задачи.'] };
  api.get.mockReset().mockResolvedValue({ seen: false });
  api.put.mockReset().mockResolvedValue({ seen: true });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, json: async () => release }))
  );
});

afterEach(() => {
  wrapper?.unmount();
  document
    .querySelectorAll('meta[name="erp-release"]')
    .forEach(meta => meta.remove());
  vi.unstubAllGlobals();
});

it('offers only the newest release and dismisses it without navigation', async () => {
  await open('2.8.0');
  expect(wrapper.text()).toContain('Доступна версия 2.10.0');
  expect(wrapper.get('h2 strong').text()).toBe(release.version);
  expect(wrapper.text()).toContain('Обновить');
  await wrapper.get('[aria-label="Закрыть"]').trigger('click');
  await flushPromises();
  expect(api.put.mock.calls[0][0]).toBe('/users/me/release-notes/2.10.0');
  expect(wrapper.text()).toBe('');
});

it('shows an already loaded release even with an empty list', async () => {
  release.version = '12.30.405';
  release.notes = [];
  await open('12.30.405');
  expect(wrapper.get('h2').text()).toBe('ERP обновлена до версии 12.30.405');
  expect(wrapper.get('h2 strong').text()).toBe('12.30.405');
  expect(wrapper.find('ol').exists()).toBe(false);
  expect(wrapper.find('h3').exists()).toBe(false);
  expect(wrapper.text()).toContain('Понятно');
});

it('groups numbered items by screen and keeps older unlabelled notes under СЭП', async () => {
  release.notes = ['Старая запись.', 'Доска задач: Есть поиск.', 'СЭП: Печать: доступна.', 'Доска задач: Есть фильтр.', 'CRM: '];
  await open('2.8.0');

  const sections = wrapper.findAll('section');
  expect(sections.map(section => section.get('h3').text())).toEqual(['СЭП', 'Доска задач']);
  expect(sections.map(section => section.findAll('ol > li').map(item => item.text()))).toEqual([
    ['Старая запись.', 'Печать: доступна.'],
    ['Есть поиск.', 'Есть фильтр.']
  ]);
});

it('respects the account receipt and rechecks on account change', async () => {
  api.get.mockResolvedValueOnce({ seen: true });
  await open('2.8.0');
  expect(wrapper.text()).toBe('');
  auth.getAuth.id = 42;
  await nextTick();
  await flushPromises();
  expect(wrapper.text()).toContain('Перенос задачи.');
});

it('ignores a rollback or malformed channel', async () => {
  await open('3.0.0');
  expect(wrapper.text()).toBe('');
  expect(parseRelease({ version: 'latest', notes: [] })).toBeNull();
  expect(compareVersions('2.10.0', '2.9.9')).toBeGreaterThan(0);
});

it('keeps a pending receipt across reload until the server confirms it', async () => {
  localStorage.setItem('erp.release.seen.39.2.10.0', '1');
  api.put.mockRejectedValueOnce(new Error('offline'));
  await open('2.10.0');
  expect(wrapper.text()).toBe('');
  expect(localStorage.getItem('erp.release.seen.39.2.10.0')).toBe('1');
  document.dispatchEvent(new Event('visibilitychange'));
  await flushPromises();
  expect(localStorage.getItem('erp.release.seen.39.2.10.0')).toBeNull();
});
