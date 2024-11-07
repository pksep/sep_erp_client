describe('База файлов Свитчеры>', () => {
    beforeEach(() => {
      cy.login(); // Выполняем логин перед каждым тестом
      cy.visit('/filebase'); // Переходим на страницу после авторизации
    });

    it('Переключение свитчера на элемент Без связей', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=false&param=noTies&searchString=').as('noСonnection');
  
        cy.get('.type-issue span').eq(0).contains('Все').should('have.css', 'color', 'rgb(12, 64, 221)');
  
        cy.get('.type-issue').contains('Без связи').click().should('have.css', 'color', 'rgb(12, 64, 221)');
  
        cy.wait('@noСonnection').then(interception => {
          expect(interception?.response?.statusCode).to.eq(304);
          cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
        });
      });

    it('Переключение свитчера на Архив', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=true&param=ban&searchString=').as('archive');

        cy.get('.type-issue').contains('Архив').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@archive').then(interception => {
          expect(interception?.response?.statusCode).to.eq(304, 200);
          cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
          const responseBody = interception?.response?.body;
          
  
        //   responseBody.forEach((item) => {
        //     expect(item.ban).to.be.true; // Проверка, что ban равно true
        // });
  
          cy.log(JSON.stringify(responseBody)); // Выводим тело ответа в консоль
          // responseBody.forEach((rows) => {
          //     expect(rows.ban).to.be.true;
          // });
        });
      });

    it('Переключение свитчера на элемент Без связей', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=false&param=nonType&searchString=').as('noType');

        cy.get('.type-issue').contains('Без типа').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@noType').then(interception => {
          expect(interception?.response?.statusCode).to.eq(304);
          cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
        });
    });

    it('Переключение свитчера на элемент Все', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=false&param=all&searchString=').as('all');
        cy.get('.type-issue').contains('Все').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@all').then(interception => {
            expect(interception?.response?.statusCode).to.eq(304);
            cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
        });
    });

    it('Переключение свитчера на элемент Медиа', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=false&param=%D0%9C%D0%94&searchString=').as('media');

        cy.get('.type-issue').contains('Медиа (тип МД)').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@media').then(interception => {
            expect(interception?.response?.statusCode).to.eq(304);
            cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
        });
    });

    it('Переключение свитчера на элемент Конструкторская документация', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=false&param=%D0%9A%D0%94&searchString=').as('designDocumentation');

        cy.get('.type-issue').contains('Конструкторская документация (тип КД)').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@designDocumentation').then(interception => {
            expect(interception?.response?.statusCode).to.eq(304);
            cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
        });
    });

    it('Переключение свитчера на элемент Чертежи', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=false&param=%D0%A7%D0%96&searchString=').as('drawings');

        cy.get('.type-issue').contains('Чертежи (тип ЧЖ)').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@drawings').then(interception => {
            expect(interception?.response?.statusCode).to.eq(304);
            cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
        });
    });

    it('Переключение свитчера на элемент Сопутствующие документы', () => {
        cy.intercept('GET', '/api/documents/param?page=1&ban=false&param=%D0%A1%D0%94&searchString=').as('relatedDocuments');

        cy.get('.type-issue').contains('Сопутствующие документы (тип СД)').click().should('have.css', 'color', 'rgb(12, 64, 221)');

        cy.wait('@relatedDocuments').then(interception => {
            expect(interception?.response?.statusCode).to.eq(304);
            cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1);
        });
    });
});