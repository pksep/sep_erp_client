// describe('Auth', () => {
//     it('user should be able to log in', () => {
//       cy.intercept('GET', '/api/users/data/true').as('getUsers');

//       cy.visit('/');

//       cy.wait('@getUsers');

//       cy.get('#tabel').select('002');
//       cy.get('#initial').should('have.value', 'Елкин Д.С.');

//       cy.get('#tabel').select('001');
//       cy.get('#initial').should('have.value', 'Перов Д.А.');

//       cy.get('#password').type('54321');

//       cy.intercept('POST', '/api/auth/login').as('apiAuth');

//       cy.get('button[type="submit"]').contains('Войти').click();

//       cy.wait('@apiAuth').then(interception => {
//         expect(interception?.response?.statusCode).to.eq(201);
//       });
//     });
//   });
const { test, expect } = require('@playwright/test');

let userData; // Глобальная переменная для хранения данных пользователя

test.describe('Auth', () => {
  test('user should be able to log in', async ({ page }) => {
    // Перехватываем запрос для получения данных пользователей
    const [response] = await Promise.all([
      page.waitForResponse(
        response =>
          response.url().includes('/api/users/data/true') &&
          response.status() === 200
      ),
      page.goto('/') // Переходим на главную страницу
    ]);

    userData = await response.json(); // Сохраняем данные пользователей в глобальную переменную

    // Проверяем, что данные пользователей загружены
    expect(userData).toBeDefined();

    // Выбор пользователя из выпадающего списка
    await page.selectOption('#tabel', '002');
    await expect(page.locator('#initial')).toHaveValue('Елкин Д.С.');

    await page.selectOption('#tabel', '001');
    await expect(page.locator('#initial')).toHaveValue('Перов Д.А.');

    // Ввод пароля
    await page.getByLabel('Пароль').fill('54321');

    // Перехватываем запрос на авторизацию
    const [authResponse] = await Promise.all([
      page.waitForResponse(response =>
        response.url().includes('/api/auth/login')
      ),
      page.click('button[type="submit"]:has-text("Войти")') // Кликаем на кнопку "Войти"
    ]);

    // Проверяем статус ответа
    expect(authResponse.status()).toBe(201);
  });
});
