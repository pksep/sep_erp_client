import { Page } from '@playwright/test';
import { PageObject } from '../lib/Page'; // Import PageObject class

export class CreatePartsPage extends PageObject { // Extend PageObject instead of AbstractPage
    constructor(page: Page) {
        super(page);
    }

    async verifyDetailPage(): Promise<void> {
        await this.checkUrl('PARTS'); // Adjust the selector key if needed
        await this.checkTitle('Создать деталь');
        await this.checkBreadCrumb('Home > Add Detail'); // Adjust this if the actual breadcrumb trail is different
        await this.checkLanguage('EN'); // Adjust the expected language code if needed
    }

    // Add other methods and locators specific to the Detail Page here
}
