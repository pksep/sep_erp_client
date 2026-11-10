export interface IEmbeddedImageUploadOptions {
  uploadFile: (file: File) => Promise<string>;
  uploadedSources: Map<string, string>;
  canApply: () => boolean;
}
