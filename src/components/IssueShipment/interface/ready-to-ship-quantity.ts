import type { IYModal } from '@/UI/interfaces/interfaces';
import type { ModelShipments } from '@pksep/zod-shared';

/** Совместимость с установленной версией общих типов до выпуска нового поля. */
export type TShipmentWithReadyToShipQuantity = ModelShipments & {
  ready_to_ship_quantity?: number | null;
  available_ready_to_ship_quantity?: number;
};

export interface IReadyToShipQuantityModalProps extends IYModal {
  availableQuantity: number;
  selectedQuantity?: number | null;
  submitting?: boolean;
  loading?: boolean;
}

export interface IReadyToShipQuantityModalEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-submit', quantity: number): void;
}
