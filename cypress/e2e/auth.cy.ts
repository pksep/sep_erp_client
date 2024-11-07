describe('Auth', () => {
  it('user should be able to log in', () => {
    cy.intercept('GET', '/api/users/data/true').as('getUsers');

    cy.visit('/');

    cy.wait('@getUsers');

    cy.get('#tabel').select('002');
    cy.get('#initial').should('have.value', 'Елкин Д.С.');

    cy.get('#tabel').select('001');
    cy.get('#initial').should('have.value', 'Перов Д.А.');

    cy.get('#password').type('54321');

    cy.intercept('POST', '/api/auth/login').as('apiAuth');

    cy.get('button[type="submit"]').contains('Войти').click();

    cy.wait('@apiAuth').then(interception => {
      expect(interception?.response?.statusCode).to.eq(201);
    });
  });
});
