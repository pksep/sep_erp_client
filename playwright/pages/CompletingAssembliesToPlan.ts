import { Page } from '@playwright/test';
import { PageObject } from '../lib/Page';
import logger from '../lib/logger';

export class CreateCompletingAssembliesToPlanPage extends PageObject {
  constructor(page: Page) {
    super(page);
    this.page = page;
  }
}
