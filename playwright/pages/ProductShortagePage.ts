import { Page } from '@playwright/test';
import { PageObject } from '../lib/Page';
import logger from '../lib/logger';
import { createTC001 } from '../testcases/TC001.spec'; 

export class CreateProductShortagePage extends PageObject {
    constructor(page: Page) {
        super(page);
        this.page = page;
    }


}
