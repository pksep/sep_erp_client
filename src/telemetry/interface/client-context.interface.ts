import type { IClientTelemetryEvent } from '@/telemetry/interface/erp-log-exporter.interface';

/** Только разрешённые диагностические признаки окружения браузера. */
export type ClientTelemetryContext = Pick<
  IClientTelemetryEvent,
  | 'screenWidth'
  | 'screenHeight'
  | 'browser'
  | 'browserVersion'
  | 'os'
  | 'online'
  | 'connectionType'
  | 'timeZone'
  | 'jsHeapUsageRatio'
>;

export interface INetworkInformation {
  effectiveType?: string;
}

export interface INavigatorWithConnection extends Navigator {
  connection?: INetworkInformation;
}

export interface IPerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}
