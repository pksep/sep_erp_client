export interface IFileUploadProps {
  accept?: string;
  multiple?: boolean;
}
export interface IFileUploadEmit {
  (e: 'unmount-change', files: FileList | null): void;
}
