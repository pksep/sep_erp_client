import { describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { flushPromises } from '@vue/test-utils';
import { activeErpCard, installActiveErpCard } from '@/router/modules/active-erp-card';

const state = vi.hoisted(() => ({
  select: vi.fn(),
  auth: { getAuth: { id: 7 }, _sessionRevision: 0 }
}));

vi.mock('@/api/users', () => ({ default: () => ({ selectActiveCard: state.select }) }));
vi.mock('@/stores/auth', () => ({ useAuthStore: () => state.auth }));

describe('Открытая карточка СЭП', () => {
  it.each(['product', 'detal', 'cbed', 'material'])('берёт только номер сохранённой карточки %s', type => {
    const name = type + '-edit';
    expect(activeErpCard({ name, params: { id: '31', copy: 'false' } })).toEqual({ entityId: 31, type });
    expect(activeErpCard({ name, params: { id: '31', copy: 'true' } })).toBeNull();
    expect(activeErpCard({ name: type + '-add', params: { id: '31' } })).toBeNull();
  });

  it.each(['0', '-1', '01', '0x1', '2.3', '2147483648'])('не принимает некорректный номер %s', id => {
    expect(activeErpCard({ name: 'detal-edit', params: { id, copy: 'false' } })).toBeNull();
  });

  it('не привязывает несостоявшийся переход, повторяет выбор при возврате и снимает на выходе', async () => {
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const component = { template: '<div />' };
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/detal/:copy/:id', name: 'detal-edit', component },
        { path: '/list', name: 'list', component }
      ]
    });
    router.beforeEach(to => to.params.id !== '33');
    const dispose = installActiveErpCard(router);

    try {
      await router.push('/list');
      expect(state.select).not.toHaveBeenCalled();
      state.select.mockRejectedValueOnce(new Error('нет связи'));
      await router.push('/detal/false/31?entityId=24');
      await flushPromises();
      const first = state.select.mock.calls[0][0];
      expect(first).toEqual({
        windowId: expect.stringMatching(/^[a-f0-9]{32}$/u),
        card: { entityId: 31, type: 'detal' }
      });
      await router.push('/detal/false/33');
      expect(state.select).toHaveBeenCalledTimes(1);
      window.dispatchEvent(new Event('focus'));
      await flushPromises();
      expect(state.select).toHaveBeenNthCalledWith(2, first);

      await router.push('/detal/true/31');
      await flushPromises();
      expect(state.select).toHaveBeenNthCalledWith(3, { windowId: first.windowId, card: null });
      await router.push('/list');
      expect(state.select).toHaveBeenCalledTimes(3);
    } finally {
      dispose();
      vi.restoreAllMocks();
    }
  });
});
