import { test, expect } from '@playwright/test';

test.describe('Авторизация', () => {
  // test('Проверка заголовков на странице входа', async ({ page }) => {
  //   await page.goto('/');

  //   const headings = page.locator('h2');
  //   const count = await headings.count();
  //   console.log('Найдено заголовков:', count);

  //   for (let i = 0; i < count; i++) {
  //     const text = await headings.nth(i).textContent();
  //     console.log(`Заголовок ${i + 1}:`, text);
  //   }

  //   // 2. Проверяем заголовки по отдельности
  //   const titles = [
  //     { selector: 'h2:has-text("Система")', text: 'Система' },
  //     { selector: 'h2:has-text("Эффективного")', text: 'Эффективного' }, // Исправили текст
  //     { selector: 'h2:has-text("Производства")', text: 'Производства' }, // Исправили текст
  //     { selector: '.item-form h2', text: 'Вход в систему' }
  //   ];

  //   for (const title of titles) {
  //     await test.step(`Проверка заголовка "${title.text}"`, async () => {
  //       const element = page.locator(title.selector);

  //       // Добавляем отладочную информацию
  //       const isVisible = await element.isVisible();
  //       console.log(
  //         `Заголовок "${title.text}" ${isVisible ? 'виден' : 'не виден'}`
  //       );

  //       await expect(element).toBeVisible({
  //         timeout: 5000,
  //         message: `Заголовок "${title.text}" должен быть видимым`
  //       });

  //       await expect(element).toHaveText(title.text);
  //     });
  //   }
  // });

  test('PW2 Проверка элементов авторизации пользователя', async ({ page }) => {
    await page.goto('/');

    const formElements = {
      tabelInput: {
        selector: '.tabel-placholder',
        label: 'Табельный номер',
        text: 'Начните вводить табель'
      },
      loginInput: {
        selector: 'label[for="initial"]',
        label: 'Логин',
        text: 'Логин'
      },
      passwordInput: {
        selector: 'label[for="password"]',
        label: 'Пароль',
        text: 'Пароль'
      },
      submitButton: {
        selector: 'button[type="submit"]',
        label: 'Кнопка войти',
        text: 'Войти'
      }
    };

    for (const [name, element] of Object.entries(formElements)) {
      await test.step(`Проверка элемента формы: ${name}`, async () => {
        const locator = page.locator(element.selector);

        // Проверяем наличие элемента
        const isPresent = (await locator.count()) > 0;
        console.log(
          `Элемент ${element.label} ${isPresent ? 'найден' : 'не найден'}`
        );

        await expect(locator).toBeVisible({
          timeout: 5000,
          message: `Элемент ${name} должен быть видимым`
        });

        // Проверяем placeholder если есть
        if (element.placeholder) {
          await expect(locator).toHaveAttribute(
            'placeholder',
            element.placeholder
          );
        }

        // Проверяем текст кнопки
        if (element.text) {
          await expect(locator).toHaveText(element.text);
        }
      });
    }

    // Проверяем цифровую клавиатуру
    const numpadButtons = [
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '←',
      'ВВОД'
    ];

    for (const buttonText of numpadButtons) {
      const button = page.locator('.btn-number', { hasText: buttonText });
      await expect(button).toBeVisible({
        timeout: 5000,
        message: `Кнопка ${buttonText} должна быть видима`
      });
      console.log(`Кнопка ${buttonText} найдена`);
    }

    const headings = page.locator('h2');
    const count = await headings.count();
    console.log('Найдено заголовков:', count);

    for (let i = 0; i < count; i++) {
      const text = await headings.nth(i).textContent();
      console.log(`Заголовок ${i + 1}:`, text);
    }

    // 2. Проверяем заголовки по отдельности
    const titles = [
      { selector: 'h2:has-text("Система")', text: 'Система' },
      { selector: 'h2:has-text("Эффективного")', text: 'Эффективного' }, // Исправили текст
      { selector: 'h2:has-text("Производства")', text: 'Производства' }, // Исправили текст
      { selector: '.item-form h2', text: 'Вход в систему' }
    ];

    for (const title of titles) {
      await test.step(`Проверка заголовка "${title.text}"`, async () => {
        const element = page.locator(title.selector);

        // Добавляем отладочную информацию
        const isVisible = await element.isVisible();
        console.log(
          `Заголовок "${title.text}" ${isVisible ? 'виден' : 'не виден'}`
        );

        await expect(element).toBeVisible({
          timeout: 5000,
          message: `Заголовок "${title.text}" должен быть видимым`
        });

        await expect(element).toHaveText(title.text);
      });
    }
  });

  test('PW1 Авторизация', async ({ page }) => {
    const [response] = await Promise.all([
      page.waitForResponse(response => {
        const isCorrectUrl = response.url().includes('/api/users/data/true');
        const isStatus200 = response.status() === 200;

        // Логируем информацию о запросе
        if (isCorrectUrl && isStatus200) {
          console.log(
            'Получен ответ от /api/users/data/true со статусом',
            response.status()
          );
        }

        return isCorrectUrl && isStatus200;
      }),
      page.goto('/')
    ]);

    // 2. Определяем пользователей
    const users: User[] = [
      { tabel: '002', name: 'Елкин Д.С.', password: '' },
      { tabel: '001', name: 'Перов Д.А.', password: '54321' }
    ];

    // 3. Проверяем, что данные пользователей загружены
    const userData = await response.json();
    expect(userData).toBeDefined();
    expect(Array.isArray(userData)).toBeTruthy();

    // 4. Проверяем каждого пользователя
    for (const user of users) {
      await test.step(`Проверка пользователя ${user.name}`, async () => {
        await page.selectOption('#tabel', user.tabel);
        await expect(page.locator('#initial')).toHaveValue(user.name);

        const passwordInput = page.locator('#password');
        await expect(passwordInput).toBeEmpty();
        await expect(passwordInput).toBeEnabled();
      });
    }

    // 5. Выбираем пользователя и вводим пароль
    await page.selectOption('#tabel', '001');
    await page.fill('#password', '54321');

    // 6. Ждем ответ от сервера при нажатии кнопки
    const responsePromise = page.waitForResponse(response =>
      response.url().includes('/api/auth/login')
    );

    // 7. Нажимаем кнопку входа
    await page.click('button:has-text("Войти")');

    // 8. Получаем ответ
    const responseAuth = await responsePromise;

    // 9. Выводим информацию
    console.log('\nПроверка запроса авторизации:');
    console.log(
      'URL:',
      responseAuth.url(),
      'пришел со статусом',
      responseAuth.status()
    );
    console.log('Статус:', responseAuth.status());

    // 10. Проверяем статус
    expect(responseAuth.status()).toBe(201);
    await page.waitForTimeout(2000);
    await page.locator('.message-block-title', { hasText: 'Успешно' }).click();
  });
});
