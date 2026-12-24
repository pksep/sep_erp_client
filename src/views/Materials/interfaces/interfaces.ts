import type { ICreatorProps } from '@/layouts/interfaces/interfaces';
import type {
  IUnitsMeasurement,
  ModelDocuments,
  ModelProviders
} from '@pksep/zod-shared';

export interface IMaterialCreatorProps extends ICreatorProps {
  embedded?: boolean;
  saving?: boolean;
}

export interface IMaterialCreateDraft {
  name: string;
  deliveryTime: number;
  costPrice: number;
  mountUsed: string;
  min_remaining: string;
  description: string;
  id: null;
  documents: ModelDocuments[];
  attention: boolean;
  responsible: null;
  rootParentId: number;
  parentId: number;
  providers: IMaterialEditorProvider[];
  typeMaterial: null;
  unitsMeasurement: IUnitsMeasurement[];
  characteristics: null;
}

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
