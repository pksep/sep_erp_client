const assert = require('node:assert/strict');

/** Проверяет печать настоящих страниц ПЗ, не открывая системный принтер. @returns {Promise<void>} */
async function checkProductionTaskPrint(page, id) {
  const pageTitle = (
    await page.locator('.base-page__title h3').innerText()
  ).trim();
  const resourceLabel = page
    .locator(
      '[data-testid$="-Label-Name"], [data-testid$="-LabelEmployee-Login"], [data-testid$="-OperationLabel-Name"]'
    )
    .first();
  const resourceName = (await resourceLabel.innerText()).trim();
  assert(resourceName, id + ': resource must be loaded');

  if (id === 'TaskByEquipment' || id === 'TaskByUser') {
    await page.locator('[data-testid$="-LabelOperation"] a').nth(1).waitFor();
  }
  const headerRows = await page
    .locator(
      '.task-by-equipment__content > .task-by-equipment__label, .task-by-user__content > .task-by-user__label, .task-by-operation__content > .task-by-operation__label'
    )
    .evaluateAll(rows =>
      rows.map(row => row.textContent.replace(/\s+/g, ' ').trim())
    );
  assert.equal(headerRows.length, id.startsWith('TaskByTOperation') ? 1 : 2);

  const controls = page.locator('.table-excel-export-control[id*="-print"]');
  const count = await controls.count();
  assert.equal(count, id === 'TaskByEquipment' ? 2 : 1);

  // Перехватываем готовую копию в момент вызова системной печати.
  await page.evaluate(() => {
    window.printedTask = null;
    window.print = () => {
      window.dispatchEvent(new Event('beforeprint'));
      const host = document.getElementById('in-page-print-host');
      window.printedTask = {
        title: document.title,
        text: host.innerText,
        headings: [...host.querySelectorAll('.base-title__title')].map(el =>
          el.textContent.trim()
        ),
        headerRows: [
          ...host.querySelectorAll(
            '.print-table-context > .task-by-equipment__label, .print-table-context > .task-by-user__label, .task-by-operation__content > .task-by-operation__label'
          )
        ].map(row => row.textContent.replace(/\s+/g, ' ').trim()),
        cells: [...host.querySelectorAll('tbody tr')].map(
          row => row.querySelectorAll('td').length
        ),
        workload: host.querySelectorAll('[data-tour-id$="Accordion-Workload"]')
          .length,
        controls: host.querySelectorAll(
          '.no-print, .export-table, .base-title__icon'
        ).length
      };
    };
  });

  for (let index = 0; index < count; index++) {
    const control = controls.nth(index);
    const trigger = control.locator('button').first();
    await trigger.click();
    const panel = page.locator('.export-table:visible');
    await panel.waitFor();
    assert(
      !/Задолженность|Загрузка оборудования/.test(await panel.innerText())
    );

    const all = panel.locator('thead input[type="checkbox"]');
    if (!(await all.isChecked()))
      await panel.getByTestId('TotalCheckbox-Wrapper').click();
    await panel.getByTestId('TotalCheckbox-Wrapper').click();
    const firstColumn = panel.locator('[data-testid*="-TbodyRow"]').first();
    const chosenLabel = (
      await firstColumn.locator('td').last().innerText()
    ).trim();
    await firstColumn.click();
    await panel.getByRole('button', { name: /^Печат(ать|ь)$/ }).click();
    await page.waitForFunction(() => window.printedTask !== null);

    const printed = await page.evaluate(() => window.printedTask);
    assert.equal(printed.title, 'Производственное задание');
    assert.deepEqual(printed.headings, [pageTitle]);
    assert.deepEqual(
      printed.headerRows,
      headerRows,
      id + ': every header row is printed in screen order'
    );
    assert(
      printed.text.includes(resourceName),
      id + ': selected resource is printed'
    );
    assert(
      printed.text.includes(chosenLabel),
      id + ': chosen column is printed'
    );
    assert(printed.text.indexOf(pageTitle) < printed.text.indexOf(chosenLabel));
    assert(!printed.text.includes('Загрузка оборудования'));
    assert.equal(printed.workload, 0);
    assert.equal(printed.controls, 0);
    assert(
      printed.cells.some(cells => cells === 1),
      id + ': selected data remains'
    );

    if (process.env.EXCEL_EXPORT_SCREENSHOT_DIR) {
      await page.emulateMedia({ media: 'print' });
      await page.screenshot({
        path: `${process.env.EXCEL_EXPORT_SCREENSHOT_DIR}/${id}-print-${index}.png`,
        fullPage: true
      });
      await page.emulateMedia({ media: 'screen' });
    }

    await page.evaluate(() => {
      window.dispatchEvent(new Event('afterprint'));
      window.printedTask = null;
    });
    assert.equal(await page.locator('#in-page-print-host').count(), 0);
    assert(await page.locator('.base-page__title h3').isVisible());
    assert(
      await page.locator('[data-tour-id$="Accordion-Workload"]').isVisible()
    );
    assert(await resourceLabel.isVisible());
    // Отмена печати не сбрасывает выбранные столбцы.
    await panel.waitFor({ state: 'hidden' });
    await trigger.click();
    assert.equal(
      await panel.locator('tbody input[type="checkbox"]:checked').count(),
      1
    );
    await panel.getByRole('button', { name: 'Отменить', exact: true }).click();
    console.log(
      'PASS',
      id,
      index,
      'print header, resource, selected column, no workload, screen and selection preserved'
    );
  }
}

module.exports = { checkProductionTaskPrint };
