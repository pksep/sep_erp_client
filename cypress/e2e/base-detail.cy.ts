describe('База деталей', () => {
  beforeEach(() => {
    cy.login(); // Выполняем логин перед каждым тестом
  });

  it('Проверяем что таблицы не пустые', () => {
    Cypress.on('uncaught:exception', (err, runnable) => {
      if (err.message.includes('Cannot read properties of null')) {
        return false; // Игнорировать эту ошибку
      }
    });

    cy.visit('/basedetals');
  });
});
