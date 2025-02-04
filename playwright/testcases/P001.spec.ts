import { test, expect } from '@playwright/test';
import { CreatePartsPage } from '../pages/CreatePartsPage'; 
import { ENV } from '../config'; // Import the configuration

test.describe('Create Part Page Tests', () => {
    test('Verify Create Part Page Functionality', async ({ page }) => {
        const createPartsPage = new CreatePartsPage(page);

        // Open the starting URL from the configuration
        await page.goto(ENV.BASE_URL);

        // Execute navigation to the page
        await createPartsPage.navigateToPage();

        // Placeholder for future detail page verification
        await createPartsPage.verifyDetailPage();
    });
});
