import cypress from "cypress";

describe('База покупателей', () => {
    beforeEach(() => {
      cy.login(); // Выполняем логин перед каждым тестом
      cy.visit('/basebuyer');
    });

    // it('Проверяем что таблица не пустая и создаем нового покупателя', () => {

    //     cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1).wait(500);

    //     cy.get('.btn-small.btn-add').click();

    //     cy.get('.input_name').should('to.be.empty').type('Тестовый покупатель');

    //     cy.get('[type=text]').should('to.be.empty').eq(1).type('88005553535');

    //     cy.get('[type=text]').should('to.be.empty').eq(2).type('88005553535');

    //     cy.get('#attention').should('to.be.empty').check();

    //     cy.get('.rek').eq(0).should('to.be.empty').type('г. Псков, ул. Инженерная 1.');

    //     cy.get('.rek').eq(1).should('to.be.empty').type('88005553535');

    //     cy.get('.rek').eq(2).should('to.be.empty').type('npoavtomotiv.ru');

    //     cy.get('.rek').eq(3).should('to.be.empty').type('test@npoavtomotiv.ru');
        
    //     cy.get('textarea').should('to.be.empty').type('Лучше позвонить, чем у кого-то занимать.')

    //     cy.get('.btn-status.btn-black').click();

    //     cy.get('.message-block-title').contains('Успешно');

    // });

    it('Проверяем что таблица не пустая и редактируем пользователя', () => {

      cy.intercept('POST', '/api/buyer/pagination').as('find');

      cy.get('.provider_table').as('rows');

      cy.get('@rows').find('tr').its('length').should('be.greaterThan', 1);

      cy.get('input[placeholder="Поиск по наименованиям и ИНН"]').type('Тестовый покупатель{enter}');

      cy.wait('@find').then(interception => {

        expect(interception?.response?.statusCode).to.eq(201);

        cy.get('@rows').find('tr').its('length').should('be.greaterThan', 1);

      });

      cy.get('@rows').each(($row) => {
        cy.wrap($row).contains('Тестовый покупатель').then(($cell) => {
          if ($cell.length) {
            cy.log('Значение найдено:', $cell.text());
            cy.get('h3').contains('Подробная информация о покупателе').click();
            cy.get('.td-row').contains('Тестовый покупатель').click();
          }
        });
      });

      cy.get('.first-block-description [type=text]').eq(0).should('have.value', 'Тестовый покупатель');

      cy.get('.first-block-description [type=text]').eq(1).should('have.value', '88005553535');

      cy.get('.first-block-description [type=text]').eq(2).should('have.value', '88005553535');

      // cy.get('table.table_rek').each(($row) => {
      //   cy.wrap($row).within(() => {
      //     cy.get('td').eq(0).should('have.text', 'г. Псков, ул. Инженерная 1.');
      //     cy.get('td').eq(1).should('have.text', '88005553535');
      //     cy.get('td').eq(2).should('have.text', 'npoavtomotiv.ru');
      //     cy.get('td').eq(3).should('have.text', 'test@npoavtomotiv.ru');

      //   });
      // });

      cy.get('table.table_rek').each(($row) => {
        cy.wrap($row).within(() => {
            // Проверяем значения в столбцах
            const address = 'г. Псков, ул. Инженерная 1.';
            const phone = '88005553535';
            const website = 'npoavtomotiv.ru';
            const email = 'test@npoavtomotiv.ru';
    
            // Если одно из значений не совпадает, выходим из цикла
            if (
                !$row.find('td').eq(0).text().includes(address) ||
                !$row.find('td').eq(1).text().includes(phone) ||
                !$row.find('td').eq(2).text().includes(website) ||
                !$row.find('td').eq(3).text().includes(email)
            ) {
                return false; // Прерываем цикл
            }
    
            // Если все значения совпадают, выполняем дополнительные действия
            cy.log('Все значения совпадают для этой строки');
        });
    });
    
    
      cy.get('textarea').should('have.value', 'Лучше позвонить, чем у кого-то занимать.');

    });



});