/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//

Cypress.Commands.add('login' as any, () => {
  cy.request({
    method: 'POST',
    url: '/api/auth/login',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json'
    },
    body: {
      login: 'Перов Д.А.',
      password: '54321'
    }
  }).then(response => {
    // Сохраняем токен в localStorage
    window.localStorage.setItem('auth', JSON.stringify(response.body));
  });
});
