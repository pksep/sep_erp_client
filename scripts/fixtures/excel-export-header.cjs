const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');

// Берём слой, высоту и фиксацию из настоящего хэдэра, без запуска уведомлений/чата.
const source = readFileSync(
  resolve(__dirname, '../../src/UI/HeaderNav.vue'),
  'utf8'
);
const headerRule = source.match(/\.header\s*\{([^}]+)\}/)[1];

/** Прокручивает реальную панель под фиксированный хэдер и проверяет порядок слоёв. */
async function assertPanelBelowHeader(page, panel) {
  const original = await page.evaluate(rule => {
    const original = {
      x: scrollX,
      y: scrollY,
      minHeight: document.body.style.minHeight
    };
    const header = document.createElement('header');
    header.id = 'export-header-scroll-check';
    header.style.cssText = rule;
    header.textContent = 'ERP — проверка фиксированного хэдэра';
    header.addEventListener('click', () => {
      header.dataset.clicked = 'true';
    });
    document.body.append(header);
    // Длинная страница независимо от количества строк в тестовых данных.
    document.body.style.minHeight = `${document.documentElement.scrollHeight + innerHeight}px`;
    return original;
  }, headerRule);
  try {
    const box = await panel.boundingBox();
    const documentTop = box.y + (await page.evaluate(() => scrollY));
    for (const top of [20, -20]) {
      await page.evaluate(
        y => scrollTo({ top: y, behavior: 'instant' }),
        documentTop - top
      );
      const overlap = await panel.evaluate(el => {
        const panelBox = el.getBoundingClientRect();
        const header = document.getElementById('export-header-scroll-check');
        const headerBox = header.getBoundingClientRect();
        const x = panelBox.x + panelBox.width / 2;
        const y =
          (Math.max(0, panelBox.top) +
            Math.min(headerBox.bottom, panelBox.bottom)) /
          2;
        return {
          x,
          y,
          intersects:
            y > panelBox.top &&
            y < panelBox.bottom &&
            y > headerBox.top &&
            y < headerBox.bottom,
          headerOnTop: document.elementFromPoint(x, y) === header
        };
      });
      assert(
        overlap.intersects,
        'scroll places the column selection under the actual header area'
      );
      assert(
        overlap.headerOnTop,
        'column selection must not cover the fixed header when scrolling'
      );
      await page.mouse.click(overlap.x, overlap.y);
      assert.equal(
        await page
          .locator('#export-header-scroll-check')
          .getAttribute('data-clicked'),
        'true',
        'header stays clickable'
      );
    }
  } finally {
    await page.evaluate(original => {
      document.getElementById('export-header-scroll-check').remove();
      document.body.style.minHeight = original.minHeight;
      scrollTo({ left: original.x, top: original.y, behavior: 'instant' });
    }, original);
  }
}

module.exports = { assertPanelBelowHeader };
