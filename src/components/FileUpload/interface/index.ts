export interface IFileUploadProps {
  accept?: string;
}
export interface IFileUploadEmit {
  (e: 'unmount-change', files: FileList | null): void;
}
