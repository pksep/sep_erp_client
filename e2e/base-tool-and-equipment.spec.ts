import { test, expect } from '@playwright/test';

let resultPostTypeInstrument;
let resultPostSubtypeInstrument;
let resultPostInstrument;

let searchTypeInstrument;
let searchSubtypeInstrument;

let nameTypeInstrument;
let nameSubtypeInstrument;
let nameInstrument;

test.describe
  .serial('База Инструмента и оснастки: создание, редактирование и удаление инструмента', () => {
  test.beforeEach(async ({ page }) => {
    searchTypeInstrument = await page
      .locator('tbody')
      .filter({ hasText: 'Тип (инструмента или оснастки)' })
      .locator('td')
      .getByPlaceholder('Поиск по');
    searchSubtypeInstrument = await page
      .locator('tbody')
      .filter({ hasText: 'Подтип' })
      .locator('td')
      .getByPlaceholder('Поиск по');

    nameTypeInstrument = 'Тестовый тип инструмента';
    nameSubtypeInstrument = 'Тестовый подтип инструмента';

    await page.goto('/');
    expect((await page.waitForResponse('/api/users/data/true')).status()).toBe(
      200
    );
    await page.getByLabel('Пароль').fill('54321');
    await page.getByRole('button', { name: 'Войти' }).click();
    expect((await page.waitForResponse('/api/auth/login')).status()).toBe(201);
    expect((await page.waitForResponse('/api/issue')).status()).toBe(200);
    expect(
      (
        await page.waitForResponse('/api/operation/typeoperation/static/metall')
      ).status()
    ).toBe(200);
    await page
      .getByRole('list')
      .getByText('База инструмента и оснастки')
      .click();

    resultPostTypeInstrument = page.waitForResponse(
      '/api/instrument/type/pagination'
    );
    resultPostSubtypeInstrument = page.waitForResponse(
      '/api/instrument/subtype/pagination'
    );
    resultPostInstrument = page.waitForResponse(
      '/api/instrument/instrument/pagination'
    );
    expect((await resultPostTypeInstrument).status()).toBe(201);
    expect((await resultPostSubtypeInstrument).status()).toBe(201);
    expect((await resultPostInstrument).status()).toBe(201);

    await expect(page).toHaveURL('/basetools');
  });

  test('Создание материала', async ({ page }) => {
    // TODO: Не создается материал, ждем решение баг-репорта.
    await page.getByRole('button', { name: 'Создать', exact: true }).click();

    expect((await page.waitForResponse('/api/instrument')).status()).toBe(200);
    expect((await page.waitForResponse('/api/instrument/pt/')).status()).toBe(
      200
    );
    await expect(page).toHaveURL('/instrument/add/create/');

    await page
      .locator('p')
      .filter({ hasText: 'Наименование (марка/типоразмер): Выделить' })
      .getByRole('textbox')
      .fill('Стаббер');

    await page.getByLabel('Выделить').check();

    await searchTypeInstrument.fill(nameTypeInstrument);
    await searchTypeInstrument.press('Enter');

    await searchSubtypeInstrument.fill(nameSubtypeInstrument);
    await searchSubtypeInstrument.press('Enter');

    await page.getByRole('cell', { name: nameTypeInstrument }).nth(1).click();
    await page
      .getByRole('cell', { name: nameSubtypeInstrument })
      .nth(1)
      .click();

    await page
      .locator('textarea')
      .fill(
        'Стаббер — известный также как оружие со сплошным боеприпасом или свинцометы — это весьма разнообразный и распространенный в Империуме Человечества класс оружия, используемый почти повсеместно наряду с лазерным оружием. Стабберы в большинстве своем довольно просты в производстве, как и их боеприпасы, представляющие собой металлическую или бумажную гильзу, наполненную метательным веществом и воспламенителем ударного действия, а также снарядом.'
      );

    await page.getByRole('button', { name: 'Сохранить', exact: true }).click();

    //   expect((await page.waitForResponse('/api/instrument/nameinstrument')).status()).toBe(201);
    expect((await resultPostTypeInstrument).status()).toBe(201);
    expect((await resultPostSubtypeInstrument).status()).toBe(201);
    expect((await resultPostInstrument).status()).toBe(201);

    await page.waitForLoadState('domcontentloaded');
    await page
      .getByRole('heading', { name: 'База инструмента и оснастки' })
      .isVisible();
    await page.waitForURL('http://dev.npoamotiv.ru/basetools');
    await expect(page).toHaveURL('/basetools');
  });
});
