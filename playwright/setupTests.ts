import { ENV } from './config'; // Import environment configuration
import { testSuites } from './testSuiteConfig'; // Import the test suite configuration
import fs from 'fs';
import path from 'path';

async function globalSetup() {
    try {
        const suiteName: string = ENV.TEST_SUITE;
        console.log(`Suite Name: ${suiteName}`);
        
        const testFiles: string[] = suiteName === 'all' ? (Object.values(testSuites).flat() as string[]) : testSuites[suiteName] || [];
        console.log(`Test Files: ${JSON.stringify(testFiles)}`);
        //            `console.log('Importing ${file}');\nimport './${path.relative(__dirname, file).replace(/\\/g, '/')}';`
        const importStatements: string = testFiles.map((file: string) => 
            `import './${path.relative(__dirname, file).replace(/\\/g, '/')}';`
        ).join('\n');
        //console.log(`Import Statements:\n${importStatements}`);
        
        const content = `/**
 * @file testEntryPoint.ts
 * @purpose Dynamically generated entry point to run tests based on suite configuration.
 */
console.log('Starting testEntryPoint.ts');
${importStatements}
console.log('Loaded all test files in testEntryPoint.ts');
`;

        // Log the content before writing to the file
        //console.log('Content to be written to testEntryPoint.ts:');
        //console.log(content);
        
        // Write the content to the testEntryPoint.ts file
        const testEntryPoint = path.join(__dirname, 'testEntryPoint.ts');
        fs.writeFileSync(testEntryPoint, content.trim());
        //console.log(`Generated test entry point at ${testEntryPoint}`);
        
    } catch (error) {
        console.error('Error during global setup:', error);
        throw error;
    }
}

export default globalSetup;
