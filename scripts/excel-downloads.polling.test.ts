import { expect, mock, test } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';

let historyRequests = 0;
let serverActiveCount = 0;

mock.module('@/api/excel-export', () => ({
  default: () => ({
    fetchHistory: async () => {
      historyRequests++;

      return {
        rows: [],
        nextCursor: null,
        unreadCount: 0,
        activeCount: serverActiveCount
      };
    }
  })
}));
mock.module('@/utils/file/load-file', () => ({ default: () => {} }));
mock.module('@/utils', () => ({ showMessage: () => {} }));

const fakeDocument = new EventTarget();
Object.defineProperty(fakeDocument, 'visibilityState', { value: 'visible' });
Object.defineProperty(globalThis, 'document', { value: fakeDocument });
Object.defineProperty(globalThis, 'window', { value: new EventTarget() });

const { useExcelDownloadsStore } = await import(
  '../src/stores/excel-downloads'
);

test('polls active exports but not idle history and refreshes on focus', async () => {
  setActivePinia(createPinia());
  const downloads = useExcelDownloadsStore();

  try {
    downloads.setUser(7);
    await downloads.refresh();
    expect(historyRequests).toBe(1);

    await Bun.sleep(3300);
    expect(historyRequests).toBe(1);

    window.dispatchEvent(new Event('focus'));
    await downloads.refresh();
    expect(historyRequests).toBe(2);

    fakeDocument.dispatchEvent(new Event('visibilitychange'));
    await downloads.refresh();
    expect(historyRequests).toBe(3);

    serverActiveCount = 1;
    await downloads.refresh();
    const activeRequests = historyRequests;

    await Bun.sleep(3300);
    expect(historyRequests).toBeGreaterThan(activeRequests);

    serverActiveCount = 0;
    await downloads.refresh();
    const idleRequests = historyRequests;

    await Bun.sleep(3300);
    expect(historyRequests).toBe(idleRequests);
  } finally {
    downloads.setUser(null);
    downloads.$dispose();
  }
}, 12000);
