import { afterEach, expect, test } from 'bun:test';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ExportResultCode, type ExportResult } from '@opentelemetry/core';
import type { ReadableLogRecord } from '@opentelemetry/sdk-logs';
import { ErpLogExporter } from '../src/telemetry/erp-log-exporter';
import {
  isUnstableConnectionWarningVisible,
  resetUnstableConnectionWarningForTests
} from '../src/telemetry/unstable-connection-warning';

const originalFetch = globalThis.fetch;
const originalLocalStorage = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage'
);

/** Создаёт запись геопозиции с прежним атрибутом определения VPN. */
const geolocationRecord = (): ReadableLogRecord => ({
  hrTime: [0, 0],
  hrTimeObserved: [0, 0],
  resource: resourceFromAttributes({}),
  instrumentationScope: { name: 'sep-erp-client' },
  attributes: {
    'event.name': 'client.vpn_assessment',
    'geo.status': 'granted',
    'vpn.used': true
  },
  droppedAttributesCount: 0,
  severityNumber: SeverityNumber.INFO,
  body: 'VPN assessment'
});

/** Дожидается завершения отправки записи. */
const exportGeolocation = (exporter: ErpLogExporter): Promise<ExportResult> =>
  new Promise(resolve => {
    exporter.export([geolocationRecord()], resolve);
  });

afterEach((): void => {
  globalThis.fetch = originalFetch;

  // Возвращаем хранилище окружения, чтобы флаг не влиял на остальные тесты.
  if (originalLocalStorage)
    Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
  else Reflect.deleteProperty(globalThis, 'localStorage');

  resetUnstableConnectionWarningForTests();
});

test('does not show the warning for the legacy VPN flag with notRussia=false', async (): Promise<void> => {
  globalThis.fetch = async (): Promise<Response> =>
    new Response(JSON.stringify({ events: [{ notRussia: false }] }), {
      status: 200
    });

  const exporter = new ErpLogExporter('/api/telemetry/events');

  expect((await exportGeolocation(exporter)).code).toBe(
    ExportResultCode.SUCCESS
  );
  expect(isUnstableConnectionWarningVisible.value).toBe(false);
});

test('honors the console flag for notRussia=true without stopping telemetry', async (): Promise<void> => {
  let storedValue: string | null = 'true';
  let requests = 0;

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      /** Читает только документированный ключ отключения плашки. */
      getItem(key: string): string | null {
        expect(key).toBe('hideUnstableConnectionWarning');

        return storedValue;
      }
    }
  });
  globalThis.fetch = async (): Promise<Response> => {
    requests += 1;

    return new Response(JSON.stringify({ events: [{ notRussia: true }] }), {
      status: 200
    });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  // Отключение скрывает плашку, но сохраняет успешную отправку события.
  expect((await exportGeolocation(exporter)).code).toBe(
    ExportResultCode.SUCCESS
  );
  expect(isUnstableConnectionWarningVisible.value).toBe(false);
  expect(requests).toBe(1);

  for (storedValue of ['false', null, 'TRUE', '1']) {
    resetUnstableConnectionWarningForTests();
    await exportGeolocation(exporter);
    expect(isUnstableConnectionWarningVisible.value).toBe(true);
  }

  expect(requests).toBe(5);
});
