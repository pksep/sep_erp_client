// TC000.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage'; // Adjust the path as necessary
import testData from '../testdata/uc000.json'; // Import your test data
import { ENV } from '../config';

export const runTC0000 = () => {
    test('Test Case0 - Login with Data', async ({ page }) => {
        const loginPage = new LoginPage(page);

        // Assuming testData contains the necessary fields
        const { table, login, password } = testData.users[0]; // Adjust according to your JSON structure

        await loginPage.goto(ENV.BASE_URL); // Use loginPage.goto

        await loginPage.fillLoginForm(page, table, login, password); // Use loginPage instance

        // Click the submit button to perform the login
        await page.click('button.btn.blues'); // Using class selector for the submit button


    });
};
