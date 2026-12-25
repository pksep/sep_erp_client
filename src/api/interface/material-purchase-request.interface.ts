import type { ModelMaterial } from '@pksep/zod-shared';

export interface IMaterialPurchaseRequestSummary {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface IMaterialPurchaseRequestFilters {
  q?: string;
  from?: string;
  until?: string;
  archived?: boolean;
}

export interface IMaterialPurchaseRequestDraft {
  name: string;
  materialIds: number[];
  quantities: Record<number, number>;
}

export interface IMaterialPurchaseRequest
  extends IMaterialPurchaseRequestSummary,
    IMaterialPurchaseRequestDraft {
  archived: boolean;
}

export type TMaterialPurchaseItem = Pick<
  ModelMaterial,
  'id' | 'name' | 'ban' | 'units_measurement'
>;

export interface IMaterialPurchaseSupplier {
  materialId: number;
  companyId: number;
  companyName: string;
  unitPrice: number | null;
}

export interface IMaterialPurchaseComparison {
  materials: TMaterialPurchaseItem[];
  suppliers: IMaterialPurchaseSupplier[];
}

export interface IMaterialPurchaseOrderAttachment {
  requests: (IMaterialPurchaseRequestSummary & { materialIds?: number[] })[];
  materials: (TMaterialPurchaseItem & { quantity: number })[];
}
