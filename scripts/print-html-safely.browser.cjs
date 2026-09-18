const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  try {
    const page = await browser.newPage();
    const errors = [];

    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.print = () => undefined;
    });
    await page.route('**/erp398-safe-print', route =>
      route.fulfill({
        contentType: 'text/html',
        body: `
          <button id="print-trigger">Печать</button>
          <button id="after-print-action">Действие после печати</button>
          <div id="print-target">Производственное задание</div>
        `
      })
    );
    await page.goto('http://127.0.0.1:8180/erp398-safe-print');
    await page.evaluate(async () => {
      const { printHtmlSafely } = await import(
        '/src/utils/print/print-html-safely.ts'
      );
      const printButton = document.getElementById('print-trigger');
      const afterPrintButton = document.getElementById('after-print-action');

      window.printDialogClosed = 0;
      window.afterPrintActionCount = 0;
      printButton.addEventListener('click', () => {
        printHtmlSafely({
          printable: 'print-target',
          targetStyles: ['*'],
          onPrintDialogClose: () => {
            window.printDialogClosed += 1;
          }
        });
      });
      afterPrintButton.addEventListener('click', () => {
        window.afterPrintActionCount += 1;
      });
    });

    const printButton = page.locator('#print-trigger');
    await printButton.click();
    await page.waitForFunction(
      () =>
        !document.getElementById('printJS') && window.printDialogClosed === 1
    );
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      'print-trigger',
      'Focus returns to the print button after the dialog closes'
    );
    await page.locator('#after-print-action').click();
    assert.equal(
      await page.evaluate(() => window.afterPrintActionCount),
      1,
      'The page remains interactive after printing'
    );
    assert.deepEqual(errors, []);
    console.log(
      'PASS safe HTML print: frame removed, focus restored, interface interactive'
    );
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
