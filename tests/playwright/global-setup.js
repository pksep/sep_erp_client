
const { chromium } = require('playwright');

module.exports = async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    
    await page.goto('/');

  await page.getByLabel('Пароль').fill('54321');
  await page.getByRole('button', { name: 'Войти' }).click();
    

    await context.storageState({ path: 'auth.json' });
    
    await browser.close();
};
