import type { Reqi } from '@pksep/reqi';

export type ServerApiRequestOptions = Parameters<Reqi['sendRequest']>[1];

export type ParsedServerApiRequestOptions = ServerApiRequestOptions & {
  request: NonNullable<ServerApiRequestOptions['request']>;
  parsed: true;
};

export type ParsedServerApiResponse<T> = T | Blob | FormData | string;

/** Полученный HTTP-ответ и измеренное время до его получения в миллисекундах. */
export type ServerApiResponseTimingListener = (
  request: Request,
  response: Response,
  duration: number
) => void;

/** Сетевой сбой до получения HTTP-ответа. */
export type ServerApiFetchFailureListener = (
  error: unknown,
  request: Request,
  duration: number
) => void;

/** Итог запросов HTTP-клиентов за одно окно наблюдения. */
export interface IServerApiFailureRateSnapshot {
  totalRequests: number;
  failedRequests: number;
  failureRate: number;
  windowMs: number;
}
