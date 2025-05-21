import { ModelCompany } from '@sep-erp-server/zod-shared/dist/company';
import {
  ActionEntityTypes,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@sep-erp-server/zod-shared';
import { IYModal } from '@/UI/interfaces/interfaces';

export interface IModalCompany {
  id?: number;
  viewOnly?: boolean;
}
export interface IModalCompanyEmit {
  (e: 'close'): void;
  (e: 'unmount-update', id: number): void;
}

export interface IAttachCompanyComponent {
  editable?: boolean;
}

export interface ISelectCompanyTableProps {
  selectedCompanies: ModelCompany[];
}

export interface IAttachmentList {
  materials: ModelMaterial[];
  equipments: ModelEquipment[];
  instruments: ModelInstrument[];
  inventary: ModelInventary[];
}

export interface IFilterAttachmentList {
  [ActionEntityTypes.material]: ModelMaterial[];
  [ActionEntityTypes.equipment]: ModelEquipment[];
  [ActionEntityTypes.instrument]: ModelInstrument[];
  [ActionEntityTypes.inventary]: ModelInventary[];
}

export interface ISelectAttachmentModal extends IYModal {
  is: ActionEntityTypes;
  list: any[];
  filterInstanceTypeIndex?: number;
}
