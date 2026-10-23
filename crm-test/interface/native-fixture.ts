export interface FixtureRequest {
  path: string;
  method: string;
  body: unknown;
}

export interface NativeFixture {
  requests: FixtureRequest[];
  missingDocumentIds: Set<number>;
}
