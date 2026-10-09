import type { IServerApiFailureRateSnapshot } from '@/utils/api/interface/server-api.interface';

const WINDOW_MS = 60_000;

/** Считает долю неуспешных завершённых запросов ServerApi за минуту. */
export class ServerApiFailureRate {
  private totalRequests = 0;
  private failedRequests = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly onWindow: (
      snapshot: IServerApiFailureRateSnapshot
    ) => void,
    private readonly windowMs = WINDOW_MS
  ) {}

  /** Добавляет один завершённый запрос, включая HTTP-ответ или сетевой сбой. */
  record(failed: boolean): void {
    // Окно начинается с первого завершённого запроса и не тратит таймер в простое.
    if (this.timer === undefined) {
      this.timer = setTimeout((): void => this.flush(), this.windowMs);
    }

    this.totalRequests += 1;

    if (failed) this.failedRequests += 1;
  }

  /** Публикует непустое окно и сбрасывает счётчики. */
  flush(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);

    this.timer = undefined;

    if (this.totalRequests === 0) return;

    const snapshot: IServerApiFailureRateSnapshot = {
      totalRequests: this.totalRequests,
      failedRequests: this.failedRequests,
      failureRate: this.failedRequests / this.totalRequests,
      windowMs: this.windowMs
    };

    // Сбрасываем состояние до вызова SDK, чтобы новый запрос не попал в старое окно.
    this.totalRequests = 0;
    this.failedRequests = 0;
    try {
      this.onWindow(snapshot);
    } catch {
      // Сбой SDK логирования не должен создавать ошибку страницы по таймеру.
    }
  }
}
