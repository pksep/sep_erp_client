import { expect, test } from 'bun:test';
import { ServerApiFailureRate } from '../src/utils/api/server-api-failure-rate';
import type { IServerApiFailureRateSnapshot } from '../src/utils/api/interface/server-api.interface';

test('counts completed requests and resets after each window', (): void => {
  const snapshots: IServerApiFailureRateSnapshot[] = [];
  const rate = new ServerApiFailureRate(snapshot => snapshots.push(snapshot));

  rate.record(false);
  rate.record(true);
  rate.record(false);
  rate.record(true);
  rate.flush();
  rate.flush();

  expect(snapshots).toEqual([
    {
      totalRequests: 4,
      failedRequests: 2,
      failureRate: 0.5,
      windowMs: 60000
    }
  ]);

  rate.record(false);
  rate.flush();

  expect(snapshots[1]).toEqual({
    totalRequests: 1,
    failedRequests: 0,
    failureRate: 0,
    windowMs: 60000
  });
});

test('publishes an elapsed nonempty window without a later request', async (): Promise<void> => {
  const snapshots: IServerApiFailureRateSnapshot[] = [];
  const rate = new ServerApiFailureRate(
    snapshot => snapshots.push(snapshot),
    10
  );

  rate.record(true);
  await new Promise<void>(resolve => setTimeout(resolve, 30));

  expect(snapshots).toEqual([
    {
      totalRequests: 1,
      failedRequests: 1,
      failureRate: 1,
      windowMs: 10
    }
  ]);
});
