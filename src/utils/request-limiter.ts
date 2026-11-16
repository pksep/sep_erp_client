import type { IRequestLimiter } from './interface/request-limiter';

/** Ограничивает одновременно выполняемые запросы; ошибки не блокируют очередь. */
export function createRequestLimiter(concurrency: number): IRequestLimiter {
  if (!Number.isInteger(concurrency) || concurrency < 1)
    throw new RangeError('Concurrency must be a positive integer');

  const queue: Array<() => Promise<void>> = [];
  let active = 0;

  /** Запускает ожидающие операции по мере освобождения слотов. */
  function drain(): void {
    while (active < concurrency && queue.length) {
      const next = queue.shift();
      if (!next) break;
      active++;
      void next().finally(() => {
        active--;
        drain();
      });
    }
  }

  return <T>(request: () => Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      queue.push(async (): Promise<void> => {
        try {
          resolve(await request());
        } catch (error) {
          reject(error);
        }
      });
      drain();
    });
}
