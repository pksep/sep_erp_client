import cypress from "cypress";

describe('База покупателей', () => {
    beforeEach(() => {
      cy.login(); // Выполняем логин перед каждым тестом
      cy.visit('/basebuyer');
    });

    const testNameBuyer = 'Тестовый покупатель';
    const address = 'г. Псков, ул. Инженерная 1.';
    const phone = '88005553535';
    const INN = '88005553535';
    const KPP = '88005553535';
    const website = 'npoavtomotiv.ru';
    const email = 'test@npoavtomotiv.ru';
    const describeTextarea = 'Лучше позвонить, чем у кого-то занимать.'

    it('Проверяем что таблица не пустая и создаем нового покупателя', () => {

        cy.get('tbody').find('tr').its('length').should('be.greaterThan', 1).wait(500);

        cy.get('.btn-small.btn-add').click();

        cy.get('.input_name').should('to.be.empty').type(testNameBuyer);

        cy.get('[type=text]').should('to.be.empty').eq(1).type(INN);

        cy.get('[type=text]').should('to.be.empty').eq(2).type(KPP);

        cy.get('#attention').should('to.be.empty').check();

        cy.get('.rek').eq(0).should('to.be.empty').type(address);

        cy.get('.rek').eq(1).should('to.be.empty').type(phone);

        cy.get('.rek').eq(2).should('to.be.empty').type(website);

        cy.get('.rek').eq(3).should('to.be.empty').type(email);
        
        cy.get('textarea').should('to.be.empty').type(describeTextarea)

        cy.get('.btn-status.btn-black').click();

        cy.get('.message-block-title').contains('Успешно');

    });

    // it('Проверяем что таблица не пустая и редактируем пользователя', () => {

    //   cy.intercept('POST', '/api/buyer/pagination').as('find');

    //   cy.get('.provider_table').as('rows');

    //   cy.get('@rows').find('tr').its('length').should('be.greaterThan', 3);

    //   cy.get('input[placeholder="Поиск по наименованиям и ИНН"]').type(`${testNameBuyer}{enter}`);

    //   cy.wait('@find').then(interception => {

    //     expect(interception?.response?.statusCode).to.eq(201);

    //     cy.get('@rows').find('tr').its('length').should('be.greaterThan', 2).wait(1000);

    //   });

    //   cy.get('@rows').each(($row) => {
    //     cy.wrap($row).contains(testNameBuyer).then(($cell) => {
    //       if ($cell.length) {
    //         cy.log('Значение найдено:', $cell.text());
    //         cy.get('h3').contains('Подробная информация о покупателе').click();
    //         cy.get('.td-row').contains(testNameBuyer).click();
    //       }
    //     });
    //   });

    //   cy.get('.first-block-description [type=text]').eq(0).should('have.value', testNameBuyer);

    //   cy.get('.first-block-description [type=text]').eq(1).should('have.value', INN);

    //   cy.get('.first-block-description [type=text]').eq(2).should('have.value', KPP);

    //   cy.get('table.table_rek').each(($row) => {
    //     cy.wrap($row).within(() => {
    //         // Проверяем значения в столбцах
    //         // Если одно из значений не совпадает, выходим из цикла
    //         if (
    //             !$row.find('td').eq(0).text().includes(address) ||
    //             !$row.find('td').eq(1).text().includes(phone) ||
    //             !$row.find('td').eq(2).text().includes(website) ||
    //             !$row.find('td').eq(3).text().includes(email)
    //         ) {
    //             return false; // Прерываем цикл
    //         }
    //         // Если все значения совпадают, выполняем дополнительные действия
    //         cy.log('Все значения совпадают для этой строки');
            
    //     });

    //     cy.get('textarea').should('have.value', describeTextarea);

    //   });
    // });
    
    it('Перемещаем покупателя в архив и проверям, что в таблице данного покупателя больше нет', () => {

      cy.intercept('POST', '/api/buyer/pagination').as('find');

      cy.get('.provider_table').as('rows');

      cy.get('@rows').find('tr').its('length').should('be.greaterThan', 3);

      cy.get('input[placeholder="Поиск по наименованиям и ИНН"]').type(`${testNameBuyer}{enter}`);

      cy.wait('@find').then(interception => {

        expect(interception?.response?.statusCode).to.eq(201);

      });

      cy.get('@rows').each(($row) => {

        cy.wrap($row).contains(testNameBuyer).then(($cell) => {

          if ($cell.length) {

            cy.log('Значение найдено:', $cell.text());

            cy.get('h3').contains('Подробная информация о покупателе').click();

            cy.get('.td-row').contains(testNameBuyer).click();
            
          }

        });

      });

      let initialCount;

      cy.get('.provider_table tbody tr').then(($rows) => {

        initialCount = $rows.length;
        
        cy.log(initialCount);

      });

      cy.get('.btn-small').contains('В архив').click();

      cy.get('input[placeholder="Поиск по наименованиям и ИНН"]').type('{enter}');

      cy.wait('@find').then(interception => {

        expect(interception?.response?.statusCode).to.eq(201);

        cy.get('.provider_table tbody tr').should('have.length', initialCount - 1);

      });

    });
    
});