describe('База файлов перенос в архив', () => {
    beforeEach(() => {
      cy.login(); // Выполняем логин перед каждым тестом
      cy.visit('/filebase'); // Переходим на страницу после авторизации
    });
  
    it('Перенос в архив', () => {

        cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

        cy.get('tr').find('td').contains('1.png').click().wait(500);

        cy.get('.btn-small').contains('В архив').click();

        cy.get('.mini-modal').contains('Подтвердить').click();
        
    });
    
    it('Восстановление файла из архива', () => {

        cy.intercept('GET', '/api/documents/param?page=1&ban=true&param=ban&searchString=').as('archive');

        cy.get('.type-issue').contains('Архив').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@archive').then(interception => {

          expect(interception?.response?.statusCode).to.eq(200);

          cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

        });
        // cy.request('/api/your-endpoint').then((response) => {
        //     const rows = response.body; // Предполагаем, что это массив объектов
        
        //     cy.wrap(rows).each((item) => {
        //         expect(item.ban).to.be.true; // Проверка, что ban равно true
        //     });
        // });
        cy.get('tr').find('td').contains('1.png').click().wait(500);

        cy.get('.btn-small').contains('Вернуть из архива').click();

        cy.get('.mini-modal').contains('Подтвердить').click();
    });
    
});