import type { IClientTelemetryEvent } from '@/telemetry/interface/erp-log-exporter.interface';
import type {
  ClientTelemetryContext,
  INavigatorWithConnection,
  IPerformanceWithMemory
} from '@/telemetry/interface/client-context.interface';

const browserPatterns: Array<
  [NonNullable<IClientTelemetryEvent['browser']>, RegExp]
> = [
  ['Edge', /(?:Edg|EdgiOS|Edge)\/(\d+)/],
  ['Opera', /(?:OPR|Opera)\/(\d+)/],
  ['Samsung Internet', /SamsungBrowser\/(\d+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/],
  ['Chrome', /(?:Chrome|CriOS)\/(\d+)/],
  ['Safari', /Version\/(\d+).*Safari/]
];
const connectionTypes = new Set(['slow-2g', '2g', '3g', '4g']);
const safeTimeZone = /^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+){0,2}$/;

/** Определяет только семейство браузера и основную версию без полного User-Agent. */
const getBrowser = (
  userAgent: string
): Pick<ClientTelemetryContext, 'browser' | 'browserVersion'> => {
  for (const [browser, pattern] of browserPatterns) {
    const match = pattern.exec(userAgent);

    if (match) {
      const browserVersion = Number(match[1]);

      return {
        browser,
        ...(Number.isInteger(browserVersion) && browserVersion <= 999
          ? { browserVersion }
          : {})
      };
    }
  }

  return { browser: 'Other' };
};

/** Определяет семейство ОС без версии и полного User-Agent. */
const getOs = (userAgent: string): NonNullable<IClientTelemetryEvent['os']> => {
  if (/Android/i.test(userAgent)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(userAgent)) return 'iOS';
  if (/CrOS/i.test(userAgent)) return 'ChromeOS';
  if (/Windows/i.test(userAgent)) return 'Windows';
  if (/Macintosh|Mac OS X/i.test(userAgent)) return 'macOS';
  if (/Linux/i.test(userAgent)) return 'Linux';

  return 'Other';
};

/** Снимает ограниченный снимок среды; недоступные API просто пропускаются. */
export const getClientTelemetryContext = (): ClientTelemetryContext => {
  const context: ClientTelemetryContext = {};

  if (typeof window === 'undefined') return context;

  if (window.screen) {
    const { width, height } = window.screen;

    if (Number.isInteger(width) && width >= 1 && width <= 16384)
      context.screenWidth = width;
    if (Number.isInteger(height) && height >= 1 && height <= 16384)
      context.screenHeight = height;
  }

  if (typeof navigator !== 'undefined') {
    const browser = getBrowser(navigator.userAgent || '');

    Object.assign(context, browser);
    context.os = getOs(navigator.userAgent || '');

    if (typeof navigator.onLine === 'boolean')
      context.online = navigator.onLine;

    const connection = (navigator as INavigatorWithConnection).connection;

    if (connectionTypes.has(connection?.effectiveType || '')) {
      context.connectionType =
        connection?.effectiveType as ClientTelemetryContext['connectionType'];
    }
  }

  try {
    // Часовой пояс даёт только приблизительный регион, координаты не читаем.
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (timeZone.length <= 64 && safeTimeZone.test(timeZone))
      context.timeZone = timeZone;
  } catch {
    // Некоторые окружения не поддерживают Intl или скрывают пояс.
  }

  if (typeof performance !== 'undefined') {
    const memory = (performance as IPerformanceWithMemory).memory;

    if (
      memory &&
      Number.isFinite(memory.usedJSHeapSize) &&
      Number.isFinite(memory.jsHeapSizeLimit) &&
      memory.jsHeapSizeLimit > 0 &&
      memory.usedJSHeapSize >= 0 &&
      memory.usedJSHeapSize <= memory.jsHeapSizeLimit
    ) {
      context.jsHeapUsageRatio = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
    }
  }

  return context;
};
