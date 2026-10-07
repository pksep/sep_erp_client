import type { Reqi } from '@pksep/reqi';

export type ServerApiRequestOptions = Parameters<Reqi['sendRequest']>[1];

export type ParsedServerApiRequestOptions = ServerApiRequestOptions & {
  request: NonNullable<ServerApiRequestOptions['request']>;
  parsed: true;
};

export type ParsedServerApiResponse<T> = T | Blob | FormData | string;
