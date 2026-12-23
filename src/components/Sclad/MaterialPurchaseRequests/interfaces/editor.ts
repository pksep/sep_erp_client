import type { IMaterialPurchaseRequest } from '@/api/interface/material-purchase-request.interface';

export interface IMaterialPurchaseRequestEditorProps {
  open: boolean;
  requestId: number | null;
  sessionId: number;
}

export interface IMaterialPurchaseRequestEditorEmit {
  close: [];
  saved: [request: IMaterialPurchaseRequest];
}
