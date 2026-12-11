export interface IErpReleaseNotes {
  version: string;
  changes: string[];
}

export interface IErpReleaseUpdate {
  versionLabel: string;
  releases: IErpReleaseNotes[];
}
