import { test, expect, request } from '@playwright/test';
import { CreatePartsPage } from '../pages/CreatePartsPage'; 
import { ENV } from '../config'; // Import the configuration

test.describe('Create Part Page Tests', () => {
    test('Verify Create Part Page Functionality', async ({ page, request }) => {
        // Log the ENV values


        const createPartsPage = new CreatePartsPage(page);
console.log('before');        
        // Authenticate before running tests
        await createPartsPage.authenticate(request, 'Перов Д.А.', '54321');
        console.log('after');
        // Open the starting URL from the configuration
        await page.goto(ENV.BASE_URL);

        // Execute navigation to the page
        await createPartsPage.navigateToPage();

        // Placeholder for future detail page verification
        await createPartsPage.verifyDetailPage();
    });
});
