import type { ModelProviders } from '@pksep/zod-shared';

export interface ICharacteristicTableProps {
  density: CharacteristicItem;
  length: CharacteristicItem;
  width: CharacteristicItem;
  height: CharacteristicItem;
  wallThickness: CharacteristicItem;
  outsideDiameter: CharacteristicItem;
  thickness: CharacteristicItem;
  areaCrossSectional: CharacteristicItem;
  acrossFlats: CharacteristicItem;
  massPerMeter: CharacteristicItem;
}

type CharacteristicItem = {
  used: boolean;
  edizmId: number;
  znach: number;
  shortName: string;
};

export interface IUnitParametr {
  id: number | null;
  name: string;
  shortName: string;
  convertRate: number;
}
export interface IMaterialEditorProvider extends ModelProviders {
  id: number;
  unitPrice?: number | null;
  savedUnitPrice?: number | null;
}
