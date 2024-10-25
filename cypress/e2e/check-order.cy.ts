describe('Комплектация сборок на план', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/complectizd');
  });

  it('Проверяем даты срок отгруки и списком заказов покупателей', () => {
    cy.intercept('POST', '/api/assemble/asstoplan').as('complectcbed');

    cy.wait('@complectcbed').then(interception => {
      expect(interception?.response?.statusCode).to.eq(201);
    });

    const checkTableRows = () => {
      cy.get('.table-scroll table tbody .td-row').each(($row, index) => {
        const step = 10;
        const conditions = !index || !((index + 1) % step);
        if (!conditions) return;

        /**
         * tdDate Должна быть проверка на допустимые значения
         * [-, dd.mm.yyyy]
         */
        const tdDate = $row.find('td:nth-child(6)').text();

        cy.log(tdDate);

        const numberOrders = parseInt($row.find('td:nth-child(5)').text(), 10);

        cy.log('numberOrders:', numberOrders);

        if (tdDate === '-') {
          cy.wrap($row).find('td:nth-child(7) .link_img').click();

          cy.get('.title_block .block').contains('Заказов нет');

          cy.get('body').dblclick(1, 1);
        } else {
          cy.wrap($row).find('td:nth-child(7) .link_img').click();

          const modal = cy.get('.content-modal-right-menu');
          cy.log('modal: ', modal);

          modal.should('be.visible');

          modal
            .find('tbody tr:first-child td:nth-child(3)')
            .first()
            .invoke('text')
            .then(modalDate => expect(modalDate).to.equal(tdDate));

          cy.get('.content-modal-right-menu')
            .contains('Осталось сделать: ')
            .invoke('text')
            .then(text => {
              const match = text.match(/Осталось сделать:\s*(\d+)/);
              if (!match) throw new Error('Число не найдено в строке');

              const actualValue = parseInt(match[1], 10);
              cy.log('actualValue: ', actualValue);
              expect(actualValue).to.equal(numberOrders);
            });

          cy.get('body').dblclick(1, 1);
        }
      });
    };

    const scrollAndCheck = () => {
      checkTableRows();

      cy.get('.table-scroll').scrollTo('bottom');

      cy.wait(1000);

      cy.get('.table-scroll table tbody .td-row').then(
        $rows => $rows.length && scrollAndCheck()
      );
    };

    scrollAndCheck();
  });
});
