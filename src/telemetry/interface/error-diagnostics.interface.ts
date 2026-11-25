import type { TelemetryAttributes } from './otel-logs.interface';

/** Ограниченная диагностика исключения без сериализации произвольных данных. */
export interface IErrorDiagnostics {
  message: string;
  stack?: string;
  attributes: TelemetryAttributes;
}
