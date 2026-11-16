/** Поля, разрешённые серверным контрактом клиентской телеметрии. */
export interface IClientTelemetryEvent {
  name: string;
  level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';
  message?: string;
  stack?: string;
  exceptionType?: string;
  vueComponent?: string;
  socketService?: 'notifications';
  route?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';
  status?: number;
  duration?: number;
  serverDuration?: number;
  authDuration?: number;
  totalRequests?: number;
  failedRequests?: number;
  failureRate?: number;
  windowMs?: number;
  requestId?: string;
  traceId?: string;
  screenWidth?: number;
  screenHeight?: number;
  browser?:
    | 'Chrome'
    | 'Edge'
    | 'Firefox'
    | 'Safari'
    | 'Opera'
    | 'Samsung Internet'
    | 'Other';
  browserVersion?: number;
  os?: 'Windows' | 'macOS' | 'Linux' | 'Android' | 'iOS' | 'ChromeOS' | 'Other';
  online?: boolean;
  connectionType?: 'slow-2g' | '2g' | '3g' | '4g';
  timeZone?: string;
  geoTimeZone?: string;
  geoStatus?: 'granted' | 'denied' | 'unavailable' | 'timeout' | 'error';
  vpnUsed?: boolean;
  latitude?: number;
  longitude?: number;
  jsHeapUsageRatio?: number;
}
