export interface CrmPackageArtifact {
  name: string;
  file: string;
  sha256: string;
  sourceRepository: string;
  sourceRevision: string;
  sourceDirty: boolean;
}

export interface CrmConsumerPackage {
  name: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
}
