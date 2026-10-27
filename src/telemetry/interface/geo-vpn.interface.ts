export type IsActiveTelemetrySession = () => boolean;

export type GeoVpnStatus =
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'error';
