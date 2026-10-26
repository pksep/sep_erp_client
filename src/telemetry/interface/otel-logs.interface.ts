export type TelemetryAttributes = Record<string, string | number | boolean>;

export type TelemetryRouteProvider = () => string;

export interface ITelemetryRateWindow {
  count: number;
  expiresAt: number;
}
