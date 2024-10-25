describe('Комплектация сборок на план', () => {
    beforeEach(() => {
      cy.login(); // Выполняем логин перед каждым тестом
      cy.visit('/complectizd');
    });
  
    it('Проверяем даты срок отгруки и списком заказов покупателей', () => {
      cy.intercept('POST', '/api/assemble/asstoplan').as('complectizd');
  
      cy.wait('@complectizd').then(interception => {
        expect(interception?.response?.statusCode).to.eq(201);
      });
  
      const checkTableRows = () => {
        cy.get('.table-scroll table tbody .td-row').each(($row, index) => {
          if (index === 0 || (index + 1) % 5 === 0) {
  
            const tableDate = $row.find('td:nth-child(6)').text().trim();

            const numberOrders = parseInt($row.find('td:nth-child(5)').text().trim(), 10);
  
            cy.log(tableDate);
  
            if (tableDate === '-') {

              cy.wrap($row).find('td:nth-child(7) .link_img').click();
  
              cy.get('.title_block .block').contains('Заказов нет');
  
              cy.get('body').dblclick(1, 1);
  
            } else {
    
              cy.wrap($row).find('td:nth-child(7) .link_img').click();
  
              cy.get('.content-modal-right-menu').should('be.visible');
  
              cy.get('.content-modal-right-menu tbody tr:first-child td:nth-child(3)')
                .invoke('text')
                .then(modalDate => {
                  let modifiedModalDate = modalDate.slice(0, 10);
                  cy.log(modalDate);
                  cy.wait(500);
                  expect(modifiedModalDate).to.equal(tableDate);
                });

              cy.get('.content-modal-right-menu').contains('Осталось сделать: ').invoke('text').then((text) => {
                    const match = text.match(/Осталось сделать:\s*(\d+)/);
                    if (match) {
                        const actualValue = parseInt(match[1], 10);
                        cy.log(actualValue);
                        expect(actualValue).to.equal(numberOrders);
                    } else {
                        throw new Error('Число не найдено в строке');
                    }
                });
  
              cy.get('body').dblclick(1, 1);
            }
          }
        });
      };
  
          const scrollAndCheck = () => {

              checkTableRows();
  
              cy.get('.table-scroll').scrollTo('bottom');

              cy.wait(1000);
  
              cy.get('.table-scroll table tbody .td-row').then(($rows) => {
                  if ($rows.length > 0) {
                      scrollAndCheck();
                  }
              });
          };
  
          scrollAndCheck();
    });
  });
  