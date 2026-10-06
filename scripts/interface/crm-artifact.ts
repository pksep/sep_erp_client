export interface CrmPackageArtifact {
  name: string;
  file: string;
  sha256: string;
  sourceRepository: string;
  sourceRevision: string;
  sourceDirty: boolean;
}
