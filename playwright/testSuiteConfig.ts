interface TestSuites {
    [key: string]: string[];
}

export const testSuites: TestSuites = {
    regression: [
        './testcases/TC001.spec.ts',
        './testcases/TC002.spec.ts',
    ],
    suite1: [
        './testcases/TC000.spec.ts',
    ],
    suite2: [
        './testcases/P002.spec.ts',
    ],
    suite3: [
        './testcases/P003.spec.ts',
    ],
    pageCreatePart: [
        './testcases/P001.spec.ts',
    ],
    pageProductShortage: [
        './testcases/P002.spec.ts',
    ],
    // Add other suites as needed
};
