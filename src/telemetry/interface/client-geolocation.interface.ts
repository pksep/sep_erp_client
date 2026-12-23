export type IsActiveTelemetrySession = () => boolean;

export type GeolocationStatus =
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'error';
