import { runTC000 } from './testcases/TC000.spec';
import { runTC001 } from './testcases/TC001.spec';
import { runTC002 } from './testcases/TC002.spec';
import { runP001 } from './testcases/P001.spec';
import { runP002 } from './testcases/P002.spec';
import { runP003 } from './testcases/P003.spec';
//import { runP010 } from './testcases/P010.spec';

// Create a mapping of test suites to their corresponding test functions
export const testSuites = {
    regression: [
        runTC001,
        runTC002,
        // Add more test functions as needed
    ],
    page001: [
        runP001,
        // Add more test functions as needed
    ],
    page002: [
        runP002,
        // Add more test functions as needed
    ],    
    page003: [
        runP003,
        // Add more test functions as needed
    ],    
    //page010: [
    //    runP010,
        // Add more test functions as needed
    //],    
    // Add more suites as needed...
};
