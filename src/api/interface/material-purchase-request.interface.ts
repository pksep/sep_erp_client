import type { ModelCompany, ModelMaterial } from '@pksep/zod-shared';

export interface IMaterialPurchaseRequestSummary {
  id: number;
  name: string;
  updatedAt: string;
}

export interface IMaterialPurchaseRequestDraft {
  name: string;
  materialIds: number[];
}

export interface IMaterialPurchaseRequest
  extends IMaterialPurchaseRequestSummary,
    IMaterialPurchaseRequestDraft {}

export type TMaterialPurchaseItem = Pick<
  ModelMaterial,
  'id' | 'name' | 'ban' | 'units_measurement'
>;

export interface IMaterialPurchaseHistory {
  materialId: number;
  companyId: number;
  companyName: string;
  companyArchived: boolean;
  unitPrice: number | null;
  unitId: number | null;
  unitName: string | null;
  lastDeliveryDate: string;
}

export interface IMaterialPurchaseComparison {
  materials: TMaterialPurchaseItem[];
  history: IMaterialPurchaseHistory[];
}

export interface IMaterialPurchaseDeliverySeed {
  requestId: number;
  materials: TMaterialPurchaseItem[];
  company: ModelCompany | null;
}
