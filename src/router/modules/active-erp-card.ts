import { isHttpError } from '@pksep/reqi';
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

/** В разных справочниках номера карточек могут совпадать. */
function sameCard(
  previous: ActiveErpCard | null,
  next: ActiveErpCard
): boolean {
  return previous?.type === next.type && previous.entityId === next.entityId;
}

/** Поддерживает выбор в открытой форме, в том числе при работе с настольным чатом. */
export function installActiveErpCard(router: Router): () => void {
  // Одновременные вкладки не должны снимать выбор друг друга.
  const windowId = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
  let selectionSession: string | null = null;
  let lastCard: ActiveErpCard | null = null;
  let replacingCard = false;
  let inFlight: AbortController | undefined;
  // Сначала короткая пауза, затем редкие попытки в пределах пяти минут жизни выбора.
  const resetDelays = [2_000, 30_000, 60_000, 60_000, 60_000, 60_000];
  let reset:
    | {
        deadline: number;
        attempt: number;
        nextAt: number | null;
        networkRestored: boolean;
      }
    | undefined;
  let resetRetry: ReturnType<typeof setTimeout> | undefined;
  let version = 0;
  let pending = Promise.resolve();
  let timer: ReturnType<typeof setInterval> | undefined;

  /** Снимает локальную привязку после подтверждения, истечения срока или смены сеанса. */
  const forgetSelection = (): void => {
    selectionSession = null;
    lastCard = null;
    replacingCard = false;
    reset = undefined;
  };

  /** При повторном событии ждём остаток паузы с момента ошибки. */
  const scheduleReset = (current: number): void => {
    if (!reset || reset.nextAt === null || reset.nextAt >= reset.deadline)
      return;

    // При смене записи или сеанса этот таймер уже не относится к текущему выбору.
    resetRetry = setTimeout(
      () => {
        if (version === current) select(null);
      },
      Math.max(0, reset.nextAt - Date.now())
    );
  };

  /** Устаревшее событие не переходит в следующую авторизованную сессию. */
  const select = (card: ActiveErpCard | null): void => {
    clearTimeout(resetRetry);

    const auth = useAuthStore();
    const revision = auth._sessionRevision;
    const owner = auth.getAuth?.id;
    const current = ++version;
    const session = owner ? owner + ':' + revision : null;

    if (selectionSession !== session || (reset && Date.now() >= reset.deadline))
      forgetSelection();
    if (!session || (!card && !selectionSession)) return;
    if (card) selectionSession = session;

    // Сохраняем порядок при быстром переключении между карточками.
    pending = pending.then(async (): Promise<void> => {
      if (
        !owner ||
        owner !== auth.getAuth?.id ||
        revision !== auth._sessionRevision ||
        current !== version
      )
        return;

      // Сравниваем реально отправляемые карточки, пропуская отменённые переходы.
      if (card) {
        const changed = !sameCard(lastCard, card);

        if (changed) replacingCard = !!lastCard;
        if (changed || !replacingCard) reset = undefined;
        lastCard = card;
      } else {
        reset ??= {
          deadline: Date.now() + 5 * 60_000,
          attempt: 0,
          nextAt: 0,
          networkRestored: false
        };

        // Пока событие возврата ждало в очереди, сервер мог завершить сброс.
        if (!lastCard || Date.now() >= reset.deadline) {
          forgetSelection();

          return;
        }

        if (reset.nextAt === null) return;

        // Список может получить сразу несколько событий при возврате в окно.
        if (!reset.networkRestored && Date.now() < reset.nextAt) {
          scheduleReset(current);

          return;
        }

        reset.networkRestored = false;
      }

      const controller = new AbortController();
      inFlight = controller;
      const timeout = setTimeout(() => controller.abort(), 8000);

      try {
        await useUsers().selectActiveCard(
          { windowId, card },
          controller.signal
        );
        if (selectionSession !== session) return;

        // Следующий запрос ещё в очереди. Даже при раннем focus он должен
        // учитывать, какую карточку сервер уже успел подтвердить.
        replacingCard = false;
        reset = undefined;

        if (!card) {
          lastCard = null;
          if (current === version) selectionSession = null;
        }
      } catch (error: unknown) {
        if (selectionSession !== session) return;

        // Сохраняем срок и номер попытки до перехода к следующему запросу.
        if (!card && reset) {
          // Отказ сервера не исправится при возврате в окно. Новый выбор
          // снимает это ограничение, как и смена сеанса.
          if (isHttpError(error) && error.status < 500) {
            reset.nextAt = null;

            return;
          }

          const delay = resetDelays[reset.attempt++];

          reset.nextAt =
            delay === undefined ? reset.deadline : Date.now() + delay;
        }

        if (current !== version) return;
        // Ошибка продления подтверждённой записи не отменяет её выбор.
        if (card && !replacingCard) return;
        if (card && !reset) {
          select(null);

          return;
        }

        // Повтор того же выбора не начинает новый срок сброса и не ускоряет его.
        scheduleReset(current);
      } finally {
        clearTimeout(timeout);
        inFlight = undefined;
      }
    });
  };

  /** В фоне не продлеваем выбор поверх активного окна СЭП. */
  const refresh = (event?: Event): void => {
    const card = activeErpCard(router.currentRoute.value);
    // Сброс касается только своей вкладки. Его можно завершить в фоне.
    if (!card) {
      if (!selectionSession) return;

      // Если за online сразу пришёл focus, ожидающий сброс всё равно ускоряется.
      if (event?.type === 'online' && reset && reset.nextAt !== null)
        reset.networkRestored = true;
      select(null);

      return;
    }

    if (document.visibilityState === 'visible' && document.hasFocus())
      select(card);
  };

  /** При уходе с карточки снимаем привязку только этой вкладки. */
  const leave = (): void => {
    select(null);
  };

  const removeHook = router.afterEach((to, from, failure) => {
    if (failure) return;
    clearInterval(timer);
    const card = activeErpCard(to);

    if (card) {
      if (document.visibilityState === 'visible') select(card);
      // До возврата к вкладке новая карточка не перехватывает выбор из другого окна.
      else if (!sameCard(activeErpCard(from), card)) leave();

      timer = setInterval(refresh, 60_000);
    } else {
      leave();
    }
  });

  window.addEventListener('focus', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('online', refresh);
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', refresh);

  return (): void => {
    // Освобождаем подписки при завершении работы маршрутизатора.
    ++version;
    inFlight?.abort();
    clearTimeout(resetRetry);
    clearInterval(timer);
    removeHook();
    window.removeEventListener('focus', refresh);
    window.removeEventListener('pageshow', refresh);
    window.removeEventListener('online', refresh);
    window.removeEventListener('pagehide', leave);
    document.removeEventListener('visibilitychange', refresh);
  };
}
