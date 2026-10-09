/** Поля, разрешённые серверным контрактом клиентской телеметрии. */
export interface IClientTelemetryEvent {
  name: string;
  level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';
  message?: string;
  route?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';
  status?: number;
  duration?: number;
  totalRequests?: number;
  failedRequests?: number;
  failureRate?: number;
  windowMs?: number;
  requestId?: string;
  traceId?: string;
}
