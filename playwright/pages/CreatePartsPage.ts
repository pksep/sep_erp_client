import { Page } from '@playwright/test';
import { AbstractPage } from '../lib/AbstractPage';
import logger from '../lib/logger';
import { createTC001 } from '../testcases/TC001.spec'; 

export class CreatePartsPage extends AbstractPage {
    constructor(page: Page) {
        super(page);
        this.page = page;
    }

    async navigateToPage(): Promise<void> {
        await createTC001(this.page, 'MenuLeft-warehouse-read');
    }

    async verifyDetailPage(): Promise<void> {
        // Placeholder for future test case calls
    }
}
