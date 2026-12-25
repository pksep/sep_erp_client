export interface IPurchaseRequestPickerProps {
  open: boolean;
  attachedIds: number[];
  attachmentError: string;
  busy: boolean;
}

export interface IPurchaseRequestPickerEmit {
  (e: 'attach', ids: number[]): void;
  (e: 'archived', id: number): void;
  (e: 'cancel'): void;
}
