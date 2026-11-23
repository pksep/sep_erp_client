import { afterEach, expect, test } from 'bun:test';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ExportResultCode, type ExportResult } from '@opentelemetry/core';
import type { ReadableLogRecord } from '@opentelemetry/sdk-logs';
import { ErpLogExporter } from '../src/telemetry/erp-log-exporter';
import {
  hideUnstableConnectionWarning,
  isUnstableConnectionWarningVisible,
  resetUnstableConnectionWarningForTests
} from '../src/telemetry/unstable-connection-warning';

const originalFetch = globalThis.fetch;
const originalLocalStorage = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage'
);

/** Создаёт запись результата проверки VPN для экспортёра. */
const vpnRecord = (vpnUsed: boolean): ReadableLogRecord => ({
  hrTime: [0, 0],
  hrTimeObserved: [0, 0],
  resource: resourceFromAttributes({}),
  instrumentationScope: { name: 'sep-erp-client' },
  attributes: {
    'event.name': 'client.vpn_assessment',
    'geo.status': 'granted',
    'vpn.used': vpnUsed
  },
  droppedAttributesCount: 0,
  severityNumber: SeverityNumber.INFO,
  body: 'VPN assessment'
});

/** Дожидается завершения отправки записи. */
const exportVpnAssessment = (
  exporter: ErpLogExporter,
  vpnUsed: boolean
): Promise<ExportResult> =>
  new Promise(resolve => {
    exporter.export([vpnRecord(vpnUsed)], resolve);
  });

afterEach((): void => {
  globalThis.fetch = originalFetch;

  // Возвращаем хранилище окружения, чтобы флаг не влиял на остальные тесты.
  if (originalLocalStorage)
    Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
  else Reflect.deleteProperty(globalThis, 'localStorage');

  resetUnstableConnectionWarningForTests();
});

test('shows the warning once for accepted vpnUsed=true even when notRussia=false', async (): Promise<void> => {
  globalThis.fetch = async (): Promise<Response> =>
    new Response(JSON.stringify({ events: [{ notRussia: false }] }), {
      status: 200
    });

  const exporter = new ErpLogExporter('/api/telemetry/events');

  expect((await exportVpnAssessment(exporter, false)).code).toBe(
    ExportResultCode.SUCCESS
  );
  expect(isUnstableConnectionWarningVisible.value).toBe(false);

  expect((await exportVpnAssessment(exporter, true)).code).toBe(
    ExportResultCode.SUCCESS
  );
  expect(isUnstableConnectionWarningVisible.value).toBe(true);

  hideUnstableConnectionWarning();
  await exportVpnAssessment(exporter, true);
  expect(isUnstableConnectionWarningVisible.value).toBe(false);
});

test.each([true, false])(
  'honors the console flag for vpnUsed=%s without stopping telemetry',
  async (vpnUsed): Promise<void> => {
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

      // Проверяем оба независимых повода для показа общей плашки.
      return new Response(
        JSON.stringify({ events: [{ notRussia: !vpnUsed }] }),
        { status: 200 }
      );
    };

    const exporter = new ErpLogExporter('/api/telemetry/events');

    // Отключение скрывает плашку, но сохраняет успешную отправку события.
    expect((await exportVpnAssessment(exporter, vpnUsed)).code).toBe(
      ExportResultCode.SUCCESS
    );
    expect(isUnstableConnectionWarningVisible.value).toBe(false);
    expect(requests).toBe(1);

    for (storedValue of ['false', null, 'TRUE', '1']) {
      resetUnstableConnectionWarningForTests();
      await exportVpnAssessment(exporter, vpnUsed);
      expect(isUnstableConnectionWarningVisible.value).toBe(true);
    }

    expect(requests).toBe(5);
  }
);
