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
