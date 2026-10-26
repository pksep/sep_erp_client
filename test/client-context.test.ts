import { expect, test } from 'bun:test';
import { getClientTelemetryContext } from '../src/telemetry/client-context';

test('captures bounded browser context without raw user agent or location', (): void => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const previousNavigator = Object.getOwnPropertyDescriptor(
    globalThis,
    'navigator'
  );
  const previousPerformance = Object.getOwnPropertyDescriptor(
    globalThis,
    'performance'
  );

  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: { screen: { width: 1920, height: 1080 } }
    });
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        onLine: true,
        connection: { effectiveType: '4g' }
      }
    });
    Object.defineProperty(globalThis, 'performance', {
      configurable: true,
      value: { memory: { usedJSHeapSize: 25, jsHeapSizeLimit: 100 } }
    });

    const context = getClientTelemetryContext();

    expect(context).toMatchObject({
      screenWidth: 1920,
      screenHeight: 1080,
      browser: 'Chrome',
      browserVersion: 120,
      os: 'Windows',
      online: true,
      connectionType: '4g',
      jsHeapUsageRatio: 0.25
    });
    expect(context.timeZone).toMatch(
      /^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+){0,2}$/
    );
    expect(JSON.stringify(context)).not.toContain('Mozilla');
  } finally {
    if (previousWindow)
      Object.defineProperty(globalThis, 'window', previousWindow);
    else Reflect.deleteProperty(globalThis, 'window');
    if (previousNavigator)
      Object.defineProperty(globalThis, 'navigator', previousNavigator);
    else Reflect.deleteProperty(globalThis, 'navigator');
    if (previousPerformance)
      Object.defineProperty(globalThis, 'performance', previousPerformance);
    else Reflect.deleteProperty(globalThis, 'performance');
  }
});

test('omits browser-only data when no browser window exists', (): void => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');

  try {
    Reflect.deleteProperty(globalThis, 'window');
    expect(getClientTelemetryContext()).toEqual({});
  } finally {
    if (previousWindow)
      Object.defineProperty(globalThis, 'window', previousWindow);
  }
});
