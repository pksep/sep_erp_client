import type { Reqi } from '@pksep/reqi';
import type {
  ServerApiFetchFailureListener,
  ServerApiResponseTimingListener
} from '@/utils/api/interface/server-api.interface';

/** Измеряет интервал от fetch запроса Reqi до получения HTTP-ответа. */
export const installServerApiResponseTiming = (
  api: Reqi,
  onResponse: ServerApiResponseTimingListener,
  onFetchFailure?: ServerApiFetchFailureListener
): void => {
  const trackedRequests = new WeakSet<Request>();
  const originalFetch = window.fetch.bind(window) as typeof window.fetch;

  // Reqi передаёт этот же Request в fetch после выполнения request interceptors.
  api.request.use(request => {
    trackedRequests.add(request);

    return request;
  });

  /** Пропускает чужие запросы без изменений и измеряет только запросы данного Reqi. */
  window.fetch = async (...args): Promise<Response> => {
    const request = args[0];

    if (!(request instanceof Request) || !trackedRequests.delete(request)) {
      return originalFetch(...args);
    }

    // Таймер начинается непосредственно перед фактической отправкой fetch.
    const startedAt = performance.now();
    let response: Response;

    try {
      response = await originalFetch(...args);
    } catch (error) {
      try {
        // Учитываем транспортный сбой один раз, даже если Reqi позже создаст ошибку.
        onFetchFailure?.(
          error,
          request,
          Math.max(0, Math.round(performance.now() - startedAt))
        );
      } catch {
        // Сбой телеметрии не меняет исходную сетевую ошибку.
      }

      throw error;
    }
    const duration = Math.max(0, Math.round(performance.now() - startedAt));

    try {
      // Сбой телеметрии не должен менять ответ, полученный вызывающим кодом.
      onResponse(request, response, duration);
    } catch {
      // Ответ Reqi остаётся доступен даже при ошибке SDK логирования.
    }

    return response;
  };
};
