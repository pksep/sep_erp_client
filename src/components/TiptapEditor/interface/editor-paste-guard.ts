export interface IEditorPasteGuardOptions {
  maxLength: number;
  onRejected: (message: string) => void;
}
