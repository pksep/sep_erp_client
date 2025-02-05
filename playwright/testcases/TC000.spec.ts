// TC000.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage'; // Adjust the path as necessary
import testData from '../testdata/uc000.json'; // Import your test data
import { ENV } from '../config';

export const runTC000 = (isSingleTest: boolean) => {
    if (isSingleTest) {
        test('Test Case - Login with Data', async ({ page }) => {
            const loginPage = new LoginPage(page);

            const { table, login, password } = testData.users[0];

            await loginPage.goto(ENV.BASE_URL);
            await loginPage.fillLoginForm(page, table, login, password);
            page.click('button[type="submit"]');
        });
    } else {
        // Loop through all test data
        testData.users.forEach((user, index) => {
            test(`Test Case - Login with Data for User ${index + 1} `, async ({ page }) => {
                const loginPage = new LoginPage(page);

                const { table, login, password } = user;

                await loginPage.goto(ENV.BASE_URL);
                await loginPage.fillLoginForm(page, table, login, password);
                page.click('button[type="submit"]');

                // Optionally add assertions here
            });
        });
    }
};
