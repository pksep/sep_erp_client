import { ENV } from './config'; // Import environment configuration
import { testSuites } from './testSuiteConfig'; // Import the test suite configuration
import fs from 'fs';
import path from 'path';

const suiteName: string = ENV.TEST_SUITE;
const testFiles: string[] = suiteName === 'all' ? (Object.values(testSuites).flat() as string[]) : testSuites[suiteName] || [];

const testEntryPoint = path.join(__dirname, 'testEntryPoint.ts');
const importStatements: string = testFiles.map((file: string) => `import './${file.replace(/\\/g, '/')}';`).join('\n');

const content = `/**
 * @file testEntryPoint.ts
 * @purpose Dynamically generated entry point to run tests based on suite configuration.
 */
${importStatements}
`;

// Write the content to the testEntryPoint.ts file
fs.writeFileSync(testEntryPoint, content);
console.log(`Generated test entry point at ${testEntryPoint}`);
