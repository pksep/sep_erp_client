describe('База файлов перенос в архив', () => {
    beforeEach(() => {
      cy.login(); // Выполняем логин перед каждым тестом
      cy.visit('/filebase');// Переходим на страницу после авторизации
      Cypress.env('oldNameFile');
      Cypress.env('reNameFile');
    });

    it('Изменение имени файла', () => {

        const oldNameFile = Cypress.env('oldNameFile');

        const reNameFile = Cypress.env('reNameFile');

        cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1).wait(500);

        cy.get('tr').find('td').contains(oldNameFile).click().wait(500);

        cy.get('.btn-small').contains('Редактировать').click().wait(500);

        cy.get('.content-modal-right-menu').contains('Редактировать').click().wait(500);

        cy.get('[type="text"]').eq(1).should('have.value', oldNameFile).clear().type(reNameFile);

        cy.get('.content-modal-right-menu').contains('Сохранить').click();

        cy.get('.message-block-title').contains('Успешно');

    });

    it('Восстановление имени файла', () => {

      const oldNameFile = Cypress.env('oldNameFile');

      const reNameFile = Cypress.env('reNameFile');

      cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

      cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

      cy.get('tr').find('td').contains(reNameFile).click().wait(500);

      cy.get('.btn-small').contains('Редактировать').click().wait(500);

      cy.get('.content-modal-right-menu').contains('Редактировать').click().wait(500);

      cy.get('[type="text"]').eq(1).should('have.value', reNameFile).clear().type(oldNameFile);

      cy.get('.content-modal-right-menu').contains('Сохранить').click();

      cy.get('.message-block-title').contains('Успешно');
      cy.get('.main').contains('Документ успено обновлен');

    });


    it('Установка чекбокса', () => {

        cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

        cy.get('tr').find('td').contains('404.png').click().wait(500);

        cy.get('.btn-small').contains('Редактировать').click().wait(500);

        cy.get('[type="checkbox"]').check();

        cy.get('.main').contains('Файл Изменен на основной');

    });

    it('Снимаем чекбокс', () => {

        cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

        cy.get('tr').find('td').contains('404.png').click().wait(500);

        cy.get('.btn-small').contains('Редактировать').click().wait(500);

        cy.get('[type="checkbox"]').uncheck();

        cy.get('.main').contains('Файл Изменен на основной');

    });

    it('Изменение версии на значение 2', () => {

        cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

        cy.get('tr').find('td').contains('Untitled123123.png').click().wait(500);

        cy.get('.btn-small').contains('Редактировать').click().wait(500);

        cy.get('.content-modal-right-menu').contains('Редактировать').click().wait(500);

        cy.get('[type="text"]').eq(2).should('have.value', '1').clear().type('2');

        cy.get('.content-modal-right-menu').contains('Сохранить').click();

        cy.get('.message-block-title').contains('Успешно');

    });

    it('Изменение версии на значение 1', () => {

        cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

        cy.get('tr').find('td').contains('Untitled123123.png').click().wait(500);

        cy.get('.btn-small').contains('Редактировать').click().wait(500);

        cy.get('.content-modal-right-menu').contains('Редактировать').click().wait(500);

        cy.get('[type="text"]').eq(2).should('have.value', '2').clear().type('1');

        cy.get('.content-modal-right-menu').contains('Сохранить').click();

        cy.get('.message-block-title').contains('Успешно');

    });

    it('Изменение версии на значение 2', () => {

        cy.get('.type-issue').contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);

        cy.get('tr').find('td').contains('Untitled123123.png').click().wait(500);

        cy.get('.btn-small').contains('Редактировать').click().wait(500);

        cy.get('.content-modal-right-menu').contains('Редактировать').click().wait(500);

        cy.get('[type="text"]').eq(2).should('have.value', '1').clear().type('2');

        cy.get('.content-modal-right-menu').contains('Сохранить').click();

        cy.get('.message-block-title').contains('Успешно');

    });

});