// main.spec.ts
import { test } from '@playwright/test';
// import { runTC000 } from './testcases/TC000.spec';
// import { runTC0000 } from './testcases/TC0000.spec';
// import { runP001 } from './testcases/P001.spec';
import { runP003 } from './testcases/P003.spec';
import { runP010 } from './testcases/P010.spec';
import { runP011 } from './testcases/P011.spec';
import { ENV } from './config';

const suiteName = ENV.TEST_SUITE;

// Define the test suite
test.describe(suiteName, () => {
  // Execute the test function for TC002

  //runTC000();
  //runTC0000();
  runP011(true);
});
