import { test } from '@playwright/test';
import logger from './lib/logger'; // Import the logger

import './testEntryPoint'; // Import the dynamically generated test entry point

test.describe('Website Testing', () => {
    logger.info('Testing Starting');
    
});
