describe('База файлов Dran and Drop', () => {
    beforeEach(() => {
      cy.login(); // Выполняем логин перед каждым тестом
      cy.visit('/'); // Переходим на страницу после авторизации
    });
  
    it('Нажатие на DragAndDro', () => {
      cy.intercept('GET', 'api/documents/param?page=1&ban=false&param=all&searchString=').as('filebase');
      cy.visit('/filebase');

      cy.wait('@filebase').then(interception => {
        expect(interception?.response?.statusCode).to.eq(304);
        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
      });
        // Перетаскивание файла
      cy.get('#docsFileSelected').dragAndDrop('.file-to-upload');
        // Проверка, что изображение загружено
      cy.get('.uploaded-image').should('be.visible'); // Убедитесь, что изображение отображается

    });
    
});