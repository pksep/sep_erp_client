import { test, expect } from '@playwright/test';
import { optionalResponse } from './utils/wait-optional-request';
import exp from 'constants';
import { promises } from 'dns';
import { only } from 'node:test';
import { on } from 'events';

test.setTimeout(20000);

let searchTypeMaterial;
let searchSubtypeMaterial;
let searchMaterial;

let resultPostTypeMaterial;
let resultPostSubtypeMaterial;
let resultPostMaterial;

let resultGetSubtypeMaterial;
let resultGetMaterial;
let resultGetMaterialInclude;

let searchName;
let changedName;
let inputFieldName;

test.describe
  .serial('База Материалов: создание, редактирование и удаление материала.', () => {
  test.beforeEach(async ({ page }) => {
    searchTypeMaterial = await page
      .locator('.typeMaterial tbody')
      .filter({ hasText: 'Тип (Тип профиля заготовки)' })
      .getByPlaceholder('Поиск по наименованиям');
    searchSubtypeMaterial = await page
      .locator('.subtypeMaterial tbody')
      .filter({ hasText: 'Подтип (Материал заготовки)' })
      .getByPlaceholder('Поиск по наименованиям');
    searchMaterial = await page
      .locator('.material tbody')
      .getByPlaceholder('Поиск по наименованиям');

    inputFieldName = await page.getByRole('textbox').first();

    searchName = '"Счастливый" подопечный';
    changedName = '"Неприкасаемый" подопечный';

    // resultGetMaterial = page.waitForResponse(
    //   /api\/material\/material\/get\/\d+\/true/
    // );
    // resultGetMaterialInclude = page.waitForResponse(
    //   /api\/material\/material\/include/
    // );
    // resultGetSubtypeMaterial = page.waitForResponse(
    //   /\/api\/material\/typematerialid\/\d+/
    // );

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
    await page.getByRole('list').getByText('База материалов').click();

    resultPostTypeMaterial = page.waitForResponse(
      '/api/material/pagination/type-material'
    );
    resultPostSubtypeMaterial = page.waitForResponse(
      '/api/material/pagination/subtype-materials'
    );
    resultPostMaterial = page.waitForResponse(
      '/api/material/material/pagination'
    );
    expect((await resultPostTypeMaterial).status()).toBe(201);
    expect((await resultPostSubtypeMaterial).status()).toBe(201);
    expect((await resultPostMaterial).status()).toBe(201);

    await expect(page).toHaveURL('/basematerial');
  });

  test('PW14 Создания материала', async ({ page }) => {
    const searchTypeMaterial = await page
      .locator('.type tbody')
      .filter({ hasText: 'Тип (Тип профиля заготовки)' })
      .getByPlaceholder('Поиск по ');
    const searchSubtypeMaterial = await page
      .locator('.subtypeMaterial tbody')
      .filter({ hasText: 'Подтип (Материал заготовки)' })
      .getByPlaceholder('Поиск по ');

    await page.getByRole('button', { name: 'Создать', exact: true }).click();

    await page.waitForURL('http://dev.npoamotiv.ru/material/add/create/0');

    expect(
      (
        await page.waitForResponse('/api/material/subtype-material/all')
      ).status()
    ).toBe(200);

    await page.pause();

    await page.locator('h3', { hasText: 'Создать материал' }).isVisible();
    const currentUrl = await page.url();
    expect(currentUrl).toBe('http://dev.npoamotiv.ru/material/add/create/0');

    await page
      .locator('textarea')
      .fill('На далекой планете, при свете костра...');
    await searchTypeMaterial.fill('Тестовый тип материала');
    await searchTypeMaterial.press('Enter');

    await searchSubtypeMaterial.fill('Криокапсула');
    await searchSubtypeMaterial.press('Enter');

    await page
      .getByRole('cell', { name: 'Тестовый тип материала' })
      .nth(1)
      .click();

    resultGetSubtypeMaterial = page.waitForResponse(
      /\/api\/material\/typematerialid\/\d+/
    );

    await page.getByRole('cell', { name: 'Криокапсула' }).nth(1).click();

    expect((await resultGetSubtypeMaterial).status()).toBe(200);

    await inputFieldName.fill(searchName);

    expect((await resultGetSubtypeMaterial).status()).toBe(200);

    await page.getByLabel('Выделить').check();

    await page.getByRole('button', { name: 'Сохранить' }).click();

    await page.waitForResponse('/api/material/material/');

    expect((await resultPostTypeMaterial).status()).toBe(201);
    expect((await resultPostSubtypeMaterial).status()).toBe(201);
    expect((await resultPostMaterial).status()).toBe(201);

    const successMessage = await page.locator('.success-message');
    await expect(successMessage).toBeVisible();
    await expect(successMessage).toHaveText('УспешноУспешно!');

    await page.waitForLoadState('domcontentloaded');
    await page.waitForURL('http://dev.npoamotiv.ru/basematerial');

    await expect(page).toHaveURL('http://dev.npoamotiv.ru/basematerial');
  });

  test('PW15 Поиск в таблице и редактирование материала', async ({ page }) => {
    //  TODO: Добавить проверку CheckName после ввода имени на проверку названия.

    await searchMaterial.fill(searchName);
    await searchMaterial.press('Enter');

    expect((await resultPostMaterial).status()).toBe(201);

    await page.locator('.material').getByText(searchName).nth(0).click();

    resultGetMaterial = page.waitForResponse(
      /api\/material\/material\/get\/\d+\/true/
    );
    resultGetMaterialInclude = page.waitForResponse(
      /api\/material\/material\/include/
    );

    const [fetchMaterial, fetchMaterialInclude, fetchMaterialDocument] =
      await Promise.all([
        resultGetMaterial,
        resultGetMaterialInclude,
        optionalResponse(page, /api\/documents\/\d+\/false/, 5000)
      ]);

    expect(fetchMaterial.status()).toBe(200);
    expect(fetchMaterialInclude.status()).toBe(201);
    fetchMaterialDocument && expect(fetchMaterialDocument.status()).toBe(200);

    const editButton = page
      .locator('.btn-small')
      .getByText('Редактировать')
      .nth(0);

    await editButton.click();

    expect(fetchMaterial.status()).toBe(200);
    expect(fetchMaterialInclude.status()).toBe(201);

    await page.waitForURL(
      /http:\/\/dev\.npoamotiv\.ru\/material\/add\/edit\/\d+/
    );
    await expect(page).toHaveURL(
      /http:\/\/dev\.npoamotiv\.ru\/material\/add\/edit\/\d+/
    );

    await expect(inputFieldName).toHaveValue(searchName);

    await inputFieldName.fill(changedName);

    // const checkName = page.waitForResponse('/api/material/name/check');
    // const [checkNameMaterial] = await Promise.all([checkName]);

    // expect(checkNameMaterial.status()).toBe(201);

    await expect(page.getByLabel('Выделить')).toBeChecked;

    await page.getByLabel('Выделить').uncheck();

    await page.getByRole('button', { name: 'Обновить' }).click();

    expect(
      (await page.waitForResponse('/api/material/material/')).status()
    ).toBe(201);

    expect((await resultPostTypeMaterial).status()).toBe(201);
    expect((await resultPostSubtypeMaterial).status()).toBe(201);
    expect((await resultPostMaterial).status()).toBe(201);

    const successMessage = await page.locator('.success-message');
    await expect(successMessage).toBeVisible();
    await expect(successMessage).toHaveText('УспешноУспешно!');

    await page.waitForLoadState('domcontentloaded');
    await page.waitForURL('http://dev.npoamotiv.ru/basematerial');

    await expect(page).toHaveURL('http://dev.npoamotiv.ru/basematerial');
  });

  test('PW16 Удаление материала', async ({ page }) => {
    await expect(page).toHaveURL('http://dev.npoamotiv.ru/basematerial');

    await searchMaterial.fill(changedName);
    await searchMaterial.press('Enter');

    expect((await resultPostMaterial).status()).toBe(201);

    await page.locator('.material').getByText(changedName).nth(0).click();

    resultGetMaterial = page.waitForResponse(
      /api\/material\/material\/get\/\d+\/true/
    );
    resultGetMaterialInclude = page.waitForResponse(
      /api\/material\/material\/include/
    );

    const [fetchMaterial, fetchMaterialInclude, fetchMaterialDocument] =
      await Promise.all([
        resultGetMaterial,
        resultGetMaterialInclude,
        optionalResponse(page, /api\/documents\/\d+\/false/, 5000)
      ]);

    expect(fetchMaterial.status()).toBe(200);
    expect(fetchMaterialInclude.status()).toBe(201);
    fetchMaterialDocument && expect(fetchMaterialDocument.status()).toBe(200);

    const arhiveButton = page.locator('.btn-small').getByText('В архив').nth(0);

    await arhiveButton.click();

    expect((await resultPostTypeMaterial).status()).toBe(201);
    expect(
      (await page.waitForResponse(/\/api\/material\/material\/\d+/)).status()
    ).toBe(200);

    const successMessage = await page.locator('.success-message');
    await expect(successMessage).toBeVisible();
    await expect(successMessage).toHaveText(
      'УспешноМатериал перемещен в архив'
    );
  });
});
