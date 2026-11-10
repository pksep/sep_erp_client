import type { ModelCbed } from '@pksep/zod-shared';

export type WaybillChildReadiness = Pick<ModelCbed, 'quantity' | 'in_kit'> & {
  kolForIzd?: number;
};

export interface WaybillPlannedDelivery {
  plannedDeliveryDate?: string | Date;
}
