const IDLE_TIMEOUT_MS = 5 * 60 * 1000;
const SEND_INTERVAL_MS = 30 * 1000;
const REQUEST_TIMEOUT_MS = 5000;
const ACTIVITY_EVENTS = [
  'pointerdown',
  'keydown',
  'wheel',
  'touchmove'
] as const;

/** Возвращает конец паузы сервера, поддерживая секунды и HTTP-date. */
const getRetryAt = (header: string | null, now: number): number => {
  if (!header) return now + SEND_INTERVAL_MS;

  const seconds = Number(header);
  const timestamp = Number.isFinite(seconds)
    ? now + Math.max(0, seconds) * 1000
    : Date.parse(header);

  return Number.isFinite(timestamp)
    ? Math.max(now + SEND_INTERVAL_MS, timestamp)
    : now + SEND_INTERVAL_MS;
};

/** Отслеживает реальные действия одной авторизованной вкладки без очереди логов. */
export function startUserActivityTracking(endpoint: string): () => void {
  let lastActivityAt: number | null = null;
  let deliveredActivityAt: number | null = null;
  let lastAttemptAt = -Infinity;
  let retryAt = 0;
  let stopped = false;
  let unauthorized = false;
  let inFlight: AbortController | undefined;

  /** Передаёт только последнее ещё актуальное действие, не продлевая его время. */
  const send = async (): Promise<void> => {
    const now = Date.now();

    if (
      stopped ||
      unauthorized ||
      inFlight ||
      lastActivityAt === null ||
      lastActivityAt === deliveredActivityAt ||
      now - lastActivityAt >= IDLE_TIMEOUT_MS ||
      now - lastAttemptAt < SEND_INTERVAL_MS ||
      now < retryAt
    ) {
      return;
    }

    const activityAt = lastActivityAt;
    const controller = new AbortController();
    const timeout = window.setTimeout(
      (): void => controller.abort(),
      REQUEST_TIMEOUT_MS
    );

    lastAttemptAt = now;
    inFlight = controller;

    try {
      // Прямой fetch отделяет активность от очереди и HTTP-событий телеметрии.
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lastActivityAt: activityAt }),
        signal: controller.signal
      });

      if (stopped) return;

      if (response.ok) {
        deliveredActivityAt = activityAt;
      } else if (response.status === 429) {
        retryAt = getRetryAt(response.headers.get('Retry-After'), Date.now());
      } else if (response.status === 401) {
        // Завершение авторизации обрабатывает прежний session heartbeat.
        unauthorized = true;
      } else if ([400, 404, 413, 415].includes(response.status)) {
        // Старый сервер или некорректное время не требуют повторов одного события.
        deliveredActivityAt = activityAt;
      }
    } catch {
      // Сбой сети не влияет на приложение; таймер повторит только свежее действие.
    } finally {
      window.clearTimeout(timeout);

      if (inFlight === controller) inFlight = undefined;
    }
  };

  /** Игнорирует синтетические события и действия скрытой вкладки. */
  const markActivity = (event: Event): void => {
    if (!event.isTrusted || document.visibilityState !== 'visible') return;

    lastActivityAt = Date.now();
    void send();
  };

  /** Обрабатывает последнее действие, которое ещё не прошло интервал отправки. */
  const tick = (): void => {
    void send();
  };

  // Capture замечает действия внутри компонентов даже при stopPropagation.
  for (const eventName of ACTIVITY_EVENTS) {
    window.addEventListener(eventName, markActivity, {
      capture: true,
      passive: true
    });
  }

  const timer = window.setInterval(tick, SEND_INTERVAL_MS);

  /** Отключает старую сессию вместе с её ожидающим запросом и обработчиками. */
  return (): void => {
    stopped = true;
    inFlight?.abort();
    window.clearInterval(timer);

    for (const eventName of ACTIVITY_EVENTS) {
      window.removeEventListener(eventName, markActivity, true);
    }
  };
}
