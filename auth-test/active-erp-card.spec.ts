import { describe, expect, it, vi } from 'vitest';
import { HttpError } from '@pksep/reqi';
import { createMemoryHistory, createRouter } from 'vue-router';
import { flushPromises } from '@vue/test-utils';
import type { ActiveErpCardSelection } from '@/api/interface/active-erp-card';
import {
  activeErpCard,
  installActiveErpCard
} from '@/router/modules/active-erp-card';

const state = vi.hoisted(() => ({
  select: vi.fn(),
  put: vi.fn(),
  auth: { getAuth: { id: 7 }, _sessionRevision: 0 }
}));

vi.mock('@/utils/api/server-api', () => ({ default: { put: state.put } }));
vi.mock('@/api/users', () => ({
  default: () => ({ selectActiveCard: state.select })
}));
vi.mock('@/stores/auth', () => ({ useAuthStore: () => state.auth }));

describe('Открытая карточка СЭП', () => {
  it.each(['product', 'detal', 'cbed', 'material'])(
    'берёт только номер сохранённой карточки %s',
    type => {
      const name = type + '-edit';
      expect(
        activeErpCard({ name, params: { id: '31', copy: 'false' } })
      ).toEqual({ entityId: 31, type });
      expect(
        activeErpCard({ name, params: { id: '31', copy: 'true' } })
      ).toBeNull();
      expect(
        activeErpCard({ name: type + '-add', params: { id: '31' } })
      ).toBeNull();
    }
  );

  it.each(['0', '-1', '01', '0x1', '2.3', '2147483648'])(
    'не принимает некорректный номер %s',
    id => {
      expect(
        activeErpCard({ name: 'detal-edit', params: { id, copy: 'false' } })
      ).toBeNull();
    }
  );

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
      expect(state.select).toHaveBeenNthCalledWith(
        2,
        first,
        expect.any(AbortSignal)
      );

      await router.push('/detal/true/31');
      await flushPromises();
      expect(state.select).toHaveBeenNthCalledWith(
        3,
        { windowId: first.windowId, card: null },
        expect.any(AbortSignal)
      );
      await router.push('/list');
      expect(state.select).toHaveBeenCalledTimes(3);
    } finally {
      dispose();
      vi.restoreAllMocks();
    }
  });
});

describe('Подтверждение выбора карточки от СЭП', () => {
  it('проверяет результат открытия и закрытия, передаёт сигнал отмены', async (): Promise<void> => {
    const { default: users } =
      await vi.importActual<typeof import('@/api/users')>('@/api/users');
    const api = users();
    const { signal } = new AbortController();
    const windowId = 'a'.repeat(32);
    const close = { windowId, card: null };

    for (const reply of [
      null,
      'ok',
      {},
      { selected: true },
      { selected: 'false' }
    ]) {
      state.put.mockResolvedValueOnce(reply);
      await expect(api.selectActiveCard(close, signal)).rejects.toThrow(
        'не подтвердила'
      );
    }

    state.put.mockResolvedValueOnce({ selected: false });
    await api.selectActiveCard(close, signal);
    expect(state.put).toHaveBeenLastCalledWith('/users/me/active-card', close, {
      parsed: true,
      request: { signal, keepalive: true }
    });

    state.put.mockResolvedValueOnce({ selected: true });
    await api.selectActiveCard(
      { windowId, card: { type: 'detal', entityId: 3 } },
      signal
    );
    expect(state.put).toHaveBeenLastCalledWith(
      '/users/me/active-card',
      { windowId, card: { type: 'detal', entityId: 3 } },
      { parsed: true, request: { signal, keepalive: false } }
    );
  });
});

describe('Доставка выбора при восстановлении связи', () => {
  /** Изолирует маршруты, события окна и таймеры одного сеанса СЭП. */
  function screen(): {
    router: ReturnType<typeof createRouter>;
    close: () => void;
  } {
    // Каждая проверка начинает работу с активной вкладки этого сотрудника.
    state.select.mockReset();
    state.auth._sessionRevision = 0;
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const component = { template: '<div />' };
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/detal/:copy/:id', name: 'detal-edit', component },
        { path: '/material/:copy/:id', name: 'material-edit', component },
        { path: '/list', name: 'list', component }
      ]
    });
    const dispose = installActiveErpCard(router);

    return {
      router,
      close: (): void => {
        dispose();
        vi.restoreAllMocks();
        vi.useRealTimers();
      }
    };
  }

  it.each(['focus', 'pageshow', 'visibilitychange', 'online'])(
    'при возврате к списку по событию %s ускоряет сброс только после восстановления сети',
    async (event): Promise<void> => {
      vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
      const { router, close } = screen();

      try {
        await router.push('/detal/false/31');
        await flushPromises();
        state.select.mockRejectedValueOnce(new Error('нет связи'));
        await router.push('/list');
        await flushPromises();
        expect(state.select).toHaveBeenCalledTimes(2);

        // Возврат к окну не отменяет таймер и не переносит его начало.
        await vi.advanceTimersByTimeAsync(1_500);
        const target = event === 'visibilitychange' ? document : window;

        target.dispatchEvent(new Event(event));
        await flushPromises();

        if (event !== 'online') {
          await vi.advanceTimersByTimeAsync(499);
          expect(state.select).toHaveBeenCalledTimes(2);
          await vi.advanceTimersByTimeAsync(1);
        }

        expect(state.select).toHaveBeenCalledTimes(3);
        expect(state.select.mock.calls[2][0]).toEqual({
          windowId: state.select.mock.calls[0][0].windowId,
          card: null
        });

        window.dispatchEvent(new Event('focus'));
        await vi.advanceTimersByTimeAsync(60_000);
        expect(state.select).toHaveBeenCalledTimes(3);
      } finally {
        close();
      }
    }
  );

  it('сохраняет интервалы сброса в списке при частых переключениях окна', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();
    const start = Date.now();
    const resets: number[] = [];

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockImplementation(
        async ({ card }: ActiveErpCardSelection): Promise<void> => {
          if (!card) resets.push(Date.now() - start);

          throw new HttpError(503, 'Нет связи');
        }
      );

      await router.push('/list');
      await flushPromises();

      // Повторные события и смена фильтра не расходуют попытки раньше срока.
      for (const second of [1, 3, 15, 31, 50, 151, 210, 274, 288, 301]) {
        await vi.advanceTimersByTimeAsync(start + second * 1000 - Date.now());
        window.dispatchEvent(new Event('pagehide'));
        await flushPromises();
        await router.push('/list?page=' + second);
        await flushPromises();
        window.dispatchEvent(new Event('pageshow'));
        await flushPromises();
        document.dispatchEvent(new Event('visibilitychange'));
        await flushPromises();
        window.dispatchEvent(new Event('focus'));
        await flushPromises();
      }

      expect(resets).toEqual([
        0, 2_000, 32_000, 92_000, 152_000, 212_000, 272_000
      ]);
    } finally {
      close();
    }
  });

  it('завершает сброс при восстановлении сети во время запроса, даже если сразу вернулся фокус', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();
    let rejectRequest!: (error: Error) => void;
    const delayed = new Promise<void>((_resolve, reject) => {
      rejectRequest = reject;
    });

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockReturnValueOnce(delayed);
      await router.push('/list');
      await flushPromises();

      window.dispatchEvent(new Event('online'));
      window.dispatchEvent(new Event('focus'));
      rejectRequest(new HttpError(503, 'Не доставлено'));
      await flushPromises();

      expect(state.select.mock.calls.map(([data]) => data.card)).toEqual([
        { type: 'detal', entityId: 31 },
        null,
        null
      ]);
      await vi.advanceTimersByTimeAsync(300_000);
      expect(state.select).toHaveBeenCalledTimes(3);
    } finally {
      close();
    }
  });

  it.each([403, 429])(
    'не повторяет сброс после отказа %i при возвращении к списку',
    async (status): Promise<void> => {
      const { router, close } = screen();

      try {
        await router.push('/detal/false/31');
        await flushPromises();
        state.select.mockRejectedValueOnce(new HttpError(status, 'Отказ'));

        await router.push('/list');
        await flushPromises();
        for (const event of ['focus', 'pageshow', 'online']) {
          window.dispatchEvent(new Event(event));
          await flushPromises();
        }

        expect(state.select).toHaveBeenCalledTimes(2);
        expect(state.select.mock.calls[1][0].card).toBeNull();

        // Отказ по прежней карточке не мешает выбрать и закрыть новую.
        await router.push('/material/false/31');
        await flushPromises();
        await router.push('/list');
        await flushPromises();
        expect(
          state.select.mock.calls.map(([data]) => data.card?.type ?? null)
        ).toEqual(['detal', null, 'material', null]);
      } finally {
        close();
      }
    }
  );

  it.each([200, 403, 503])(
    'учитывает ответ %i при возврате к списку до завершения сброса',
    async (status): Promise<void> => {
      vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
      const { router, close } = screen();
      let finish!: () => void;
      const delayed = new Promise<void>(resolve => {
        finish = resolve;
      });

      try {
        await router.push('/detal/false/31');
        await flushPromises();
        state.select.mockImplementationOnce(async (): Promise<void> => {
          await delayed;
          if (status !== 200) throw new HttpError(status, 'Ошибка сброса');
        });

        await router.push('/list');
        await flushPromises();
        window.dispatchEvent(new Event('focus'));
        finish();
        await flushPromises();

        // Сам по себе возврат фокуса не означает восстановления сети.
        expect(state.select).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(2_000);
        const resets = state.select.mock.calls.filter(
          ([data]) => data.card === null
        );
        expect(resets).toHaveLength(status === 503 ? 2 : 1);
      } finally {
        close();
      }
    }
  );

  it('доставляет сброс из фоновой вкладки, но не перехватывает выбор другой карточки', async (): Promise<void> => {
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValueOnce(new TypeError('нет связи'));
      await router.push('/list');
      await flushPromises();
      vi.mocked(document.hasFocus).mockReturnValue(false);
      window.dispatchEvent(new Event('online'));
      await flushPromises();
      expect(state.select).toHaveBeenCalledTimes(3);
      expect(state.select.mock.calls[2][0].card).toBeNull();

      await router.push('/detal/false/32');
      await flushPromises();
      const count = state.select.mock.calls.length;

      window.dispatchEvent(new Event('online'));
      await flushPromises();
      expect(state.select).toHaveBeenCalledTimes(count);
    } finally {
      close();
    }
  });

  it('после обрыва делает за первые 20 секунд только один повтор сброса', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValue(new TypeError('нет связи'));
      await router.push('/list');
      await flushPromises();
      await vi.advanceTimersByTimeAsync(20_000);
      expect(state.select).toHaveBeenCalledTimes(3);
      expect(state.select.mock.calls[2][0].card).toBeNull();
    } finally {
      close();
    }
  });

  it('завершает сброс после двух ошибок без смены вкладки и без события online', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select
        .mockRejectedValueOnce(new TypeError('нет связи'))
        .mockRejectedValueOnce(new HttpError(503, 'Сервис недоступен'));
      await router.push('/list');
      await flushPromises();
      await vi.advanceTimersByTimeAsync(32_000);

      expect(state.select).toHaveBeenCalledTimes(4);
      expect(state.select.mock.calls[3][0]).toEqual({
        windowId: state.select.mock.calls[0][0].windowId,
        card: null
      });
      await vi.advanceTimersByTimeAsync(300_000);
      expect(state.select).toHaveBeenCalledTimes(4);
    } finally {
      close();
    }
  });

  it.each([
    'отказ в доступе',
    'новая сессия',
    'другая карточка',
    'длительный обрыв'
  ])('ограничивает повторный сброс, если есть %s', async reason => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValue(
        reason === 'отказ в доступе'
          ? new HttpError(403, 'Нет доступа')
          : new TypeError('Нет связи')
      );
      await router.push('/list');
      await flushPromises();
      await vi.advanceTimersByTimeAsync(3_000);

      if (reason === 'новая сессия') state.auth._sessionRevision++;
      if (reason === 'другая карточка') {
        state.select.mockResolvedValue(undefined);
        await router.push('/detal/false/32');
        await flushPromises();
      }

      await vi.advanceTimersByTimeAsync(600_000);
      const resets = state.select.mock.calls.filter(
        ([data]) => data.card === null
      );
      const expected =
        reason === 'отказ в доступе'
          ? 1
          : reason === 'длительный обрыв'
            ? 7
            : 2;
      expect(resets).toHaveLength(expected);
    } finally {
      close();
    }
  });

  it('принимает восстановление сети после последней попытки до истечения срока', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValue(new TypeError('Нет связи'));
      await router.push('/list');
      await flushPromises();
      await vi.advanceTimersByTimeAsync(280_000);
      expect(state.select).toHaveBeenCalledTimes(8);

      // До истечения пяти минут связь вернулась без смены маршрута.
      state.select.mockResolvedValue(undefined);
      window.dispatchEvent(new Event('online'));
      await flushPromises();
      window.dispatchEvent(new Event('focus'));
      await flushPromises();

      expect(state.select).toHaveBeenCalledTimes(9);
      expect(state.select.mock.calls[8][0].card).toBeNull();
    } finally {
      close();
    }
  });

  it('прекращает повторы после пяти минут, даже если таймер вкладки был заморожен', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValue(new TypeError('Нет связи'));
      await router.push('/list');
      await flushPromises();

      vi.setSystemTime(Date.now() + 301_000);
      await vi.advanceTimersByTimeAsync(2_000);
      window.dispatchEvent(new Event('online'));
      await flushPromises();

      expect(state.select).toHaveBeenCalledTimes(2);
    } finally {
      close();
    }
  });

  it('при смене карточки в скрытой вкладке снимает прежний выбор до возврата', async (): Promise<void> => {
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      const visible = vi.spyOn(document, 'visibilityState', 'get');
      visible.mockReturnValue('hidden');
      document.dispatchEvent(new Event('visibilitychange'));
      await router.push('/detal/false/31?tab=files');
      await flushPromises();
      expect(state.select).toHaveBeenCalledTimes(1);

      await router.push('/detal/false/32');
      await flushPromises();
      expect(state.select.mock.calls.map(([data]) => data.card)).toEqual([
        { type: 'detal', entityId: 31 },
        null
      ]);

      visible.mockReturnValue('visible');
      document.dispatchEvent(new Event('visibilitychange'));
      await flushPromises();
      expect(state.select.mock.calls[2][0].card).toEqual({
        type: 'detal',
        entityId: 32
      });
    } finally {
      close();
    }
  });

  it('завершает неподтверждённое снятие при переходе в фоне и не сбрасывает новую карточку', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValueOnce(new TypeError('нет связи'));
      await router.push('/list');
      await flushPromises();

      const visible = vi.spyOn(document, 'visibilityState', 'get');
      visible.mockReturnValue('hidden');
      await router.push('/detal/false/32');
      await flushPromises();
      expect(
        state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
      ).toEqual([31, null]);
      await vi.advanceTimersByTimeAsync(3000);
      expect(state.select).toHaveBeenCalledTimes(3);

      visible.mockReturnValue('visible');
      window.dispatchEvent(new Event('focus'));
      await vi.advanceTimersByTimeAsync(3000);
      expect(
        state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
      ).toEqual([31, null, null, 32]);
    } finally {
      close();
    }
  });

  it.each([403, 503])(
    'при отказе %i на смене карточки исключает предыдущую деталь из запроса в чате',
    async status => {
      const { router, close } = screen();

      try {
        await router.push('/detal/false/31');
        await flushPromises();
        state.select.mockRejectedValueOnce(
          new HttpError(status, 'Не удалось выбрать')
        );
        await router.push('/detal/false/32');
        await flushPromises();

        expect(
          state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
        ).toEqual([31, 32, null]);
        expect(
          new Set(state.select.mock.calls.map(([data]) => data.windowId)).size
        ).toBe(1);

        window.dispatchEvent(new Event('focus'));
        await flushPromises();
        expect(state.select.mock.calls[3][0].card).toEqual({
          type: 'detal',
          entityId: 32
        });
      } finally {
        close();
      }
    }
  );

  it.each(['focus', 'pageshow', 'online'])(
    'сохраняет подтверждение, если событие %s пришло до ответа и продление не удалось',
    async event => {
      const { router, close } = screen();
      let confirm!: () => void;
      const delayed = new Promise<void>(resolve => {
        confirm = resolve;
      });

      try {
        await router.push('/detal/false/31');
        await flushPromises();
        state.select
          .mockReturnValueOnce(delayed)
          .mockRejectedValueOnce(new TypeError('обрыв при продлении'));

        await router.push('/detal/false/32');
        await flushPromises();
        expect(state.select).toHaveBeenCalledTimes(2);

        window.dispatchEvent(new Event(event));
        confirm();
        await flushPromises();

        expect(
          state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
        ).toEqual([31, 32, 32]);
      } finally {
        close();
      }
    }
  );

  it('не переносит запоздавшее подтверждение детали на материал с тем же номером', async (): Promise<void> => {
    const { router, close } = screen();
    let confirm!: () => void;
    const delayed = new Promise<void>(resolve => {
      confirm = resolve;
    });

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select
        .mockReturnValueOnce(delayed)
        .mockRejectedValueOnce(new TypeError('материал не выбран'));

      await router.push('/detal/false/32');
      await flushPromises();
      await router.push('/material/false/32');
      confirm();
      await flushPromises();

      expect(state.select.mock.calls.map(([data]) => data.card)).toEqual([
        { type: 'detal', entityId: 31 },
        { type: 'detal', entityId: 32 },
        { type: 'material', entityId: 32 },
        null
      ]);
    } finally {
      close();
    }
  });

  it.each([false, true])(
    'ограничивает сброс после неудачной смены карточки при минутных продлениях, дополнительные события %s',
    async focus => {
      vi.useFakeTimers({
        toFake: [
          'Date',
          'setTimeout',
          'clearTimeout',
          'setInterval',
          'clearInterval'
        ]
      });
      const { router, close } = screen();
      const start = Date.now();
      const resets: number[] = [];

      try {
        await router.push('/detal/false/31');
        await flushPromises();
        state.select.mockImplementation(
          async ({ card }: ActiveErpCardSelection): Promise<void> => {
            if (!card) resets.push(Date.now() - start);

            throw new TypeError('нет связи');
          }
        );

        await router.push('/detal/false/32');
        await flushPromises();
        if (focus) {
          await vi.advanceTimersByTimeAsync(1_000);
          window.dispatchEvent(new Event('focus'));
          await flushPromises();
          await vi.advanceTimersByTimeAsync(5_000);
          window.dispatchEvent(new Event('online'));
          await flushPromises();
        }

        await vi.advanceTimersByTimeAsync(620_000);

        expect(resets).toEqual([
          0, 2_000, 32_000, 92_000, 152_000, 212_000, 272_000
        ]);
        expect(state.select.mock.calls.at(-1)?.[0].card).toEqual({
          type: 'detal',
          entityId: 32
        });
      } finally {
        close();
      }
    }
  );

  it('после восстановления связи продление подтверждает новую карточку и отменяет ожидающий сброс', async (): Promise<void> => {
    vi.useFakeTimers({
      toFake: [
        'Date',
        'setTimeout',
        'clearTimeout',
        'setInterval',
        'clearInterval'
      ]
    });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValue(new TypeError('нет связи'));
      await router.push('/detal/false/32');
      await vi.advanceTimersByTimeAsync(59_000);
      state.select.mockResolvedValueOnce(undefined);
      await vi.advanceTimersByTimeAsync(62_000);

      expect(
        state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
      ).toEqual([31, 32, null, null, null, 32, 32]);
    } finally {
      close();
    }
  });

  it.each([403, 503])(
    'учитывает ответ %i на сброс, даже когда продление уже в очереди',
    async status => {
      vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
      const { router, close } = screen();
      let fail!: (error: Error) => void;
      const delayed = new Promise<void>((_resolve, reject) => {
        fail = reject;
      });

      try {
        await router.push('/detal/false/31');
        await flushPromises();
        state.select
          .mockRejectedValueOnce(new TypeError('выбор не подтверждён'))
          .mockReturnValueOnce(delayed)
          .mockRejectedValueOnce(new TypeError('продление не подтверждено'));
        await router.push('/detal/false/32');
        await flushPromises();
        expect(state.select.mock.calls[2][0].card).toBeNull();

        window.dispatchEvent(new Event('focus'));
        fail(new HttpError(status, 'отказ при сбросе'));
        await flushPromises();
        await vi.advanceTimersByTimeAsync(1_999);
        expect(
          state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
        ).toEqual([31, 32, null, 32]);

        await vi.advanceTimersByTimeAsync(1);
        const resets = state.select.mock.calls.filter(
          ([data]) => data.card === null
        );
        expect(resets).toHaveLength(status === 403 ? 1 : 2);
      } finally {
        close();
      }
    }
  );

  it('при сбое продления той же карточки сохраняет подтверждённый выбор', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValueOnce(new TypeError('нет связи'));
      window.dispatchEvent(new Event('focus'));
      await vi.advanceTimersByTimeAsync(3000);

      expect(
        state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
      ).toEqual([31, 31]);
    } finally {
      close();
    }
  });

  it('различает материал и деталь с одинаковым номером при обрыве связи', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select
        .mockRejectedValueOnce(new TypeError('нет связи'))
        .mockRejectedValueOnce(new TypeError('связь ещё не восстановлена'));
      await router.push('/material/false/31');
      await flushPromises();
      await vi.advanceTimersByTimeAsync(3000);

      expect(state.select.mock.calls.map(([data]) => data.card)).toEqual([
        { type: 'detal', entityId: 31 },
        { type: 'material', entityId: 31 },
        null,
        null
      ]);
    } finally {
      close();
    }
  });

  it('поздний отказ при смене карточки не сбрасывает более новый выбор', async (): Promise<void> => {
    const { router, close } = screen();
    let fail!: (reason: Error) => void;
    const delayed = new Promise<void>((_resolve, reject) => {
      fail = reject;
    });

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockReturnValueOnce(delayed);
      await router.push('/detal/false/32');
      await flushPromises();

      await router.push('/detal/false/33');
      fail(new TypeError('нет связи'));
      await flushPromises();

      expect(
        state.select.mock.calls.map(([data]) => data.card?.entityId ?? null)
      ).toEqual([31, 32, 33]);
    } finally {
      close();
    }
  });

  it('отменяет отложенный сброс при открытии новой карточки', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValueOnce(new TypeError('нет связи'));
      await router.push('/list');
      await flushPromises();
      await router.push('/detal/false/32');
      await vi.advanceTimersByTimeAsync(20_000);
      expect(state.select).toHaveBeenCalledTimes(3);
      expect(state.select.mock.calls[2][0].card).toEqual({
        type: 'detal',
        entityId: 32
      });
    } finally {
      close();
    }
  });

  it('после смены учётной записи не повторяет чужой сброс', async () => {
    const { router, close } = screen();

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      state.select.mockRejectedValueOnce(new Error('нет связи'));
      await router.push('/list');
      await flushPromises();
      state.auth._sessionRevision++;
      window.dispatchEvent(new Event('online'));
      window.dispatchEvent(new Event('focus'));
      await flushPromises();
      expect(state.select).toHaveBeenCalledTimes(2);
    } finally {
      close();
    }
  });

  it('прерывает зависший запрос и отправляет последнюю выбранную карточку', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { router, close } = screen();
    let cancelled = false;
    state.select.mockImplementationOnce(
      (_choice: unknown, signal?: AbortSignal): Promise<void> =>
        new Promise<void>((_resolve, reject) => {
          signal?.addEventListener('abort', () => {
            cancelled = true;
            reject(signal.reason);
          });
        })
    );

    try {
      await router.push('/detal/false/31');
      await flushPromises();
      await router.push('/list');
      await router.push('/detal/false/32');
      await vi.advanceTimersByTimeAsync(10000);
      await flushPromises();
      expect(cancelled).toBe(true);
      expect(state.select).toHaveBeenCalledTimes(2);
      expect(state.select.mock.calls[1][0].card).toEqual({
        type: 'detal',
        entityId: 32
      });
    } finally {
      close();
    }
  });
});
