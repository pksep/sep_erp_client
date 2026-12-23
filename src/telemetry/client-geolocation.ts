import { SeverityNumber } from '@opentelemetry/api-logs';
import lookupTimeZone from 'tz-lookup';
import { isTelemetryEnabled, telemetryLog } from '@/telemetry/otel-logs';
import type {
  GeolocationStatus,
  IsActiveTelemetrySession
} from '@/telemetry/interface/client-geolocation.interface';

const GEOLOCATION_TIMEOUT_MS = 10_000;
const GEOLOCATION_MAX_AGE_MS = 5 * 60_000;

let lastRequestedUserId: number | null = null;

/** Разрешает новый запрос геопозиции при смене пользовательской сессии. */
export const resetClientGeolocation = (): void => {
  lastRequestedUserId = null;
};

/** Получает координаты только с разрешения браузера. */
const getPosition = (): Promise<GeolocationPosition> =>
  new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: GEOLOCATION_TIMEOUT_MS,
      maximumAge: GEOLOCATION_MAX_AGE_MS
    });
  });

/** Возвращает статус без текста браузерной ошибки и координат. */
const getGeoErrorStatus = (error: unknown): GeolocationStatus => {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    if (error.code === 1) return 'denied';
    if (error.code === 2) return 'unavailable';
    if (error.code === 3) return 'timeout';
  }

  return 'error';
};

/** Логирует результат только пока действует исходная пользовательская сессия. */
const logGeolocation = (
  isActiveSession: IsActiveTelemetrySession,
  status: GeolocationStatus,
  geoTimeZone?: string,
  coordinates?: GeolocationCoordinates
): void => {
  if (!isActiveSession()) return;

  // Имя события сохраняет совместимость с серверной обработкой геопозиции.
  telemetryLog(SeverityNumber.INFO, 'client.vpn_assessment', 'VPN assessment', {
    'geo.status': status,
    ...(geoTimeZone ? { 'geo.time_zone': geoTimeZone } : {}),
    ...(status === 'granted' && coordinates
      ? {
          'geo.latitude': coordinates.latitude,
          'geo.longitude': coordinates.longitude
        }
      : {})
  });
};

/** Один раз за активную сессию запрашивает геопозицию для телеметрии. */
export const requestClientGeolocation = async (
  userId: number,
  isActiveSession: IsActiveTelemetrySession
): Promise<void> => {
  // Не показываем запрос разрешения без активной сессии или выключенных логов.
  if (
    !isTelemetryEnabled ||
    !isActiveSession() ||
    lastRequestedUserId === userId
  )
    return;

  lastRequestedUserId = userId;

  if (!navigator.geolocation) {
    logGeolocation(isActiveSession, 'unavailable');

    return;
  }

  try {
    const position = await getPosition();

    // По координатам выбираем IANA-пояс и передаём их в событии разрешённой геопозиции.
    const geoTimeZone = lookupTimeZone(
      position.coords.latitude,
      position.coords.longitude
    );

    logGeolocation(isActiveSession, 'granted', geoTimeZone, position.coords);
  } catch (error) {
    logGeolocation(isActiveSession, getGeoErrorStatus(error));
  }
};
