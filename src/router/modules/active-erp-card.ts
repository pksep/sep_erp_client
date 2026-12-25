import type { RouteLocationNormalized, Router } from 'vue-router';
import type { ActiveErpCard } from '@/api/interface/active-erp-card';
import useUsers from '@/api/users';
import { useAuthStore } from '@/stores/auth';

const editors = new Map<string, ActiveErpCard['type']>([
  ['product-edit', 'product'],
  ['cbed-edit', 'cbed'],
  ['detal-edit', 'detal'],
  ['material-edit', 'material']
]);

/** Возвращает ссылку только для сохранённой карточки вне режима копирования. */
export function activeErpCard(
  route: Pick<RouteLocationNormalized, 'name' | 'params'>
): ActiveErpCard | null {
  const type = editors.get(String(route.name));
  const { id, copy } = route.params;

  // Не используем произвольные query-параметры и значения из формы.
  if (
    !type ||
    copy !== 'false' ||
    typeof id !== 'string' ||
    !/^[1-9]\d*$/u.test(id)
  )
    return null;

  const entityId = Number(id);

  return Number.isSafeInteger(entityId) && entityId <= 2147483647
    ? { type, entityId }
    : null;
}

/** Поддерживает выбор в открытой форме, в том числе при работе с настольным чатом. */
export function installActiveErpCard(router: Router): () => void {
  // Одновременные вкладки не должны снимать выбор друг друга.
  const windowId = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
  let previous: ActiveErpCard | null = null;
  let version = 0;
  let pending = Promise.resolve();
  let timer: ReturnType<typeof setInterval> | undefined;

  /** Устаревшее событие не переходит в следующую авторизованную сессию. */
  const select = (card: ActiveErpCard | null): void => {
    if (!card && !previous) return;
    previous = card;

    const auth = useAuthStore();
    const revision = auth._sessionRevision;
    const owner = auth.getAuth?.id;
    const current = ++version;

    // Сохраняем порядок при быстром переключении между карточками.
    pending = pending.then(async (): Promise<void> => {
      if (
        !owner ||
        owner !== auth.getAuth?.id ||
        revision !== auth._sessionRevision ||
        current !== version
      )
        return;

      try {
        await useUsers().selectActiveCard({ windowId, card });
      } catch {
        // Сбой подсказки чату не блокирует форму. Следующее событие обновит выбор.
      }
    });
  };

  /** В фоне не продлеваем выбор поверх активного окна СЭП. */
  const refresh = (): void => {
    if (document.visibilityState === 'visible' && document.hasFocus())
      select(activeErpCard(router.currentRoute.value));
  };

  /** При уходе с карточки снимаем привязку только этой вкладки. */
  const leave = (): void => {
    select(null);
  };

  const removeHook = router.afterEach((to, _from, failure) => {
    if (failure) return;
    clearInterval(timer);
    const card = activeErpCard(to);

    if (card) {
      if (document.visibilityState === 'visible') select(card);
      timer = setInterval(refresh, 60_000);
    } else {
      leave();
    }
  });

  window.addEventListener('focus', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', refresh);

  return (): void => {
    // Освобождаем подписки при завершении работы маршрутизатора.
    ++version;
    clearInterval(timer);
    removeHook();
    window.removeEventListener('focus', refresh);
    window.removeEventListener('pageshow', refresh);
    window.removeEventListener('pagehide', leave);
    document.removeEventListener('visibilitychange', refresh);
  };
}
