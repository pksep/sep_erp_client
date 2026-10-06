import type { EquipmentPreviewKind } from '@pksep/zod-shared/dist/equipment/schemas/equipment-preview.schema';

export interface EquipmentPreviewOption {
  kind: EquipmentPreviewKind;
  label: string;
}

export interface EquipmentPreviewProps {
  kind: EquipmentPreviewKind;
}

/** Координаты перфорации на плоскости сварочного стола. */
export interface EquipmentPreviewHole {
  id: number;
  x: number;
  y: number;
}

export interface ModalEquipmentPreviewProps {
  open: boolean;
  value: EquipmentPreviewKind;
}

export interface ModalEquipmentPreviewEmits {
  (event: 'close'): void;
  (event: 'select', kind: EquipmentPreviewKind): void;
}
