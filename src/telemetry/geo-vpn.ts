import { SeverityNumber } from '@opentelemetry/api-logs';
import lookupTimeZone from 'tz-lookup';
import { getClientTelemetryContext } from '@/telemetry/client-context';
import { isTelemetryEnabled, telemetryLog } from '@/telemetry/otel-logs';
import type {
  IsActiveTelemetrySession,
  GeoVpnStatus
} from '@/telemetry/interface/geo-vpn.interface';

const GEOLOCATION_TIMEOUT_MS = 10_000;
const GEOLOCATION_MAX_AGE_MS = 5 * 60_000;

let lastRequestedUserId: number | null = null;

/** Разрешает повторную проверку после завершения пользовательской сессии. */
export const resetGeoVpnAssessment = (): void => {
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
const getGeoErrorStatus = (error: unknown): GeoVpnStatus => {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    if (error.code === 1) return 'denied';
    if (error.code === 2) return 'unavailable';
    if (error.code === 3) return 'timeout';
  }

  return 'error';
};

/** Вычисляет UTC offset для пояса в конкретный день. */
const getTimeZoneOffset = (
  timeZone: string,
  date: Date
): string | undefined => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset'
  }).formatToParts(date);

  return parts.find(part => part.type === 'timeZoneName')?.value;
};

/** Сравнивает действующие смещения, учитывая сезонные переходы и IANA aliases. */
export const doTimeZonesMatch = (
  browserTimeZone: string,
  geoTimeZone: string,
  now: Date = new Date()
): boolean | undefined => {
  try {
    const browserZone = new Intl.DateTimeFormat('en-US', {
      timeZone: browserTimeZone
    }).resolvedOptions().timeZone;
    const locationZone = new Intl.DateTimeFormat('en-US', {
      timeZone: geoTimeZone
    }).resolvedOptions().timeZone;

    if (browserZone === locationZone) return true;

    const year = now.getUTCFullYear();
    const dates = [
      now,
      new Date(Date.UTC(year, 0, 15)),
      new Date(Date.UTC(year, 6, 15))
    ];

    for (const date of dates) {
      const browserOffset = getTimeZoneOffset(browserZone, date);
      const locationOffset = getTimeZoneOffset(locationZone, date);

      if (browserOffset === undefined || locationOffset === undefined)
        return undefined;
      if (browserOffset !== locationOffset) return false;
    }

    return true;
  } catch {
    // Неизвестный IANA timezone не даёт надёжного результата проверки.
    return undefined;
  }
};

/** Логирует результат только пока действует исходная пользовательская сессия. */
const logAssessment = (
  isActiveSession: IsActiveTelemetrySession,
  status: GeoVpnStatus,
  geoTimeZone?: string,
  vpnUsed?: boolean,
  coordinates?: GeolocationCoordinates
): void => {
  if (!isActiveSession()) return;

  // Координаты отправляются только после разрешения браузера.
  telemetryLog(SeverityNumber.INFO, 'client.vpn_assessment', 'VPN assessment', {
    'geo.status': status,
    ...(geoTimeZone ? { 'geo.time_zone': geoTimeZone } : {}),
    ...(vpnUsed !== undefined ? { 'vpn.used': vpnUsed } : {}),
    ...(status === 'granted' && coordinates
      ? {
          'geo.latitude': coordinates.latitude,
          'geo.longitude': coordinates.longitude
        }
      : {})
  });
};

/** Один раз за активную сессию запрашивает геопозицию и сравнивает пояса. */
export const assessGeoVpnForUser = async (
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
    logAssessment(isActiveSession, 'unavailable');

    return;
  }

  try {
    const position = await getPosition();

    // По координатам выбираем IANA-пояс и передаём их в событии разрешённой геопозиции.
    const geoTimeZone = lookupTimeZone(
      position.coords.latitude,
      position.coords.longitude
    );
    const browserTimeZone = getClientTelemetryContext().timeZone;
    const matches = browserTimeZone
      ? doTimeZonesMatch(browserTimeZone, geoTimeZone)
      : undefined;

    logAssessment(
      isActiveSession,
      'granted',
      geoTimeZone,
      matches === undefined ? undefined : !matches,
      position.coords
    );
  } catch (error) {
    const status = getGeoErrorStatus(error);

    // Отказ в разрешении по заданному правилу означает vpnUsed=false.
    logAssessment(
      isActiveSession,
      status,
      undefined,
      status === 'denied' ? false : undefined
    );
  }
};
