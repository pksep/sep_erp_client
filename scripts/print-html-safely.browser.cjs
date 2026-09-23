const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  try {
    const page = await browser.newPage();
    const errors = [];

    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.print = () => {
        window.top.printInvocationCount =
          (window.top.printInvocationCount || 0) + 1;
        setTimeout(() => window.dispatchEvent(new Event('afterprint')), 500);
      };
    });
    await page.route('**/erp398-safe-print', route =>
      route.fulfill({
        contentType: 'text/html',
        body: `
          <button id="print-html">Печать HTML</button>
          <button id="print-raw-html">Печать raw HTML</button>
          <button id="print-json">Печать JSON</button>
          <button id="after-print-action">Действие после печати</button>
          <div id="print-target">Производственное задание</div>
        `
      })
    );
    await page.goto('http://127.0.0.1:8180/erp398-safe-print');
    await page.evaluate(async () => {
      const { printHtmlSafely, printSafely } = await import(
        '/src/utils/print/print-html-safely.ts'
      );
      const afterPrintButton = document.getElementById('after-print-action');

      window.printDialogClosed = 0;
      window.printInvocationCount = 0;
      window.afterPrintActionCount = 0;
      document.getElementById('print-html').addEventListener('click', () => {
        printHtmlSafely({
          printable: 'print-target',
          targetStyles: ['*'],
          onPrintDialogClose: () => {
            window.printDialogClosed += 1;
          }
        });
      });
      document
        .getElementById('print-raw-html')
        .addEventListener('click', () => {
          printSafely({
            printable: '<div>Печатная форма</div>',
            type: 'raw-html',
            onPrintDialogClose: () => {
              window.printDialogClosed += 1;
            }
          });
        });
      document.getElementById('print-json').addEventListener('click', () => {
        printSafely({
          printable: [{ name: 'Производственное задание' }],
          type: 'json',
          properties: [{ field: 'name', displayName: 'Наименование' }],
          onPrintDialogClose: () => {
            window.printDialogClosed += 1;
          }
        });
      });
      afterPrintButton.addEventListener('click', () => {
        window.afterPrintActionCount += 1;
      });
    });

    for (const [index, printButtonId] of [
      'print-html',
      'print-raw-html',
      'print-json'
    ].entries()) {
      await page.locator(`#${printButtonId}`).click();
      await page.waitForFunction(
        expectedInvocationCount =>
          window.printInvocationCount === expectedInvocationCount,
        index + 1
      );
      assert.equal(
        await page.locator('#printJS').count(),
        1,
        `${printButtonId}: print document stays available while the dialog is open`
      );
      assert.equal(
        await page.evaluate(() => window.printDialogClosed),
        index,
        `${printButtonId}: close callback waits for afterprint`
      );
      await page.waitForFunction(
        expectedCloseCount =>
          !document.getElementById('printJS') &&
          window.printDialogClosed === expectedCloseCount,
        index + 1
      );
      assert.equal(
        await page.evaluate(() => document.activeElement?.id),
        printButtonId,
        `${printButtonId}: focus returns after the dialog closes`
      );
    }
    await page.locator('#after-print-action').click();
    assert.equal(
      await page.evaluate(() => window.afterPrintActionCount),
      1,
      'The page remains interactive after printing'
    );
    assert.deepEqual(errors, []);
    console.log(
      'PASS safe print: HTML, raw HTML and JSON restore the interface'
    );
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
