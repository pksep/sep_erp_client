import { test as setup } from '@playwright/test';

setup('authenticate', async ({ request, page }) => {
  const result = await request.post('api/auth/login', {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json'
    },
    data: JSON.stringify({ login: 'Перов Д.А.', password: '54321' })
  });

  const data = await result.json();

  await page.goto(`/`);

  await page.evaluate(data => {
    localStorage.setItem('auth', JSON.stringify(data));
  }, data);

  await page.context().storageState({ path: 'e2e/temp/.auth-state.json' });
});
